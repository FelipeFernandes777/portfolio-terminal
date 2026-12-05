# PuxaCRM

CRM SaaS para pequenas empresas, em produção em [puxacrm.app](https://puxacrm.app)

## Problema
[a escrever] Qual dor o produto resolve e para quem.

## Minha parte
[pendente] O que foi seu e o que foi do CTO: back-end, infra, deploy, banco.

## Arquitetura
```diagram
  [Next.js] ──► [API Spring Boot] ──► [PostgreSQL]
                        └──► [Redis (cache)]
  GitHub Actions ─► Docker ─► deploy blue/green
```

## O que foi difícil
[a escrever] Um problema real e como você resolveu.

## Resultado
- **p99 de 14,6 s para 800–900 ms** depois de tabela intermediária, índices e Redis ([ver o case](cmd:cd ../performance-p99))

Mais detalhes: [arquitetura.md](cmd:cat arquitetura.md) · [stack.txt](cmd:cat stack.txt)
