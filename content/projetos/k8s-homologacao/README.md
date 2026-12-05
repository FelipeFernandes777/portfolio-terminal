# Homologação em Kubernetes (EKS) na AWS

> [!destaque] Na Trade Arena, recuperei o ambiente de homologação no EKS, deixei ele observável de ponta a ponta e preparei um segundo ambiente isolado, sem tocar em produção.

[[EKS]] [[Kubernetes]] [[Helm]] [[Prometheus]] [[Grafana]] [[Alertmanager]] [[Fluent Bit]] [[CloudWatch]] [[EBS]] [[IAM]]

## Arquitetura
```diagram
  [main] ─┬─► [homolog]  ─► [front · Amplify] ─┐
          └─► [homolog2] ─► [front · Amplify] ─┤
                                               ▼
  ┌──────────────── [EKS · um cluster] ────────────────┐
  │  [namespace homolog]      [namespace homolog2]     │
  │     API Spring Boot          API Spring Boot       │
  │  [namespace observability]                         │
  │     Prometheus · Grafana · Alertmanager            │
  │  [node group dedicado]                             │
  └───────────────────────┬────────────────────────────┘
                          ▼
                [RDS PostgreSQL de homologação]
```

## O que fiz
**Recuperação do cluster**
- Criei um **node group novo** e migrei a API para ele, sem derrubar o ambiente
- Validei o **Network Load Balancer** com os targets saudáveis
- Instalei o **EBS CSI Driver** e uma `StorageClass` gp3 **criptografada**
- Mantive o node antigo isolado (*cordon*), sem exclusões destrutivas

**Observabilidade (métricas)**
- Instalei o `kube-prometheus-stack` via **Helm**: Prometheus, Grafana, Alertmanager, kube-state-metrics e node-exporter
- Criei o dashboard de **saúde e capacidade** com **28 painéis** e **34 consultas PromQL** validadas: disponibilidade, CPU, memória, throttling, OOM, rede, volumes, rollouts e versões implantadas por digest
- Dashboard provisionado por código (`ConfigMap`), sem edição manual que se perca
- Nada exposto publicamente: tudo `ClusterIP`, acesso por *port-forward*

**Incidente resolvido: OOM no Grafana**
- Os *sidecars* do Grafana entravam em `CrashLoopBackOff` por `OOMKilled`
- Diagnóstico: o limite de memória do container estava baixo demais, e não faltava memória no node
- Correção com um único `helm upgrade`, validada numa janela de estabilidade: zero restart e zero OOM depois

**Logs com segurança em primeiro lugar**
- Pipeline **Fluent Bit → CloudWatch Logs → Grafana** só com logs de acesso
- O coletor **reconstrói cada evento com 5 campos permitidos** (data, método, status, duração, origem). Payload, path, tokens e dados pessoais nunca saem do cluster
- **EKS Pod Identity** no lugar de chaves AWS estáticas e **IAM de menor privilégio** (quem escreve não lê e vice-versa)
- **CloudWatch Data Protection** como defesa extra e retenção curta
- Rollout em canário, com gates de aceite e **custo estimado antes** de ligar

**Segundo ambiente e CI/CD**
- Preparei o `homolog2`: namespace e deploy próprios, imagem não-root, migrations e automações perigosas desligadas, URLs isoladas de produção
- Desenhei o fluxo **commit → build → imagem no ECR → deploy por digest imutável**, com guardas que impedem migration automática e qualquer referência a produção
- Instrumentação **Micrometer/Actuator** (métricas HTTP, JVM e pool de conexões) e `NetworkPolicy` preparadas
- Estudo de **Argo CD/GitOps** com custo e riscos, para decisão do time

**Documentação**
- Relatório técnico para o Tech Lead, roadmap da recuperação, inventário de cada Pod e o porquê de cada um, custos e limitações conhecidas

## Princípios que segui
- **Nenhuma alteração em produção**: tudo restrito à homologação
- **Evidência antes de afirmar**: cada etapa com aceite e registro
- **Custo visível**: cada recurso novo estimado antes de ser criado
