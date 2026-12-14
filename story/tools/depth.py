# Depth maps for every background (Depth Anything V2 Small) -> depth/<name>.png (white = near)
import glob, os, sys
import numpy as np
from PIL import Image
from transformers import pipeline

M, BG, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
pipe = pipeline("depth-estimation", model=M, device="cpu")
for f in sorted(glob.glob(f"{BG}/*.jpg")):
    o = f"{OUT}/{os.path.basename(f)[:-4]}.png"
    if os.path.exists(o):
        continue
    d = np.array(pipe(Image.open(f))["predicted_depth"].squeeze(), dtype=np.float32)
    d = (d - d.min()) / (d.max() - d.min() + 1e-6)
    Image.fromarray((d * 255).astype(np.uint8)).resize(Image.open(f).size, Image.BICUBIC).save(o)
    print(o, flush=True)
