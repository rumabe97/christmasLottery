#!/bin/sh
# Refreshes Spec Kit (github/spec-kit) in this workspace to the current head of its
# repository — the way it was installed here; `.specify/init-options.json` records the version.
#
# Usage: pnpm speckit:update        (needs `uv`: https://docs.astral.sh/uv/)
#
# It re-runs the official initialiser over this directory. The constitution
# (.specify/memory/constitution.md) and the two overrides (.specify/templates/overrides/)
# are this workspace's own and are put back afterwards; then the overrides are compared to
# the fresh stock templates so a change upstream is seen rather than silently shadowed.
set -eu

command -v uvx >/dev/null 2>&1 || { echo '[speckit] uvx is not installed — https://docs.astral.sh/uv/'; exit 1; }
[ -z "$(git status --porcelain -- .specify .claude/skills)" ] || { echo '[speckit] commit or discard changes under .specify and .claude/skills first'; exit 1; }

keep=$(mktemp -d)
cp .specify/memory/constitution.md "$keep/constitution.md"
cp -r .specify/templates/overrides "$keep/overrides"

uvx --from git+https://github.com/github/spec-kit.git specify init --here --force --non-interactive --integration claude --script sh

cp "$keep/constitution.md" .specify/memory/constitution.md
rm -rf .specify/templates/overrides
cp -r "$keep/overrides" .specify/templates/overrides
rm -rf "${keep:?}"

echo '[speckit] updated. Read the diff before committing:'
git status --short -- .specify .claude/skills
echo '[speckit] the overrides shadow these stock templates — re-apply their additions if the stock ones changed:'
git diff --stat -- .specify/templates/plan-template.md .specify/templates/tasks-template.md
