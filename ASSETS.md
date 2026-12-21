# Asset inventory

All 38 original images are kept unchanged, with their original filenames, in `assets/source/group1/` and `assets/source/group2/`. The game loads optimized WebP copies; `assets/manifest.json` records the source file, crop box and any processing for every game asset.

## How the game assets are made

1. `tools/slice_assets.py` cuts the sprite sheets and writes every asset. Each sprite keeps its whole soft glow: every visible pixel is assigned to the nearest sprite, so there is no hard cut-off ring and nothing from a neighbouring sprite. Small sprites (≤ 400 px) are saved lossless; larger ones at WebP quality 95 with full-quality transparency; backgrounds at quality 82.
2. `tools/upscale_backgrounds.py` (optional, needs PyTorch) makes the 12 full-screen images sharper for QHD, retina and phone screens: a 4× Real-ESRGAN upscale (RealESRGAN_x4plus_anime_6B), resized to 2× the original (2,688 × 1,512), colour-matched to the original, with 25% of a plain enlargement blended back in to keep the painted texture.

Game assets: **116** (from 38 originals).

## backgrounds

| Game asset | Size | Source image | Crop (x0, y0, x1, y1) | Processing |
|---|---|---|---|---|
| `assets/backgrounds/db-panel.webp` | 2688×1512 | `group1/Gemini_Generated_Image_90c41f97e4e0731f.jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |
| `assets/backgrounds/menu-nexus-tower.webp` | 2688×1512 | `group1/Gemini_Generated_Image_66ccd15714d93a9c.jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |
| `assets/backgrounds/ui-frame.webp` | 2688×1512 | `group1/Gemini_Generated_Image_1181588408fe74bd.jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |
| `assets/backgrounds/world-map.webp` | 2688×1512 | `group1/Gemini_Generated_Image_66ccd15714d93a9c (1).jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |

## characters

| Game asset | Size | Source image | Crop (x0, y0, x1, y1) | Processing |
|---|---|---|---|---|
| `assets/characters/enemy-corrupted.webp` | 542×548 | `group2/Gemini_Generated_Image_1771cf99a1565366.png` | [12, 174, 554, 722] | – |
| `assets/characters/npc-automaton.webp` | 486×581 | `group2/Gemini_Generated_Image_ddab832bd0311d18.png` | [71, 99, 557, 680] | – |
| `assets/characters/npc-elder.webp` | 374×778 | `group2/Gemini_Generated_Image_b92ac89365416335.png` | [723, 86, 1097, 864] | – |
| `assets/characters/npc-guardian.webp` | 505×804 | `group2/Gemini_Generated_Image_ddab832bd0311d18.png` | [602, 43, 1107, 847] | – |
| `assets/characters/npc-king.webp` | 520×821 | `group2/Gemini_Generated_Image_714c822ce8ed615e.png` | [575, 23, 1095, 844] | – |
| `assets/characters/npc-merchant.webp` | 488×801 | `group2/Gemini_Generated_Image_b92ac89365416335.png` | [77, 43, 565, 844] | – |
| `assets/characters/npc-wizard.webp` | 592×818 | `group2/Gemini_Generated_Image_714c822ce8ed615e.png` | [0, 19, 592, 837] | – |
| `assets/characters/player-architect.webp` | 675×900 | `group1/Gemini_Generated_Image_66ccd15714d93a9c.png` | [0, 0, 864, 1152] | – |

## companions

| Game asset | Size | Source image | Crop (x0, y0, x1, y1) | Processing |
|---|---|---|---|---|
| `assets/companions/spirit-advanced.webp` | 524×774 | `group2/Gemini_Generated_Image_7db9db38c6808c98.png` | [0, 80, 524, 854] | – |
| `assets/companions/spirit-baby.webp` | 900×900 | `group1/Gemini_Generated_Image_66ccd15714d93a9c (1).png` | [0, 0, 1024, 1024] | – |
| `assets/companions/spirit-legendary.webp` | 661×820 | `group2/Gemini_Generated_Image_7db9db38c6808c98.png` | [491, 44, 1152, 864] | – |

## database

| Game asset | Size | Source image | Crop (x0, y0, x1, y1) | Processing |
|---|---|---|---|---|
| `assets/database/crud-create.webp` | 299×434 | `group2/Gemini_Generated_Image_77216282e2768f84.png` | [0, 223, 299, 657] | – |
| `assets/database/crud-delete.webp` | 269×302 | `group2/Gemini_Generated_Image_77216282e2768f84.png` | [864, 284, 1133, 586] | – |
| `assets/database/crud-read.webp` | 294×304 | `group2/Gemini_Generated_Image_77216282e2768f84.png` | [263, 267, 557, 571] | – |
| `assets/database/crud-update.webp` | 308×364 | `group2/Gemini_Generated_Image_77216282e2768f84.png` | [575, 270, 883, 634] | – |
| `assets/database/foreign-key.webp` | 900×900 | `group1/Gemini_Generated_Image_fbd350438f78b42d (2).png` | [0, 0, 1024, 1024] | – |
| `assets/database/join-portals.webp` | 900×900 | `group1/Gemini_Generated_Image_614890dade3cd964.png` | [0, 0, 1024, 1024] | – |
| `assets/database/primary-key.webp` | 900×900 | `group1/Gemini_Generated_Image_fbd350438f78b42d (1).png` | [0, 0, 1024, 1024] | – |
| `assets/database/rune-01.webp` | 259×287 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [10, 7, 269, 294] | – |
| `assets/database/rune-02.webp` | 234×237 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [311, 22, 545, 259] | – |
| `assets/database/rune-03.webp` | 302×295 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [580, 0, 882, 295] | – |
| `assets/database/rune-04.webp` | 300×297 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [852, 0, 1152, 297] | – |
| `assets/database/rune-05.webp` | 277×303 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [0, 279, 277, 582] | – |
| `assets/database/rune-06.webp` | 310×272 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [286, 302, 596, 574] | – |
| `assets/database/rune-07.webp` | 275×273 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [579, 288, 854, 561] | – |
| `assets/database/rune-08.webp` | 248×275 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [889, 270, 1137, 545] | – |
| `assets/database/rune-09.webp` | 256×283 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [0, 577, 256, 860] | – |
| `assets/database/rune-10.webp` | 276×279 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [311, 585, 587, 864] | – |
| `assets/database/rune-11.webp` | 302×277 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [569, 587, 871, 864] | – |
| `assets/database/rune-12.webp` | 297×275 | `group1/Gemini_Generated_Image_614890dade3cd964 (2).png` | [853, 589, 1150, 864] | – |
| `assets/database/scroll-1.webp` | 445×488 | `group1/Gemini_Generated_Image_90c41f97e4e0731f (1).png` | [0, 0, 445, 488] | – |
| `assets/database/scroll-2.webp` | 455×457 | `group1/Gemini_Generated_Image_90c41f97e4e0731f (1).png` | [308, 0, 763, 457] | – |
| `assets/database/scroll-3.webp` | 450×399 | `group1/Gemini_Generated_Image_90c41f97e4e0731f (1).png` | [679, 32, 1129, 431] | – |
| `assets/database/scroll-4.webp` | 512×513 | `group1/Gemini_Generated_Image_90c41f97e4e0731f (1).png` | [0, 346, 512, 859] | – |
| `assets/database/scroll-5.webp` | 448×445 | `group1/Gemini_Generated_Image_90c41f97e4e0731f (1).png` | [346, 419, 794, 864] | – |
| `assets/database/scroll-6.webp` | 398×396 | `group1/Gemini_Generated_Image_90c41f97e4e0731f (1).png` | [718, 439, 1116, 835] | – |
| `assets/database/type-date.webp` | 315×340 | `group1/Gemini_Generated_Image_90c41f97e4e0731f (2).png` | [514, 185, 829, 525] | – |
| `assets/database/type-image.webp` | 323×407 | `group1/Gemini_Generated_Image_90c41f97e4e0731f (2).png` | [1021, 177, 1344, 584] | – |
| `assets/database/type-number.webp` | 281×326 | `group1/Gemini_Generated_Image_90c41f97e4e0731f (2).png` | [272, 180, 553, 506] | – |
| `assets/database/type-relation.webp` | 307×341 | `group1/Gemini_Generated_Image_90c41f97e4e0731f (2).png` | [777, 215, 1084, 556] | – |
| `assets/database/type-text.webp` | 314×395 | `group1/Gemini_Generated_Image_90c41f97e4e0731f (2).png` | [0, 185, 314, 580] | – |

## effects

| Game asset | Size | Source image | Crop (x0, y0, x1, y1) | Processing |
|---|---|---|---|---|
| `assets/effects/corruption.webp` | 537×643 | `group2/Gemini_Generated_Image_1771cf99a1565366.png` | [591, 128, 1128, 771] | – |

## icons

| Game asset | Size | Source image | Crop (x0, y0, x1, y1) | Processing |
|---|---|---|---|---|
| `assets/icons/achievement.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [500, 438, 650, 588] | – |
| `assets/icons/coins.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [68, 636, 218, 786] | – |
| `assets/icons/companion.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [932, 239, 1082, 389] | – |
| `assets/icons/database.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [68, 239, 218, 389] | – |
| `assets/icons/energy.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [500, 636, 650, 786] | – |
| `assets/icons/experience.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [932, 438, 1082, 588] | – |
| `assets/icons/health.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [284, 636, 434, 786] | – |
| `assets/icons/help.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [932, 636, 1082, 786] | – |
| `assets/icons/home.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [68, 41, 218, 191] | – |
| `assets/icons/inventory.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [716, 41, 866, 191] | – |
| `assets/icons/knowledge.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [716, 239, 866, 389] | – |
| `assets/icons/level.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [716, 438, 866, 588] | – |
| `assets/icons/profile.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [500, 41, 650, 191] | – |
| `assets/icons/quest.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [932, 41, 1082, 191] | – |
| `assets/icons/search.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [500, 239, 650, 389] | – |
| `assets/icons/security.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [716, 636, 866, 786] | – |
| `assets/icons/settings.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [68, 438, 218, 588] | – |
| `assets/icons/sound.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [284, 438, 434, 588] | – |
| `assets/icons/sql.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [284, 239, 434, 389] | – |
| `assets/icons/world-map.webp` | 150×150 | `group1/Gemini_Generated_Image_1181588408fe74bd (1).jpeg` | [284, 41, 434, 191] | – |

## objects

| Game asset | Size | Source image | Crop (x0, y0, x1, y1) | Processing |
|---|---|---|---|---|
| `assets/objects/chest-closed.webp` | 492×519 | `group2/Gemini_Generated_Image_5124728463f01e49.png` | [57, 206, 549, 725] | – |
| `assets/objects/chest-open.webp` | 525×567 | `group2/Gemini_Generated_Image_5124728463f01e49.png` | [598, 158, 1123, 725] | – |
| `assets/objects/storage-archive.webp` | 419×571 | `group2/Gemini_Generated_Image_5da87247d9dc1164.png` | [733, 151, 1152, 722] | – |
| `assets/objects/storage-capsule.webp` | 298×412 | `group2/Gemini_Generated_Image_5da87247d9dc1164.png` | [0, 305, 298, 717] | – |
| `assets/objects/storage-cube.webp` | 411×404 | `group2/Gemini_Generated_Image_5da87247d9dc1164.png` | [279, 280, 690, 684] | – |
| `assets/objects/w1-archive.webp` | 369×392 | `group1/Gemini_Generated_Image_1474e7f16c75eb05.png` | [761, 0, 1130, 392] | – |
| `assets/objects/w1-cottage.webp` | 409×488 | `group1/Gemini_Generated_Image_1474e7f16c75eb05.png` | [374, 0, 783, 488] | – |
| `assets/objects/w1-mill.webp` | 563×449 | `group1/Gemini_Generated_Image_1474e7f16c75eb05.png` | [51, 415, 614, 864] | – |
| `assets/objects/w1-shop.webp` | 403×332 | `group1/Gemini_Generated_Image_1474e7f16c75eb05.png` | [0, 55, 403, 387] | – |
| `assets/objects/w1-town-hall.webp` | 547×463 | `group1/Gemini_Generated_Image_1474e7f16c75eb05.png` | [596, 369, 1143, 832] | – |
| `assets/objects/w2-shelf-1.webp` | 311×403 | `group1/Gemini_Generated_Image_90c41f97e4e0731f.png` | [451, 31, 762, 434] | – |
| `assets/objects/w2-shelf-2.webp` | 345×345 | `group1/Gemini_Generated_Image_90c41f97e4e0731f.png` | [807, 93, 1152, 438] | – |
| `assets/objects/w2-shelf-3.webp` | 370×826 | `group1/Gemini_Generated_Image_90c41f97e4e0731f.png` | [46, 15, 416, 841] | – |
| `assets/objects/w2-shelf-4.webp` | 250×410 | `group1/Gemini_Generated_Image_90c41f97e4e0731f.png` | [474, 436, 724, 846] | – |
| `assets/objects/w2-shelf-5.webp` | 361×416 | `group1/Gemini_Generated_Image_90c41f97e4e0731f.png` | [755, 430, 1116, 846] | – |
| `assets/objects/w3-bridge-1.webp` | 483×314 | `group1/Gemini_Generated_Image_fbd350438f78b42d.png` | [0, 0, 483, 314] | – |
| `assets/objects/w3-bridge-2.webp` | 707×442 | `group1/Gemini_Generated_Image_fbd350438f78b42d.png` | [204, 83, 911, 525] | – |
| `assets/objects/w3-bridge-3.webp` | 875×522 | `group1/Gemini_Generated_Image_fbd350438f78b42d.png` | [241, 333, 1116, 855] | – |
| `assets/objects/w4-door-1.webp` | 345×458 | `group1/Gemini_Generated_Image_614890dade3cd964 (1).png` | [32, 223, 377, 681] | – |
| `assets/objects/w4-door-2.webp` | 423×547 | `group1/Gemini_Generated_Image_614890dade3cd964 (1).png` | [369, 196, 792, 743] | – |
| `assets/objects/w4-door-3.webp` | 367×528 | `group1/Gemini_Generated_Image_614890dade3cd964 (1).png` | [767, 216, 1134, 744] | – |
| `assets/objects/w5-processor.webp` | 403×444 | `group2/Gemini_Generated_Image_cd57061ee8526e70.png` | [0, 196, 403, 640] | – |
| `assets/objects/w5-update-station.webp` | 406×393 | `group2/Gemini_Generated_Image_cd57061ee8526e70.png` | [375, 233, 781, 626] | – |
| `assets/objects/w5-validator.webp` | 358×385 | `group2/Gemini_Generated_Image_cd57061ee8526e70.png` | [794, 241, 1152, 626] | – |
| `assets/objects/w6-backup-vault.webp` | 573×721 | `group2/Gemini_Generated_Image_65d2998680bc847e.png` | [557, 82, 1130, 803] | – |
| `assets/objects/w6-nexus-crystal.webp` | 536×797 | `group2/Gemini_Generated_Image_65d2998680bc847e.png` | [11, 0, 547, 797] | – |
| `assets/objects/w6-tower-defense.webp` | 382×671 | `group2/Gemini_Generated_Image_fccc63782aa7cd1e.png` | [752, 67, 1134, 738] | – |
| `assets/objects/w6-tower-shield.webp` | 395×623 | `group2/Gemini_Generated_Image_fccc63782aa7cd1e.png` | [378, 119, 773, 742] | – |
| `assets/objects/w6-tower-watch.webp` | 400×645 | `group2/Gemini_Generated_Image_fccc63782aa7cd1e.png` | [0, 97, 400, 742] | – |

## rewards

| Game asset | Size | Source image | Crop (x0, y0, x1, y1) | Processing |
|---|---|---|---|---|
| `assets/rewards/crystal-01.webp` | 277×290 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [0, 9, 277, 299] | – |
| `assets/rewards/crystal-02.webp` | 305×309 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [283, 0, 588, 309] | – |
| `assets/rewards/crystal-03.webp` | 285×296 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [570, 12, 855, 308] | – |
| `assets/rewards/crystal-04.webp` | 297×302 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [853, 0, 1150, 302] | – |
| `assets/rewards/crystal-05.webp` | 299×323 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [0, 271, 299, 594] | – |
| `assets/rewards/crystal-06.webp` | 327×315 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [268, 278, 595, 593] | – |
| `assets/rewards/crystal-07.webp` | 309×328 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [564, 274, 873, 602] | – |
| `assets/rewards/crystal-08.webp` | 295×312 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [856, 280, 1151, 592] | – |
| `assets/rewards/crystal-09.webp` | 300×315 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [0, 549, 300, 864] | – |
| `assets/rewards/crystal-10.webp` | 289×301 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [276, 563, 565, 864] | – |
| `assets/rewards/crystal-11.webp` | 318×294 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [568, 570, 886, 864] | – |
| `assets/rewards/crystal-12.webp` | 295×306 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (2).png` | [857, 558, 1152, 864] | – |
| `assets/rewards/crystal-galaxy.webp` | 900×900 | `group1/Gemini_Generated_Image_1474e7f16c75eb05 (1).png` | [0, 0, 1024, 1024] | – |

## worlds

| Game asset | Size | Source image | Crop (x0, y0, x1, y1) | Processing |
|---|---|---|---|---|
| `assets/worlds/w1-village-overview.webp` | 2688×1512 | `group1/Gemini_Generated_Image_1181588408fe74bd (2).jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |
| `assets/worlds/w1-village-square.webp` | 2688×1512 | `group1/Gemini_Generated_Image_1181588408fe74bd (3).jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |
| `assets/worlds/w2-library.webp` | 2688×1512 | `group1/Gemini_Generated_Image_1474e7f16c75eb05.jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |
| `assets/worlds/w3-islands.webp` | 2688×1512 | `group1/Gemini_Generated_Image_fbd350438f78b42d.jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |
| `assets/worlds/w4-dungeon.webp` | 2688×1512 | `group1/Gemini_Generated_Image_614890dade3cd964.jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |
| `assets/worlds/w5-laboratory.webp` | 2688×1512 | `group2/Gemini_Generated_Image_4a3b4a30a3ab101b.jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |
| `assets/worlds/w6-fortress.webp` | 2688×1512 | `group2/Gemini_Generated_Image_7fa1560ff5235a18.jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |
| `assets/worlds/w6-fortress-corrupted.webp` | 2688×1512 | `group2/Gemini_Generated_Image_db954032d0c83759.jpeg` | full image | 2x: Real-ESRGAN x4plus_anime_6B, colour-matched, 25% blend with Lanczos 2x |

## Not provided (handled without new images)

- Corrupted versions of buildings: the region backdrop is desaturated and regains colour as missions are completed; the Citadel switches between the corrupted and the restored fortress artwork.
- A dedicated guide for some regions: guides are reused where they fit (Orin, Tobin).
- The labelled icon sheet (`1181588408fe74bd (1).jpeg`) has its labels baked in. The pipeline cuts the icon part of each cell and removes the dark tile background.