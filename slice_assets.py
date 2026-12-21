#!/usr/bin/env python3
"""
NEXUS asset pipeline.

Reads the ORIGINAL images in assets/source/ (never modified) and writes
optimized WebP game assets into assets/<category>/, plus assets/manifest.json,
which records where every game asset came from (source file + crop box).

Usage (from the project root):
    pip install pillow numpy scipy
    python3 tools/slice_assets.py

Re-run it any time a source image changes. Output is deterministic.
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "source")
OUT = os.path.join(ROOT, "assets")

G1 = "group1/Gemini_Generated_Image_"
G2 = "group2/Gemini_Generated_Image_"

SPRITE_MAX = 900      # longest side of a cut-out sprite (px)
BG_QUALITY = 82
SPRITE_QUALITY = 95

# --- Full images (backgrounds) ------------------------------------------------
BACKGROUNDS = {
    "backgrounds/menu-nexus-tower":   G1 + "66ccd15714d93a9c.jpeg",
    "backgrounds/world-map":          G1 + "66ccd15714d93a9c (1).jpeg",
    "backgrounds/ui-frame":           G1 + "1181588408fe74bd.jpeg",
    "backgrounds/db-panel":           G1 + "90c41f97e4e0731f.jpeg",
    "worlds/w1-village-overview":     G1 + "1181588408fe74bd (2).jpeg",
    "worlds/w1-village-square":       G1 + "1181588408fe74bd (3).jpeg",
    "worlds/w2-library":              G1 + "1474e7f16c75eb05.jpeg",
    "worlds/w3-islands":              G1 + "fbd350438f78b42d.jpeg",
    "worlds/w4-dungeon":              G1 + "614890dade3cd964.jpeg",
    "worlds/w5-laboratory":           G2 + "4a3b4a30a3ab101b.jpeg",
    "worlds/w6-fortress":             G2 + "7fa1560ff5235a18.jpeg",
    "worlds/w6-fortress-corrupted":   G2 + "db954032d0c83759.jpeg",
}

# --- Transparent images holding ONE subject -------------------------------------
SINGLES = {
    "characters/player-architect":    G1 + "66ccd15714d93a9c.png",
    "companions/spirit-baby":         G1 + "66ccd15714d93a9c (1).png",
    "database/primary-key":           G1 + "fbd350438f78b42d (1).png",
    "database/foreign-key":           G1 + "fbd350438f78b42d (2).png",
    "database/join-portals":          G1 + "614890dade3cd964.png",
    "rewards/crystal-galaxy":         G1 + "1474e7f16c75eb05 (1).png",
}

# --- Transparent sprite sheets: names in reading order (rows top->bottom, left->right)
SHEETS = {
    G1 + "1474e7f16c75eb05.png": [
        "objects/w1-shop", "objects/w1-cottage", "objects/w1-archive",
        "objects/w1-mill", "objects/w1-town-hall"],
    G1 + "1474e7f16c75eb05 (2).png": [f"rewards/crystal-{i:02d}" for i in range(1, 13)],
    G1 + "614890dade3cd964 (1).png": ["objects/w4-door-1", "objects/w4-door-2", "objects/w4-door-3"],
    G1 + "614890dade3cd964 (2).png": [f"database/rune-{i:02d}" for i in range(1, 13)],
    G1 + "90c41f97e4e0731f (1).png": [f"database/scroll-{i}" for i in range(1, 7)],
    G1 + "90c41f97e4e0731f (2).png": [
        "database/type-text", "database/type-number", "database/type-date",
        "database/type-relation", "database/type-image"],
    G1 + "90c41f97e4e0731f.png": [f"objects/w2-shelf-{i}" for i in range(1, 6)],
    G1 + "fbd350438f78b42d.png": ["objects/w3-bridge-1", "objects/w3-bridge-2", "objects/w3-bridge-3"],
    G2 + "1771cf99a1565366.png": ["characters/enemy-corrupted", "effects/corruption"],
    G2 + "5124728463f01e49.png": ["objects/chest-closed", "objects/chest-open"],
    G2 + "5da87247d9dc1164.png": ["objects/storage-capsule", "objects/storage-cube", "objects/storage-archive"],
    G2 + "65d2998680bc847e.png": ["objects/w6-nexus-crystal", "objects/w6-backup-vault"],
    G2 + "714c822ce8ed615e.png": ["characters/npc-wizard", "characters/npc-king"],
    G2 + "77216282e2768f84.png": ["database/crud-create", "database/crud-read", "database/crud-update", "database/crud-delete"],
    G2 + "7db9db38c6808c98.png": ["companions/spirit-advanced", "companions/spirit-legendary"],
    G2 + "b92ac89365416335.png": ["characters/npc-merchant", "characters/npc-elder"],
    G2 + "cd57061ee8526e70.png": ["objects/w5-processor", "objects/w5-update-station", "objects/w5-validator"],
    G2 + "ddab832bd0311d18.png": ["characters/npc-automaton", "characters/npc-guardian"],
    G2 + "fccc63782aa7cd1e.png": ["objects/w6-tower-watch", "objects/w6-tower-shield", "objects/w6-tower-defense"],
}

# --- Labelled icon grid (JPEG, 5 x 4 cells, labels baked in) --------------------
ICON_SHEET = G1 + "1181588408fe74bd (1).jpeg"
ICON_NAMES = [
    "home", "world-map", "profile", "inventory", "quest",
    "database", "sql", "search", "knowledge", "companion",
    "settings", "sound", "achievement", "level", "experience",
    "coins", "health", "energy", "security", "help"]
ICON_GRID = dict(x0=35, y0=35, cw=216, ch=198.25, cols=5)


manifest = {}


def save(img, key, source, crop, quality):
    path = os.path.join(OUT, key + ".webp")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    w, h = img.size
    scale = min(1.0, SPRITE_MAX / max(w, h)) if img.mode == "RGBA" else 1.0
    if scale < 1.0:
        img = img.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
    if img.mode == "RGBA" and max(img.size) <= 400:
        # small glowing sprites: lossless, so soft glows keep a clean edge
        img.save(path, "WEBP", lossless=True, quality=100, method=6)
    elif img.mode == "RGBA":
        img.save(path, "WEBP", quality=quality, alpha_quality=100, exact=True, method=6)
    else:
        img.save(path, "WEBP", quality=quality, method=6)
    manifest[key] = {
        "file": "assets/" + key + ".webp",
        "width": img.size[0], "height": img.size[1],
        "source": "assets/source/" + source,
        "crop": crop,
    }


def alpha_of(img):
    return np.array(img.getchannel("A"))


def find_sprites(img, expected):
    """Split a sheet into sprites. Returns (box, mask) pairs in reading order.
    Small sparkles near a sprite stay attached to it; each mask holds only that
    sprite's own pixels, so a neighbour can never leak into the crop."""
    a = alpha_of(img) > 24
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=5))
    sprites, small = [], []
    for i, sl in enumerate(ndimage.find_objects(lab), start=1):
        y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        item = {"box": [x0, y0, x1, y1], "ids": [i]}
        (sprites if (y1 - y0) * (x1 - x0) > 15000 else small).append(item)
    for s in small:
        cx, cy = (s["box"][0] + s["box"][2]) / 2, (s["box"][1] + s["box"][3]) / 2
        def gap(b):
            dx = max(b[0] - cx, 0, cx - b[2]); dy = max(b[1] - cy, 0, cy - b[3])
            return (dx * dx + dy * dy) ** 0.5
        if sprites:
            t = min(sprites, key=lambda sp: gap(sp["box"]))
            if gap(t["box"]) < 40:
                b = t["box"]
                b[0] = min(b[0], s["box"][0]); b[1] = min(b[1], s["box"][1])
                b[2] = max(b[2], s["box"][2]); b[3] = max(b[3], s["box"][3])
                t["ids"] += s["ids"]
    if len(sprites) != expected:
        raise SystemExit(f"expected {expected} sprites, found {len(sprites)}")
    sprites.sort(key=lambda sp: (sp["box"][1] + sp["box"][3]) / 2)
    rows = []
    for sp in sprites:
        b = sp["box"]; cy = (b[1] + b[3]) / 2
        for r in rows:
            if r["top"] <= cy <= r["bottom"]:
                r["items"].append(sp); break
        else:
            rows.append({"top": b[1], "bottom": b[3], "items": [sp]})
    ordered = []
    for r in rows:
        ordered += sorted(r["items"], key=lambda sp: sp["box"][0])
    # Keep each sprite's whole soft glow: every visible pixel belongs to the
    # sprite whose core is nearest (no hard cut-off ring, no neighbour leakage).
    alpha = alpha_of(img)
    dists = [ndimage.distance_transform_edt(~np.isin(lab, sp["ids"])) for sp in ordered]
    nearest = np.argmin(np.stack(dists), axis=0)
    out = []
    for i, sp in enumerate(ordered):
        mask = (nearest == i) & (dists[i] < 80) & (alpha > 0)
        ys, xs = np.where(mask)
        box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        out.append((box, mask))
    return out


def tight_crop(img, box, pad=10):
    """Shrink a box to the real visible pixels inside it, plus padding."""
    x0, y0, x1, y1 = box
    a = alpha_of(img)[y0:y1, x0:x1] > 1
    ys, xs = np.where(a)
    X0 = max(0, x0 + xs.min() - pad); Y0 = max(0, y0 + ys.min() - pad)
    X1 = min(img.width, x0 + xs.max() + 1 + pad); Y1 = min(img.height, y0 + ys.max() + 1 + pad)
    return [int(X0), int(Y0), int(X1), int(Y1)]


def key_icon(cell):
    """Turn a dark icon tile into a transparent icon (soft key on the tile colour)."""
    rgb = np.asarray(cell.convert("RGB")).astype(np.float32)
    h, w, _ = rgb.shape
    border = np.concatenate([rgb[:6].reshape(-1, 3), rgb[-6:].reshape(-1, 3),
                             rgb[:, :6].reshape(-1, 3), rgb[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    dist = np.sqrt(((rgb - bg) ** 2).sum(-1))
    alpha = np.clip((dist - 14) / 26, 0, 1)
    alpha = ndimage.gaussian_filter(alpha, 0.6)
    # un-mix the background colour from semi-transparent edge pixels
    a3 = np.maximum(alpha[..., None], 1e-3)
    fg = np.clip((rgb - bg * (1 - a3)) / a3, 0, 255)
    out = np.dstack([fg, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def main():
    if not os.path.isdir(SRC):
        raise SystemExit("assets/source/ not found")

    for key, src in BACKGROUNDS.items():
        img = Image.open(os.path.join(SRC, src)).convert("RGB")
        save(img, key, src, None, BG_QUALITY)

    for key, src in SINGLES.items():
        img = Image.open(os.path.join(SRC, src)).convert("RGBA")
        box = tight_crop(img, [0, 0, img.width, img.height], pad=12)
        save(img.crop(box), key, src, box, SPRITE_QUALITY)

    for src, names in SHEETS.items():
        img = Image.open(os.path.join(SRC, src)).convert("RGBA")
        for name, (box, mask) in zip(names, find_sprites(img, len(names))):
            arr = np.array(img)
            arr[..., 3] = np.where(mask, arr[..., 3], 0)
            own = Image.fromarray(arr, "RGBA")
            box = tight_crop(own, box)
            save(own.crop(box), name, src, box, SPRITE_QUALITY)

    sheet = Image.open(os.path.join(SRC, ICON_SHEET)).convert("RGB")
    g = ICON_GRID
    for i, name in enumerate(ICON_NAMES):
        c, r = i % g["cols"], i // g["cols"]
        x = round(g["x0"] + c * g["cw"]); y = round(g["y0"] + r * g["ch"])
        # icon art only: the label occupies the bottom of each cell
        box = [x + 33, y + 6, x + g["cw"] - 33, y + 156]
        icon = key_icon(sheet.crop(box))
        save(icon, "icons/" + name, ICON_SHEET, box, SPRITE_QUALITY)

    with open(os.path.join(OUT, "manifest.json"), "w") as f:
        json.dump(dict(sorted(manifest.items())), f, indent=2)
    print(f"{len(manifest)} assets written")


if __name__ == "__main__":
    sys.exit(main())
