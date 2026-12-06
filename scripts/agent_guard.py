#!/usr/bin/env python3
"""agent_guard.py — keeps several LLM agents (claude, muse, antigravity, ...) from colliding in one repo.

Every agent has an id (config/agent_ownership.json). Every commit carries a trailer `Agent: <id>`.
Where an agent may write is decided by (in this order):
  frozen      LLM_COMMS.md is an archive now — nobody but the user edits it
  per-agent   comms/<id>.md and experience/lessons.d/<id>/** belong to that agent only
  locks       comms/locks/<area>.json — an active lock of ANOTHER agent blocks its paths
  owned       a long-lived owner (e.g. the paper-world style system) — others are blocked
  shared      src/core/**, src/Root.tsx, render pipeline, experience ledger, rules: you need YOUR lock on it
  series      src/series/<slug>/** — you need YOUR lock on that episode folder
  everything else is free (but never inside someone else's lock)
A commit may add `Override: <reason the user approved>` to turn blocks into loud warnings.

Commands (run from the repo root):
  python scripts/agent_guard.py install                 git hooks on (core.hooksPath=.githooks)
  python scripts/agent_guard.py status [--agent ID]     who am I, remote drift, all locks, what is stale
  python scripts/agent_guard.py lock claim AREA --paths "src/series/foo/**" "src/core/x.ts" --note "..." [--hours 48] [--push]
  python scripts/agent_guard.py lock renew AREA [--hours 48] [--push]
  python scripts/agent_guard.py lock release AREA [--push]
  python scripts/agent_guard.py lock list
  python scripts/agent_guard.py lock claim token-<what> --note "<why>" --hours 3 --push   (no paths = a token; cloud renders need none)
  python scripts/agent_guard.py next-lesson [--name SHORT_NAME]   -> L-CLA-007_SHORT_NAME + the file path to write
  python scripts/agent_guard.py log "Title" "markdown body"       newest-first entry in comms/<id>.md
  python scripts/agent_guard.py check-paths PATH...               dry run: may I write these?
  python scripts/agent_guard.py check-commit MSGFILE              (commit-msg hook)
  python scripts/agent_guard.py check-range A..B                  (pre-push hook, CI)
  python scripts/agent_guard.py self-test

Identity: env AGENT_ID, else `git config agent.id` (per clone), else the commit's `Agent:` trailer. In a checkout
shared by several agents, set AGENT_ID in your own shell — never `git config agent.id`.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import pathlib
import re
import subprocess
import sys

REPO = pathlib.Path(__file__).resolve().parent.parent
CFG_PATH = "config/agent_ownership.json"
LOCK_DIR = "comms/locks"
ZERO = "0" * 40
# Third-party reference media (frames/clips of other people's videos) never enter git: the repo is public. They live in
# the gitignored local/ dir. config/agent_ownership.json may extend the list with "third_party_media": [...].
THIRD_PARTY_MEDIA = ["local/**", "**/ref_frames/**", "**/ref_media/**", "**/ref_scan/**"]
UTC = dt.timezone.utc
WIB = dt.timezone(dt.timedelta(hours=7))

try:
    sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    sys.stderr.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
except Exception:
    pass


# ----------------------------------------------------------------------------------------------- helpers
def git(*args: str, check: bool = True) -> str:
    r = subprocess.run(["git", *args], cwd=REPO, capture_output=True, text=True, encoding="utf-8")
    if check and r.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)}: {r.stderr.strip()}")
    return r.stdout


def git_ok(*args: str) -> bool:
    return subprocess.run(["git", *args], cwd=REPO, capture_output=True).returncode == 0


def now() -> dt.datetime:
    return dt.datetime.now(UTC).replace(microsecond=0)


def iso(t: dt.datetime) -> str:
    return t.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def parse_t(s: str) -> dt.datetime:
    return dt.datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=UTC)


def wib(s: str) -> str:
    return parse_t(s).astimezone(WIB).strftime("%Y-%m-%d %H:%M WIB")


def load_cfg(text: str | None = None) -> dict:
    return json.loads(text if text is not None else (REPO / CFG_PATH).read_text(encoding="utf-8"))


_RX: dict[str, re.Pattern] = {}


def glob_rx(pat: str) -> re.Pattern:
    """`**` any depth, `*` one segment, `?` one char, `{a,b}` alternatives, trailing `/` = whole folder."""
    if pat in _RX:
        return _RX[pat]
    p = pat.strip().lstrip("./")
    if p.endswith("/"):
        p += "**"
    out, i = "", 0
    while i < len(p):
        c = p[i]
        if p.startswith("**/", i):
            out += "(?:.*/)?"
            i += 3
        elif p.startswith("**", i):
            out += ".*"
            i += 2
        elif c == "*":
            out += "[^/]*"
            i += 1
        elif c == "?":
            out += "[^/]"
            i += 1
        elif c == "{":
            j = p.index("}", i)
            out += "(?:" + "|".join(re.escape(x) for x in p[i + 1 : j].split(",")) + ")"
            i = j + 1
        else:
            out += re.escape(c)
            i += 1
    _RX[pat] = re.compile("^" + out + "$")
    return _RX[pat]


def match(path: str, pats: list[str]) -> bool:
    return any(glob_rx(p).match(path) for p in pats)


def literal_prefix(pat: str) -> str:
    m = re.match(r"[^*?{]*", pat.lstrip("./"))
    return m.group(0) if m else ""


def expand_braces(pat: str) -> list[str]:
    m = re.search(r"\{([^{}]*)\}", pat)
    if not m:
        return [pat]
    return [x for alt in m.group(1).split(",") for x in expand_braces(pat[: m.start()] + alt + pat[m.end():])]


def overlaps(a: list[str], b: list[str]) -> bool:
    """Do two path-pattern lists claim any common path? Exact for literal paths; for two wildcard
    patterns, conservative (their literal prefixes nest)."""
    wild = lambda x: any(c in x for c in "*?") or x.endswith("/")  # noqa: E731
    for x in (e for p in a for e in expand_braces(p)):
        for y in (e for p in b for e in expand_braces(p)):
            if not wild(x):
                hit = bool(glob_rx(y).match(x.lstrip("./")))
            elif not wild(y):
                hit = bool(glob_rx(x).match(y.lstrip("./")))
            else:
                px, py = literal_prefix(x), literal_prefix(y)
                hit = px.startswith(py) or py.startswith(px)
            if hit:
                return True
    return False


def trailers(msg: str) -> dict:
    agent = re.findall(r"^Agent:\s*([A-Za-z0-9_.-]+)\s*$", msg, re.M | re.I)
    over = re.findall(r"^Override:\s*(.+?)\s*$", msg, re.M | re.I)
    return {"agent": agent[-1].lower() if agent else None, "override": over[-1] if over else None}


def whoami(cfg: dict, explicit: str | None = None, msg_agent: str | None = None) -> str | None:
    for cand in (explicit, os.environ.get("AGENT_ID"), msg_agent):
        if cand:
            return cand.strip().lower()
    a = git("config", "agent.id", check=False).strip()
    return a.lower() or None


# ----------------------------------------------------------------------------------------------- locks
def lock_active(lk: dict, at: dt.datetime | None = None) -> bool:
    try:
        return parse_t(lk["expires"]) > (at or now())
    except Exception:
        return False


def norm_paths(paths: list[str] | str | None) -> list[str]:
    """[LOCK_PATHS_JOINED] `--paths "a.py b.py"` (one quoted string) used to be stored as ONE path that matches nothing:
    the lock looked active but blocked nobody. Split such an entry, unless it is itself a real file (a few tracked
    files have spaces in their names) or a token does not look like a path."""
    if isinstance(paths, str):
        paths = [paths]
    out: list[str] = []
    for p in paths or []:
        toks = p.split()
        if len(toks) > 1 and not (REPO / p).exists() and all(("/" in t or "." in t or "*" in t) for t in toks):
            out += toks
        else:
            out.append(p)
    return out


def _norm_lock(lk: dict) -> dict:
    if isinstance(lk, dict) and "paths" in lk:
        lk["paths"] = norm_paths(lk["paths"])
    return lk


def read_locks_tree(ref: str) -> dict[str, dict]:
    """Locks as committed at a ref ('' = index/staging area)."""
    out: dict[str, dict] = {}
    spec = f"{ref}:{LOCK_DIR}" if ref else None
    if ref:
        if not git_ok("cat-file", "-e", spec):
            return out
        names = [ln.split("\t")[-1] for ln in git("ls-tree", ref, LOCK_DIR + "/").splitlines()]
        names = [n.rsplit("/", 1)[-1] for n in names]
    else:
        names = [n.rsplit("/", 1)[-1] for n in git("ls-files", LOCK_DIR).splitlines()]
    for n in names:
        if not n.endswith(".json"):
            continue
        try:
            lk = _norm_lock(json.loads(git("show", f"{ref}:{LOCK_DIR}/{n}")))
            out[lk.get("area", n[:-5])] = lk
        except Exception:
            continue
    return out


def read_locks_worktree() -> dict[str, dict]:
    out: dict[str, dict] = {}
    d = REPO / LOCK_DIR
    for f in sorted(d.glob("*.json")) if d.exists() else []:
        try:
            lk = _norm_lock(json.loads(f.read_text(encoding="utf-8")))
            out[lk.get("area", f.stem)] = lk
        except Exception:
            continue
    return out


def merged_locks(*sets: dict[str, dict]) -> dict[str, dict]:
    """Union; same area -> the most recent `since` wins (a remote claim beats a stale local copy)."""
    out: dict[str, dict] = {}
    for s in sets:
        for area, lk in s.items():
            if area not in out or lk.get("since", "") > out[area].get("since", ""):
                out[area] = lk
    return out


def remote_locks() -> dict[str, dict]:
    return read_locks_tree("origin/main") if git_ok("rev-parse", "--verify", "-q", "origin/main") else {}


# ----------------------------------------------------------------------------------------------- the rule
def check_paths(agent: str, paths: list[str], cfg: dict, locks: dict[str, dict], at: dt.datetime | None = None,
                lock_change: dict[str, tuple[dict | None, dict | None]] | None = None) -> list[tuple[str, str, str]]:
    """Returns [(level FAIL|WARN, path, reason)]."""
    out: list[tuple[str, str, str]] = []
    if agent == "human":
        return out
    agents = cfg["agents"]
    active = {a: lk for a, lk in locks.items() if lock_active(lk, at)}
    mine = [lk for lk in active.values() if lk.get("owner") == agent]
    theirs = [lk for lk in active.values() if lk.get("owner") != agent]
    shared = cfg.get("shared", [])
    for p in paths:
        p = p.replace("\\", "/")
        if match(p, cfg.get("frozen", {}).get("paths", [])):
            out.append(("FAIL", p, "frozen archive — write to comms/<your-id>.md instead"))
            continue
        per = None
        for other in agents:
            pats = [x.replace("<agent>", other) for x in cfg.get("per_agent", {}).get("paths", [])]
            if match(p, pats):
                per = other
        if per is not None:
            if per != agent:
                out.append(("FAIL", p, f"belongs to agent '{per}' only"))
            continue
        if p.startswith(LOCK_DIR + "/"):
            old, new = (lock_change or {}).get(p, (None, None))
            for which, lk in (("new", new), ("old", old)):
                if lk and lk.get("owner") not in (agent, None):
                    if which == "old" and not lock_active(lk, at):
                        out.append(("WARN", p, f"removing/replacing an EXPIRED lock of '{lk.get('owner')}'"))
                    else:
                        out.append(("FAIL", p, f"lock file owned by '{lk.get('owner')}' — only its owner (or the user) changes it"))
            if new and new.get("owner") not in agents:
                out.append(("FAIL", p, f"unknown owner '{new.get('owner')}' (see {CFG_PATH})"))
            continue
        blocked = [lk for lk in theirs if match(p, norm_paths(lk.get("paths", [])))]
        if blocked:
            lk = blocked[0]
            out.append(("FAIL", p, f"locked by '{lk['owner']}' (area '{lk['area']}', until {wib(lk['expires'])}): {lk.get('note', '')[:80]}"))
            continue
        owners = [o for o in cfg.get("owned", []) if match(p, o["paths"])]
        if owners:
            if owners[0]["owner"] != agent:
                out.append(("FAIL", p, f"owned by '{owners[0]['owner']}' ({owners[0]['what']}) — ask the user, or ask that agent"))
            continue
        my_lock = any(match(p, norm_paths(lk.get("paths", []))) for lk in mine)
        area = next((s for s in shared if match(p, s["paths"])), None)
        if area and not my_lock:
            out.append(("FAIL", p, f"shared area '{area['area']}' ({area['what']}) — claim a lock first: agent_guard.py lock claim {area['area']} --paths \"{p}\""))
            continue
        m = re.match(r"^src/series/([^/]+)/", p)
        if m and not my_lock:
            out.append(("FAIL", p, f"episode folder — claim it first: agent_guard.py lock claim series-{m.group(1)} --paths \"src/series/{m.group(1)}/\""))
    return out


def check_third_party(added: list[str], cfg: dict) -> list[tuple[str, str, str]]:
    """[REF_FRAMES_COMMITTED] an added/modified file is third-party reference media (deleting one is always fine)."""
    pats = THIRD_PARTY_MEDIA + list(cfg.get("third_party_media", []))
    return [("FAIL", p, "[REF_FRAMES_COMMITTED] third-party reference media — keep it in the gitignored local/ref/<style>/, never in git (public repo, copyright)")
            for p in (x.replace("\\", "/") for x in added) if match(p, pats)]


def check_lessons(agent: str, cfg: dict, old_base: str | None, new_base: str | None, new_files: dict[str, str]) -> list[tuple[str, str, str]]:
    """New lessons must be agent-namespaced files; the plain L### numbering is frozen."""
    out: list[tuple[str, str, str]] = []
    if agent == "human":
        return out
    pref = cfg["agents"].get(agent, {}).get("prefix", agent[:3].upper())
    ids = lambda t: {x.get("id") for x in (json.loads(t).get("lessons", []) if t else [])}  # noqa: E731
    try:
        added = ids(new_base) - ids(old_base) if new_base is not None else set()
    except Exception:
        added = set()
    for lid in sorted(x for x in added if x):
        out.append(("FAIL", "experience/lessons.json", f"new lesson '{lid}' added to the shared file — write experience/lessons.d/{agent}/<id>.json (id from agent_guard.py next-lesson)"))
    for path, text in new_files.items():
        try:
            lid = json.loads(text).get("id", "")
        except Exception:
            out.append(("FAIL", path, "not valid JSON"))
            continue
        if not lid.startswith(f"L-{pref}-"):
            out.append(("FAIL", path, f"lesson id '{lid}' must start with L-{pref}- (agent_guard.py next-lesson)"))
        elif pathlib.PurePosixPath(path).stem != lid:
            out.append(("FAIL", path, f"file name must be the lesson id ({lid}.json)"))
    return out


def report(findings: list[tuple[str, str, str]], override: str | None, header: str) -> int:
    fails = [f for f in findings if f[0] == "FAIL"]
    for lvl, p, why in findings:
        shown = "OVERRIDE" if (lvl == "FAIL" and override) else lvl
        print(f"  [{shown}] {p}: {why}")
    if fails and override:
        print(f"[AGENT GUARD] {header}: {len(fails)} block(s) overridden — reason: {override}")
        return 0
    if fails:
        print(f"[AGENT GUARD FAIL] {header}: {len(fails)} path(s) blocked. Fix: claim a lock you are allowed to, leave the path to its owner,"
              " or (only if the user approved) add a trailer `Override: <reason>`.")
        return 1
    print(f"[AGENT GUARD PASS] {header}")
    return 0


# ----------------------------------------------------------------------------------------------- hooks / CI
def cmd_check_commit(msgfile: str) -> int:
    cfg = load_cfg()
    msg = pathlib.Path(msgfile).read_text(encoding="utf-8", errors="replace")
    if msg.startswith("Merge ") or os.environ.get("GIT_REFLOG_ACTION", "").startswith(("merge", "pull")):
        return 0
    tr = trailers(msg)
    env = os.environ.get("AGENT_ID", "").strip().lower() or None
    if not tr["agent"]:
        print("[AGENT GUARD FAIL] commit message has no `Agent: <id>` trailer "
              f"(ids: {', '.join(cfg['agents'])}). Add it as the last lines of the message.")
        return 1
    if tr["agent"] not in cfg["agents"]:
        print(f"[AGENT GUARD FAIL] unknown agent '{tr['agent']}' — known: {', '.join(cfg['agents'])} ({CFG_PATH})")
        return 1
    if env and env != tr["agent"]:
        print(f"[AGENT GUARD FAIL] AGENT_ID={env} but the trailer says Agent: {tr['agent']} — one session, one id.")
        return 1
    agent = tr["agent"]
    staged = [ln for ln in git("diff", "--cached", "--name-only", "-z").split("\0") if ln]
    locks = merged_locks(read_locks_tree("HEAD") if git_ok("rev-parse", "-q", "--verify", "HEAD") else {}, read_locks_tree(""), remote_locks())
    change = {}
    for p in staged:
        if p.startswith(LOCK_DIR + "/"):
            change[p] = (_json_at("HEAD", p), _json_at("", p))
    f = check_paths(agent, staged, cfg, locks, lock_change=change)
    f += check_third_party([ln for ln in git("diff", "--cached", "--name-only", "--diff-filter=d", "-z").split("\0") if ln], cfg)
    f += _lesson_findings(agent, cfg, "HEAD", "", staged)
    return report(f, tr["override"], f"commit by '{agent}' ({len(staged)} file(s))")


def _json_at(ref: str, path: str) -> dict | None:
    spec = f"{ref}:{path}"
    if not git_ok("cat-file", "-e", spec):
        return None
    try:
        return json.loads(git("show", spec))
    except Exception:
        return None


def _text_at(ref: str, path: str) -> str | None:
    spec = f"{ref}:{path}"
    return git("show", spec) if git_ok("cat-file", "-e", spec) else None


def _lesson_findings(agent: str, cfg: dict, old_ref: str | None, new_ref: str, paths: list[str]) -> list[tuple[str, str, str]]:
    base_new = _text_at(new_ref, "experience/lessons.json") if "experience/lessons.json" in paths else None
    base_old = _text_at(old_ref, "experience/lessons.json") if (old_ref is not None and base_new is not None) else None
    files = {}
    for p in paths:
        if p.startswith("experience/lessons.d/") and p.endswith(".json"):
            t = _text_at(new_ref, p)
            if t is not None:
                files[p] = t
    return check_lessons(agent, cfg, base_old, base_new, files)


def cmd_check_range(rng: str) -> int:
    a, _, b = rng.partition("..")
    if not b:
        a, b = "", a
    if a in ("", ZERO) or not git_ok("cat-file", "-e", a + "^{commit}"):
        commits = [b]
    else:
        commits = git("rev-list", "--reverse", f"{a}..{b}").split()
    cfg_bad = 0
    print(f"[AGENT GUARD] checking {len(commits)} commit(s) in {rng}")
    for c in commits:
        parents = git("rev-list", "--parents", "-n", "1", c).split()[1:]
        msg = git("log", "-1", "--format=%B", c)
        subj = msg.splitlines()[0] if msg else ""
        if len(parents) > 1:
            continue
        if not git_ok("cat-file", "-e", f"{c}:{CFG_PATH}"):
            continue  # before the guard existed
        cfg = load_cfg(git("show", f"{c}:{CFG_PATH}"))
        tr = trailers(msg)
        if not tr["agent"] or tr["agent"] not in cfg["agents"]:
            print(f"  [FAIL] {c[:8]} {subj[:60]}: no/unknown `Agent:` trailer")
            cfg_bad += 1
            continue
        par = parents[0] if parents else None
        paths = [p for p in git("diff-tree", "--no-commit-id", "--name-only", "-r", "-z", *( [par, c] if par else ["--root", c])).split("\0") if p]
        at = dt.datetime.fromtimestamp(int(git("log", "-1", "--format=%ct", c).strip()), UTC)
        locks = merged_locks(read_locks_tree(par) if par else {}, read_locks_tree(c))
        change = {p: (_json_at(par, p) if par else None, _json_at(c, p)) for p in paths if p.startswith(LOCK_DIR + "/")}
        f = check_paths(tr["agent"], paths, cfg, locks, at=at, lock_change=change)
        added = [p for p in git("diff-tree", "--no-commit-id", "--name-only", "--diff-filter=d", "-r", "-z", *([par, c] if par else ["--root", c])).split("\0") if p]
        f += check_third_party(added, cfg)
        f += _lesson_findings(tr["agent"], cfg, par, c, paths)
        print(f"- {c[:8]} [{tr['agent']}] {subj[:70]}")
        cfg_bad += report(f, tr["override"], f"{c[:8]}") if f else 0
    print(f"[AGENT GUARD {'FAIL' if cfg_bad else 'PASS'}] {rng}: {cfg_bad} bad commit(s)")
    return 1 if cfg_bad else 0


def cmd_pre_push(stdin: str) -> int:
    bad = 0
    for line in stdin.splitlines():
        parts = line.split()
        if len(parts) != 4:
            continue
        lref, lsha, rref, rsha = parts
        if lsha == ZERO:
            print(f"[AGENT GUARD FAIL] deleting remote ref {rref} — ask the user to do this by hand.")
            bad += 1
            continue
        if rsha != ZERO and git_ok("cat-file", "-e", rsha + "^{commit}") and not git_ok("merge-base", "--is-ancestor", rsha, lsha):
            print(f"[AGENT GUARD FAIL] push to {rref} is not a fast-forward (force push). Never force: git fetch && git merge --ff-only / rebase.")
            bad += 1
            continue
        base = rsha if rsha != ZERO else (git("merge-base", lsha, "origin/main", check=False).strip() or "")
        bad += cmd_check_range(f"{base}..{lsha}" if base else lsha)
    return 1 if bad else 0


# ----------------------------------------------------------------------------------------------- user commands
def need_agent(cfg: dict, explicit: str | None) -> str:
    a = whoami(cfg, explicit)
    if not a:
        sys.exit(f"Who are you? Set AGENT_ID (one of: {', '.join(cfg['agents'])}) in your shell, or pass --agent.")
    if a not in cfg["agents"]:
        sys.exit(f"Unknown agent '{a}'. Known: {', '.join(cfg['agents'])} ({CFG_PATH}).")
    return a


def commit_only(paths: list[str], msg: str, agent: str, push: bool) -> None:
    full = f"{msg}\n\nAgent: {agent}\n"
    existing = [p for p in paths if (REPO / p).exists()]
    if existing:
        git("add", "--", *existing)
    gone = [p for p in paths if not (REPO / p).exists()]
    if gone:
        git("rm", "--cached", "-q", "--ignore-unmatch", "--", *gone)
    r = subprocess.run(["git", "commit", "-q", "-m", full, "--", *paths], cwd=REPO, capture_output=True, text=True, encoding="utf-8",
                       env={**os.environ, "AGENT_ID": agent})
    print((r.stdout + r.stderr).strip())
    if r.returncode:
        sys.exit("commit failed (see above)")
    if push:
        r = subprocess.run(["git", "push", "origin", "HEAD:main"], cwd=REPO, capture_output=True, text=True, encoding="utf-8",
                           env={**os.environ, "AGENT_ID": agent})
        print((r.stdout + r.stderr).strip())
        if r.returncode:
            sys.exit("push rejected: `git pull --ff-only` (or rebase), check `agent_guard.py lock list` — someone may have "
                     "claimed the same area first — then push again.")


def cmd_lock(args, cfg: dict) -> int:
    if args.op == "list":
        return cmd_status(args, cfg, locks_only=True)
    agent = need_agent(cfg, args.agent)
    area = re.sub(r"[^a-z0-9_.-]+", "-", (args.area or "").lower()).strip("-")
    if not area:
        sys.exit("lock needs an AREA name (e.g. series-<slug>, core-vehicles, experience-ledger)")
    rel = f"{LOCK_DIR}/{area}.json"
    path = REPO / rel
    if args.fetch:
        git("fetch", "-q", "origin", check=False)
    locks = merged_locks(read_locks_worktree(), remote_locks())
    cur = locks.get(area)
    hours = args.hours or cfg.get("lock_hours_default", 48)
    if args.op == "claim":
        if not args.paths and not area.startswith("token-"):
            sys.exit("claim needs --paths (globs: dir/ = whole folder, ** any depth). A lock with no paths is a token: "
                     "name it token-<what>, e.g. token-<shared-resource> (cloud renders need no token: they run in parallel).")
        args.paths = norm_paths(args.paths or [])
        if cur and lock_active(cur) and cur.get("owner") != agent:
            sys.exit(f"area '{area}' is held by '{cur['owner']}' until {wib(cur['expires'])}: {cur.get('note', '')}")
        for other in locks.values():
            if other.get("area") != area and other.get("owner") != agent and lock_active(other) and overlaps(args.paths, other.get("paths", [])):
                sys.exit(f"overlaps '{other['area']}' held by '{other['owner']}' until {wib(other['expires'])} ({', '.join(other['paths'])}). "
                         "Pick other paths or ask that agent / the user.")
        for o in cfg.get("owned", []):
            if o["owner"] != agent and overlaps(args.paths, o["paths"]):
                print(f"  note: overlaps '{o['what']}' owned by '{o['owner']}' — those paths stay blocked unless the user approves an Override.")
        lk = {"area": area, "owner": agent, "paths": args.paths, "since": iso(now()), "expires": iso(now() + dt.timedelta(hours=hours)),
              "note": args.note or ""}
    elif args.op == "renew":
        if not cur or cur.get("owner") != agent:
            sys.exit(f"no lock '{area}' of yours to renew")
        lk = {**cur, "expires": iso(now() + dt.timedelta(hours=hours))}
        lk.pop("unconfirmed", None)
        if args.note:
            lk["note"] = args.note
    else:  # release
        if not cur:
            sys.exit(f"no lock '{area}'")
        if cur.get("owner") != agent and lock_active(cur) and agent != "human":
            sys.exit(f"'{area}' belongs to '{cur['owner']}' and is still active — only they (or the user) release it")
        if path.exists():
            path.unlink()
        commit_only([rel], f"lock: release {area}", agent, args.push)
        print(f"released '{area}'")
        return 0
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(lk, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    commit_only([rel], f"lock: {args.op} {area} ({', '.join(lk['paths'])[:80] or 'token'})", agent, args.push)
    print(f"{args.op}ed '{area}' for {agent} until {wib(lk['expires'])}" + ("" if args.push else "  — not visible to other clones until you push"))
    return 0


def cmd_status(args, cfg: dict, locks_only: bool = False) -> int:
    agent = whoami(cfg, getattr(args, "agent", None))
    if not locks_only:
        git("fetch", "-q", "origin", check=False)
        print(f"agent id : {agent or '(not set — export AGENT_ID=<id>)'}  known: {', '.join(cfg['agents'])}")
        hooks = git("config", "core.hooksPath", check=False).strip()
        print(f"hooks    : {'ON (' + hooks + ')' if hooks == '.githooks' else 'OFF — run: python scripts/agent_guard.py install'}")
        if git_ok("rev-parse", "-q", "--verify", "origin/main"):
            behind = git("rev-list", "--count", "HEAD..origin/main").strip()
            ahead = git("rev-list", "--count", "origin/main..HEAD").strip()
            print(f"git      : {behind} commit(s) behind origin/main, {ahead} ahead" + ("  -> git merge --ff-only origin/main before editing" if behind != "0" else ""))
            if behind != "0":
                print(git("log", "--format=           %h %an: %s", "HEAD..origin/main", "-15").rstrip())
        dirty = git("status", "--porcelain").splitlines()
        if dirty:
            print(f"worktree : {len(dirty)} uncommitted path(s) — in a shared checkout some may be ANOTHER agent's work: stage only your own paths")
    locks = merged_locks(read_locks_worktree(), remote_locks())
    print(f"\nlocks ({len(locks)}):")
    for lk in sorted(locks.values(), key=lambda x: (x.get("owner", ""), x.get("area", ""))):
        st = "ACTIVE " if lock_active(lk) else "EXPIRED"
        flag = "  (migrated from LLM_COMMS.md — owner must renew or release)" if lk.get("unconfirmed") else ""
        print(f"  {st} {lk.get('owner', '?'):12} {lk.get('area', '?'):34} until {wib(lk['expires'])}{flag}")
        print(f"          paths: {', '.join(lk.get('paths', []))}")
        if lk.get("note"):
            print(f"          note : {lk['note'][:140]}")
    if not locks_only:
        print("\nowned (long-lived):")
        for o in cfg.get("owned", []):
            print(f"  {o['owner']:12} {o['what']}: {', '.join(o['paths'][:4])}{' ...' if len(o['paths']) > 4 else ''}")
        print("\nper-agent logs (newest entry first):")
        for a in cfg["agents"]:
            f = REPO / "comms" / f"{a}.md"
            first = next((ln for ln in f.read_text(encoding="utf-8").splitlines() if ln.startswith("## ")), "(none yet)") if f.exists() else "(no file)"
            print(f"  comms/{a}.md  {first[:110]}")
    return 0


def lesson_dir(agent: str) -> pathlib.Path:
    return REPO / "experience" / "lessons.d" / agent


def next_lesson_id(agent: str, cfg: dict, name: str = "") -> str:
    pref = cfg["agents"].get(agent, {}).get("prefix", agent[:3].upper())
    nums = [0]
    rx = re.compile(rf"^L-{pref}-(\d+)")
    d = lesson_dir(agent)
    for f in d.glob("*.json") if d.exists() else []:
        if m := rx.match(f.stem):
            nums.append(int(m.group(1)))
    if git_ok("rev-parse", "-q", "--verify", "origin/main"):
        for ln in git("ls-tree", "--name-only", "origin/main", f"experience/lessons.d/{agent}/", check=False).splitlines():
            if m := rx.match(ln.rsplit("/", 1)[-1]):
                nums.append(int(m.group(1)))
    slug = re.sub(r"[^A-Z0-9]+", "_", name.upper()).strip("_")
    return f"L-{pref}-{max(nums) + 1:03d}" + (f"_{slug}" if slug else "")


def cmd_log(args, cfg: dict) -> int:
    agent = need_agent(cfg, args.agent)
    f = REPO / "comms" / f"{agent}.md"
    text = f.read_text(encoding="utf-8") if f.exists() else comms_header(agent, cfg)
    sha = git("rev-parse", "--short", "HEAD", check=False).strip()
    entry = f"## {dt.datetime.now(WIB).strftime('%Y-%m-%d %H:%M WIB')} — {args.title}\n\n- HEAD at writing: `{sha}`\n\n{args.body.strip()}\n\n"
    marker = "<!-- entries: newest first -->"
    text = text.replace(marker, marker + "\n\n" + entry.rstrip() + "\n", 1) if marker in text else text + "\n" + entry
    f.write_text(re.sub(r"\n{3,}", "\n\n", text), encoding="utf-8")
    print(f"wrote entry to comms/{agent}.md (commit it with your change)")
    return 0


def comms_header(agent: str, cfg: dict) -> str:
    return (f"# comms/{agent}.md — log of agent `{agent}` ({cfg['agents'][agent]['name']})\n\n"
            f"Only `{agent}` writes here (enforced by scripts/agent_guard.py). Everyone reads it. Newest entry first.\n"
            "Each entry: what changed (commit range), files/areas, locks claimed/released, new lessons (L-xxx ids), new APIs or\n"
            "breaking changes others must respect, verification run + exact result, what is left / handoff.\n\n"
            "<!-- entries: newest first -->\n")


def cmd_install(_args, _cfg) -> int:
    git("config", "core.hooksPath", ".githooks")
    for h in (REPO / ".githooks").glob("*"):
        try:
            h.chmod(0o755)
        except Exception:
            pass
    print("hooks ON: core.hooksPath=.githooks (commit-msg checks every commit, pre-push checks every push).")
    print("This setting is per clone. In a checkout shared by several agents it applies to all of them — that is intended.")
    return 0


# ----------------------------------------------------------------------------------------------- self-test
def self_test() -> int:
    cfg = load_cfg()
    t0 = now()
    lk = lambda area, owner, paths, h=24: {"area": area, "owner": owner, "paths": paths, "since": iso(t0), "expires": iso(t0 + dt.timedelta(hours=h))}  # noqa: E731
    locks = {"series-foo": lk("series-foo", "muse", ["src/series/foo/"]), "core-veh": lk("core-veh", "antigravity", ["src/core/vehicles.ts"]),
             "old": lk("old", "muse", ["src/series/bar/"], h=-1), "mine": lk("mine", "claude", ["src/core/look*.ts", "src/series/baz/"])}
    cases = [
        ("claude", "LLM_COMMS.md", "FAIL"), ("human", "LLM_COMMS.md", None),
        ("claude", "comms/claude.md", None), ("claude", "comms/muse.md", "FAIL"),
        ("muse", "experience/lessons.d/muse/L-MUS-001_X.json", None), ("claude", "experience/lessons.d/muse/L-MUS-001_X.json", "FAIL"),
        ("claude", "src/series/foo/story.ts", "FAIL"), ("muse", "src/series/foo/story.ts", None),
        ("claude", "src/series/bar/story.ts", "FAIL"),  # expired lock -> episode folder still needs YOUR lock
        ("claude", "src/series/baz/world.ts", None), ("claude", "src/core/looks.ts", None),
        ("claude", "src/core/vehicles.ts", "FAIL"), ("claude", "src/core/toon.ts", "FAIL"),
        ("muse", "src/core/paperMood.ts", "FAIL"), ("claude", "src/core/paperMood.ts", None),
        ("claude", "scripts/some_new_tool.py", None), ("muse", "src/Root.tsx", "FAIL"),
        ("antigravity", "experience/lessons.json", "FAIL"), ("claude", "studios/dunia-bungkus/x.mjs", None),
    ]
    bad = 0
    for agent, p, want in cases:
        f = check_paths(agent, [p], cfg, locks)
        got = "FAIL" if any(x[0] == "FAIL" for x in f) else None
        ok = got == want
        bad += not ok
        print(f"{'ok  ' if ok else 'FAIL'} {agent:12} {p:50} -> {got or 'allowed'}{'' if ok else '  (want ' + str(want) + ') ' + str(f)}")
    # lock-file edits
    ch = {"comms/locks/series-foo.json": (locks["series-foo"], None)}
    f = check_paths("claude", ["comms/locks/series-foo.json"], cfg, locks, lock_change=ch)
    ok = any(x[0] == "FAIL" for x in f); bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} claude cannot delete muse's active lock")
    ch = {"comms/locks/old.json": (locks["old"], None)}
    f = check_paths("claude", ["comms/locks/old.json"], cfg, locks, lock_change=ch)
    ok = not any(x[0] == "FAIL" for x in f); bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} anyone may clear an EXPIRED lock (warned)")
    # lessons
    base_old = json.dumps({"lessons": [{"id": "L183_X"}]})
    base_new = json.dumps({"lessons": [{"id": "L183_X"}, {"id": "L184_NEW"}]})
    ok = any(x[0] == "FAIL" for x in check_lessons("claude", cfg, base_old, base_new, {})); bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} new numeric lesson in lessons.json is blocked")
    ok = not check_lessons("claude", cfg, base_old, base_old, {"experience/lessons.d/claude/L-CLA-001_A.json": json.dumps({"id": "L-CLA-001_A"})}); bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} namespaced lesson file passes")
    ok = any(x[0] == "FAIL" for x in check_lessons("claude", cfg, None, None, {"experience/lessons.d/claude/L-MUS-001_A.json": json.dumps({"id": "L-MUS-001_A"})})); bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} wrong prefix is blocked")
    # a lock whose paths came in as one space-joined string still blocks every path in it
    joined = {"j": lk("j", "muse", ["scripts/qa_x.mjs scripts/check_and_render.py experience/lessons.d/muse/"])}
    ok = any(x[0] == "FAIL" for x in check_paths("claude", ["scripts/check_and_render.py"], cfg, joined)) and         norm_paths(["src/series/kampung-bentar-doang/audio/sfx/412750_ticking of the clock 02_preview-hq-mp3.mp3"]) == ["src/series/kampung-bentar-doang/audio/sfx/412750_ticking of the clock 02_preview-hq-mp3.mp3"]; bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} [LOCK_PATHS_JOINED] space-joined lock paths still block; a real file name with spaces stays whole")
    # third-party reference media: adding one fails for everybody, deleting / our own stills pass
    ok = (bool(check_third_party(["docs/style_lab/x/ref_frames/01_a.png"], cfg)) and bool(check_third_party(["local/ref/x/a.png"], cfg))
          and not check_third_party(["docs/style_lab/x/grabstill_ours.png", "src/core/paperRefs.ts"], cfg)); bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} [REF_FRAMES_COMMITTED] reference media cannot be added")
    # trailers + globs + overlap
    tr = trailers("feat: x\n\nbody\n\nAgent: Muse\nOverride: user ok 12:00\nCo-Authored-By: a <b>\n")
    ok = tr == {"agent": "muse", "override": "user ok 12:00"}; bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} trailer parse {tr}")
    ok = match("scripts/tts_engine.py", ["scripts/{tts_engine,voice_direction}.*"]) and not match("scripts/tts_engine2.py", ["scripts/{tts_engine,voice_direction}.*"]); bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} brace globs")
    ok = (overlaps(["src/core/"], ["src/core/vehicles.ts"]) and overlaps(["src/core/vehicles.ts"], ["src/core/**"])
          and not overlaps(["src/series/a/"], ["src/series/b/"]) and not overlaps(["config/agent_ownership.json", ".agents/skills/"], ["config/{voice_direction,channels}.json"])
          and overlaps(["config/channels.json"], ["config/{voice_direction,channels}.json"])); bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} lock overlap")
    ok = report([("FAIL", "x", "y")], "user approved", "t") == 0 and report([("FAIL", "x", "y")], None, "t") == 1; bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} Override turns blocks into warnings")
    print(f"[AGENT GUARD SELF-TEST {'FAIL' if bad else 'PASS'}] {len(cases) + 11} cases")
    return 1 if bad else 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--agent", default=None, help="override identity (default: $AGENT_ID / git config agent.id)")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("install")
    sub.add_parser("status")
    sub.add_parser("self-test")
    lp = sub.add_parser("lock")
    lp.add_argument("op", choices=["claim", "renew", "release", "list"])
    lp.add_argument("area", nargs="?")
    lp.add_argument("--paths", nargs="+")
    lp.add_argument("--note", default="")
    lp.add_argument("--hours", type=float, default=None)
    lp.add_argument("--push", action="store_true", help="push right away so other clones see it")
    lp.add_argument("--no-fetch", dest="fetch", action="store_false")
    nl = sub.add_parser("next-lesson")
    nl.add_argument("--name", default="")
    lg = sub.add_parser("log")
    lg.add_argument("title")
    lg.add_argument("body", nargs="?", default="")
    cp = sub.add_parser("check-paths")
    cp.add_argument("paths", nargs="+")
    cc = sub.add_parser("check-commit")
    cc.add_argument("msgfile")
    cr = sub.add_parser("check-range")
    cr.add_argument("range")
    sub.add_parser("pre-push")
    a = ap.parse_args()
    cfg = load_cfg()
    if a.cmd == "install":
        return cmd_install(a, cfg)
    if a.cmd == "status":
        return cmd_status(a, cfg)
    if a.cmd == "self-test":
        return self_test()
    if a.cmd == "lock":
        return cmd_lock(a, cfg)
    if a.cmd == "next-lesson":
        agent = need_agent(cfg, a.agent)
        lid = next_lesson_id(agent, cfg, a.name)
        print(lid)
        print(f"write: experience/lessons.d/{agent}/{lid}.json  (same fields as a lessons.json entry, \"id\": \"{lid}\")", file=sys.stderr)
        return 0
    if a.cmd == "log":
        return cmd_log(a, cfg)
    if a.cmd == "check-paths":
        agent = need_agent(cfg, a.agent)
        return report(check_paths(agent, a.paths, cfg, merged_locks(read_locks_worktree(), remote_locks())), None, f"dry run for '{agent}'")
    if a.cmd == "check-commit":
        return cmd_check_commit(a.msgfile)
    if a.cmd == "check-range":
        return cmd_check_range(a.range)
    if a.cmd == "pre-push":
        return cmd_pre_push(sys.stdin.read())
    return 2


if __name__ == "__main__":
    sys.exit(main())
