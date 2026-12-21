# Deployment

> **Purpose**: TEMPLATE for the product's deployment runbook. Copy it, replace every `<PLACEHOLDER>`,
> delete what does not apply, and keep it true. It records where things run, which variable each
> surface needs, how a change reaches production and how to check and undo it.
> **Audience**: agents. **Committed**: yes. **Maintained by**: agents draft, owner approves.
>
> **Never write a secret value, a connection string or a credential here.** Names, places and
> consequences only. Hostnames belong in the owner's private notes or the host's dashboard unless
> the product has decided they are public. Update this file in the same change that invalidates it.

## 1. Hosting

| Surface | What it is | Host | Project / service | Deployed from |
| --- | --- | --- | --- | --- |
| Web | `<WEB_STACK>` | `<HOST>` | `<PROJECT>` | `<BRANCH>` after required checks |
| API | `<API_STACK>` | `<HOST>` | `<PROJECT>` | `<BRANCH>` after required checks |
| Database | `<ENGINE> <MAJOR_VERSION>` | `<DB_HOST>` | `<DB_PROJECT>` | migrations only |
| Mail / storage / other | `<SERVICE>` | `<PROVIDER>` | `<ACCOUNT_OWNER>` | n/a |

Describe the origin layout in a few lines: one origin or sibling domains, where cookies are valid,
what the browser may call. State which service is allowed to hold which kind of variable (for
example: the web project never holds a database URL or a provider key).

## 2. Environment variables

One table per surface. **Values are never written here.** Keep it in step with the validation
schema, the example env file and the build configuration (`standards/api.md` section 4).

### 2.1 `<SURFACE_NAME>`

| Variable | Public to the browser? | Where it is set | What breaks without it | Production rule |
| --- | --- | --- | --- | --- |
| `<VAR_NAME>` | no | `<HOST>` project settings, production scope | `<boot refuses / feature X off / sign-in fails>` | `<required / must not contain localhost / must be unset>` |

Repeat 2.x for each surface (web, API, CI, local development). For CI, say whether each is a
secret or a repository variable.

Rules that always hold:

- A variable exposed to the browser is public by definition; nothing secret has that prefix.
- The runtime mode (`NODE_ENV` or equivalent) must match the deployment environment.
- Rotating a secret: `<who rotates, where, what redeploys>`.
- Never read an environment value back out of the host to look at it; compare names only.

## 3. How production is reached

- **Only a green pull request.** `<BRANCH>` is protected: required checks are `<CHECK_NAMES>`,
  reviews `<COUNT>`, direct pushes `<disabled>`. Only the owner changes these settings.
- Only `<BRANCH>` deploys. Previews: `<none / describe>`, and what cannot work on them
  (origins, cookies).
- Agents never deploy by hand and never write to production (`security-invariants.md` section 10).
- Dependency updates: `<policy; which merge themselves, which wait for a person>`.

## 4. What each deploy does

Write the real order of steps, for example:

```
1. install, build, type-check, <preflight checks>
2. apply pending migrations  (the direct database endpoint, not the pooler)
3. publish the new version
```

- A failure at step 1 stops the deploy before it touches the database. Say what step 1 checks
  that a local run cannot (module-system rules, environment validation).
- **Migrations run against production during the deploy** with `<no staging / a staging at X>`.
  They are reviewed as production changes (`standards/data.md`); the old version of the app keeps
  serving against the new schema until the new one is up.
- If two deploys can run back to back, say what stops the second from running its migration under
  the wrong build.

## 5. Post-deploy smoke check

A script (`<PATH>`) asks what a person would, signs in to nothing, writes nothing and holds no
secret:

- both surfaces answer; the web reaches the API through its proxy;
- every public page is there; sitemap and robots answer;
- **the doors that must be shut are shut** (a stranger asking for private data, the admin area or
  an unsigned webhook gets the denial, not the data).

It runs after every production deploy and `<hourly / on a schedule>`. Failure handling:
`<retries; opens a labelled issue; closes on the first good answer>`. Who watches: `<ALERT_ROUTE>`.

## 6. Rollback

- **Rollback is the owner's act**, never a machine's and never an agent's: promote the previous
  deployment from `<HOST>`'s dashboard.
- A migration is **not** undone by a rollback. Before every merge the migration reviewer answers:
  does the previous version survive the new schema? If not, it is said in the pull request.
- Data accidents use the database host's point-in-time restore: window `<LENGTH>` (read it in the
  console and write it here), procedure `<LINK_OR_STEPS>`. Last time the restore was rehearsed:
  `<DATE or never>`.
- Known gaps: `<list: no preview environment, no staging, no restore script, ...>`.

## 7. Go-live checklist

Tick each box with a date and who did it; do not delete a line that was skipped, say why.

- [ ] Domain and TLS: `<DOMAIN>` points at the surfaces; origins, cookie domain and auth base URL updated.
- [ ] Every variable in section 2 is set in production; the process boots with strict validation.
- [ ] Migrations applied on an empty database and on a copy of realistic data.
- [ ] Reference data loaded by the reviewed route (`standards/data.md` section 7).
- [ ] Mail sends from the production sender; reset and confirmation links land on the right origin.
- [ ] Admin account created; second factor on; no default or shared credentials remain.
- [ ] Rate limits, secure cookies, docs endpoint off, no localhost origins.
- [ ] Secret scanning, push protection and dependency alerts on; branch protection set.
- [ ] Smoke check green after the first deploy; alert route confirmed by a forced failure.
- [ ] Backup / restore window known and written in section 6; destination decision recorded.
- [ ] Legal and privacy texts, processor list and data-protection decisions reviewed by the owner.
- [ ] Monitoring and error reporting scrub bodies, cookies, headers and addresses.
- [ ] `<PRODUCT_SPECIFIC_ITEM>`
