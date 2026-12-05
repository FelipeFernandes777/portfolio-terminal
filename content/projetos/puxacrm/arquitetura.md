# Arquitetura do PuxaCRM

```diagram
  navegador
     │
  [Next.js]  ── front-end na Vercel, DNS na Cloudflare
     │  REST + JSON
  [API Spring Boot]  ── Hostinger
     ├──► [Redis]        cache
     └──► [PostgreSQL]   AWS RDS, acesso só via bastion (EC2)
```

## Decisões
- **Banco sem IP público**: o acesso administrativo passa pelo bastion host, o que reduz a superfície de ataque.
- **Front e API separados**: o front escala na Vercel sem depender do servidor da API.
- **Cache em Redis** para as leituras mais frequentes.

[a escrever] Autenticação, multiempresa e integração com o WhatsApp.
