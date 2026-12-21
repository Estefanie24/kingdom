#!/usr/bin/env python3
"""
Sharper full-screen artwork for high-density screens (optional step).

Run AFTER tools/slice_assets.py. For every full-screen background it:
  1. upscales the ORIGINAL image in assets/source/ 4x with Real-ESRGAN
     (RRDBNet, RealESRGAN_x4plus_anime_6B weights, tools/rrdbnet_upscale.py),
  2. resizes to 2x the original size,
  3. matches its colour statistics to a plain 2x enlargement of the original,
  4. blends in 25% of that enlargement to keep the painted texture,
  5. writes assets/<key>.webp and records the processing in assets/manifest.json.
The originals are never modified.

Requirements (CPU is enough, about 90 s per image):
    pip install torch --index-url https://download.pytorch.org/whl/cpu
    weights: https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth
Usage (from the project root):
    python3 tools/upscale_backgrounds.py path/to/RealESRGAN_x4plus_anime_6B.pth [cache_dir]
"""
import json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
BLEND = 0.25      # share of the plain enlargement kept for texture
QUALITY = 85


def colour_match(img, ref):
    a = np.asarray(img, np.float32); r = np.asarray(ref, np.float32)
    out = (a - a.mean((0, 1))) / (a.std((0, 1)) + 1e-6) * r.std((0, 1)) + r.mean((0, 1))
    return Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8))


def main():
    weights = sys.argv[1]
    cache = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, ".upscale-cache")
    man_path = os.path.join(ROOT, "assets", "manifest.json")
    manifest = json.load(open(man_path))
    keys = [k for k in manifest if k.startswith(("backgrounds/", "worlds/"))]
    model = None
    for k in keys:
        e = manifest[k]
        src_path = os.path.join(ROOT, e["source"])
        src = Image.open(src_path).convert("RGB")
        x4_path = os.path.join(cache, os.path.splitext(os.path.basename(src_path))[0] + "_x4.png")
        if not os.path.exists(x4_path):
            import torch
            from rrdbnet_upscale import RRDBNet, upscale
            if model is None:
                model = RRDBNet()
                sd = torch.load(weights, map_location="cpu", weights_only=True)
                model.load_state_dict(sd.get("params_ema", sd)); model.eval()
            os.makedirs(cache, exist_ok=True)
            upscale(model, src).save(x4_path)
        size = (src.width * 2, src.height * 2)
        plain = src.resize(size, Image.LANCZOS)
        ai = colour_match(Image.open(x4_path).convert("RGB").resize(size, Image.LANCZOS), plain)
        final = Image.blend(ai, plain, BLEND)
        final.save(os.path.join(ROOT, e["file"]), "WEBP", quality=QUALITY, method=6)
        e.update(width=size[0], height=size[1],
                 processing="2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x")
        print(k, size)
    json.dump(manifest, open(man_path, "w"), indent=2)


if __name__ == "__main__":
    main()
