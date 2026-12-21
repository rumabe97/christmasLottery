# Stack catalogue

> **Purpose**: the catalogue a kickoff skill reads to scaffold the surfaces an owner picks
> (web front end, API, mobile app, docs site, CLI, shared packages) inside a pnpm + Turborepo
> monorepo, always with each technology's official generator and official conventions.
> **Audience**: agents. **Committed**: yes. **Maintained by**: agents.
> Re-verify before relying on a command: generators change flags between releases. Lines
> starting `verify:` or `UNVERIFIED:` were not confirmed against the official docs when this
> file was written. No version numbers live here: resolve the latest stable at kickoff time
> with `pnpm view <pkg> version` (npm packages), `cargo search`/`go list -m -versions`/
> `pip index versions <pkg>`/`composer show -a <pkg>` or the registry page of the ecosystem.

## How to read an entry

- **Scaffold**: non-interactive form, run from the folder that should contain the new app.
  In a monorepo, generate into `apps/<name>` and then wire it into the workspace (scripts,
  `turbo.json` tasks, shared tsconfig/lint config).
- **Lint/format/test**: what the framework itself recommends, not what is fashionable.
- **Broken conventions**: rules the official docs state that real projects most often violate.
- Where two sources disagree, the framework's own docs win.

---

## 1. Web front ends

### Next.js (App Router)
- Docs: https://nextjs.org/docs
- Scaffold: `pnpm create next-app@latest apps/web --yes --use-pnpm --skip-install --disable-git`
  (flags verified in the create-next-app reference: `--yes` accepts saved preferences or
  defaults; also `--ts|--js`, `--tailwind`, `--eslint|--biome|--no-linter`, `--app`, `--src-dir`,
  `--import-alias`, `--empty`, `--example`). Check that the scaffold pins the package manager.
- Lint/format: `eslint-config-next` (ESLint) or Biome, both offered by the generator. Tests: docs
  guide lists Vitest, Jest, Playwright, Cypress (Vitest/Jest for units, Playwright for E2E).
- Dev: `pnpm dev`, default port 3000. Build: `pnpm build`. Test: whichever runner you add.
- Style/best practice: https://nextjs.org/docs/app/getting-started (Server and Client Components,
  Data fetching, Caching pages), https://nextjs.org/docs/app/guides
- Often broken:
  - Marking whole trees `"use client"` instead of pushing the boundary to the leaf.
  - Fetching in client components with effects instead of Server Components or server functions.
  - Missing `loading`/`error`/`not-found` files per route segment.
  - Using `<img>` and `<a>` instead of `next/image` and `next/link`; no `metadata`/`generateMetadata`.
  - Reading secrets without the `NEXT_PUBLIC_` rule in mind (only prefixed vars reach the browser).

### Nuxt
- Docs: https://nuxt.com/docs
- Scaffold: `pnpm create nuxt@latest apps/web --template minimal --packageManager pnpm --no-install --no-gitInit --no-modules`
  (flags verified in the `nuxi init` reference; the docs say without a terminal pass directory,
  `--template`, `--packageManager` explicitly).
- Lint/format: official ESLint module `@nuxt/eslint` (verify: https://eslint.nuxt.com). Tests:
  `@nuxt/test-utils` with Vitest (verify: https://nuxt.com/docs/getting-started/testing).
- Dev: `pnpm dev`, port 3000. Build: `pnpm build` (`pnpm generate` for static output).
- Style: https://nuxt.com/docs/guide/concepts/auto-imports, https://nuxt.com/docs/guide/directory-structure
- Often broken:
  - Using raw `fetch`/`axios` in setup instead of `useFetch`/`useAsyncData` (double fetch on hydration).
  - Putting server logic in components instead of `server/api` routes.
  - Mutating shared module-level state instead of `useState`.
  - Ignoring `runtimeConfig` for env access.
  - Leaving file-based routing conventions (`pages/`, `layouts/`) for hand-written routers.

### SvelteKit
- Docs: https://svelte.dev/docs/kit
- Scaffold: `pnpm dlx sv create apps/web --template minimal --types ts --no-add-ons --install pnpm`
  (flags verified in the `sv create` reference: `--template minimal|demo|library|addon`, `--types`/`--no-types`,
  `--add`, `--no-add-ons`, `--install <pm>`/`--no-install`). Add-ons later: `pnpm dlx sv add <addon>`
  (eslint, prettier, vitest, playwright, tailwindcss among them: verify list at https://svelte.dev/docs/cli/sv-add).
- Lint/format: `eslint-plugin-svelte` + Prettier; type check with `svelte-check`. Tests: Vitest + Playwright.
- Dev: `pnpm dev`, Vite port 5173. Build: `pnpm build`. Adapter choice (auto, static, node, vercel...) is mandatory for deploy.
- Style: https://svelte.dev/docs/kit/project-structure, https://svelte.dev/docs/kit/performance
- Often broken:
  - Loading data in components instead of `load` functions (breaks SSR and waterfalls).
  - Putting secrets or server-only imports in `+page.ts` instead of `+page.server.ts`/`$lib/server`.
  - Mutations through ad-hoc fetch instead of form actions/remote functions with progressive enhancement.
  - Shared mutable state on the server module scope (leaks between requests).

### Angular
- Docs: https://angular.dev
- Scaffold: `pnpm dlx @angular/cli new web --defaults --skip-git --package-manager pnpm --directory apps/web`
  (verified in the `ng new` reference: `--defaults`, `--interactive`, `--skip-git`, `--skip-install`,
  `--package-manager`, `--routing`, `--style`, `--ssr`, `--directory`, `--zoneless`).
- Lint/format/test: Angular's own style guide plus `angular-eslint` (verify: https://github.com/angular-eslint/angular-eslint);
  `ng test` is the built-in runner (check the generated builder; the docs list Vitest-based and Karma options).
- Dev: `ng serve`, port 4200. Build: `ng build`. Test: `ng test`.
- Style: https://angular.dev/style-guide
- Often broken:
  - Heavy logic in components instead of services; missing `OnPush`/signals for state.
  - Manual subscriptions without cleanup instead of `async` pipe/signals/`takeUntilDestroyed`.
  - Not using standalone components, lazy-loaded routes and `@defer` for large views.
  - File and symbol naming not following the official style guide (single concept per file).

### Astro
- Docs: https://docs.astro.build
- Scaffold: `pnpm create astro@latest apps/site --template minimal --yes --no-install --no-git`
  (verified in create-astro flags: `--template`, `--install/--no-install`, `--add`, `--git/--no-git`,
  `--yes|-y`, `--no`, `--dry-run`).
- Lint/format/test: `astro check` for types, Prettier with `prettier-plugin-astro`, ESLint `eslint-plugin-astro`
  (verify: https://docs.astro.build/en/guides/typescript/); tests with Vitest (verify: https://docs.astro.build/en/guides/testing/).
- Dev: `pnpm dev`, UNVERIFIED: port 4321. Build: `pnpm build`.
- Style: https://docs.astro.build/en/basics/project-structure/
- Often broken:
  - Hydrating everything (`client:load`) instead of the smallest island with `client:visible`/`client:idle`.
  - Using a framework component where a `.astro` component (zero JS) would do.
  - Skipping Content Collections schema validation for content.
  - Images as plain `<img>` instead of the `astro:assets` components.

### Vite + React SPA
- Docs: https://vite.dev/guide/ and https://react.dev
- Scaffold: `pnpm create vite@latest apps/web --template react-ts --no-interactive`
  (`--no-interactive` and the `react-ts` template are verified in the Vite guide).
- Lint/format/test: ESLint (generated config), Vitest (Vite's own test runner, https://vitest.dev/guide/), Playwright for E2E.
- Dev: `pnpm dev`, port 5173. Build: `pnpm build`; preview: `pnpm preview`.
- Style: https://react.dev/learn (Thinking in React, You Might Not Need an Effect, Rules of Hooks).
- Often broken:
  - `useEffect` for derived state or data fetching instead of computing during render or a data library.
  - Missing keys and unstable keys in lists; mutating state directly.
  - Components defined inside components.
  - A pure SPA for public, indexable pages (no SSR/static output): prefer a framework below for SEO.

### React Router framework mode (successor of Remix)
- Docs: https://reactrouter.com/start/framework/installation
- Scaffold: `pnpm dlx create-react-router@latest apps/web` (verified; flags for non-interactive use:
  verify with `--help`, https://reactrouter.com/start/framework/installation).
- Lint/format/test: ESLint + Prettier, Vitest (verify: https://reactrouter.com/start/framework/testing); `react-router typecheck` generates route types.
- Dev: `pnpm dev`, port 5173. Build: `pnpm build` (`react-router build`).
- Style: https://reactrouter.com/explanation/type-safety
- Often broken:
  - Fetching in effects instead of route `loader`/`action` functions.
  - Not using `<Form>`/fetchers (losing progressive enhancement and revalidation).
  - Ignoring the `.server`/`.client` module conventions for server-only code.
  - Missing `ErrorBoundary` per route.

---

## 2. APIs

### NestJS
- Docs: https://docs.nestjs.com
- Scaffold: `pnpm dlx @nestjs/cli new apps/api --skip-git --package-manager pnpm`
  (verified; the docs state that without a terminal the CLI asks nothing and uses defaults, and that new projects are strict-mode TypeScript).
- Lint/format/test: ESLint + Prettier; Jest by default with Supertest for e2e (verify the generated runner: https://docs.nestjs.com/fundamentals/testing).
- Dev: `pnpm start:dev`, port 3000. Build: `pnpm build`. Test: `pnpm test`, `pnpm test:e2e`.
- Style: https://docs.nestjs.com/techniques/validation, https://docs.nestjs.com/security/authentication
- Often broken:
  - Logic in controllers instead of providers; circular module imports.
  - No global `ValidationPipe` with `whitelist`; DTOs without `class-validator` decorators.
  - Reading `process.env` directly instead of `ConfigModule`.
  - Not using exception filters/guards/interceptors for cross-cutting concerns.
  - Missing `enableShutdownHooks()` when connections need closing.

### Fastify
- Docs: https://fastify.dev/docs/latest/
- Scaffold: no generator in the Getting Started guide, which installs with `pnpm add fastify`. verify: https://fastify.dev/docs/latest/Guides/Getting-Started/ (a `fastify-cli generate` exists, UNVERIFIED flags).
- Lint/format/test: built-in `node:test` runner via `fastify.inject()` (verify: https://fastify.dev/docs/latest/Guides/Testing/); lint with ESLint (`neostandard` is the project's own config, UNVERIFIED).
- Dev: guide examples listen on port 3000; run with `node --watch`. Build: `tsc` if TypeScript.
- Style: https://fastify.dev/docs/latest/Guides/Recommendations/ and https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/
- Often broken:
  - Skipping JSON Schema for validation and serialisation (loses speed and safety).
  - Not wrapping features in encapsulated plugins (`fastify-plugin` only when sharing is intended).
  - Mixing `async` handlers with the `done` callback style.
  - Binding to localhost only in containers (`host: '0.0.0.0'` is needed there, the guide says so).

### Hono
- Docs: https://hono.dev
- Scaffold: `pnpm create hono@latest apps/api --template cloudflare-workers --install --pm pnpm`
  (flags verified from the create-hono README: `-t/--template`, `-i/--install`, `-p/--pm`; the template list differs per runtime: bun, deno, nodejs, cloudflare-workers, vercel, ...).
- Lint/format/test: Vitest; tests call `app.request()` (verified in the testing guide, which pairs Workers with `@cloudflare/vitest-plugin`).
- Dev: `pnpm dev`; the Workers template serves on port 8787; other templates differ. Build: template-specific.
- Style: https://hono.dev/docs/guides/best-practices
- Often broken:
  - Controller classes instead of handlers written inline so types infer path params.
  - Not using `app.route()` to compose sub-apps.
  - Skipping the validator middleware (`zod` validator) at the boundary.
  - Exporting the app without its type for the typed RPC client.

### Express
- Docs: https://expressjs.com
- Scaffold: generator `npx express-generator` exists (verified: `express --view=pug myapp`) but it is a legacy template. For TypeScript prefer a hand-built minimal app. verify: https://expressjs.com/en/starter/hello-world.html
- Lint/format/test: no official runner; common choice is Vitest/Jest + Supertest (UNVERIFIED as official).
- Dev: port 3000 in the docs. Build/test: per project.
- Style: https://expressjs.com/en/advanced/best-practice-security.html and https://expressjs.com/en/advanced/best-practice-performance.html
- Often broken:
  - Running without Helmet-style hardening, with default `x-powered-by`, in production.
  - Synchronous work in handlers; no `NODE_ENV=production`.
  - No centralised error-handling middleware (four-argument signature).
  - Not handling async errors in handlers (rejections must reach `next`).

### Spring Boot (Java/Kotlin)
- Docs: https://docs.spring.io/spring-boot/
- Scaffold: Spring Initializr HTTP API, e.g. `curl -G https://start.spring.io/starter.zip -d type=gradle-project -d language=java -d dependencies=web -d baseDir=api -o api.zip && unzip api.zip -d apps` (verified shape: the Initializr reference shows `curl -G .../starter.zip -d dependencies=...`; parameter names `type`, `language`, `dependencies`, `baseDir`: verify at https://docs.spring.io/initializr/docs/current/reference/html/). Use `-d language=kotlin` for Kotlin.
- Lint/format/test: JUnit 5 + Spring Boot Test via `spring-boot-starter-test`; format with Spotless or Checkstyle (verify: https://docs.spring.io/spring-boot/how-to/index.html).
- Dev: `./gradlew bootRun` (or `./mvnw spring-boot:run`), UNVERIFIED: port 8080. Build: `./gradlew build`. Test: `./gradlew test`.
- Style: https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html
- Often broken:
  - Main class in the default package or above the feature packages (component scan fails).
  - Field injection instead of constructor injection.
  - Secrets in `application.properties`; no profiles per environment.
  - Exposing entities directly instead of DTOs; open-in-view left on by accident.

### FastAPI
- Docs: https://fastapi.tiangolo.com
- Scaffold: install `fastapi[standard]` with `uv` or pip, create `main.py` as in the first-steps tutorial. verify: https://fastapi.tiangolo.com/tutorial/first-steps/ (a `fastapi new` command may exist, UNVERIFIED).
- Lint/format/test: Ruff (lint+format), pytest with `TestClient` (verify: https://fastapi.tiangolo.com/tutorial/testing/).
- Dev: `fastapi dev` (verified), port 8000. Prod: `fastapi run` (verified).
- Style: https://fastapi.tiangolo.com/tutorial/bigger-applications/
- Often broken:
  - Blocking calls inside `async def` endpoints (use `def` or an executor).
  - One flat file instead of routers per feature (`APIRouter`).
  - Skipping response models, leaking internal fields.
  - Not using dependency injection (`Depends`) for DB sessions and auth.

### Django
- Docs: https://docs.djangoproject.com
- Scaffold: `django-admin startproject config apps/api` (verified shape in tutorial 1: `django-admin startproject mysite djangotutorial`; a trailing directory argument creates in place).
- Lint/format/test: built-in test runner `python manage.py test`; Ruff for lint/format (not Django-official).
- Dev: `python manage.py runserver`, port 8000 (verified). Build: `python manage.py check --deploy` before release.
- Style: https://docs.djangoproject.com/en/stable/internals/contributing/writing-code/coding-style/
- Often broken:
  - Editing applied migrations; skipping `makemigrations --check` in CI.
  - `DEBUG=True` or default `SECRET_KEY` in production.
  - N+1 queries (no `select_related`/`prefetch_related`).
  - Business logic in views instead of models/services.

### Go (net/http or chi)
- Docs: https://go.dev/doc/ and https://pkg.go.dev/net/http; chi: https://github.com/go-chi/chi
- Scaffold: `go mod init <module> && go get github.com/go-chi/chi/v5` (chi optional; recent Go releases' `net/http` pattern routing covers many APIs, verify at https://go.dev/blog/routing-enhancements). No generator.
- Lint/format/test: `gofmt`/`go vet` (built in), `go test ./...`; `golangci-lint` is the community standard (UNVERIFIED as official).
- Dev: `go run ./cmd/api`, port chosen by your code. Build: `go build ./...`.
- Style: https://go.dev/doc/effective_go and https://go.dev/wiki/CodeReviewComments
- Often broken:
  - Ignoring returned errors; wrapping without `%w`.
  - Passing no `context.Context` through handlers and DB calls.
  - Goroutines without a lifetime owner; unbounded concurrency.
  - Packages named `util`/`common`; package-level mutable globals.

### ASP.NET Core
- Docs: https://learn.microsoft.com/aspnet/core
- Scaffold: `dotnet new webapi -o apps/api` (verified in the minimal API tutorial; `-o|--output` is verified in the `dotnet new` reference). Use `--use-controllers` for controller style (UNVERIFIED flag).
- Lint/format/test: `dotnet format`, built-in analyzers; xUnit via `dotnet new xunit` + `dotnet test` (verify: https://learn.microsoft.com/dotnet/core/testing/).
- Dev: `dotnet run` or `dotnet watch`; ports are random per project, read `Properties/launchSettings.json` (the tutorial shows http://localhost:5090 as an example). Build: `dotnet build`.
- Style: https://learn.microsoft.com/dotnet/csharp/fundamentals/coding-style/identifier-names and https://learn.microsoft.com/aspnet/core/fundamentals/best-practices
- Often broken:
  - Blocking on async (`.Result`, `.Wait()`); missing `CancellationToken`.
  - Registering services with the wrong lifetime (singleton capturing scoped).
  - Reading config via static strings instead of the options pattern.
  - Returning EF entities from endpoints.

### Laravel
- Docs: https://laravel.com/docs
- Scaffold: `laravel new apps/api` after installing the installer (verified: `laravel new example-app`). Non-interactive flags: verify with `laravel new --help` and https://laravel.com/docs/installation.
- Lint/format/test: Laravel Pint (official formatter, verify: https://laravel.com/docs/pint); Pest or PHPUnit (`php artisan test`).
- Dev: `composer run dev` (verified), port 8000 (verified). Build: `npm run build` for assets.
- Style: https://laravel.com/docs/contributions#coding-style
- Often broken:
  - Queries in controllers/Blade instead of models/actions; N+1 (no `with()`).
  - Skipping Form Requests for validation; mass-assignment without `$fillable`.
  - `env()` outside config files (breaks when config is cached).
  - Committing `.env`; `APP_DEBUG=true` in production.

---

## 3. Mobile

Platform rules live in `docs/reference/standards/mobile.md`.

### Expo / React Native
- Docs: https://docs.expo.dev ; React Native: https://reactnative.dev
- Scaffold: `pnpm create expo-app apps/mobile` (verified; `--template` verified; Expo's guidance is to start from the default template). Non-interactive extras (`--no-install`, `--yes`): verify with `--help`, https://docs.expo.dev/more/create-expo/.
- Lint/format/test: `npx expo lint` (ESLint with Expo's config, verify: https://docs.expo.dev/guides/using-eslint/); `jest-expo` for tests (verify: https://docs.expo.dev/develop/unit-testing/); `npx expo-doctor` checks dependency fit.
- Dev: `npx expo start`, port 8081 (verified); `--android` / `--ios` open a device (verify flags: https://docs.expo.dev/more/expo-cli/). Build: EAS Build (`eas build`, verify: https://docs.expo.dev/build/introduction/).
- Style: https://docs.expo.dev/router/introduction/ , https://reactnative.dev/docs/performance
- Often broken:
  - Installing native libraries with the package manager instead of `npx expo install` (version mismatch).
  - Keeping a monorepo with several React/RN copies (hoisting; verify: https://docs.expo.dev/guides/monorepos/).
  - `ScrollView` + `map` for long lists instead of `FlatList`/`FlashList`.
  - Secrets in `app.json`/`EXPO_PUBLIC_*` (these ship in the bundle).
  - Skipping the file-based Expo Router layout conventions.

### Flutter
- Docs: https://docs.flutter.dev
- Scaffold: `flutter create apps/mobile` (verified command; `--org`, `--platforms`, `--empty`, `--project-name`: verify at https://docs.flutter.dev/reference/flutter-cli).
- Lint/format/test: `flutter analyze` (uses `flutter_lints`), `dart format .`, `flutter test` (all verified in the CLI reference).
- Dev: `flutter run -d <device>` (list with `flutter devices`; `flutter emulators --launch <id>`). Build: `flutter build <target>` (verified).
- Style: https://dart.dev/effective-dart and https://docs.flutter.dev/perf/best-practices
- Often broken:
  - Giant `build` methods; no `const` constructors.
  - `setState` for app-wide state instead of the documented state-management approaches.
  - Doing I/O or heavy parsing on the UI isolate.
  - Not disposing controllers/streams.

### Native Android (Kotlin + Jetpack Compose)
- Docs: https://developer.android.com/compose
- Scaffold: created with Android Studio's "Empty Activity" template; there is no official non-interactive CLI generator. verify: https://developer.android.com/studio/projects/create-project
- Lint/format/test: Android Lint (`./gradlew lint`), ktlint/Spotless (community), JUnit and Compose UI tests (`./gradlew test`, `./gradlew connectedAndroidTest`).
- Dev/build: `./gradlew assembleDebug`, `./gradlew installDebug`.
- Style: https://developer.android.com/kotlin/style-guide and https://developer.android.com/topic/architecture
- Often broken:
  - State hoisting ignored; ViewModel logic inside composables.
  - Unstable lambdas/params causing recomposition; no `key` in lazy lists.
  - Hard-coded strings/dp instead of resources and theme tokens.

### Native iOS (SwiftUI)
- Docs: https://developer.apple.com/documentation/swiftui
- Scaffold: Xcode "App" template; no official non-interactive generator. verify: https://developer.apple.com/documentation/xcode/creating-an-xcode-project-for-an-app. macOS only.
- Lint/format/test: `swift-format` (Apple, verify: https://github.com/swiftlang/swift-format), XCTest/Swift Testing via `xcodebuild test` (verify: https://developer.apple.com/documentation/xcode/testing).
- Dev/build: `xcodebuild -scheme <scheme> -destination '<destination>' build` (verify exact destination syntax).
- Style: https://www.swift.org/documentation/api-design-guidelines/ and https://developer.apple.com/design/human-interface-guidelines
- Often broken:
  - Heavy work in `body`; wrong property wrappers for ownership.
  - Ignoring Dynamic Type and accessibility labels.
  - Force unwraps and `try!` in shipping code.

### Kotlin Multiplatform / Compose Multiplatform
- Docs: https://kotlinlang.org/docs/multiplatform/
- Scaffold: the official wizard at https://kmp.jetbrains.com (web UI; no non-interactive CLI verified). verify: https://kotlinlang.org/docs/multiplatform/multiplatform-create-first-app.html
- Lint/format/test: Gradle `check`, `allTests`; Kotlin official style via ktlint/Spotless (community). Run Android with `./gradlew :composeApp:installDebug`, UNVERIFIED module name.
- Style: https://kotlinlang.org/docs/coding-conventions.html
- Often broken:
  - Platform code leaking into common source sets instead of `expect`/`actual` or interfaces.
  - iOS targets declared on Linux hosts (they only build on macOS).

### Ionic / Capacitor
- Docs: https://capacitorjs.com/docs and https://ionicframework.com/docs
- Scaffold: `npm init @capacitor/app@latest` (verified, interactive); to wrap an existing web app: `pnpm add -D @capacitor/cli && pnpm add @capacitor/core && npx cap init`, then `npx cap add android` / `npx cap add ios` and `npx cap sync` (all verified in getting started). `ionic start` for the Ionic layer (verified name; flags: verify https://ionicframework.com/docs/cli/commands/start).
- Lint/format/test: those of the web framework inside; native builds through Android Studio/Xcode.
- Dev: web dev server, then `npx cap run android|ios` (verify: https://capacitorjs.com/docs/cli/commands/run).
- Often broken:
  - Forgetting `cap sync` after web build or plugin install.
  - Committing generated native folders inconsistently; not choosing one policy.
  - Using browser storage for tokens instead of a secure-storage plugin.

---

## 4. Databases and data access

### Engines
- PostgreSQL (https://www.postgresql.org/docs/): default relational choice. Local for tests: container (`postgres` image through Testcontainers, `PostgreSqlContainer` verified in its docs: https://node.testcontainers.org/modules/postgresql/) or embedded PGlite (https://pglite.dev, WASM Postgres for Node/browser).
- MySQL/MariaDB (https://dev.mysql.com/doc/ , https://mariadb.com/kb/en/): choose when the host or team mandates it. Local: container image via Testcontainers.
- SQLite/libSQL (https://www.sqlite.org/docs.html , https://docs.turso.tech): embedded, ideal for CLIs, small apps and tests; libSQL adds a hosted/replicated server. Local: file or `:memory:`.
- MongoDB (https://www.mongodb.com/docs/): document model. Local: container, or `mongodb-memory-server` (community).
- Redis (https://redis.io/docs/): cache, queues, rate limits. Local: container.

### Access layers
- Drizzle ORM: https://orm.drizzle.team ; `drizzle.config.ts` + `drizzle-kit generate|migrate` (verify exact subcommands there). TypeScript-first, SQL-like.
- Prisma: https://www.prisma.io/docs ; schema file, `prisma migrate dev` / `prisma generate` (verify against the quickstart for your datasource).
- TypeORM: https://typeorm.io ; decorator entities; NestJS' documented default. Do not use `synchronize: true` outside throwaway dev.
- SQLAlchemy + Alembic: https://docs.sqlalchemy.org , https://alembic.sqlalchemy.org ; Python standard pair, `alembic revision --autogenerate`, `alembic upgrade head`.
- JPA + Flyway: https://docs.spring.io/spring-data/jpa/reference/ , https://documentation.red-gate.com/flyway ; Spring Boot runs Flyway migrations at start when on the classpath.
- EF Core: https://learn.microsoft.com/ef/core/ ; `dotnet ef migrations add`, `dotnet ef database update` (verify the tool is installed: `dotnet tool`).
- Often broken (all of them): editing an applied migration instead of adding one; running schema auto-sync in production; tests that share the dev/hosted database; connection strings in source; no migration check in CI.

### Hosted options with a free tier (verify limits on each pricing page before relying on them)
- Neon (Postgres, https://neon.com/docs): free plan with a monthly compute allowance (the plans page shows compute-hours per project); branching. Tests: never point at it, use a container or PGlite.
- Supabase (Postgres + auth + storage, https://supabase.com/docs): free plan exists; projects can be paused on inactivity (UNVERIFIED, check pricing page). Local: `supabase start` runs the stack in containers (verify: https://supabase.com/docs/guides/local-development).
- PlanetScale (MySQL/Postgres, https://planetscale.com/docs): UNVERIFIED whether any free tier exists today; check the pricing page.
- Turso (libSQL, https://docs.turso.tech): free start stated on the pricing page ("Start for free"); limits at https://turso.tech/pricing. Local: libSQL file or `turso dev` (verify).
- MongoDB Atlas (https://www.mongodb.com/docs/atlas/): free cluster tier; verify limits. Local: container.
- Upstash (Redis, https://upstash.com/docs): free plan with usage caps; verify. Local: plain Redis container.
- Rule: hosted databases are for dev/preview/production only. Test suites run against a throwaway local database, selected by an environment variable that the test runner sets, with a guard that refuses to run when the URL host is not local.

---

## 5. Authentication

- Better Auth (https://www.better-auth.com/docs): TypeScript, framework-agnostic, self-hosted in your own database; `npx auth@latest migrate` and a generate command exist (verified on the installation page). Fits TS monorepos wanting data ownership.
- Auth.js (https://authjs.dev): OAuth/session library centred on Next.js and other JS frameworks; fits when only social/email sign-in is needed. verify project status on its site.
- Clerk (https://clerk.com/docs): hosted, drop-in components; fits fastest start, accepts vendor lock-in and per-user pricing.
- Supabase Auth (https://supabase.com/docs/guides/auth): fits when Supabase is already the database; row-level security ties to the user id.
- Firebase Auth (https://firebase.google.com/docs/auth): fits mobile-first apps already on Firebase; strong native SDKs.
- Keycloak (https://www.keycloak.org/documentation): self-hosted identity provider (OIDC/SAML); fits enterprise/SSO and multi-app estates; you run it.
- Spring Security (https://docs.spring.io/spring-security/reference/): fits Spring Boot APIs; the standard there.
- Often broken: tokens in `localStorage`; no CSRF consideration for cookie sessions; authorisation checked only in the UI; secrets in client bundles; skipping rate limits on sign-in.

---

## 6. Docs and CLI

### Astro Starlight
- Docs: https://starlight.astro.build
- Scaffold: `pnpm create astro@latest apps/docs --template starlight --yes --no-install --no-git` (the `--template starlight` form is verified in its getting-started page; combine with the verified create-astro flags).
- Dev: `pnpm dev`; build: `pnpm build`. Static output, built-in search, i18n, accessibility defaults.
- Often broken: editing the sidebar by hand instead of autogenerating from directories; missing frontmatter `title`/`description`; no `site` for canonical URLs and sitemap.

### Docusaurus
- Docs: https://docusaurus.io/docs
- Scaffold: `npx create-docusaurus@latest apps/docs classic --typescript` (verified; run `--help` for non-interactive extras).
- Dev: `pnpm start` (UNVERIFIED: port 3000); build: `pnpm build`. React-based, versioned docs, blog.
- Often broken: not setting `url` and `baseUrl`; broken-link policy left at "warn".

### VitePress
- Docs: https://vitepress.dev
- Scaffold: `pnpm dlx vitepress init` (verified, interactive wizard; no non-interactive flags verified). Scripts `docs:dev`, `docs:build` (verified in its getting-started output).
- Dev port: UNVERIFIED (Vite default 5173). Vue-based, minimal, fast.
- Often broken: missing `base` for sub-path hosting; unmaintained sidebar config.

### Commander (Node CLI)
- Docs: https://github.com/tj/commander.js ; install `pnpm add commander`. No generator: hand-write a `bin` entry. Test with Vitest by invoking the parser with argv.
- Often broken: `process.exit()` inside commands (kills output flushing and tests); no `--help` text; no non-zero exit codes on failure; no `bin` mapping in `package.json`.

### oclif (Node CLI framework)
- Docs: https://oclif.io/docs/introduction
- Scaffold: `npx oclif generate mynewcli` (verified; interactive prompts, check `--help` for flags); add commands with `oclif generate command foo:bar` (verified).
- Test: Mocha with `@oclif/test` by default (verify: https://oclif.io/docs/testing).
- Often broken: not using flag/arg definitions (hand-parsing argv); skipping `oclif manifest`/README generation.

---

## 7. Hosting

- Vercel (https://vercel.com/docs): best fit for Next.js and static/serverless front ends. The Hobby plan is for personal use; read the fair-use page (https://vercel.com/docs/limits/fair-use-guidelines) before putting commercial traffic on it.
- Netlify (https://docs.netlify.com): static sites and functions, good for Astro/SvelteKit/Nuxt static output; the plan model is credit-based (verify current limits on its billing page).
- Cloudflare (https://developers.cloudflare.com): Workers/Pages, edge runtime, strong free tier ("Workers Free" exists per the limits page; request and CPU caps apply, verify). Scaffold: `pnpm create cloudflare@latest` (verified), local dev `wrangler dev` on port 8787 (verified). Node-only APIs may be missing.
- Fly.io (https://fly.io/docs): containers close to users; `fly launch` creates the app and a Dockerfile if needed (verified); good for long-running APIs and databases. verify free allowance on its pricing page.
- Railway (https://docs.railway.com): simple container/DB hosting; the Free plan is $0 with $5 monthly usage, no card, services sleep when idle (verified on its free-trial page).
- Render (https://render.com/docs): free web services spin down after 15 minutes idle and take about a minute to wake; free-instance local filesystem is lost on spin-down/redeploy (verified on the free page); static sites are free.
- VPS with Docker (any provider): full control and flat cost; you own patching, backups, TLS and monitoring. Use Docker Compose and a reverse proxy; fits when always-on services or databases are needed.

---

## 8. Recommended defaults when the owner has no preference

Biased to official support, static-first SEO, accessibility, low hosting cost, TypeScript end to end.

- Public site and marketing/docs: **Astro** (and **Starlight** for docs): official generator, zero JS by default, static output, free static hosting.
- Application front end needing server rendering: **Next.js App Router** (official generator, first-class on Vercel, mature accessibility lint rules); choose **SvelteKit** if the owner prefers a lighter runtime.
- API: **NestJS** for a structured TypeScript backend (official CLI, DI, validation, testing built in); **Hono** for a small edge-friendly API.
- Database: **PostgreSQL** with **Drizzle** (TypeScript-first, SQL migrations) on **Neon** free for hosting; tests on a local container or PGlite, never the hosted one.
- Auth: **Better Auth** (data stays in your database, TypeScript, no per-user fee).
- Mobile: **Expo / React Native** (TypeScript end to end, official generator, shares code with a TS monorepo); **Flutter** only when the owner wants a non-JS stack.
- CLI: **Commander** for small tools, **oclif** when the CLI needs plugins and generated docs.
- Hosting: **Vercel** or **Cloudflare** for web (static-first, free tiers; check the commercial-use terms), **Fly.io** or a **VPS with Docker** when the API must stay awake.
- Monorepo glue: pnpm workspaces + Turborepo, shared `tsconfig`, lint config and a typed API client package.
