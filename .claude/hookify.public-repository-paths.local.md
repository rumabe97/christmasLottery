---
name: public-repository-paths
enabled: true
event: file
action: warn
conditions:
  - field: content
    operator: regex_match
    pattern: /(home|Users)/[a-z][\w.-]*/
  - field: file_path
    operator: not_contains
    pattern: docs/local
---

**An absolute home path names the machine and the person who wrote the line, and a repository outlives its visibility setting: write every file as if it were public.** `pnpm check:leaks` fails on it.

Write the path relative to the repository root, or derive it at run time (`git rev-parse --show-toplevel`, `import.meta.url`).
