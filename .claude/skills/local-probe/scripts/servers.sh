#!/bin/sh
# A production build of the web app on this machine, with nothing leaving it but the public
# results feed (read-only, no key).
#
# Usage: sh servers.sh start [--no-build] | stop | status
#   PROBE_DIR   where logs go (default: $TMPDIR/workspace-probe) - pass your scratchpad
#
# There is no API and no database: the app keeps its data in the browser. What start
# guarantees: port 3000 was free, so what answers on it afterwards is this build.

set -u

here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../../../.." && pwd)
dir="${PROBE_DIR:-${TMPDIR:-/tmp}/workspace-probe}"
web='http://localhost:3000'

listener() { ss -ltnpH "sport = :$1" 2>/dev/null | grep -o 'pid=[0-9]*' | head -n 1 | cut -d= -f2; }

wait_for() {
  tries=0
  while [ "$tries" -lt "$2" ]; do
    code=$(curl -s -o /dev/null -w '%{http_code}' "$1")
    [ "$code" = "200" ] && return 0
    tries=$((tries + 1))
    sleep 1
  done
  return 1
}

stop() {
  pid=$(listener 3000)
  [ -z "$pid" ] && { echo '[probe] :3000 already free'; return 0; }
  # The name only: a full command line can carry a value, and this output is read by others.
  name=$(ps -o comm= -p "$pid")
  case "$name" in
    node* | next* | MainThread) kill "$pid" && echo "[probe] stopped :3000 ($name, pid $pid)" ;;
    *) echo "[probe] :3000 is held by '$name' (pid $pid), which this did not start - left alone" ;;
  esac
}

status() {
  pid=$(listener 3000)
  if [ -n "$pid" ]; then echo "[probe] :3000 listening (pid $pid)"; else echo '[probe] :3000 free'; fi
  echo "[probe] health: $(curl -s -o /dev/null -w '%{http_code}' "$web/api/health")"
}

start() {
  mkdir -p "$dir"
  if [ -n "$(listener 3000)" ]; then
    echo "[probe] :3000 is already in use - run '$0 stop', or free it, first"
    exit 1
  fi
  cd "$root" || exit 1
  if [ "${1:-}" != "--no-build" ]; then
    echo '[probe] building the web app...'
    pnpm --filter @christmas-lottery/web build >"$dir/build-web.log" 2>&1 || { tail -n 30 "$dir/build-web.log"; exit 1; }
  fi
  (
    cd "$root/apps/web" || exit 1
    setsid nohup pnpm exec next start -p 3000 >"$dir/web.log" 2>&1 </dev/null &
  )
  if ! wait_for "$web/api/health" 60; then
    echo '[probe] the web app did not come up:'
    tail -n 30 "$dir/web.log"
    stop
    exit 1
  fi
  echo "[probe] web up on :3000 - logs in $dir"
}

case "${1:-}" in
  start) start "${2:-}" ;;
  stop) stop ;;
  status) status ;;
  *) echo "usage: $0 start [--no-build] | stop | status"; exit 2 ;;
esac
