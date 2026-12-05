# PuxaCRM

CRM para equipes que vendem pelo WhatsApp, em produção em [puxacrm.app](https://puxacrm.app).

## Minha parte
Projetei e desenvolvi o sistema **de ponta a ponta**: modelagem do sistema e do banco, back-end, front-end e infraestrutura.

## Stack
- Back-end em `Java` + `Spring Boot`, com `PostgreSQL` e cache em `Redis`
- Front-end em `Next.js`

## Infraestrutura
```diagram
  [Cloudflare DNS]
        │
  [Next.js · Vercel] ──► [API Spring Boot · Hostinger] ──► [Redis]
                                   │
                         [bastion host · EC2]
                                   │
                         [PostgreSQL · AWS RDS]
```
- O banco fica no AWS RDS, sem acesso público: só se chega a ele por um bastion host (EC2).

## Problema
[a escrever] Qual dor do vendedor de WhatsApp o produto resolve (ex.: leads perdidos no meio das conversas).

## O que foi difícil
[a escrever] Um problema real do PuxaCRM e como você resolveu.

Mais detalhes: [arquitetura.md](cmd:cat arquitetura.md) · [stack.txt](cmd:cat stack.txt) · [abrir o site](cmd:open demo)
