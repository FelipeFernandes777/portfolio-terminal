# Homologação em Kubernetes na AWS

> [!destaque] Na Trade Arena, criei do zero um ambiente de homologação replicável, com deploy automático e observabilidade.

[[Kubernetes]] [[AWS]] [[Docker]] [[CI/CD]] [[CloudWatch]] [[Grafana]]

## Por que
Testar em produção é caro. O time precisava de um ambiente igual ao real, que pudesse ser recriado do zero e recebesse cada mudança automaticamente.

## O que montei
- Imagens `Docker` dos serviços
- Cluster `Kubernetes` na `AWS`, replicável e escalável
- Pipelines de **CI/CD**: cada mudança aprovada vira deploy na homologação
- **CloudWatch** para logs e métricas, com dashboards no **Grafana**

```diagram
  [git push] ─► [pipeline CI/CD] ─► [imagem Docker] ─► [Kubernetes · AWS]
                                                              │
                                              [CloudWatch] ◄──┴──► [Grafana]
```
