#!/bin/sh
# Guards committed content against leaks (`.claude/rules/documentation.md` § Documentation):
#   1. Absolute home paths (/Users/... on macOS, /home/... on Linux) never belong in
#      tracked files: they name the machine and the person who wrote the line.
#   2. Workspace-specific patterns from docs/local/leak-patterns.txt (one extended
#      regex per line, # comments allowed). The list lives in docs/local/ DELIBERATELY:
#      a committed denylist naming employers or private repos would itself be the leak.
#      Consequence: CI and unseeded clones degrade to the built-in checks — a green run
#      is full coverage only on a machine where the pattern file has been seeded.
#   3. Stray docs (warning only): uncommitted, non-gitignored *.md files outside
#      docs/local/ are the forbidden middle state — commit them or move them to
#      docs/local/. A warning, not a failure: freshly authored docs legitimately sit
#      untracked until the owner's next commit.
# A file that MUST name the person who answers for the service — a privacy policy has to —
# is listed in docs/local/leak-allow.txt (one pathspec per line) and skipped by the custom
# patterns only. Nothing else may name them.
# docs/upstream/ is excluded from the custom patterns: those files may name their
# destination repo (that is their function); the destination's rules re-check them.
# Scans tracked files only otherwise — docs/local/ and gitignored paths are never scanned.

fail=0

if git grep -nE '/(Users|home)/[A-Za-z]' -- ':!pnpm-lock.yaml' ':!scripts/check-leaks.sh' ':!design/apple-web-design' ':!.specify' ':!.claude/hookify.public-repository-paths.local.md' ':!.claude/hooks/test-hookify-rules.py'; then
  fail=1
fi

allow=''
if [ -f docs/local/leak-allow.txt ]; then
  while IFS= read -r path; do
    case "$path" in '' | \#*) continue ;; esac
    allow="$allow :!$path"
  done <docs/local/leak-allow.txt
fi

if [ -f docs/local/leak-patterns.txt ]; then
  while IFS= read -r pattern; do
    case "$pattern" in
      '' | \#*) continue ;;
    esac

    # shellcheck disable=SC2086 — the pathspecs are split on purpose
    if git grep -inE "$pattern" -- ':!pnpm-lock.yaml' ':!scripts/check-leaks.sh' ':!docs/upstream' $allow; then
      fail=1
    fi
  done <docs/local/leak-patterns.txt
else
  echo 'warning: docs/local/leak-patterns.txt not found — running built-in checks only (see `.claude/rules/documentation.md` § Documentation).' >&2
fi

stray=$(git ls-files --others --exclude-standard -- '*.md')

if [ -n "$stray" ]; then
  echo "$stray"
  echo 'warning: stray uncommitted .md files — commit them or move them to docs/local/.' >&2
fi

if [ "$fail" -ne 0 ]; then
  echo 'Leaks found in tracked files — see `.claude/rules/documentation.md` § Documentation.' >&2
  exit 1
fi
