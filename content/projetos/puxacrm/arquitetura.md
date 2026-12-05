# Arquitetura do PuxaCRM

```diagram
  navegador
     │
  [Next.js]  ── SSR / páginas do app
     │  REST + JSON
  [API Spring Boot]
     ├──► [PostgreSQL]   dados principais
     └──► [Redis]        cache de leituras pesadas
```

## Entrega
- CI no `GitHub Actions`: testes, build e imagem `Docker`
- Deploy **blue/green**: troca de versão sem derrubar o sistema

[a escrever] Detalhes: autenticação, multi-tenant, filas, observabilidade.
