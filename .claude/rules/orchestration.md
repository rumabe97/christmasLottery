---
paths:
  - 'specs/**'
  - '.claude/skills/**'
  - '.claude/agents/**'
  - '.claude/loop.md'
  - '.claude/workflows/**'
---

# Orchestration — models, unattended runs and what they cost

> **Purpose**: which model and effort a piece of work runs on, the rules for letting Claude work without a person at the keyboard, and how tokens are spent. Loaded when a plan, a skill or an agent definition is opened; `/team`, `/plan-project` and `/execute-project` read it by name. **Maintained by**: the owner decides the profile; the lead maintains the rest.

## Model routing

**Routing profile: `tiered`** for a project's phases, **`routed`** inside a `/team` run —
where the lead prices every task before spawning anybody, by the rubric in
`.claude/skills/team/SKILL.md`, and reports what ran on what and why. The orchestrator
spends the least that still guarantees the result, never a strong model on something simple
or on a wait. **No agent or phase runs on `fable`** — it spends usage credits that run out
mid-phase — so `opus` is the ceiling. An agent that is stuck says so, with the evidence, and
the lead climbs effort or model (`docs/reference/agent-team.md` § Models).

Phases touching **authentication, a safety rule, or the validation of a model's output**
run at `quality-max`: a subtle mistake there is a safety or privacy failure, not a bug.

| Profile | Planning / design / review | Implementation | Mechanical phases | Tooling & formatting |
| --- | --- | --- | --- | --- |
| `quality-max` | opus @ high | opus @ high | opus @ high | haiku |
| `tiered` | opus @ high | opus @ medium | sonnet | haiku |
| `routed` | opus @ high (the lead, and the two reviewers) | the cheapest model **and effort** the specification allows: sonnet from a complete contract, opus when a decision is still open | haiku, or a script | a script |

## Running unattended — loops, goals and schedules

Claude Code can keep working without a person at the keyboard. Before any such run, five
questions have a written answer — in the prompt, not in somebody's head:

1. **What does done look like?** A condition a check can read: "the gate is green and the
   pull request's required checks pass", never "until it is good".
2. **Can it check itself?** The condition names the command that proves it.
3. **What may it touch?** One branch, the files of one phase. Never `main`, production, a
   host's settings, or anything sent to a person.
4. **What stops it?** A cap, always: turns, iterations, or time. A run with no cap is not
   started.
5. **Who signs off?** The owner. An unattended run ends at a pull request, never at a merge.

| Tool | Use it for | Bound it with |
| --- | --- | --- |
| A background script (`wait-for-ci.sh`, `wait-for-deploy.sh`) | Waiting for something a machine can report. **The first choice**: it spends no turns | its own attempt limit |
| `/goal <condition>` | One long task with a verifiable end, in this session | the condition itself plus "or stop after N turns"; its evaluator is billed on top |
| `/loop [interval] [prompt]` | Re-checking something that changes on its own while the session stays open — a pull request's checks, a long build. Bare `/loop` runs [`.claude/loop.md`](./.claude/loop.md): tend the open pull request, never merge | an iteration cap in the prompt; every run is another turn of the same conversation, so never left on in a long one |
| `/schedule` (cloud) | Something that must happen with the machine off — a weekly dependency pass, a nightly audit. It lives in the owner's account, not in the repository, and pushes only to `claude/` branches | the account's own limits; `main` reachable only through a pull request |
| A workflow ("use a workflow") | Many agents on work that splits cleanly — a review across dimensions, a mechanical change across packages. Saved ones live in `.claude/workflows/` | the owner asked for that scale, in so many words; the lead says what it will roughly cost first |

None of them lifts a rule of this file: guard rails, the gate, one heavy job at a time, and
the owner's acts staying the owner's hold in every mode.

## Spending tokens

- Specify precisely: a paragraph that names the file, the function and the failing case
  moves a task from `opus` to `sonnet`.
- Machines verify first; a reviewing model is spent only on what a machine cannot judge.
- Waiting is a background script; finding and counting is an `Explore` agent on `haiku`.
- A spawn prompt holds nothing the agent can read in its definition or the protocol: every
  line is paid for again on every turn. Point at a file and a line.
- An idle agent whose work is merged is ended. A stopped agent is resumed, not replaced.
