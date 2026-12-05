# Performance: p99 de 14,6 s para 800–900 ms

> Case da Trade Arena, contado em alto nível: sem dados, nomes de tabela ou código da empresa.

## Sintoma
Os endpoints de ligas reprocessavam todo o período a cada requisição. O **p99 chegou a 14,6 s**.

## Solução
1. **Tabela intermediária** com os dados já consolidados, atualizada por um job agendado. A consulta deixou de recalcular o período inteiro.
2. **Índices** nas colunas usadas nos filtros.
3. **Cache em Redis** (AWS ElastiCache) para as leituras repetidas.

## Resultado
- **p99 com cache frio: 14,6 s → 800–900 ms**
- **com cache aquecido: 20–30 ms**

## Como medi
[a escrever] Ferramenta e método da medição (APM, logs, EXPLAIN ANALYZE, teste de carga).

Veja o antes e depois: [antes-depois.md](cmd:cat antes-depois.md)
