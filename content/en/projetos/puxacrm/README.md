# PuxaCRM

> [!destaque] I designed, built and launched PuxaCRM. I own the product, database, back end, front end and infrastructure. It’s live at puxacrm.app.

PuxaCRM helps Brazilian sales teams turn **WhatsApp** conversations into sales. Each lead has an owner, a history and a next step that the whole team can see.

[[Java]] [[Spring Boot]] [[PostgreSQL]] [[Redis]] [[Next.js]] [[AWS RDS]] [[EC2]] [[Vercel]] [[Cloudflare]]

## Screenshots

![The public demo shows a conversation moving through the sales pipeline.](/projetos/puxacrm/inicio.webp)

![Quick replies for WhatsApp conversations.](/projetos/puxacrm/conversas.webp)

![The home page on mobile.](/projetos/puxacrm/inicio-celular.webp)

![An example of leads distributed across the sales team.](/projetos/puxacrm/distribuicao.webp)

![Getting the team set up.](/projetos/puxacrm/primeiros-passos.webp)

## The problem
When a team sells through WhatsApp, three things often go wrong.
- A conversation stays on one rep’s phone. When that person leaves, the history goes with them.
- The tracking spreadsheet falls out of date.
- Managers find out about lost sales at the end of the month, too late to help.

## What the product does
**For sales reps**
- **Today** brings together priorities, tasks, follow-ups and progress toward the monthly target.
- **Conversations** gives the team a shared WhatsApp inbox with groups and a filter for unanswered messages.
- **Pipeline** is a Kanban board with editable stages from new lead to won or lost.
- **Leads and customers** track source, owner and tags, with CSV import and export.
- **Quotes** support a product catalog, revisions and PDF generation.
- **Calendar** supports appointments and online booking.
- **Email** supports bulk messages with personalized fields.

**For managers**
- Set targets by company, department and rep, and export the performance dashboard as a PDF.
- Configure commission tiers and target bonuses, then simulate payouts.
- Assign leads automatically by rotation or workload.
- Build workflows with conditions, delays and actions.
- Review Google Ads and Meta Ads results in one dashboard.

**For administrators**
- Manage owner, manager and rep roles, departments, permissions and business hours.
- Run multiple companies on the same platform with separate data, plans and limits.

## What I built
- Designed the features and user workflows.
- Modeled the data and implemented the PostgreSQL database.
- Built the API with Java and Spring Boot and the front end with Next.js.
- Deployed the API on Hostinger and the front end on Vercel. I manage DNS through Cloudflare and administrative access to Amazon RDS through a bastion host.

## Architecture
```diagram
  [Cloudflare DNS]
        │
  [Next.js · Vercel] ──► [Spring Boot API · Hostinger] ──► [Redis]
                                   │
                         [bastion host · EC2]
                                   │
                         [PostgreSQL · AWS RDS]
```

## Engineering challenges
- **Data isolation.** Each query respects the caller’s company and role.
- **Different sales processes.** Teams can change stages, commission tiers, department targets and workflows without a deployment.
- **Fair lead assignment.** Rotation and workload balancing account for departments and working hours.
- **Private database access.** The database has no public IP. Administrators connect through the bastion host, and the front end and API can scale independently.

[Architecture notes](cmd:cat arquitetura.md) · [Stack](cmd:cat stack.txt) · [Visit the website](cmd:open demo)
