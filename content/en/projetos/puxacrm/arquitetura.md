# PuxaCRM architecture

```diagram
  browser
     │
  [Next.js]  ── Vercel front end, Cloudflare DNS
     │  REST + JSON
  [Spring Boot API]  ── Hostinger
     ├──► [Redis]        cache
     └──► [PostgreSQL]   AWS RDS, admin access via EC2 bastion
```

## Design decisions
- **Private database.** Administrative access goes through the bastion host to limit exposure.
- **Separate front end and API.** Vercel can scale the front end independently of the API server.
- **Redis caching** for frequently requested data.

[todo] Authentication, support for multiple companies and WhatsApp integration.
