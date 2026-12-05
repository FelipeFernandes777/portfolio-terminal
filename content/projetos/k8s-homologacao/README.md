# Homologação em Kubernetes na AWS

Na Trade Arena, criei um ambiente de homologação **replicável e escalável** em `Kubernetes` na `AWS`.

## O que montei
- Imagens `Docker` e deploy automatizado por pipelines de **CI/CD**
- Observabilidade com **CloudWatch** e dashboards no **Grafana**
- Um ambiente que pode ser recriado do zero, igual ao de produção

```diagram
  [git push] ─► [pipeline CI/CD] ─► [imagem Docker] ─► [Kubernetes · AWS]
                                                              │
                                              [CloudWatch] ◄──┴──► [Grafana]
```

[a escrever] Um print do dashboard ou um diagrama mais detalhado (sem dados da empresa).
