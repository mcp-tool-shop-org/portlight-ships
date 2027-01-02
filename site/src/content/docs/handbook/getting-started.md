---
title: Getting Started
description: Environment setup, workflow emission, mesh normalization, turntable rendering, and pack verification.
sidebar:
  order: 1
---

## Prerequisites

- **Python:** `3.11+` (`Pillow`, `numpy`, `PyYAML`, `trimesh`)
- **Blender:** Required for Stage-3 deterministic `8`-heading turntable and normal/depth pass rendering (`pipeline/turntable.py`, `pipeline/stage3_render_pack.py`)
- **Node.js:** `20+` (optional, for running `tools/spin-viewer.test.mjs`)

## Installation & Self-Check

```bash
git clone https://github.com/mcp-tool-shop-org/portlight-ships.git
cd portlight-ships
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
pip install -e ".[dev]"

# Run zero-GPU unit and spin-viewer tests
python -m unittest discover -s pipeline/tests -v
node --test tools/spin-viewer.test.mjs
```

## End-to-End Hull Workflow

### 1. Generate & Review the Concept Plate (`--plate-only`)
Never pay for 3D meshing until the hull's mast count, sail plan, and sheer line pass inspection on a single plate:

```bash
python pipeline/build_pristine_workflow.py --hull xebec --plate-only --out xebec_plate.wf.json
python pipeline/validate_graph.py xebec_plate.wf.json
```

### 2. Reconstruct 3D Mesh From the Approved Plate (`--from-plate`)
Always supply `--from-plate <approved_file>` — omitting it causes the default workflow to regenerate an unreviewed plate:

```bash
python pipeline/build_pristine_workflow.py --hull xebec --from-plate xebec_plate.png --out xebec_mesh.wf.json
```

### 3. Normalize Length & Render Turntable Packs
Raw `.glb` meshes stay in an external mesh store (`400 MB+` across the fleet, excluded via `.gitignore`):

```bash
python pipeline/normalize_meshes.py --src ./mesh_store/raw --out ./mesh_store/norm --report norm_report.json
python pipeline/build_pack.py --hull xebec --meshes ./mesh_store/norm --assets ./assets
python pipeline/verify_pack.py --hull xebec --assets ./assets
```

### 4. Assemble the 336-Pair LoRA Training Set

```bash
python pipeline/build_training_set.py --store ./mesh_store/norm --out ./_staging/ship-training
```

If any masthead or bowsprit touches the frame boundary at high elevation, `check_no_clipping()` halts the build and prints the exact new `--frame` scalar required for the fleet.
