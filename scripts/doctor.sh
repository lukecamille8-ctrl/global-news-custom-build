#!/usr/bin/env bash
# Read-only environment inspection for macOS/Linux. No changes are made.
set +e

printf '\n=== OPERATING SYSTEM ===\n'
uname -a
if [ -r /etc/os-release ]; then cat /etc/os-release; fi
if command -v sw_vers >/dev/null 2>&1; then sw_vers; fi

printf '\n=== HARDWARE ===\n'
if command -v sysctl >/dev/null 2>&1; then
  sysctl -n hw.memsize 2>/dev/null | awk '{printf "RAM_GB: %.1f\n", $1/1024/1024/1024}'
elif command -v free >/dev/null 2>&1; then free -h
fi
df -h . 2>/dev/null | sed -n '1,2p'

printf '\n=== DEVELOPMENT TOOLS ===\n'
for tool in node npm git docker code cursor; do
  if command -v "$tool" >/dev/null 2>&1; then
    printf '%s: ' "$tool"
    case "$tool" in
      code|cursor) "$tool" --version 2>&1 | head -n 2 ;;
      *) "$tool" --version 2>&1 | head -n 2 ;;
    esac
  else
    printf '%s: NOT FOUND\n' "$tool"
  fi
done

printf '\n=== DOCKER COMPOSE / DAEMON ===\n'
if command -v docker >/dev/null 2>&1; then
  docker compose version 2>&1 | head -n 2
  docker info --format 'Docker daemon: {{.ServerVersion}}; OS: {{.OperatingSystem}}' 2>&1 | head -n 2
else
  printf 'Docker CLI: NOT FOUND\n'
fi

printf '\n=== END OF READ-ONLY DIAGNOSTIC ===\n'
printf 'Review this output before installing or changing anything.\n'
