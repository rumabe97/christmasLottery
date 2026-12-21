# API standard

> **Purpose**: how a backend built from this seed is layered, validated, configured and
> documented, independent of the framework. Section 9 maps the vocabulary to common stacks.
> **Audience**: agents. **Committed**: yes. **Maintained by**: agents draft, owner approves.
>
> The non-negotiable security rules live in `../security-invariants.md`; this file is the
> structure that makes them easy to keep.

## 1. Layering

```
HTTP layer        routes, input validation, auth guards, status codes, wiring
   |
services          orchestration: calls domain, repositories, mail, queues, providers
   |
domain            business rules: pure functions, no framework, no I/O
   |
repositories      the only code that talks to the database
```

- **The HTTP layer is thin.** A handler takes the verified user, binds the validated body, calls
  one method on its own service and returns. If a handler contains a business rule, it is in the
  wrong file.
- **Business rules are framework-free** and live in a domain package that imports neither the web
  framework nor the database client. The test: if the logic needs the framework or an I/O
  provider, it is a service; if it does not, it is domain. Pure code is cheap to test
  exhaustively and impossible to bypass by rewiring.
- **Repositories do I/O and nothing else.** Every method that reads or writes owned data takes
  the owner id as its first parameter. No business rules in a repository; no repository calling
  a controller or service.
- **Only the repository layer imports the database client or ORM.** Enforce it with a lint rule
  or an import-boundary check, not a convention.
- Name collisions are a trap: if "controller" means an HTTP class in the web layer, call the
  application-service layer something else, or write the vocabulary down.
- Every module has the same parts under the same names, and creates only the ones it has.

## 2. Input and output at the edge

- **Every request body, query and path parameter is validated at the edge by a schema library**,
  and the handler receives the parsed value. An unvalidated body arrives as whatever was sent.
- **One schema per rule, shared with the client.** The input schema lives in the domain or
  entities package so a front-end form and the API use the same rule. Never spell a limit twice.
- Bind validation in one place (one decorator, one middleware, one dependency) so it cannot be
  attached to the wrong parameter, and so the published API description comes from the same
  schema.
- **Declare an output type per route** and export view types for clients. Responses are built by a
  presenter from the stored shape, never by returning a row; internal columns do not leak by
  default. Parse rows from the database through a schema so drift fails loudly.
- Unknown fields are stripped or rejected, never persisted.

## 3. Error model

- Errors have a **stable `code`** (machine-readable, switched on by clients), a status, and a
  `message` that may be reworded freely. Clients never match on message text.
- **One translation point** (global filter, error middleware, exception handler) turns domain
  errors into responses and anything unrecognised into a bare 500. Domain errors are typed
  (not found, conflict, validation, forbidden-as-404) and carry no internals.
- Denials follow the invariants: 404 for "not yours". Deliberate exceptions get a distinct code
  and a comment explaining why the caller may be told.
- Responses are `no-store` by default; opt in to caching per route, deliberately.

## 4. Environment variable checklist

A new variable is one change touching all of these, or it is not done:

1. **Validation schema**: type, default, and whether it is required in production. Boot fails
   with every problem listed and no values printed.
2. **Build configuration**: if the build or a migration step reads it, the build system's
   declared inputs include it, or a cached build will ignore a change.
3. **`.env.example`**: the inventory, with placeholders, comments and no real value.
4. **Deployment doc** (`../deployment.md`): per surface, where it is set and what breaks without
   it.
5. **Tests**: the harness sets what the suites need; no suite depends on a developer's shell.

Also: one place assembles the application, and every entry point (local server, serverless
handler, test harness) calls it. Configuration added to one entry point and forgotten in another
is a bug that exists in exactly one environment.

## 5. Idempotency and transactions

- **"One per X" is a constraint, not a check.** Read-then-insert races under concurrent requests;
  declare a UNIQUE constraint and insert with a conflict clause, returning nothing so the service
  can raise its own conflict error.
- **Multi-step writes are one transaction.** State plus its audit row commit together or not at
  all. Do not hold a transaction across a network call to a third party.
- Retried operations (mail, webhooks, jobs, client retries) are safe to repeat: use idempotency
  keys, conditional updates (`WHERE state = expected`) or claim-then-act statements.
- **Verify webhook signatures over the raw body** before parsing, and record processed event ids.
- A limit enforced inside a transaction uses the same resolved number the screen showed.

## 6. Background work

- Work that outlives the response must be told to the platform: on serverless hosts, a bare
  un-awaited promise is frozen when the response is sent. Use the host's wait-until mechanism or a
  real queue.
- Jobs are rows with a state (`queued`, `running`, `done`, `failed`), so progress is readable and
  a stuck job is visible rather than silent.
- Scheduled work goes through authenticated routes or a scheduler with a shared secret check,
  is idempotent, bounded in time and in number, and records each run.
- Tests wait for a condition with a deadline (see `testing.md`), never for a fixed sleep.

## 7. Health route

- A liveness route that answers without touching anything, and a readiness route that runs a
  trivial database query. Both are public and return no version, hostname or configuration.
- The deployment's post-deploy smoke check (see `../deployment.md`) uses them.

## 8. API description

- Where the framework can generate an OpenAPI description, annotate every route with its tag,
  operation summary and real response types, and treat that description as the API's
  documentation. Serve it only outside production, because it describes every endpoint to
  anyone who asks.
- Generated clients and shared view types come from it or from the shared schemas; never from a
  second hand-written copy.

## 9. How this maps

Mappings only where the facility is well known; otherwise check the official documentation.

| Concept | NestJS | Fastify / Express | Spring Boot | FastAPI / Django | Go | .NET |
| --- | --- | --- | --- | --- | --- | --- |
| Global deny-by-default auth | global guard | global hook / middleware | security filter chain, `anyRequest().authenticated()` | dependency on the router / DRF default permission classes | auth middleware on the root router | fallback authorization policy |
| Body validation | validation pipe + schema | Fastify: route JSON schema; Express: schema library in middleware | Bean Validation (`@Valid`) | Pydantic models / DRF serializers | check the docs (no standard in the stdlib) | model validation, `[ApiController]` |
| Single error translation | exception filter | Fastify error handler / Express error middleware | `@RestControllerAdvice` | exception handlers / DRF exception handler | check the docs | exception handling middleware, `ProblemDetails` |
| Health route | health module | plain route | Actuator health | plain route | plain handler | health checks middleware |
| OpenAPI | swagger module | Fastify swagger plugin; check docs for Express | springdoc (third party) | built in for FastAPI; Django needs a plugin | check the docs | built-in OpenAPI support in current versions |
| Background after response | check the platform's wait-until | same | async executor / queue | background tasks / task queue | goroutine only on a long-lived server | hosted service / queue |
