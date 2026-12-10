#!/usr/bin/env python3
"""PMU-A ships its mark as white lettering on a blue field. key-logo.py keys
dark ink off white paper, so it cannot read this one. This writes the positive
variant (law L12: no plate): field -> transparent, white lettering -> navy,
ring -> the field blue at half strength so the lettering stays on top.
Replace with the agency's own transparent artwork when it is supplied."""
import numpy as np
from PIL import Image

rgb = np.asarray(Image.open("logo-sources/logos/pmu-a.png").convert("RGB"), float)
rgb = rgb[8:-8, 8:-8]  # the export has a pale rim on its edges
field = np.array([rgb[4, 4], rgb[rgb.shape[0] // 2 - 80, 282]])  # outer field, inside a loop

white = np.clip((rgb[..., 0] - 160) / 70, 0, 1)
dist = np.min([np.linalg.norm(rgb - c, axis=2) for c in field], axis=0)
ring = np.clip((dist - 9) / 12, 0, 1) * (1 - white) * 0.5

alpha = white + ring * (1 - white)
navy, blue = np.array([38, 56, 108.0]), field[0]
colour = (navy * white[..., None] + blue * (ring * (1 - white))[..., None]) / np.maximum(alpha, 1e-6)[..., None]
out = Image.fromarray(np.dstack([colour, alpha * 255]).clip(0, 255).astype(np.uint8))
out = out.crop(out.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox())
out.thumbnail((640, 640), Image.LANCZOS)
out.save("public/Logos/pmu-a.png", optimize=True)
bg = Image.new("RGBA", out.size, (247, 245, 239, 255)); bg.alpha_composite(out)
print("pmu-a", out.size)
bg.save("/private/tmp/claude-501/s/323129624865/scratchpad/pmua-preview.png")
