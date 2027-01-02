---
title: Welcome to portlight-ships
description: Overview of the canon-driven 3D-turntable-to-LoRA naval ship pipeline for Portlight.
sidebar:
  order: 0
---

`portlight-ships` (`v0.1.0`) solves a structural failure mode in generative 2D naval art: **text-to-image diffusion models cannot reliably distinguish ship headings or historical sailing rigs from text prompts alone.**

## The Heading & Rig Problem

Characters carry strong front/back asymmetry (faces, chests, stances). Sailing vessels appear nearly symmetric at silhouette level, causing pure-2D pipelines (`RealVisXL`, `JuggernautXL + pixel-art-xl`, `Zero123++`) to collapse `"port bow"` and `"starboard quarter"` requests into identical broadside renders while blending lateen xebecs, lugsailed junks, and square-rigged brigs into a single generic tall ship.

`portlight-ships` introduces two core architectural insights:

1. **Rotational Truth From 3D Turntables:** Every hull starts from a structured `rig_plan` canon document, passes a reviewed 2D concept plate gate (`--plate-only`), reconstructs once into a textured 3D GLB (`--from-plate`), and renders on a calibrated Blender turntable across `8` headings × `3` camera elevations (`24` views × `14` hulls = `336` training pairs).
2. **Teach Anatomy, Borrow Damage:** Base `Qwen-Image` lacks historical rig vocabulary yet already renders splintered timber, torn canvas, and age patina accurately. By training a `rank 16` `bf16` LoRA (`plsvessel`, `6,000` steps) strictly on `336` pristine anatomy pairs, the adapter acquires `12/14` distinct vessel silhouettes while retaining zero-shot damage and patina generalization.

## Honest Scope & Documented Boundaries

- **Separated (`12/14` hulls):** Carrack, fluyt, cog, galleon, frigate, barque, schooner, sloop, caravel, xebec, galley, and junk silhouettes separate reliably.
- **Known limits:** `brig` vs `brigantine` remain conflated due to single-clause caption overlap on 24 samples each; horizontal sail battens on the `junk` soften away; and Tripo v3.1 mesh textures desaturate ~13 points uniformly relative to 2D plates.
