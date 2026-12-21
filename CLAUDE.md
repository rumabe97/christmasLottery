@AGENTS.md

<!-- The line above is an import, and it is what makes Claude Code load AGENTS.md: when a
     CLAUDE.md exists, Claude Code reads CLAUDE.md files only, and a markdown link is not an
     import. Keep it first. Nothing but imports and links belongs in this file — rules,
     implementation details and features go in an AGENTS.md. -->

The closest `AGENTS.md` to the file being edited always wins; a surface's own `CLAUDE.md`
imports the `AGENTS.md` beside it the same way.

- Principles every plan is checked against: [`.specify/memory/constitution.md`](./.specify/memory/constitution.md)
- The agent team's protocol: [`docs/reference/agent-team.md`](./docs/reference/agent-team.md)
- The design system and its review: [`design/README.md`](./design/README.md)
- Product, architecture, roadmap, decisions: [`docs/`](./docs)
