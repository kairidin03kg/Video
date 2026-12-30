from faster_whisper import WhisperModel
import json
import numpy as np,wave
w_=wave.open("audio/v16.wav");A=np.frombuffer(w_.readframes(w_.getnframes()),"<i2").astype("float32")/32768
m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
seg,_=m.transcribe(A,language="fr",word_timestamps=True)
W=[]
for s in seg:
    print(f"{s.start:.2f}-{s.end:.2f} {s.text}",flush=True)
    W+=[[round(w.start,2),round(w.end,2),w.word] for w in s.words]
json.dump(W,open("words_raw.json","w"),ensure_ascii=False)
