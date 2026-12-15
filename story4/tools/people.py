# Generate thumbnail people with local SDXL-Turbo (CPU, bf16). usage: people.py <sdxl_dir> <out_dir>
import sys, torch
from diffusers import AutoPipelineForText2Image
M, OUT = sys.argv[1], sys.argv[2]
torch.set_num_threads(4)
pipe = AutoPipelineForText2Image.from_pretrained(M, torch_dtype=torch.bfloat16, variant="fp16", low_cpu_mem_usage=True)
Q = ("photorealistic portrait photo, waist-up, looking at camera, sharp focus on face, 85mm lens, cinematic lighting, "
     "blurred elegant ballroom with warm chandelier lights in background, high detail skin")
P = {
    "mom": "a kind elegant 63-year-old American woman with soft silver-brown bob haircut, wearing a pale blue silk dress, "
           "warm proud confident smile, gentle eyes, small pearl earrings",
    "vic": "a tall glamorous blonde 55-year-old rich woman in a cream suit and pearl necklace, shocked horrified face, "
           "eyes wide, mouth open, hand on her chest",
    "bride": "a beautiful 30-year-old bride with brown hair in a lace wedding gown and veil, shocked, tears in her eyes, "
             "hand over her mouth",
}
for name, p in P.items():
    for i in range(3):
        g = torch.Generator().manual_seed(100 + i)
        im = pipe(prompt=f"{p}, {Q}", num_inference_steps=4, guidance_scale=0.0, width=640, height=832, generator=g).images[0]
        im.save(f"{OUT}/{name}{i}.jpg", quality=95)
        print(name, i, flush=True)
