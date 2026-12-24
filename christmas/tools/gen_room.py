# Generate cozy Christmas living-room backgrounds with SDXL-Turbo (CPU).
import sys, torch
from diffusers import AutoPipelineForText2Image
M, OUT, N = sys.argv[1], sys.argv[2], int(sys.argv[3])
pipe = AutoPipelineForText2Image.from_pretrained(M, torch_dtype=torch.bfloat16, variant="fp16")
P = ("cozy christmas living room at night, large stone fireplace in the center with burning logs and bright fire, "
     "decorated christmas tree with warm golden lights and red ornaments on the left, red stockings hanging on mantel, "
     "garland with fairy lights, candles, wrapped presents, window with snowy night outside on the right, armchair with plaid blanket, "
     "warm golden light, highly detailed digital painting, cinematic, symmetrical composition")
for s in range(N):
    g = torch.Generator().manual_seed(100 + s)
    im = pipe(P, num_inference_steps=4, guidance_scale=0.0, width=1024, height=576, generator=g).images[0]
    im.save(f"{OUT}/room_{s}.png"); print("ok", s, flush=True)
