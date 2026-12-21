---
description: Bring the workspace seed into a repository that was not created from it — copies the seed in on a branch without overwriting anything, then merges, describes the repository's real surfaces and reports what it does not yet meet.
argument-hint: [what to leave out]
---

# /adopt-workspace

The owner wants the **workspace seed** installed in the repository of the current
directory, which existed before the seed. `$ARGUMENTS` is anything they said to leave out.

## 1. Where are we?

- **`.seed.json` exists and `.seed-incoming/` does too** → the mechanical half is done.
  Read `.claude/skills/adopt-workspace/SKILL.md` here and follow it exactly.
- **`.seed.json` exists and `.seed-incoming/` does not** → this repository already has the
  seed. Stop: later changes arrive with `pnpm seed:update`.
- **No `.seed.json`** → go to 2.
- **Not a git repository, or an empty one** → stop: a new product starts with
  `/kickoff-workspace`.

## 2. Copy the seed in

The working tree must be clean; if it is not, stop and say so. Then, after the owner's yes
(the seed is a private repository: installing it in a public one publishes what is copied —
say so, and ask):

```bash
seed="$(mktemp -d)" && gh repo clone "$(gh api user --jq .login)/workspace-seed" "$seed" -- --quiet
node "$seed/scripts/seed-adopt.mjs" "$PWD" --check     # what would be copied, what needs a merge
node "$seed/scripts/seed-adopt.mjs" "$PWD"             # on a new branch; nothing committed
```

Then read `.claude/skills/adopt-workspace/SKILL.md`, now present here, and follow it.

## Hard rules

- Never commit, never push. The adoption is one reviewable change the owner approves.
- The judgement half is only in the seed's own skill: do not improvise it from this file.
