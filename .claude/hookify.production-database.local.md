---
name: production-database
enabled: true
event: bash
action: warn
pattern: DATABASE_URL_PRO|PROD(UCTION)?_DATABASE_URL|PROD(UCTION)?_DB_URL
---

**This command names the production database.** The owner's rule: production is **read-only**, always.

- Open it in a read-only transaction — a write must be impossible, not merely unintended
- Assert the host before the first query, and print neither the host nor the URL
- Never a migration, a seed, an `INSERT`, an `UPDATE` or a `DELETE`. Try it on dev first; production data changes are run by the owner
