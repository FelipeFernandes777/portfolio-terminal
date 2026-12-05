# League statistics in 116 ms, down from 14.6 s

> [!destaque] At Trade Arena, I moved the work of recalculating historical statistics out of the HTTP request. The old endpoint took up to 14.6 seconds at p99. The endpoint now responds in 116 ms with a cold cache and 40 ms with a warm cache.

[[Java]] [[Spring Boot]] [[PostgreSQL]] [[Cache]] [[Triggers]] [[Jobs]]

```bars
Before · p99          | 14600 | ms
After · cold cache    | 116   | ms
After · 7 days        | 87    | ms
After · 30 days       | 49    | ms
After · warm cache     | 40    | ms
```

## Why requests slowed down
Every request loaded and recalculated **the league’s entire history**, including tournaments, entries, rankings and trades. As the league grew, each request took longer.

## A read model in PostgreSQL
I kept the solution in the existing Spring Boot application and database. The existing service handles both updates and reads.

- **Read projections** store each tournament’s contribution, daily and all-time totals, candidates for records and the data for each response section in typed tables. The transactional records remain authoritative.
- **A durable queue** in PostgreSQL captures changes through triggers in **the same transaction** as the write. Work survives an application crash.
- **An incremental worker** identifies what changed and recalculates only the affected data in batches. Persisted checkpoints and advisory locks let multiple instances coordinate without duplicating work.
- **Background backfills** prepare historical data one league at a time, outside the request path.
- **Versioned publishing** keeps the generation under construction separate from the active one and tracks the published version. Readers use a projection only when it is ready and compatible.
- **Response caching** keys entries by format version, league, generation and published version. Even on a hit, the application checks the database version so consistency does not depend on the TTL alone.
- **A fallback to the original calculation** keeps results accurate while a projection is incomplete or changes are pending.

## Keeping the results correct
- I preserved the endpoint and its **API contract**, so the front end needed no changes.
- Authorization runs **before** returning a cached response.
- A `REPEATABLE READ` transaction keeps every section on the same snapshot.
- Financial values use `BigDecimal` and decimal database types.
- I compared each section by hash to verify that the new responses **matched the originals**.
- I tuned PostgreSQL JIT only for worker transactions, leaving global settings intact.

## Results
- **Baseline at p99 was 14.6 s.**
- **Responses took 116 ms with a cold cache and 40 ms with a warm cache.** The seven-day view took 87 ms and the 30-day view took 49 ms.
- Targeted tests passed for concurrency, rollback, scheduling and transaction policies.

## What I learned
The biggest improvement came from deciding **when to do the work**. I could calculate the statistics as the data changed and have them ready when someone asked.
