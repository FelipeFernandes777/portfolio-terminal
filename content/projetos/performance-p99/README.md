# Performance: de 14,6 s para 800–900 ms

> [!destaque] Na Trade Arena, os endpoints de ligas ficaram ~17x mais rápidos no p99 com cache frio, e respondem em 20–30 ms com cache aquecido.

[[Java]] [[Spring Boot]] [[PostgreSQL]] [[Redis]] [[AWS ElastiCache]]

```bars
antes · p99              | 14600 | ms
depois · cache frio      | 900   | ms
depois · cache quente    | 30    | ms
```

## O sintoma
Os endpoints que montavam as tabelas das ligas recalculavam **todo o período** a cada requisição. Quanto mais a liga durava, mais lento ficava. O p99 chegou a **14,6 s**.

## O que fiz
1. **Tabela intermediária** com os dados já consolidados, atualizada por um **job agendado**. A requisição parou de recalcular o histórico inteiro e passou a só ler o resultado pronto.
2. **Índices** nas colunas usadas nos filtros das consultas.
3. **Cache em Redis** (AWS ElastiCache) para as leituras repetidas.

## Resultado
- **p99 com cache frio: 14,6 s → 800–900 ms**
- **com cache aquecido: 20–30 ms**

## O que aprendi
Otimizar não começou no código: começou em descobrir *o que* era recalculado sem necessidade. Mudar onde o trabalho acontece (de cada requisição para um job) rendeu mais do que qualquer ajuste fino.

Veja a tabela: [antes-depois.md](cmd:cat antes-depois.md)
