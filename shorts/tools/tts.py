"""Narration with Piper (local) + word timings with faster-whisper.
usage: python3 tts.py DIR [length_scale]   (reads DIR/script.txt, writes DIR/voice.wav and DIR/words.json)"""
import re, wave, json, sys, os
from piper import PiperVoice, SynthesisConfig
d=sys.argv[1]; ls=float(sys.argv[2]) if len(sys.argv)>2 else 0.9
VOICE=os.environ.get('PIPER_VOICE','/tmp/claude-0/s/251391061520/scratchpad/voices/en_US-ryan-high.onnx')
v=PiperVoice.load(VOICE)
txt=open(f'{d}/script.txt').read().strip()
sents=re.split(r'(?<=[.?!])\s+',txt)
cfg=SynthesisConfig(length_scale=ls)
out=None; sr=None
for s in sents:
    for ch in v.synthesize(s,syn_config=cfg):
        if out is None:
            sr=ch.sample_rate; out=wave.open(f'{d}/voice.wav','wb')
            out.setnchannels(1); out.setsampwidth(2); out.setframerate(sr)
        out.writeframes(ch.audio_int16_bytes)
    out.writeframes(b'\x00\x00'*int(0.08*sr))
out.close()
from faster_whisper import WhisperModel
m=WhisperModel('base',device='cpu',compute_type='int8')
import subprocess, numpy as np
raw=subprocess.run(['ffmpeg','-v','error','-i',f'{d}/voice.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
audio=np.frombuffer(raw,np.float32)
segs,_=m.transcribe(audio,word_timestamps=True,language='en')
words=[{'w':w.word.strip(),'s':round(w.start,3),'e':round(w.end,3)} for sg in segs for w in sg.words]
json.dump({'model':'faster-whisper base','text':' '.join(w['w'] for w in words),'words':words},open(f'{d}/words.json','w'),indent=0)
dur=words[-1]['e']; print(len(words),'words',round(dur,2),'s',round(len(words)/dur*60),'wpm')
