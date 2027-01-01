from faster_whisper import WhisperModel
import sys,wave,numpy as np
w=wave.open("audio/v16.wav");A=np.frombuffer(w.readframes(w.getnframes()),"<i2").astype("float32")/32768
m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
for a,b in((548,580),(610,628)):
  for s in m.transcribe(A[int(a*16000):int(b*16000)],language="fr",word_timestamps=True)[0]:print([(round(x.start+a,2),round(x.end+a,2),x.word) for x in s.words])
