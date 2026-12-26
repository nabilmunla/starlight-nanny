#!/bin/bash
# Everything, quick checks first; stops at the first failure. Files other tasks have not written yet are skipped.
#   bash tests/all.sh          bash tests/all.sh quick   (no browser)
set -e
cd "$(dirname "$0")"
run(){ [ -e "$2" ] || { echo "-- $2: not there yet"; return 0; }; echo "== $*"; "$@"; }
run node load.js
run node save.js
run node text.js
run node unit.js
run node mech.js
run node place.js
run node chaos.js
run node bot.js
[ "$1" = quick ] && { echo "ALL OK (quick)"; exit 0; }
run python3 start.py
run python3 play.py
run python3 blank.py
run python3 flicker.py
run python3 audio.py
run python3 perf.py
echo "ALL OK"
