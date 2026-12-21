# Security invariants

> **Purpose**: the rules a product built from this seed may never break. Each one has the rule,
> the reason, and how a reviewer checks it in a diff. Changing one is a security regression, not a
> style choice, and needs the owner's decision recorded in `docs/decisions/`.
> **Audience**: agents (the reviewer reads this before every diff that touches who may see what).
> **Committed**: yes. **Maintained by**: agents draft, owner approves.
>
> Rules marked *(default)* are good defaults to adopt unless the product has a reason not to.
> Anything specific to one framework or database says so.

## 1. One process touches the database

- **Rule**: only the API process opens a database connection. Browsers, workers for other
  products, and front-end servers reach data through the API and nothing else.
- **Why**: with a single trusted caller, authorisation is one place in code. If a second client
  holds a connection string, every rule below has two homes and one of them will drift.
- **Check**: grep the front-end and shared packages for the database client and for connection
  variable names. A connection variable in a front-end project's environment is a finding.

## 2. The user id comes from the verified session

- **Rule**: the identity of the caller is read from the verified session, server-side. An id in a
  path, query string or body is an id the caller chose; never use one to scope a query.
- **Why**: otherwise every endpoint is one edited request away from somebody else's data.
- **Check**: for every new route, trace where the owner id comes from. A repository method that
  takes the owner id as its first parameter makes the omission visible in review.
- Roles and permissions come from the stored record, never from the request. Fields a client must
  never set (role, plan, owner id) are absent from the input schema.

## 3. Every user-scoped query filters by owner

- **Rule**: every query over a table that belongs to a person carries the owner condition,
  including updates and deletes. A query without it is a data leak, not a slow query.
- **Why**: there is no database policy behind the API to catch it (see section 1).
- **Check**: for each new query, read the `WHERE`. For each new user-owned table, check it
  references the user table with delete-cascade (so deleting an account deletes the data) and has
  an index on the owner column. If the database supports row-level policies, they can be a second
  lock, but never the only one.
- Any deliberate path into another person's data (support, a professional acting for a client) is
  one named function, consented, revocable and audited. Any other path is a finding.

## 4. Denials are 404, not 401 or 403

- **Rule**: a caller who may not see a resource gets the same answer as for one that does not
  exist: 404, with the same body and no timing difference worth measuring.
- **Why**: a distinct status confirms to exactly the wrong person that the thing exists.
- **Check**: guards, the exception filter and handlers all produce the same bytes. A test compares
  the denial with the not-found body. Exceptions are rare, explicit and documented: the caller
  owns the account and the only useful answer is what step they owe (for example a 409 with a
  stable code).

## 5. Deny by default, with explicit public routes

- **Rule**: authentication is a global guard. A route is open only with an explicit public marker
  and a comment saying why it may be. A forgotten decorator must produce a closed endpoint.
- **Why**: opting in to protection makes forgetting dangerous; opting out makes it safe.
- **Check**: new routes carry no public marker unless the diff explains it. Authorisation is
  re-read on every request, never cached beyond the request, so logout and account deletion take
  effect immediately.

## 6. Nothing internal reaches a response

- **Rule**: one exception-translation point maps known errors to stable codes and turns anything
  unrecognised into a bare 500. Driver messages, validation internals, stack traces, file paths
  and provider error text never leave the process.
- **Why**: they carry connection strings, schema shape and credentials.
- **Check**: no handler builds an error body from a caught exception's message. Scrub provider
  messages for configured secret values (by value, not only by pattern) before storing one where
  a user can read it back.

## 7. Never log what identifies or authenticates

- **Rule**: never log request bodies, cookies, authorization headers, email addresses, tokens or
  secrets. Log an allow-list of headers, never the whole object. Scrub tokens that live in URLs
  (reset, invite, verify links), in the request line, the referer and redirect locations.
- **Why**: logs are the most widely read, longest kept and least protected data a service makes.
- **Check**: the logger's redaction and header lists are code, with a test; a new route that puts
  a secret in its URL adds the scrub and its test in the same change. Audit rows carry closed
  words, never tokens, IPs or user agents.

## 8. Safety-critical rules are code, not prompts

- **Rule**: any rule whose violation harms a person is enforced by deterministic code on the
  output, on stable ids rather than free text. A model may be told the rule; it is never trusted
  with it.
- **Why**: a model that ignores an instruction once is a failure you cannot reproduce or test.
- **Check**: find the validator, find its call site on every path that produces or shows the
  thing, and find the test that scripts a misbehaving model and asserts nothing unsafe survives.

## 9. Sensitive data stays out of models and third parties

- **Rule**: data in a sensitive category (health, beliefs, anything the law gives special
  protection) reaches a model, an analytics tool or any third party only through a recorded
  decision that names the field, the recipient and the legal basis. Free text typed by a person
  is sensitive until proven otherwise.
- **Why**: once sent, it cannot be recalled, and the processor's terms decide what happens to it.
- **Check**: the module that calls a model imports nothing from the modules that hold sensitive
  data; a test feeds a profile full of sensitive words through prompt construction and fails if
  one comes out. Gate **output** that will be stored or shared, not only input: words come back.
  Also decide whether a provider may train on your data, and record it.

## 10. Production is read-only for agents

- **Rule**: an agent never writes to production. Reads use a read-only transaction or role,
  assert they are on production before printing, and never fall back to another database.
  Production changes arrive only through reviewed migrations and the deploy pipeline.
- **Why**: a probe that quietly reads the wrong database gives plausible, wrong answers, and a
  write cannot be taken back.
- **Check**: scripts name the production variable explicitly, check a fingerprint (a table only
  production has), and refuse to run otherwise. Test runs never point at hosted databases.

## 11. Secrets never in argv, transcripts or the repository

- **Rule**: secrets live in the host's secret store and local untracked env files. Never pass one
  on a command line (it appears in process lists and shell history), never print one, never
  commit one, never put one in a fixture. Variables prefixed for browser exposure are public by
  definition.
- **Why**: a public repository or a shared transcript is a leak you cannot recall; rotate on any
  doubt.
- **Check**: secret scanning and push protection on the repository, plus a local leak check that
  also greps for absolute home paths, personal names and real addresses. Tests use reserved
  domains (`.invalid`, `example.com`) for addresses.

## 12. Rate limiting

- **Rule**: every public route and every credential-checking route is rate limited, per address
  and per account where it matters (a per-IP limit alone does not stop a distributed guess).
  Waits grow but cap, and a throttled answer is byte-identical for an account that exists and one
  that does not.
- **Why**: it bounds guessing, enumeration, mail abuse and cost.
- **Check**: new public routes name their limit; the limiter fails open or closed deliberately, and
  says which in a comment.

## 13. Environment is validated at boot

- **Rule**: a schema validates the whole environment at start-up, prints every problem at once
  without echoing values, and refuses to boot. Production is stricter than development
  (no localhost origins, docs endpoints off, secure cookies). The deployment environment name and
  the runtime mode must agree, or production-only rules are silently skipped.
- **Check**: new variables appear in the schema, the example file and the deployment doc together
  (see `standards/api.md`).

## 14. Account security *(default)*

- **Second factor for administrators and any role that reaches other people's data**, enforced
  server-side on the next request, so turning it off closes existing sessions too.
- **Breached-password check** on set and change (a k-anonymity range lookup), failing open on
  timeout with a log line that carries neither password nor hash; length rules in one place, no
  composition rules.
- **Strict account linking**: never link a sign-in provider into an account whose address is
  unconfirmed, and a confirmation link must not sign anybody in (it proves the mailbox only).
- **Sign-up and reset reveal nothing** about whether an address has an account; every mail anyone
  can trigger for any address has a budget.
- A password change or reset ends every other session. Tokens are never kept in browser storage
  readable by scripts.
- **Check**: each rule has a test that drives it over HTTP on the real auth configuration.

## 15. Reviewer's closing question

For every rule the change touches, find the test that would fail if it broke. No such test is a
finding for whoever owns tests.
