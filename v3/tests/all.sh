#!/bin/bash
# Everything, quick checks first; stops at the first failure. Tests of other tasks run as soon as their file is there.
#   bash v3/tests/all.sh          bash v3/tests/all.sh quick   (no browser)
set -e
cd "$(dirname "$0")"
run(){ [ -e "$2" ] || { echo "-- $2: not there yet"; return 0; }; echo "== $*"; "$@"; }
web(){ [ -e "$1" ] || { echo "-- $1: not there yet"; return 0; }; echo "== $*"; flock /tmp/sn3.lock python3 "$@"; }
run node load.js
run node house.js
run node text.js
run node code.js
run node rules.js
run node bot.js --same
run node bot.js
[ "$1" = quick ] && { echo "ALL OK (quick)"; exit 0; }
web fingers.py
# the long ones in parts, so that the one browser of this machine is free in between
for part in first later pent pent2 chal chal2 court court2 steam steam2 en844 ru1280 small save moved moved2 moved3 moved4 life frantic; do web play.py $part; done
web flicker.py self play
web flicker.py cards house
web flicker.py turn bar
web audio.py
web perf.py
echo "ALL OK"
