---
name: production-by-hand
enabled: true
event: bash
action: block
pattern: (^|[;&|(\n])\s*(sudo\s+)?(npx\s+|pnpm\s+(exec|dlx)\s+)?(vercel\b[^|;&\n]*(--prod\b|\benv\s+(pull|add|rm|ls)\b|\bpromote\b|\brollback\b|\bredeploy\b)|netlify\s+deploy\b[^|;&\n]*--prod\b|(fly|flyctl)\s+(deploy|secrets\s+(set|unset|list))\b|wrangler\s+(deploy|publish|secret)\b|railway\s+up\b|firebase\s+deploy\b|eas\s+(submit|update)\b)
---

**Production is reached one way: a green pull request merged into `main`.** The host builds what lands there; nothing is deployed, promoted, rolled back or published to a store from a terminal, and production's environment variables and secrets are the owner's to read and change.

A command that pulls or lists them would write every production secret to disk or to this transcript. If production needs a variable, say which and why, and the owner sets it (`docs/reference/deployment.md`).
