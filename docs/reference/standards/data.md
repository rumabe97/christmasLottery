# Data standard

> **Purpose**: how schema, migrations, reference data and database environments are handled, so a
> deploy that changes the database cannot lose data or break the version still serving.
> **Audience**: agents (a migration reviewer reads this before every schema change).
> **Committed**: yes. **Maintained by**: agents draft, owner approves.
>
> The rules are ORM-neutral. Notes that apply to one database or tool say so; section 10 maps the
> vocabulary to common tools.

## 1. Schema lives in code

- The schema is declared in the repository, one file per table, and the database is a product of
  migrations. Nobody changes a shared database by hand.
- Naming is fixed once: plural snake_case tables, one convention for columns, enums and shared
  column groups in their own files.
- **User-owned tables** use one helper that gives the id, an owner foreign key with
  `ON DELETE CASCADE`, timestamps and an index on the owner column. The cascade is what makes
  account deletion real. A table with one row per user gets a UNIQUE constraint on the owner,
  because upserts need a unique target.
- **"One per X" is a constraint** (see `api.md` section 5), never a check before an insert.
- **Snapshot what history must preserve.** A record of something that happened stores its own
  values rather than recomputing from a row that may later be corrected.
- Localised or user-facing text is not a column on the thing it names when more than one language
  exists; key it by `(id, locale)` with a defined fallback order.
- A value list duplicated between code and a database enum has a test asserting the two are
  identical, and is only ever appended to.

## 2. Migrations are generated and immutable

- **Generate, do not hand-write.** The tool diffs the schema against its last snapshot; a
  hand-written migration with no snapshot makes the next diff wrong, and the tool will start
  asking whether a column is a rename. Do not answer that prompt: repair the snapshot chain.
- **Never edit a migration after it has merged**; production has run it as it was. Changes go in a
  new migration. A check script in CI refuses an edited or deleted merged migration, a journal
  that does not match the files, and (with a drift flag) a schema change with no migration.
- **The one allowed hand edit** is a data step the tool cannot emit (see section 4), added
  between the generated statements and marked as hand-added.
- **One owner for migration numbers.** Numbers are assigned by a single agent or person, so two
  branches never claim the same one. Journal timestamps must be later than the last applied
  migration: some runners silently skip a file whose timestamp is not newer, so re-stamp at merge.

## 3. Destructive statements need a reviewed marker

- A statement that can destroy data or fail on existing rows (drop table or column, truncate,
  type change, rename, drop constraint, `NOT NULL` without a default, delete without `WHERE`)
  is refused by CI unless the file carries a comment such as
  `-- reviewed-destructive: <where the data goes and why it is safe on the rows already there>`.
- The marker is a sentence a person wrote, not a formality; the reviewer reads it against the
  statements. A marker that does not say where the data went is a blocker.

## 4. Expand, then contract

The API that was running keeps serving, against the migrated schema, until the new one is up.
So a migration must be safe for **both** versions.

- **Add** first: a new column is nullable or has a default; a new constraint holds for existing
  rows; a new table is unused by the old code.
- **Never drop or rename in the release that stops using it.** Release N stops reading and
  writing the column; release N+1 drops it. Some ORMs name every declared column in every
  query, so even a column the old code does not need breaks it if it disappears.
- Merge release N+1 only when release N's deployment is live, not merely merged.
- **Moving data**: back-fill before you drop. Write the `INSERT ... SELECT` or `UPDATE` between
  the create and the drop.
- **Removing an enum value** is a rebuild of the type (PostgreSQL has no drop-value); it is safe
  once the previous release can no longer write that value. Adding an enum value and using it in
  the same transaction fails on PostgreSQL.

## 5. Locks and backfills

- On a table that has rows, think about: an index built without the concurrent option, a
  `NOT NULL` or foreign key validated in one step, and anything that rewrites the table. Say when
  it starts to matter, not only whether it matters today.
- Check how your runner wraps migrations. Some run every pending file in one transaction, so a
  lock taken early is held to the end and splitting a backfill into a second file does not
  shorten it. Shortening takes two deploys: DDL first, backfill after.
- Backfills are bounded and idempotent. A long one is a job, not a migration.

## 6. The undo plan

- Every migration answers: **if this deploy is rolled back, does the previous API still work on
  the new schema?** If not, say so in the pull request. It decides whether to ship on a Friday.
- Rolling back a deploy does not undo a migration. The way back is a new forward migration, or
  the host's point-in-time restore for a data accident (a restore creates a new branch or
  instance; check it before moving the app to it).
- Do not write a restore script nobody tests. Document the restore path that was actually tried.

## 7. Reference data and sample data

- **Reference data** is part of the product (catalogues, lookup tables). It is loaded by an
  idempotent seed or by a reviewed migration, checked by tests (every locale present, no
  orphans), and re-run after any change. A seed that was not re-run can leave derived columns
  silently empty.
- **Sample data** exists for development and tests only, is marked by its source, and is never
  loaded into production by a script an agent runs. Production data enters only through reviewed
  migrations or an owner-run, reviewed file.
- Tests that depend on reference data say so; a suite on an unseeded database is invalid, not
  green.

## 8. Environments

- **Development and tests use a local database**, started by one command, selected by one switch
  that overrides every other connection variable (including values already exported in the
  shell). They never use a hosted database, which costs quota and risks real data.
- Name production's variable explicitly. A developer's default connection variable is **never**
  production. Scripts that read production assert they are on it and run read-only
  (see `security-invariants.md` section 10).
- Pooled and direct connection strings differ on hosted PostgreSQL: DDL and migrations need the
  direct (session) endpoint; a transaction-mode pooler cannot carry named prepared statements.
- **Production changes only through reviewed migrations** applied by the deploy pipeline.

## 9. Backups

- Backups never go in the repository and are never committed, even encrypted. The ignore file
  lists the backup directory.
- A backup contains every user's data: choosing its destination and encryption is an owner
  decision recorded in `docs/decisions/`. The hosted provider's restore window is a property of
  the plan, so write its length in `../deployment.md` after reading it in the console.

## 10. How this maps

| Concept | Drizzle | Prisma | TypeORM | Flyway / Liquibase | Alembic | EF Core |
| --- | --- | --- | --- | --- | --- | --- |
| Generate from schema | `generate` | `migrate dev` | `migration:generate` | not generated from a model: hand-written SQL / changelogs | `revision --autogenerate` | `migrations add` |
| Apply in deploy | `migrate` | `migrate deploy` | `migration:run` | `migrate` / `update` | `upgrade head` | `database update` or a bundle |
| Dev shortcut that skips files | `push` (dev only) | `db push` (dev only) | `synchronize` (never in production) | none | none | none |
| Hand-edit rule | only add a data step | only add a data step to the generated SQL | same | the SQL is the source, so it is immutable once applied (checksums) | review autogenerated output, add data steps | review scaffolded code |

Flyway and Liquibase verify checksums of applied migrations, which gives you the "never edit a
merged migration" rule for free; with the others, enforce it with a CI script. For every tool,
check its documentation for how it wraps migrations in transactions before relying on section 5.
