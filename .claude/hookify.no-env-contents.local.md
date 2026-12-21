---
name: no-env-contents
enabled: true
event: bash
action: block
pattern: (^|[;&|(\n])\s*(sudo\s+)?(cat|less|more|head|tail|bat|nl|tac|grep|egrep|rg|awk|sed|cut|sort|strings|xxd|od|source)\b[^|;&\n]*?(?<!process)(?<!meta)\.env(?!\.example)(\.\w+)?(?=$|[\s"'|;&)])
---

**A real `.env` is never printed.** Its contents would land in this transcript, and the owner's rule is that no secret is ever shown — not a key, not a connection string.

- Variable **names** only: `node .claude/hooks/env-names.mjs apps/api/.env`
- Whether a database is production: the workspace's guard script (`docs/reference/deployment.md` names it) — it compares hosts and prints neither
- A value a script needs: read it **inside** the script and never log it
- The documented shape of every variable: the `.env.example` beside it
