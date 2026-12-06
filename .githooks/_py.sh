# shared by the hooks: find a working Python 3 (Windows: `python` / `py`; the WindowsApps `python3` stub does not run)
for c in python py python3; do
  if command -v "$c" >/dev/null 2>&1 && "$c" -c "import sys; sys.exit(0 if sys.version_info[0] == 3 else 1)" >/dev/null 2>&1; then PY="$c"; break; fi
done
if [ -z "$PY" ]; then echo "[agent-guard] no python 3 found — install it (the guard cannot run)"; exit 1; fi
