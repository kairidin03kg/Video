#!/bin/bash
# save.sh MESSAGE : sources (no media) -> repository
S=/home/user/concierge-film; D=/home/user/Video/concierge-film; mkdir -p $D
(cd $S; tar cf - --exclude=node_modules --exclude=./out --exclude='./snap?*[0-9]' --exclude=./audio --exclude=./ready --exclude='*.mp3' --exclude='*.wav' --exclude='*.mp4' .) | tar xf - -C $D; cp $S/snap.sh $D/
cd /home/user/Video; git add concierge-film; git commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01MwGUHPeoWQfyhVe7zb5f9m"; git push -q -u origin claude/gifted-pasteur-ig4x2c 2>&1 | tail -2; git status -sb | head -2
