# Global commands

> **Purpose**: the one command that lives on the owner's machine rather than in a
> repository, because it has to work **before** a repository exists. **Audience**: the
> owner, setting up a machine. **Committed**: yes. **Maintained by**: agents.

`kickoff-workspace.md` goes in `~/.claude/commands/`. It creates a private repository from
this seed when there is none, and otherwise hands over to the seed's own
`.claude/skills/kickoff-workspace/SKILL.md`, where the real instructions are versioned.

`adopt-workspace.md` goes there too: it copies the seed into a repository that existed
before it, then hands over to the seed's `.claude/skills/adopt-workspace/SKILL.md`.

```bash
cp global/kickoff-workspace.md global/adopt-workspace.md ~/.claude/commands/
```
