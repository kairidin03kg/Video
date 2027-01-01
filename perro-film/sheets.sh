#!/bin/bash
# contact sheets of several parts, one after the other
cd /home/user/perro-film; while pgrep -f "[.]/sheet.sh" >/dev/null; do sleep 1; done
for n in "$@"; do ./sheet.sh $n > out/sh$n.txt 2>&1; done
