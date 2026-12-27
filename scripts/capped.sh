#!/bin/sh
# Runs a command under a hard memory and CPU cap, so a runaway build or test
# cannot freeze the machine. Without systemd the command runs as it is.
command -v systemd-run >/dev/null || exec "$@"
exec systemd-run --user --scope --quiet \
  -p MemoryMax=2G -p MemorySwapMax=0 -p TasksMax=256 -p CPUQuota=400% \
  -- nice -n 3 sh -c 'ulimit -c 0; exec "$@"' sh "$@"
