#!/bin/bash
# job.sh CMD... : one heavy check at a time
cd /home/user/perro-film; exec 9>out/lock; flock 9; while pgrep -f "^/bin/bash ./spot.sh 3 k3" >/dev/null && [ "$3" != k3 ]; do sleep 2; done; "$@" 9>&-
