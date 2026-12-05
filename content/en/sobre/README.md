# Felipe Fernandes de Carvalho

> [!destaque] I’m a full-stack developer focused on back-end systems and cloud infrastructure. I take web applications from the first line of code to production, including the API, front end, database, servers, DNS, deployment and monitoring.

I started in IT support and infrastructure. That background shapes the questions I ask after a `git push`. Where will this run? How will people reach it? What will we see if something goes wrong?

## From an idea to a running application
```diagram
  [product idea]
        ▼
  [database design · PostgreSQL]
        ▼
  [API · Spring Boot or Node.js]
        ▼
  [front end · Next.js or Angular]
        ▼
  [Docker · Kubernetes · VPS]
        ▼
  [DNS and SSL · Cloudflare]
        ▼
  [CI/CD · Vercel · AWS]
        ▼
  [monitoring · CloudWatch · Grafana]
```
I designed, built and deployed each part of **PuxaCRM** myself. [Read the case study](cmd:cd ~/projetos/puxacrm).

## Back end
[[Java]] [[Spring Boot]] [[Node.js]] [[NestJS]] [[Express]] [[Python]]
- REST APIs using Clean Architecture and SOLID principles
- Business logic, authentication and role-based access
- Jobs, workers and caching to reduce request latency ([performance case study](cmd:cd ~/projetos/performance-p99))

## Front end
[[Next.js]] [[React]] [[Angular]] [[TypeScript]] [[RxJS]] [[Tailwind]]
- Responsive interfaces with attention to accessibility, SEO and load times

## Data
[[PostgreSQL]] [[MySQL]] [[MongoDB]] [[Redis]] [[Valkey]] [[Caffeine]] [[Supabase]]
- Relational and NoSQL data modeling, indexing and query optimization
- Distributed caching with Redis and Valkey, local caching with Caffeine
- Read projections for expensive queries, updated through triggers, a durable queue and an incremental worker

## AWS
[[EC2]] [[EKS]] [[RDS]] [[S3]] [[ElastiCache]] [[VPC]] [[IAM]] [[Route 53]] [[WAF]] [[Lambda]] [[Amplify]] [[CloudWatch]]

**Compute and containers**
- **EC2** for provisioning servers and setting up bastion hosts for administrative access
- **EKS** for running services on managed Kubernetes
- **Lambda** for serverless functions

**Data and storage**
- **RDS** for managed PostgreSQL with private addressing and administrative access through a bastion host
- **ElastiCache** for managed Redis and Valkey
- **S3** buckets and access policies for files and assets

**Networking and security**
- **VPC** subnets and resource isolation
- **IAM** users, roles and least-privilege permissions
- **Route 53** for DNS and domain management
- **WAF** rules to protect web applications

**Deployment, monitoring and spending**
- **Amplify** for front-end deployments
- **CloudWatch** logs and metrics with Grafana dashboards
- **Cost management** through instance sizing and regular checks for idle resources

## Hosting, DNS and deployment
[[VPS]] [[Hostinger]] [[Vercel]] [[Cloudflare]] [[Docker]] [[Kubernetes]]
- Server setup, environment configuration and API deployment on VPS and other hosting platforms
- Next.js deployments on **Vercel**
- DNS records, domain routing and SSL with **Cloudflare**
- **Docker and Kubernetes** images, EKS namespaces and node groups, Helm installations and deployments by immutable digest ([staging case study](cmd:cd ~/projetos/k8s-homologacao))
- **NGINX** web server configuration

## Messaging and automation
[[RabbitMQ]] [[n8n]]
- Queues and messaging between services with RabbitMQ
- Automated workflows and integrations with n8n

## Observability
[[Prometheus]] [[Grafana]] [[Alertmanager]] [[Fluent Bit]] [[CloudWatch]]
- Prometheus, Grafana and Alertmanager on Kubernetes with dashboards provisioned from code
- Centralized logging with Fluent Bit and CloudWatch, filtering sensitive data before it leaves the cluster ([case study](cmd:cd ~/projetos/k8s-homologacao))

## How I work
- GitHub code reviews, automated tests with Jest, Scrum and Kanban
- I document decisions and share context so the next person can pick up where I left off.
- I’ve helped junior developers and worked directly with support teams.

## Languages and education
- Native Portuguese and technical English for reading and writing
- Preparing for AWS Certified Cloud Practitioner ([courses and certifications](cmd:cd ~/formacao))

## Availability
I’m based in Belo Horizonte, Brazil, and available immediately for remote or hybrid work.

Explore my [projects](cmd:cd ~/projetos), read [recommendations](cmd:cd ~/indicacoes) or download my [résumé in Portuguese](cmd:open curriculo.pdf).
