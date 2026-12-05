# Trade Arena · Desenvolvedor Full-Stack Pleno
nov/2025 – dez/2026

- Reduzi o tempo de resposta dos endpoints de ligas de **14,6 s para 800–900 ms no p99** com cache frio, e para **20–30 ms** com cache aquecido ([ver o case](cmd:cd ~/projetos/performance-p99))
- Modelei uma tabela intermediária atualizada por job agendado, criei índices nas colunas de filtro e adicionei cache em `Redis` (AWS ElastiCache)
- Criei um ambiente de homologação replicável e escalável em `Kubernetes` na `AWS`, com `Docker` e deploy por CI/CD ([ver](cmd:cd ~/projetos/k8s-homologacao))
- Implementei observabilidade com CloudWatch e dashboards no Grafana
- Desenvolvi APIs REST (`Java`, `Spring Boot`, `PostgreSQL`) e interfaces reativas (`Angular`, `TypeScript`, `RxJS`), com code review no GitHub e testes automatizados
- Dei suporte técnico a desenvolvedores júnior e à equipe de suporte, em Kanban
