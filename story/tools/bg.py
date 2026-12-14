# SDXL-Turbo backgrounds from backgrounds.json -> bg/S01_0.jpg ...
import json, os, sys, torch
from diffusers import AutoPipelineForText2Image
torch.set_num_threads(4)
M, OUT, J = sys.argv[1], sys.argv[2], sys.argv[3]
p = AutoPipelineForText2Image.from_pretrained(M, torch_dtype=torch.bfloat16, variant="fp16", low_cpu_mem_usage=True)
STYLE = "cinematic film still, photorealistic, 35mm photo, soft natural light, highly detailed, emotional storytelling, "
for sid, prompts in json.load(open(J)).items():
    for i, pr in enumerate(prompts):
        f = f"{OUT}/{sid}_{i}.jpg"
        if os.path.exists(f): continue
        g = torch.Generator().manual_seed(hash(f) % 10**6)
        img = p(prompt=STYLE + pr, num_inference_steps=3, guidance_scale=0.0, width=1024, height=576, generator=g).images[0]
        img.save(f, quality=93); print(f, flush=True)
