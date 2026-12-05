# Performance: p99 de 14,6 s para 800–900 ms

> Reproduzido num repositório próprio, com dados fictícios. Nenhum dado ou código de cliente aparece aqui.

## Sintoma
Uma consulta de listagem ficava lenta conforme a base crescia. O **p99 chegou a 14,6 s**.

## Medição
[a escrever] Como mediu: APM, logs, EXPLAIN ANALYZE, teste de carga.

## Diagnóstico
[a escrever] O que o plano de execução mostrou (joins caros, varredura completa etc.).

## Solução
1. Tabela intermediária para evitar o join mais pesado
2. Índices nas colunas usadas no filtro e na ordenação
3. Cache com `Redis` para as leituras repetidas

## Resultado
- **p99: 14,6 s → 800–900 ms**

Veja o antes e depois: [antes-depois.md](cmd:cat antes-depois.md)
