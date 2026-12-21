# Testing standard

> **Purpose**: what is tested, by whom, against what, and the traps that make a green run mean
> nothing. Applies to any stack; examples name the kind of tool, not a product.
> **Audience**: agents. **Committed**: yes. **Maintained by**: agents draft, owner approves.

## 1. Two kinds of test, two owners

| Kind | Where | Owned by | Runs against |
| --- | --- | --- | --- |
| Unit specs | beside the code | whoever owns the code | mocks, pure functions |
| End-to-end suites | a dedicated test folder of the API | **one agent**, the tests owner | the real application on a real local database |

- A unit spec changes in the same change as the code. The code's owner writes it.
- End-to-end suites, their harness and their README have exactly one owner, and that owner is the
  only agent that runs them. Other agents ask for a case by saying what request should produce
  what answer.
- **One end-to-end run at a time.** They share a database and a lot of memory; two at once
  corrupt each other's data and can bring a small machine down.
- Pure domain code gets the highest coverage in the workspace: it is where rules live and it needs
  no mocks. Mocks of the database in repository specs verify error wrapping, not SQL; say so in the
  spec, and leave SQL confidence to the end-to-end suites.

## 2. Cases every change must carry

- **Isolation.** Every route that returns somebody's data has the case: user A asks for user B's
  resource and gets 404, byte-identical to the answer for a resource that does not exist. Writes
  too: A cannot update or delete B's.
- **Every guard gets the case it refuses.** A guard with no refusing test is decoration. Include
  the no-session case on every route (it must be 404 or the documented denial), and one case per
  precondition (unconfirmed account, missing onboarding step, missing role).
- **Ownership of deletion.** Deleting an account removes its data and credentials.
- **Safety rules** (see `security-invariants.md` section 8) get a case where a scripted model
  misbehaves and the test asserts nothing unsafe reaches the database or a response.
- **Boundary tests** for sensitive data: build prompts and logs from a profile full of sensitive
  words and assert none comes out.
- For each rule a diff touches, the reviewer finds the test that would fail if the rule broke.
  No such test is a finding.

## 3. Real database, local, clean after itself

- End-to-end suites boot the real application against a **real local database** of the same
  engine and major version as production (a throwaway container or an embedded server), migrated
  and seeded with reference data. Never a hosted database, never one holding real data.
- **Suites delete what they create.** Track every account or row at creation time (push to the
  list when it is made, not when the test finishes), and delete in `afterAll` through the
  product's own deletion route, so cleanup runs even when a test earlier in the file throws.
  A flag or setting a suite changes is restored by that suite.
- Test addresses use reserved domains (`.invalid`, `example.com`) so they can never be a real
  mailbox. A global teardown fails the run, listing the leftovers, if any such account remains.
- Use unique addresses per suite when a suite triggers throttling, so one suite's failed attempts
  cannot slow another's.
- The harness owns the common moves (register, activate, sign in, delete). New suites reuse them
  instead of copying.

## 4. Nothing real leaves the test

- **Never call a real model.** Override the model client with a scripted provider that returns
  exactly what the test dictates. Besides cost, a real model is non-deterministic: "the gate held"
  would mean "it held once".
- **Never send real mail.** Use a stub mailer that records messages, or read the token from the
  table the mail was built from.
- Never call a payment, storage or analytics provider; stub at the client boundary.
- Tests never write to production and never read its connection string.

## 5. Waiting

- Work that happens after the response (mail, jobs, background tasks) is **awaited by condition
  with a deadline**: poll until the state is true, fail with a clear message at the deadline.
  Never assert straight after a background step, and never use a fixed sleep as the wait.
- Timeouts are generous enough for a slow CI runner and bounded so a hang is a failure.
- Time-dependent logic (one-time codes, expiry windows, rate limits) takes an injectable clock or
  explicit timestamps; a test that must cross a boundary does so by passing the time, not by
  waiting.
- If the runner needs a forced exit because platform handles keep the loop open, note why in the
  script so the next person does not remove it.

## 6. Coverage and gates

- Coverage thresholds are **ratchets**. Raise them when tests are added; never lower one to get a
  change through. A threshold that drops is a decision for the owner.
- CI runs the same command developers run. If CI uses a different database image or version
  because a registry refused a pull, the first log line says which one the run used.
- The migration check, type check, lint, unit specs with coverage, and the end-to-end suites are
  required checks on the default branch.

## 7. Traps

- **A test that passes for the wrong reason is worse than none.** Make the thing under test the
  only variable. A guard that checks something already true proves nothing; confirm the test can
  fail (break the rule, watch it go red) when you write it.
- **A local pass does not speak for CI**, and the reverse. Data volume differs: a local database
  with a thousand reference rows and CI's with a hundred give different answers for any test
  whose result depends on how many rows exist. For such a test, build CI's database locally and
  run it there, and measure behaviour on the real library, not on fixtures.
- A suite relaxed to go green (loosened assertion, skipped case) needs the reason in the test
  file and a tracking note, never silence. When a case fails on a large dataset and passes on a
  small one, suspect the case first, then the data, then the code.
- Do not mock what you are testing. Do not share mutable state between cases. Do not depend on
  test order.
- Fixtures are factories that return a complete valid entity with overrides, so each test states
  only what matters to it.
- Build packages that others load from compiled output before running suites that consume them;
  a stale build measures nothing and returns identical numbers.

## 8. Test README

The end-to-end folder has a README that says: what each suite proves, how to run them against a
throwaway database (exact commands), why the seed is required, how CI differs, and the open
oddities. It is updated in the same change that invalidates it.
