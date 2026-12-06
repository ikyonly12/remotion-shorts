# Multi-agent protocol — how claude, muse and antigravity work in one repo without colliding

Installed 2026-12-06. This replaces the shared `LLM_COMMS.md` board, which is now a **read-only archive**:
read it for history, never write to it.

## Why we collided before
1. **One shared numbering.** Lesson ids `L176`, `L177`… were taken by whoever wrote next, so two agents minted the
   same number.
2. **One shared file.** Everyone appended to `LLM_COMMS.md` and `experience/lessons.json`, so merges conflicted.
3. **No borders.** Nothing said who may change `src/core/`, `check_and_render.py` or `Root.tsx`.
4. **Shared checkout.** `git add -A` swept another agent's unfinished files into your own commit.

## The rules
| what | where | who writes |
|---|---|---|
| your identity | `Agent: <id>` trailer on **every** commit; `AGENT_ID=<id>` in your shell | you |
| your log (replaces LLM_COMMS.md) | `comms/<id>.md`, newest entry first | only you |
| your lessons | `experience/lessons.d/<id>/L-<PFX>-<nnn>_<NAME>.json`, one file per lesson | only you |
| a claim on paths | `comms/locks/<area>.json` (owner, paths, until when) | only its owner (the user may break it) |
| who owns what for good | `config/agent_ownership.json` | the user (shared area `rules`) |

Agent ids and prefixes: `claude` (CLA), `muse` (MUS), `antigravity` (AGY), `human` (USR = the user). A new agent is added
to `config/agent_ownership.json` with the user's OK.

**Where you may write** (checked by `scripts/agent_guard.py`, in this order):
1. `LLM_COMMS.md` is frozen. Nobody but the user writes it.
2. `comms/<other>.md` and `experience/lessons.d/<other>/` belong to that agent only.
3. A path inside another agent's **active** lock is blocked.
4. A path **owned** by another agent is blocked, e.g. the paper-world style system belongs to `claude`.
5. **Shared areas** need a lock of **your own** before you change them:
   - `src/core/**`
   - `src/Root.tsx`
   - `scripts/check_and_render.py` and `.github/workflows/**`
   - the experience ledger (`lessons.json`, the ledger, the playbook, `episodes.jsonl`, the CHANGELOG)
   - rules (`AGENTS.md`, `.agents/skills/**`, `config/{channels,looks,story_formats,agent_ownership}.json`,
     `package*.json`, `tsconfig`, `eslint`)
6. `src/series/<slug>/**` needs your own lock on that episode folder.
7. Everything else is free, as long as it is not inside someone else's lock.

**Lesson ids.** Plain `L###` ids stop at **L183**, frozen. A new lesson gets the next id in your own sequence:
`python scripts/agent_guard.py next-lesson --name SHORT_NAME`, giving e.g. `L-MUS-001_SHORT_NAME`. Write it as
its own file. `learn_from_episode.py` does this by itself when `AGENT_ID` is set, and reads `lessons.json` plus every
file in `lessons.d/` as one list.

## Every session, in this order
```bash
export AGENT_ID=muse                     # PowerShell: $env:AGENT_ID = "muse"   (your own id!)
python scripts/agent_guard.py status     # fetches; shows drift, every lock, every agent's latest log entry
git merge --ff-only origin/main          # if status says you are behind
python scripts/agent_guard.py install    # once per clone (turns the hooks on; harmless to repeat)
```
Before you edit:
```bash
python scripts/agent_guard.py check-paths src/core/vehicles.ts src/series/my-slug/story.ts   # may I?
python scripts/agent_guard.py lock claim series-my-slug --paths "src/series/my-slug/" --note "what and why" --push
python scripts/agent_guard.py lock claim core-vehicles --paths "src/core/vehicles.ts" --hours 12 --note "..." --push
```
`--push` publishes the claim at once. If the push is rejected, someone pushed first: `git pull --ff-only`, run
`lock list`, and claim again. Git's ordering decides who was first.

Commit only **your own paths**: `git add <paths>`, never `git add -A` or `git add .`. In a shared checkout the other
agents' unfinished files are sitting there too. End every commit message with:
```
Agent: muse
```
Before you push: `git fetch && git merge --ff-only origin/main`. Never `--force`. Never `--no-verify`.

When you finish, or stop for now:
```bash
python scripts/agent_guard.py log "Short title" "- commits: abc123..def456
- files/areas: ...
- locks: claimed X / released Y
- lessons: L-MUS-002_...
- breaking/API notes for others: ...
- verification: <command> -> <exact result>
- left / handoff: ..."
python scripts/agent_guard.py lock release series-my-slug --push
```
A lock expires on its own after its hours (48 by default). Renew it if you are still working:
`lock renew <area> --push`. An expired lock blocks nobody, and anyone may delete its file.

## Cloud renders: parallel, 40 jobs shared (2026-12-06)
The account runs up to **40 GitHub Actions jobs at once** (Pro). Every agent renders in this repo at the same time:
no render token, no waiting for another agent's run.
- `git fetch && git merge --ff-only origin/main` first: only the current `scripts/check_and_render.py` is safe in
  parallel. It tags each dispatch with a unique `dispatch_id` and waits on / downloads THAT run only (an older copy
  picks "the newest run", which may be another agent's).
- Dispatch only via `python scripts/check_and_render.py --stage ...` (AGENTS.md L140). Never pass your own shard
  count: the render stage counts the busy jobs and prints `[RENDER_SHARDS] pool 40, busy B, free F -> N shards`.
  When the pool is full GitHub queues the shards and starts them as runners free; that is normal.
- One stills job = 1 slot, a lab clip = 4 + 2, a full render = up to 20 + 2.
- `token-cloud-render` is retired: do not claim it. `gh run list --limit 5` is still a good look before you start.

## What enforces this, and its limits
- **Blocks before it happens** (local, `.githooks`):
  - `commit-msg` rejects a commit with no `Agent:` trailer, an unknown agent, `AGENT_ID` ≠ trailer, a blocked path,
    or a new lesson in the wrong place.
  - `pre-push` re-checks the outgoing commits and refuses force pushes and deleting remote branches.
  - Hooks are on only after `python scripts/agent_guard.py install`. In a shared checkout one install covers every
    agent.
- **Flags after it happens** (CI, `.github/workflows/agent-guard.yml`): every push to main is re-checked. `main` has
  no branch protection, so a bad push still lands; the run turns red and names the commit, and its author fixes it
  in a follow-up commit.
- **Escape hatch, only with the user's OK:** add a trailer `Override: <what the user approved, when>`. Blocks become
  loud warnings, and they stay visible in history and in CI.
- **Locks are honest-system plus git.** Someone who never runs the tools and skips the hooks is caught only by CI,
  after the push.

## Files
- `scripts/agent_guard.py`: the tool and every check (`self-test` included).
- `config/agent_ownership.json`: agents, prefixes, owned and shared areas, the frozen file.
- `.githooks/commit-msg`, `.githooks/pre-push`: the hooks.
- `comms/<id>.md`: per-agent logs.
- `comms/locks/*.json`: active claims.
- `comms/ONBOARDING_PROMPT.md`: the text the user pastes to a new or returning agent.
