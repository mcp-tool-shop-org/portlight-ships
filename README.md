<p align="center">
  <img src="https://raw.githubusercontent.com/mcp-tool-shop-org/brand/main/logos/portlight-ships/readme.png" alt="portlight-ships" width="400">
</p>

<p align="center">
  <a href="https://github.com/mcp-tool-shop-org/portlight-ships/actions/workflows/ci.yml"><img src="https://github.com/mcp-tool-shop-org/portlight-ships/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
  <a href="https://mcp-tool-shop-org.github.io/portlight-ships/"><img src="https://img.shields.io/badge/Landing_Page-live-blue" alt="Landing Page"></a>
  <a href="https://huggingface.co/mcp-tool-shop/portlight-ships-anatomy-lora"><img src="https://img.shields.io/badge/HuggingFace-LoRA-ffb000" alt="HuggingFace LoRA"></a>
  <a href="https://huggingface.co/datasets/mcp-tool-shop/portlight-ships-anatomy"><img src="https://img.shields.io/badge/HuggingFace-Dataset-ffb000" alt="HuggingFace Dataset"></a>
  <a href="https://scorecard.dev/viewer/?uri=github.com/mcp-tool-shop-org/portlight-ships"><img src="https://api.scorecard.dev/projects/github.com/mcp-tool-shop-org/portlight-ships/badge" alt="OpenSSF Scorecard"></a>
</p>

**A canon-driven pipeline that teaches a diffusion model ship anatomy.** Fourteen hulls, each traceable to a documented vessel, rendered from textured 3D so rotation is *true* rather than prompted — then distilled into a LoRA that knows what a xebec is.

![The fleet — 14 ratified hulls](https://raw.githubusercontent.com/mcp-tool-shop-org/brand/main/assets/portlight-ships/fleet.png)

Sprites for [Portlight](https://github.com/mcp-tool-shop-org/portlight) and its 2.5D client.

---

## The problem this exists to solve

Ship sprites failed three times before this. The root cause is specific: **diffusion models cannot generate ship headings.** Characters work because faces and poses give a strong directional signal. A ship is a near-symmetric object with no equivalent cue, so "port bow view" and "starboard quarter view" both come back as the same flattering broadside. RealVisXL, JuggernautXL + pixel-art-xl, and Zero123++ all failed this way.

**The fix is not a better prompt.** Rotational truth has to come from a textured 3D model on a deterministic turntable. Identity then holds across every heading because it is the same mesh:

![8-heading turnaround](https://raw.githubusercontent.com/mcp-tool-shop-org/brand/main/assets/portlight-ships/turnaround.png)

## The thing worth knowing

Before training, base Qwen-Image renders a **xebec**, a **brig**, a **brigantine** and a **junk** as four versions of the same generic square-rigger. The lateens, the battened lugsails, the rig distinctions simply do not exist in the base weights.

Yet base Qwen-Image renders a *wrecked* ship convincingly without training help.

![Base vs trained](https://raw.githubusercontent.com/mcp-tool-shop-org/brand/main/assets/portlight-ships/before-after.png)

The base model **has damage and lacks anatomy** — and that asymmetry drives the whole design. Teach it anatomy from `336` pristine turntable renders; borrow the damage vocabulary it already owns:

![Damage generalisation](https://raw.githubusercontent.com/mcp-tool-shop-org/brand/main/assets/portlight-ships/damage-generalisation.png)

Cross-checked with an external verifier (SigLIP2, a separate model family from the generator): `wrecked 0.982` vs `intact 0.255` on trained output, and `0.069 / 0.118` on a pristine render. Concept bleed checked the same way — a control prompt for a wooden chair scores `0.000` for "sailing ship" at every checkpoint.

## Known limitations

- **The brig and brigantine remain unseparated.** At matched seeds they render as the same vessel across checkpoints — under-squared early, over-squared late. Their captions differ by one clause across `24` images each, and the visual difference sits on a single mast's rig. `12` of the `14` hulls separate cleanly; this pair needs targeted negative/contrastive data rather than more steps or rank.
- **The junk's horizontal battens drop out.** Patina generalizes ("weathered" renders sun-bleached without weathered training pairs), while full-length sail battens soften away.
- **Tripo desaturates by ~13 points** uniformly across hulls, preserving hull-to-hull colour ordering while cooling absolute palette temperature.

## The fleet

Fourteen Director-ratified hulls grouped by maritime `tradition` rather than calendar era:

| Tradition | Hulls | Reads as |
|---|---|---|
| `cold-coast` | carrack, fluyt, cog | rounded cargo hulls, castles, high sterns |
| `crown-naval` | galleon, frigate, brig, barque | tall square rig, gun decks, ornament |
| `longshore` | brigantine, schooner, sloop | small, fore-and-aft, unadorned |
| `sunward-sea` | caravel, xebec, galley | low and sharp, lateens, oars |
| `far-trade` | junk | battened lugsails, slab stern, no bowsprit |

`patina` (`new` / `seasoned` / `weathered` / `ancient`) stays orthogonal to `damage` (`01-pristine` .. `05-destroyed`): damage says *this ship had a bad day*; patina says *this ship has a history*.

## Pipeline

```
  CANON  ────────────────────────────────────────────────────────────────
  canon/ships/<hull>.md
  rig_plan names every mast and sail. Prompts assemble from structured
  canon, never freehand prose — fix a rig once in canon.
                              │
  STAGE 1 · plate ────────────▼──────────────────────────────────────────
  one text→image plate per hull (`--plate-only`). Review before meshing.
                              │
  STAGE 2 · mesh ─────────────▼──────────────────────────────────────────
  [no-bg front, port profile, stern] → Tripo v3.1 → textured GLB
  `--from-plate` meshes the approved plate without regenerating it.
                              │
  STAGE 3 · render ───────────▼──────────────────────────────────────────
  Blender turntable · 8 headings × 3 elevations · true alpha + normal/depth
  captions derived from rig_plan → 336 image/caption pairs
                              │
  STAGE 4 · train ────────────▼──────────────────────────────────────────
  Qwen-Image LoRA, bf16, rank 16, lr 1e-4, 6000 steps (`plsvessel`)
```

## Naming contract

```
subject id     <hull>__<state>__<rig>      galleon__03-moderate__sails-open
training pair  <hull>__<elev>__<heading>   xebec__mid__front_left
```

Kebab-case *within* fields, double underscore *between* fields (`split("__")` safe even on hyphenated hull IDs). Numeric damage prefixes make lexical sort match damage progression; `05-destroyed` uses `sails-none` to keep field count invariant.

## Reproduce

```bash
# 1. Emit plate-only workflow to verify framing before meshing
python pipeline/build_pristine_workflow.py --hull xebec --plate-only --out wf.json

# 2. Mesh an approved plate (always pass --from-plate to preserve the reviewed image)
python pipeline/build_pristine_workflow.py --hull xebec --from-plate <plate-file> --out wf.json

# 3. Normalize meshes onto the fleet length invariant
python pipeline/normalize_meshes.py --src ./meshes_raw --out ./meshes_norm

# 4. Build the 336-pair training set (halts loudly via check_no_clipping() if any mast clips)
python pipeline/build_training_set.py --out ./_staging/ship-training

# 5. Run unit and viewer verification checks
python -m unittest discover -s pipeline/tests -v
```

## Model and dataset

Released on Hugging Face under MIT:

| Artifact | Link |
|---|---|
| Adapter (`step 6000`, rank 16, bf16, trigger `plsvessel`) | [`mcp-tool-shop/portlight-ships-anatomy-lora`](https://huggingface.co/mcp-tool-shop/portlight-ships-anatomy-lora) |
| Dataset (`336` pairs + `14` sourced canon specs) | [`mcp-tool-shop/portlight-ships-anatomy`](https://huggingface.co/datasets/mcp-tool-shop/portlight-ships-anatomy) |
| Dataset card source | [`hf/portlight-ships-anatomy/README.md`](hf/portlight-ships-anatomy/README.md) |
| Viewer metadata | [`hf/portlight-ships-anatomy/metadata.jsonl`](hf/portlight-ships-anatomy/metadata.jsonl) (`tools/build_hf_metadata.py`) |

## Security & Data Scope

- **Data touched:** Hull canon definitions (`hulls/`), ComfyUI workflow JSON outputs, local mesh/render directories passed explicitly via CLI flags (`--src`, `--out`, `--assets`), and Hugging Face dataset metadata files.
- **Data NOT touched:** No silent cloud uploads, no ambient directory crawls, and no multi-hundred-MB raw `.glb` build inputs committed to Git.
- **Telemetry:** None (`0` telemetry or analytics calls).

See [SECURITY.md](SECURITY.md) for vulnerability reporting.

## License

MIT — see [LICENSE](LICENSE).

---

<p align="center">
  Built by <a href="https://mcp-tool-shop.github.io/">MCP Tool Shop</a>
</p>
