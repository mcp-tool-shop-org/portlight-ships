---
title: Scripts & Hugging Face Reference
description: CLI flag reference for all pipeline scripts plus Hugging Face LoRA and dataset specifications.
sidebar:
  order: 3
---

## Pipeline CLI Scripts

| Script | Key Flags | Purpose |
| --- | --- | --- |
| `pipeline/build_pristine_workflow.py` | `--hull`, `--canon`, `--out`, `--show-prompt`, `--plate-only`, `--from-plate` | Assembles canon-derived ComfyUI JSON graphs for Stage-1 plate review or Stage-2 plate-to-GLB meshing. |
| `pipeline/build_ladder_workflow.py` | `--hull`, `--out`, `--api`, `--manifest` | Emits multi-state damage/rig workflow graphs for a ratified hull. |
| `pipeline/build_mesh_workflow.py` | `--hull`, `--state`, `--rig`, `--out` | Generates targeted state/rig mesh workflows. |
| `pipeline/build_full_workflow.py` | `--hull`, `--out`, `--manifest`, `--skip-mesh` | Chains end-to-end hull workflow generation. |
| `pipeline/normalize_meshes.py` | `--src`, `--out`, `--length`, `--report` | Scales and aligns imported GLB hulls onto the fleet's canonical length invariant. |
| `pipeline/cutout_plates.py` | `--src`, `--out`, `--norm`, `--tol` (`8`), `--bridge`, `--canvas`, `--margin` | Local chroma/background cutout with dilated rigging-pocket flood bridging and despill. |
| `pipeline/build_pack.py` | `--hull`, `--meshes`, `--assets`, `--blender`, `--size`, `--frame`, `--elev`, `--passes`, `--only`, `--force` | Renders multi-pass (`albedo`, `normal`, `depth`) 8-heading sprite packs and contact sheets. |
| `pipeline/build_training_set.py` | `--canon`, `--store`, `--blender`, `--out`, `--size`, `--frame`, `--only`, `--dry-run` | Produces all `336` captioned turntable pairs and enforces `check_no_clipping()`. |
| `pipeline/verify_pack.py` | `--hull`, `--assets` | Verifies rendered heading completeness, alpha transparency, and pack manifest integrity. |
| `pipeline/make_spin_gif.py` | `--hull`, `--channel`, `--cell`, `--cols`, `--ms`, `--out` | Exports animated turnaround previews for visual spin inspection. |

## Hugging Face Artifacts (MIT)

- **LoRA Weights:** [`mcp-tool-shop/portlight-ships-anatomy-lora`](https://huggingface.co/mcp-tool-shop/portlight-ships-anatomy-lora)
  - Base model: `Qwen-Image` (`bf16`)
  - Recommended step: `6000` (`rank 16`, `alpha 16`, `lr 1e-4`)
  - Trigger token: `plsvessel`
  - Prompting note: Use structured rig descriptions for hull anatomy, and phrase damage or weathering in natural English so base-model damage priors compose cleanly without fighting training captions.
- **Training Dataset:** [`mcp-tool-shop/portlight-ships-anatomy`](https://huggingface.co/datasets/mcp-tool-shop/portlight-ships-anatomy) (`336` PNG/caption pairs + `14` historical vessel canon files; metadata built via `tools/build_hf_metadata.py`).
