# Generate thumbnail people with local SDXL-Turbo (CPU, bf16). usage: people.py <sdxl_dir> <out_dir>
import sys, torch
from diffusers import AutoPipelineForText2Image
M, OUT = sys.argv[1], sys.argv[2]
torch.set_num_threads(4)
pipe = AutoPipelineForText2Image.from_pretrained(M, torch_dtype=torch.bfloat16, variant="fp16", low_cpu_mem_usage=True)
Q = ("photorealistic portrait photo, waist-up, looking at camera, sharp focus on face, 85mm lens, cinematic lighting, "
     "blurred autumn lake and golden trees in background")
P = {
    "her": "a kind pretty 46-year-old American woman with shoulder-length brown hair, red flannel shirt, "
           "hugging a scruffy golden retriever dog, warm confident smile",
    "bro": "a 50-year-old American businessman with slicked back hair in a navy suit and gold watch, shocked angry face, "
           "eyes wide, mouth open",
    "wife": "a glamorous blonde 45-year-old woman with big earrings and heavy makeup, shocked face, mouth open, "
            "hand over her mouth",
}
for name, p in P.items():
    for i in range(3):
        g = torch.Generator().manual_seed(100 + i)
        im = pipe(prompt=f"{p}, {Q}", num_inference_steps=4, guidance_scale=0.0, width=640, height=832, generator=g).images[0]
        im.save(f"{OUT}/{name}{i}.jpg", quality=95)
        print(name, i, flush=True)
