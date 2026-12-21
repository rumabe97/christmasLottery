---
description: Start a new product from the workspace seed — creates the private repository from the template when there is none yet, then asks what to build (web, API, mobile, docs — one or several), with which technologies, database, auth and hosting, and scaffolds it.
argument-hint: [what the product is] [design-url]
---

# /kickoff-workspace

The owner wants to start a product from their **workspace seed**. `$ARGUMENTS` is what
they already said about it (and, optionally, a design URL).

The real instructions live **in the seed itself**, versioned with everything they wire:
`.claude/skills/kickoff-workspace/SKILL.md`. This global command only gets you to a
directory that has them.

## 1. Where are we?

- **`workspace.config.json` exists here and says `"kickedOff": false`** → this is a fresh
  seed. Read `.claude/skills/kickoff-workspace/SKILL.md` and follow it exactly, with
  `$ARGUMENTS`. Nothing below applies.
- **It says `"kickedOff": true`** → this workspace is already kicked off. Stop and say so:
  a new surface or feature is `/plan-project`.
- **No `workspace.config.json`, and the directory is empty or the owner asked for a new
  project** → go to 2.
- **Anything else** (an existing project that did not come from the seed) → stop. Do not
  retrofit: tell the owner this command starts new products, and offer to plan a migration
  as its own piece of work.

## 2. Create the repository from the seed

Ask with `AskUserQuestion`: the repository's name (default: the directory's name), and
private or public (private first). Then, and only after the owner's yes:

```bash
gh repo view "$(gh api user --jq .login)/workspace-seed" --json isTemplate --jq .isTemplate   # must print true
gh repo create <name> --private --template "$(gh api user --jq .login)/workspace-seed" --clone
cd <name> && pnpm install && pnpm hooks:install
```

If the seed is not reachable or not a template, stop and say exactly what `gh` answered.
Never copy the seed by hand from another folder: a copy misses what the template carries.

Project settings, hooks and guard rails are read from where a session **starts**, so a
session begun in the parent folder does not have the seed's. Tell the owner to open Claude
Code inside the new repository and run `/kickoff-workspace` there — and stop.

## Hard rules

- Never push, never create a hosted resource other than the repository the owner approved.
- Never run the kickoff's scaffolding from this file: only from the seed's own skill.
