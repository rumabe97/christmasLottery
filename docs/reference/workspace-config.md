# workspace.config.json

> **Purpose**: the schema and meaning of the one file that describes this workspace to its
> scripts. **Audience**: agents, whenever a surface, a port, a check or a host changes.
> **Committed**: yes. **Maintained by**: agents; `node scripts/check-workspace.mjs` (in the
> gate and in CI) refuses it drifting from the disk.

| Key | Meaning | Read by |
| --- | --- | --- |
| `name` | The workspace's name | reports |
| `kickedOff` | `false` in the seed; `true` once `/kickoff-workspace` ran. Stricter checks apply when `true` | `check-workspace.mjs`, the kickoff's preflight |
| `language` | `repository` (always `en`) and `product` (the languages people read, default first) | agents |
| `surfaces[]` | One entry per runnable or shippable member — see below | `scripts/dev.mjs`, `check-workspace.mjs`, agents |
| `prebuild[]` | Shell commands, in order, that build the packages others import **built**. Run in every fresh agent worktree | `worktree.sh` |
| `gate.quick[]`, `gate.full[]` | `{ "name", "run" }` steps: lint, types, tests, builds, migration and static-page checks. `full` is what CI's required check runs | `gate.mjs`, the pre-push hook, CI |
| `gate.allowRed[]` | `{ "step", "since", "reason", "until" }`: a step known to be red and why. It still runs and is printed as KNOWN RED; when it passes, the gate fails until the entry is removed. For debts a repository adopted the seed with — never for a new failure | `gate.mjs`, `check-workspace.mjs` |
| `ci.e2e`, `ci.e2eDatabase` | The command that runs the end-to-end suites in CI (empty = none yet), and the name of the throwaway database | `.github/workflows/ci.yml` |
| `ci.required[]` | The names of the checks the ruleset on `main` requires, exactly as the workflow names its jobs | `wait-for-ci.sh` |
| `production` | `deployments` (how many production deployments one commit produces; `0` = nothing is hosted yet), `health` (the API's health URL), `pages` (the web origin), `signInPath` | `wait-for-deploy.sh`, the smoke check |
| `database` | `engine` (`postgresql`, `mysql`, `sqlite`, `mongodb`…), `version` (the major production runs), `local` (how the local one is started), `productionEnv` (the **name** of the variable that holds production's URL — never its value) | agents, the production guard |
| `design` | `source` (the design the product is built from — a URL or a path; empty when it uses the seed's defaults), `system` (where the tokens live), `themes` (the themes file, when the app has themes), `themeKey` (the storage key the theme switch writes) | the probe, the contrast check |
| `mobile` | Optional: `androidAvd`, `iosSimulator` — which device `pnpm dev android|ios` starts when none is running | `scripts/dev.mjs` |

## A surface

```json
{
  "name": "web",
  "kind": "web",
  "path": "apps/web",
  "stack": "next",
  "owner": "frontend",
  "dev": { "command": "pnpm dev", "port": 3000 }
}
```

- `kind`: `web`, `api`, `mobile`, `docs`, `cli`, `package` or `worker`.
- `owner`: the agent whose directories include `path` (`.claude/hooks/ownership.json`).
- `dev.command` runs in `path`. A `package` may have one (a watcher) or none.
- A **mobile** surface has no `dev.command`, so `pnpm dev` leaves it off. It has
  `dev.android` and/or `dev.ios`, run by `pnpm dev android` / `pnpm dev ios` once a device
  is ready:

```json
{
  "name": "mobile",
  "kind": "mobile",
  "path": "apps/mobile",
  "stack": "expo",
  "owner": "mobile",
  "dev": { "android": "pnpm exec expo start --android", "ios": "pnpm exec expo start --ios" }
}
```

Ports are unique across surfaces. `ANDROID_AVD` and `IOS_SIMULATOR` override the device for
one run.
