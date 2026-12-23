"""picture + voice + music + sound effects -> final video at YouTube loudness. Needs: pip install numpy soundfile, and ffmpeg
usage: python mix.py picture.mp4 final.mp4 [music.mp3] [music_stop_second]
music_stop_second: the music cuts to silence there (put it right before the big hit, then let the hit land alone).
cues.json = [[second, "file.wav", volume_in_dB, length], ...]   e.g. [[0.4, "sfx/bowl.wav", -24, 1.0]]
Free sources: music = YouTube Audio Library (studio.youtube.com), effects = mixkit.co (check each license yourself)."""
import sys, os, json, subprocess, numpy as np, soundfile as sf
here = os.path.dirname(os.path.abspath(__file__)); R = 48000; pic, out = sys.argv[1:3]; music = sys.argv[3] if len(sys.argv) > 3 else None; stop = float(sys.argv[4]) if len(sys.argv) > 4 else None
load = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
T = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', pic], text=True)); N = int(T * R); db = lambda d: 10 ** (d / 20)
v = np.zeros(N); x = load(os.path.join(here, '../voice/voice.wav'))[:N]; v[:len(x)] = x; v *= db(-20) / np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)); y = v.copy()
cues = os.path.join(here, 'cues.json')
for t, f, vol, length in (json.load(open(cues)) if os.path.exists(cues) else []):
    s = load(os.path.join(here, f))[:int(length * R)].copy(); s /= np.abs(s).max() + 1e-9; n = min(int(.12 * R), len(s) // 3); s[-n:] *= np.linspace(1, 0, n); k = int(t * R); y[k:k + len(s)] += s[:max(0, N - k)] * db(vol)
if music:
    m = load(music); m = np.concatenate([m] * (1 + N // len(m)))[:N]; m /= np.sqrt(np.mean(m ** 2)); e = np.convolve(np.abs(v), np.ones(R // 4) / (R // 4), 'same')
    if stop is not None: j = int(stop * R); i = max(0, j - int(.04 * R)); m[j:] = 0; m[i:j] *= np.linspace(1, 0, j - i)   # 40 ms fade, then silence
    y += m * db(-30 - 5 * np.clip(e / .05, 0, 1))                                  # music drops while the voice talks
tmp = os.path.join(here, '_raw.wav'); sf.write(tmp, np.stack([y, y], 1) * .7, R)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pic, '-i', tmp, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-shortest', out], check=True); os.remove(tmp); print('saved', out)
