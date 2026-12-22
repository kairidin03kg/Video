# python3 -I video_kit3/talk.py → talk.json: открытие рта по громкости голоса, по кадру (30 к/с)
import json, os, subprocess
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 16000; FPS = 30; DUR = 30
VO = [.25, 3.05, 4.85, 7.6, 10.0, 12.1, 15.6, 17.95, 20.0, 20.8, 21.6, 25.7, 27.6]
env = np.zeros(DUR * FPS + 2)
for i, t0 in enumerate(VO):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(D, 'vo', f'vo_{i}.wav'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32)
    hop = SR // FPS
    for k in range(len(x) // hop):
        f = int(round(t0 * FPS)) + k
        if f < len(env): env[f] = max(env[f], float(np.sqrt(np.mean(x[k * hop:(k + 1) * hop] ** 2))))
env = env / (np.percentile(env[env > 0], 90) + 1e-9)
env = np.clip(env, 0, 1) ** .7
sm = np.copy(env)
for i in range(1, len(sm)): sm[i] = max(env[i], sm[i - 1] * .55)  # быстро открылся — плавно закрылся
json.dump([round(float(v), 3) for v in sm], open(os.path.join(D, 'talk.json'), 'w'))
print('talk frames', len(sm), 'max', sm.max())
