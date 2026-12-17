# Per-frame motion analysis: global camera motion (similarity transform via LK flow + RANSAC) and local residual motion.
import subprocess, numpy as np, cv2, json, sys
src = sys.argv[1]; out = sys.argv[2]
W, H = 320, 180
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={W}:{H}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
prev = None; rows = []; i = 0
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H: break
    f = np.frombuffer(b, np.uint8).reshape(H, W)
    if prev is not None:
        mad = float(np.mean(cv2.absdiff(f, prev)))
        tx = ty = sc = rot = 0.0; res = mad; inl = 0; n = 0
        if mad > 0.15:
            pts = cv2.goodFeaturesToTrack(prev, 300, 0.01, 6)
            if pts is not None and len(pts) >= 8:
                nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev, f, pts, None, winSize=(15, 15), maxLevel=3)
                good = st.ravel() == 1; a = pts[good]; b2 = nxt[good]; n = len(a)
                if n >= 8:
                    M, mask = cv2.estimateAffinePartial2D(a, b2, method=cv2.RANSAC, ransacReprojThreshold=1.0)
                    if M is not None:
                        inl = int(mask.sum())
                        sc = float(np.hypot(M[0, 0], M[1, 0])); rot = float(np.arctan2(M[1, 0], M[0, 0]))
                        tx, ty = float(M[0, 2]), float(M[1, 2])
                        warped = cv2.warpAffine(prev, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
                        d = cv2.absdiff(f, warped)[8:-8, 8:-8]
                        res = float(np.mean(d))
        rows.append([i, round(mad, 3), round(res, 3), round(tx, 3), round(ty, 3), round(sc, 5), round(rot, 5), inl, n])
    prev = f; i += 1
json.dump(rows, open(out, 'w'))
print('frames', i)
