# Restoring Kubernetes staging on Amazon EKS

> [!destaque] At Trade Arena, I restored the EKS staging environment, added monitoring across the stack and prepared a second, isolated environment. All changes stayed in staging.

[[EKS]] [[Kubernetes]] [[Helm]] [[Prometheus]] [[Grafana]] [[Alertmanager]] [[Fluent Bit]] [[CloudWatch]] [[EBS]] [[IAM]]

## Architecture
```diagram
  [main] ─┬─► [staging]      ─► [Amplify front end] ─┐
          └─► [second stage] ─► [Amplify front end] ─┤
                                                     ▼
  ┌──────────────── [one EKS cluster] ────────────────┐
  │  [staging namespace]     [second namespace]        │
  │     Spring Boot API         Spring Boot API        │
  │  [monitoring namespace]                           │
  │     Prometheus · Grafana · Alertmanager            │
  │  [dedicated node group]                           │
  └────────────────────────┬──────────────────────────┘
                           ▼
                 [staging PostgreSQL on RDS]
```

## What I worked on
**Cluster recovery**
- Created a **new node group** and moved the API over without downtime.
- Verified that the **Network Load Balancer** reported healthy targets.
- Installed the **EBS CSI driver** and an encrypted gp3 `StorageClass`.
- Cordoned the old node and kept it available for recovery.

**Metrics and monitoring**
- Installed `kube-prometheus-stack` with **Helm**, including Prometheus, Grafana, Alertmanager, kube-state-metrics and node-exporter.
- Built a health and capacity dashboard with **28 panels** and **34 validated PromQL queries**. It covers availability, CPU, memory, throttling, out-of-memory events, networking, volumes, rollouts and deployed image digests.
- Provisioned the dashboard from a `ConfigMap` so it can be recreated from code.
- Kept monitoring services private with `ClusterIP` and accessed them through port forwarding.

**Resolving out-of-memory failures in Grafana**
- Grafana sidecars repeatedly entered `CrashLoopBackOff` after being `OOMKilled`.
- I traced the failures to the container memory limit. The node still had memory available.
- A single `helm upgrade` fixed the limit. During the observation period, I saw no further restarts or out-of-memory events.

**Protecting sensitive log data**
- Set up **Fluent Bit → CloudWatch Logs → Grafana** for access logs only.
- The collector rebuilds each event from **five allowed fields** covering time, method, status, duration and origin. Payloads, paths, tokens and personal data stay inside the cluster.
- Used **EKS Pod Identity** to avoid static AWS keys and separate, least-privilege IAM permissions for reading and writing.
- Added CloudWatch Data Protection and a short retention period.
- Estimated the cost before enabling collection, then ran a canary rollout with explicit acceptance checks.

**A second environment and CI/CD**
- Prepared a separate namespace and deployment with a non-root image and URLs isolated from production. Migrations and risky automation were disabled.
- Designed a workflow that builds each commit, pushes the image to ECR and **deploys by immutable digest**. Checks block automatic migrations and references to production.
- Prepared Micrometer and Actuator instrumentation for HTTP, JVM and connection pool metrics, along with a `NetworkPolicy`.
- Evaluated the costs and risks of Argo CD and GitOps for the team.

**Documentation**

I wrote a technical report for the tech lead, a recovery roadmap and an inventory explaining each pod’s purpose. I also documented costs and known limitations.

## How I made decisions
- Kept every change within staging.
- Defined acceptance checks for each step and recorded the results.
- Estimated the cost of each new resource before creating it.
