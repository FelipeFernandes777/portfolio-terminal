# Trade Arena · Desenvolvedor Full-Stack Pleno
nov/2025 – dez/2026

- Reescrevi o cálculo das estatísticas de liga como **projeções de leitura no PostgreSQL**, atualizadas por fila durável e worker incremental: de **14,6 s de p99** para **~116 ms** sem cache e **~40 ms** com cache na liga piloto ([ver o case](cmd:cd ~/projetos/performance-p99))
- Recuperei a **homologação no EKS**: node group novo, EBS CSI, Prometheus, Grafana e Alertmanager via Helm, dashboard com 28 painéis e logs seguros no CloudWatch ([ver o case](cmd:cd ~/projetos/k8s-homologacao))
- Preparei um segundo ambiente de homologação isolado e o fluxo de deploy por digest imutável
- Desenvolvi APIs REST (`Java`, `Spring Boot`, `PostgreSQL`) e interfaces reativas (`Angular`, `TypeScript`, `RxJS`), com code review no GitHub e testes automatizados
- Dei suporte técnico a desenvolvedores júnior e à equipe de suporte, em Kanban
