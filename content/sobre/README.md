# Felipe Fernandes de Carvalho

> [!destaque] Desenvolvedor Full-Stack com foco em Backend & Cloud. Levo uma aplicação web da primeira linha de código até o ar: API, front-end, banco, servidor, DNS, deploy e monitoramento.

Comecei a carreira em suporte e infraestrutura de TI. Por isso não paro no `git push`: me preocupo com onde o sistema roda, como ele é acessado e o que acontece quando dá problema.

## Do código ao ar: o fluxo completo
```diagram
  [ideia e produto]
        ▼
  [modelagem do banco · PostgreSQL]
        ▼
  [API · Spring Boot ou Node.js]
        ▼
  [front-end · Next.js ou Angular]
        ▼
  [Docker · Kubernetes · VPS]
        ▼
  [DNS e SSL · Cloudflare]
        ▼
  [deploy CI/CD · Vercel · AWS]
        ▼
  [monitoramento · CloudWatch · Grafana]
```
Foi assim no **PuxaCRM**: desenhei, construí e coloquei no ar cada uma dessas etapas ([ver o case](cmd:cd ~/projetos/puxacrm)).

## Back-end
[[Java]] [[Spring Boot]] [[Node.js]] [[NestJS]] [[Express]] [[Python]]
- APIs REST com Clean Architecture e SOLID
- Regras de negócio, autenticação e permissões por papel
- Jobs, workers e cache para tirar peso das requisições ([ver o case de performance](cmd:cd ~/projetos/performance-p99))

## Front-end
[[Next.js]] [[React]] [[Angular]] [[TypeScript]] [[RxJS]] [[Tailwind]]
- Interfaces responsivas, com atenção a SEO, acessibilidade e tempo de carregamento

## Dados
[[PostgreSQL]] [[MySQL]] [[MongoDB]] [[Redis]] [[Valkey]] [[Caffeine]] [[Supabase]]
- Modelagem relacional e NoSQL, índices e otimização de queries
- Cache distribuído (Redis, Valkey) e local (Caffeine)
- Projeções de leitura atualizadas por triggers, fila durável e worker incremental para consultas pesadas

## AWS
[[EC2]] [[EKS]] [[RDS]] [[S3]] [[ElastiCache]] [[VPC]] [[IAM]] [[Route 53]] [[WAF]] [[Lambda]] [[Amplify]] [[CloudWatch]]

**Computação e containers**
- **EC2:** criação e configuração de servidores (VPS), além de bastion host para acesso administrativo seguro
- **EKS:** Kubernetes gerenciado para rodar os serviços em cluster
- **Lambda:** funções serverless

**Dados e armazenamento**
- **RDS:** PostgreSQL gerenciado, sem IP público, acessível só pelo bastion
- **ElastiCache:** Redis e Valkey gerenciados para cache
- **S3:** buckets para arquivos e assets, com políticas de acesso

**Rede e segurança**
- **VPC:** sub-redes e isolamento dos recursos
- **IAM:** usuários, papéis e permissões com o mínimo de acesso necessário
- **Route 53:** DNS e domínios
- **WAF:** regras de proteção na frente das aplicações

**Deploy, observabilidade e custos**
- **Amplify:** deploy de front-end
- **CloudWatch:** logs e métricas, com dashboards no Grafana
- **Otimização de custos:** dimensionamento de instâncias e revisão de recursos parados para a conta não crescer à toa

## Hospedagem, DNS e deploy
[[VPS]] [[Hostinger]] [[Vercel]] [[Cloudflare]] [[Docker]] [[Kubernetes]]
- **VPS e hospedagens em geral:** configuração do servidor, ambiente e publicação da API
- **Vercel:** deploy de front-end Next.js
- **Cloudflare:** DNS, apontamento de domínios e SSL
- **Docker e Kubernetes (EKS):** imagens dos serviços, namespaces e node groups no EKS, instalação via Helm, deploy por digest imutável ([ver o case](cmd:cd ~/projetos/k8s-homologacao))
- **NGINX:** configuração de servidores web

## Mensageria e automação
[[RabbitMQ]] [[n8n]]
- **RabbitMQ:** filas e mensageria entre serviços
- **n8n:** fluxos de automação e integração entre sistemas

## Observabilidade
[[Prometheus]] [[Grafana]] [[Alertmanager]] [[Fluent Bit]] [[CloudWatch]]
- Stack Prometheus, Grafana e Alertmanager no Kubernetes, com dashboards provisionados por código
- Logs centralizados com Fluent Bit e CloudWatch, filtrando dados sensíveis antes de sair do cluster ([ver o case](cmd:cd ~/projetos/k8s-homologacao))

## Como eu trabalho
- Code review no GitHub, testes automatizados (Jest) e Scrum ou Kanban
- Documento e compartilho contexto: quem pega a tarefa depois de mim não começa do zero
- Ajudo o time: já dei suporte a desenvolvedores júnior e à equipe de suporte

## Idiomas e formação
- Português (nativo) · Inglês técnico (leitura e escrita)
- Em andamento: AWS Certified Cloud Practitioner ([ver formação](cmd:cd ~/formacao))

## Agora
Belo Horizonte, MG · disponibilidade imediata, remoto ou híbrido.
Veja os [projetos](cmd:cd ~/projetos), o que dizem de mim em [indicações](cmd:cd ~/indicacoes) ou baixe o [currículo](cmd:open curriculo.pdf).
