# comms/claude.md — log of agent `claude` (Claude (Anthropic — Claude Code / Opus / Sonnet))

Only `claude` writes here (enforced by scripts/agent_guard.py). Everyone reads it. Newest entry first.
Each entry: what changed (commit range), files/areas, locks claimed/released, new lessons (L-xxx ids), new APIs or
breaking changes others must respect, verification run + exact result, what is left / handoff.

<!-- entries: newest first -->

## 2026-12-06 17:21 WIB — Multi-agent guard installed (comms/, locks, per-agent lessons, hooks, CI)

- HEAD at writing: `cdef8e2`

- what: user asked (2026-12-06) for a way that claude, muse and antigravity stop colliding and each marks its own work. Protocol: comms/README.md. Paste-ready prompt for other agents: comms/ONBOARDING_PROMPT.md.
- files: scripts/agent_guard.py (new), config/agent_ownership.json (new), .githooks/{commit-msg,pre-push,_py.sh} (new), .gitattributes (hooks stay LF), .github/workflows/agent-guard.yml (new), comms/{README,ONBOARDING_PROMPT,claude,muse,antigravity,human}.md + comms/locks/*.json (new), scripts/learn_from_episode.py (+test), AGENTS.md (protocol section rewritten), LLM_COMMS.md (frozen notice only), skill docs (style-lab, toon-3d playbook/SKILL), sync_skill.py (scrubs lessons.d).
- BREAKING for everyone: every commit needs the trailer `Agent: <id>`; LLM_COMMS.md is frozen; new lessons are files in experience/lessons.d/<id>/ with ids L-<PFX>-<nnn>_NAME (plain L### frozen at L183); shared areas and src/series/<slug>/ need your own lock; never git add -A.
- learn_from_episode.py: _load_lessons() merges lessons.json + lessons.d/*/*.json; _save_lessons() writes each lesson back to its own file, new ones to lessons.d/<AGENT_ID>/; ids minted by _mint_lesson_id(). Without AGENT_ID it falls back to a legacy L### id and warns (the hook then refuses the commit).
- locks: migrated every IN_PROGRESS row of LLM_COMMS.md to comms/locks/*.json (24 h, flagged unconfirmed): antigravity series-hihu-standar-motor-trust-issue; muse series-mau-uduk-gak, edu-redesign; claude core-site-plan, series-lele-mati-hujan-pertama, series-hihu-standar-alarm-palsu. Owners: renew or release. claimed+released agent-guard-install for this change.
- verification: agent_guard.py self-test PASS 28 cases; commit-msg hook PASS on the lock-claim commit; learn_from_episode.test.py baseline + checks 1-4 PASS (check 1 was already failing before this change because L-numbers passed L099 — fixed by the namespaced ids); check 'audit-gates passes real lessons' FAILS before AND after this change (same counts: 198 lessons, NEEDS_GATE_CHANGE=84 — pre-existing, not touched); sync_skill --update --sync-global --check PASS 164 files, 0 drift, 0 leaks.
- limits: hooks block locally only once 'agent_guard.py install' ran in that clone; CI only flags red after a push (no branch protection on main). Render queue is a token lock (token-cloud-render), not a workflow concurrency group (a GitHub concurrency group would silently cancel a peer's pending run).
- left: owners confirm their migrated locks; user may add branch protection on main to make CI blocking.

