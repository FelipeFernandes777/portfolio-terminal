# Performance: estatísticas de liga de 14,6 s para 116 ms

> [!destaque] Na Trade Arena, tirei da requisição HTTP o recálculo de todo o histórico. O endpoint de estatísticas da liga caiu de 14,6 s no p99 para 116 ms, e 40 ms com cache quente.

[[Java]] [[Spring Boot]] [[PostgreSQL]] [[Cache]] [[Triggers]] [[Jobs]]

```bars
antes · p99                 | 14600 | ms
depois · cache frio        | 116   | ms
depois · 7 dias             | 87    | ms
depois · 30 dias            | 49    | ms
depois · cache quente      | 40    | ms
```

## O problema
O endpoint de estatísticas da liga carregava e recalculava **todo o histórico** a cada requisição: torneios, participações, rankings e operações. Quanto mais a liga crescia, mais lento ficava.

## A solução: um modelo de leitura dentro do próprio PostgreSQL
Sem microsserviço novo: tudo dentro do backend Spring Boot que já existia.

- **Projeções de leitura:** tabelas tipadas com contribuições por torneio, agregados diários e históricos, candidatos a recordes e estruturas já no formato de cada seção da resposta. As tabelas transacionais continuam sendo a fonte da verdade.
- **Fila durável no banco:** *triggers* registram cada mudança numa fila no PostgreSQL, **na mesma transação** da alteração original. Nada se perde se a aplicação cair.
- **Worker incremental:** identifica só os escopos afetados e recalcula em lotes, com *checkpoints* persistentes e *advisory lock* para coordenar várias instâncias sem processar duas vezes.
- **Backfill e preparação gradual:** o histórico é populado em segundo plano, uma liga por vez, nunca durante uma requisição.
- **Publicação versionada:** geração em construção, geração ativa e versão publicada. A leitura só usa a projeção quando ela está pronta e compatível.
- **Cache de respostas:** chave com versão do formato, liga, geração e versão publicada. Mesmo num acerto de cache, a versão é conferida no banco: o TTL não é a única garantia de consistência.
- **Fallback correto:** se a projeção estiver incompleta ou com pendências, o sistema usa o caminho antigo. Pode ficar mais lento, mas nunca errado.

## Cuidados que não abri mão
- Endpoint e contrato **iguais**: o front não precisou mudar nada
- Autorização executada **antes** de qualquer retorno de cache
- Leitura em transação `REPEATABLE READ` para as seções ficarem coerentes entre si
- Valores financeiros em `BigDecimal` e tipos decimais
- Respostas novas **idênticas às antigas**, conferidas por hash seção por seção
- Ajuste de JIT do PostgreSQL só nas transações do worker, sem mexer na configuração global

## Resultado
- **Antes: p99 de 14,6 s**
- **Depois: 116 ms com cache frio e 40 ms com cache quente** (87 ms no filtro de 7 dias e 49 ms no de 30 dias)
- Testes focados de concorrência, rollback, scheduler e política transacional aprovados

## O que aprendi
O ganho não veio de um ajuste fino: veio de mudar **onde** o trabalho acontece. Calcular quando o dado muda, e não quando alguém pergunta.
