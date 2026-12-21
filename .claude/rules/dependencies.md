---
paths:
  - '**/package.json'
  - 'pnpm-workspace.yaml'
  - 'pnpm-lock.yaml'
  - '.github/dependabot.yml'
  - '.github/workflows/dependencies.yml'
  - '**/pyproject.toml'
  - '**/requirements*.txt'
  - '**/build.gradle*'
  - '**/pom.xml'
  - '**/pubspec.yaml'
  - '**/go.mod'
  - '**/*.csproj'
  - '**/Gemfile'
  - '**/composer.json'
  - '**/Package.swift'
---

# Dependencies

> **Purpose**: how dependencies are added, kept current and kept free of known vulnerabilities. Loaded by Claude Code when a manifest or lockfile is opened; anyone else reads it from `AGENTS.md` § Rules by path. **Maintained by**: agents draft, owner approves.

- **Always the latest stable version, and no known vulnerability.** Dependabot opens the
  updates weekly, grouped; minors and patches merge themselves when the gate is green
  (where GitHub enforces the checks — `.github/workflows/dependabot-automerge.yml`); a
  major is read by a person. A daily workflow audits what is installed and opens an issue. `pnpm deps:audit` is part of CI's required check and of the
  full gate: an advisory of any severity is fixed, or its exception is a dated decision
  record with the reason it cannot be reached.
- A dependency is added by the **lead, before agents start** — two agents adding one each
  is a lockfile conflict nobody owns — and only after checking it is maintained, licensed
  for the use, and not already covered by the framework or the platform.
- Internal packages are workspace dependencies (`workspace:*`); `pnpm dedupe` after adding.
- Packages released in lockstep (a test runner and its plugins, a framework's family) move
  together: group them in `.github/dependabot.yml`.
- Each non-JavaScript ecosystem has its own entry in `dependabot.yml` and its own audit
  step in the gate.

## A vulnerability in a dependency of a dependency

Dependabot cannot fix what no manifest of ours names. When the audit reports one:

1. **Find who brings it** (`pnpm why -r <package>`) and whether a newer version of that
   parent already depends on a patched one. Updating the parent is the real fix.
2. **Otherwise, an override scoped to the vulnerable range, never across a major**:
   `'<package>@>=A <B': '^B'` in the workspace's `overrides`. Scoped, so it forces nothing
   that is already safe; inside the major, so no tool runs on a version nobody declared.
   Each entry carries a comment: the advisory, who brings the package, and what the finding
   could or could not reach here. It is a debt — when the parent catches up it matches
   nothing and is deleted.
3. **When no patched version exists inside the major**, it is not overridden. It is written
   down, next to the overrides: the advisory, why an override would cross a major and for
   whom, and whether an attacker-controlled input can reach the vulnerable call at all.
   Its id then goes in the workspace's `auditConfig.ignoreGhsas`, on the same change: the
   audit still prints it, as ignored, and fails only for a **new** finding — an audit that
   repeats the same five lines every day is an audit nobody reads. An id is listed only
   together with its written reason, and removed with the override that finally closes it.
   Dismissing the alert on the host is the owner's decision.
4. Never loosen the audit's level, and never list an id without its reason beside it.
