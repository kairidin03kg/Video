# Generate thumbnail people with local SDXL-Turbo (CPU, bf16). usage: people.py <sdxl_dir> <out_dir>
import sys, torch
from diffusers import AutoPipelineForText2Image
M, OUT = sys.argv[1], sys.argv[2]
torch.set_num_threads(4)
pipe = AutoPipelineForText2Image.from_pretrained(M, torch_dtype=torch.bfloat16, variant="fp16", low_cpu_mem_usage=True)
Q = ("photorealistic portrait photo, waist-up, looking at camera, sharp focus on face, 85mm lens, cinematic lighting, "
     "blurred modern glass office with city view in background")
P = {
    "ceo": "an elegant confident 62-year-old American businesswoman with short stylish silver-blonde hair, cream blazer, "
           "pearl earrings, warm proud knowing smile",
    "ex": "a 62-year-old tanned American businessman with gray slicked back hair in a navy suit, shocked face, "
          "eyes wide, mouth open, pale",
    "brit": "a glamorous 39-year-old blonde woman in a red dress with perfect makeup, shocked horrified face, mouth open",
}
for name, p in P.items():
    for i in range(3):
        g = torch.Generator().manual_seed(100 + i)
        im = pipe(prompt=f"{p}, {Q}", num_inference_steps=4, guidance_scale=0.0, width=640, height=832, generator=g).images[0]
        im.save(f"{OUT}/{name}{i}.jpg", quality=95)
        print(name, i, flush=True)
