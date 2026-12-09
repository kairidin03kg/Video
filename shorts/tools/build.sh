#!/bin/bash
# usage: tools/build.sh DIR NAME   -> DIR/NAME.mp4 + DIR/gauge-NAME/report.md
set -e
D=$1; N=$2; SK=${SKILL_DIR:-/tmp/claude-0/s/251391061520/scratchpad/repo}
cd "$(dirname "$0")/.."
python3 -c "
import sys,json;sys.path.insert(0,'tools')
import engine
w=engine.words_from('$D/words.json','$D/script.txt'); end=w[-1]['e']+0.12
sfx=[]
import importlib.util
spec=importlib.util.spec_from_file_location('s','$D/scenes.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
sfx=getattr(m,'SFX',[])
engine.mix_audio('$D/voice.wav', end, '$D/mix.wav', sfx=sfx)
json.dump({'model':'faster-whisper base, aligned to script','text':' '.join(x['w'] for x in w),'words':[dict(w=x['w'],s=round(x['s'],3),e=round(x['e'],3)) for x in w]},open('$D/words_script.json','w'),indent=0)
open('$D/shots.txt','w').write(','.join(f'{s.start:.2f}' for s in m.SHOTS))
engine.render_video('$D/scenes.py','$D/$N.mp4',end,'$D/mix.wav',workers=4)
"
cd $D; rm -rf gauge-$N
python3 $SK/scripts/measure.py $N.mp4 --out gauge-$N --shots $(cat shots.txt) > gauge.log 2>&1
cp words_script.json gauge-$N/words.json
python3 -W ignore $SK/scripts/compare.py gauge-$N > /dev/null 2>&1
sed -n 3p gauge-$N/report.md; grep -E "^\| [0-9]+ \| \*\*" gauge-$N/report.md | cut -c1-200; grep -E "\| \*\*no\*\* \|" gauge-$N/report.md | cut -c1-260
