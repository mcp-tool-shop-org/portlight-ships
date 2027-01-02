import type { SiteConfig } from '@mcptoolshop/site-theme';

export const config: SiteConfig = {
  title: 'portlight-ships',
  description: 'Canon-driven 3D-turntable-to-LoRA pipeline that teaches diffusion models naval ship anatomy across 14 historical hulls.',
  logoBadge: 'PS',
  brandName: 'portlight-ships',
  repoUrl: 'https://github.com/mcp-tool-shop-org/portlight-ships',
  handbookUrl: 'handbook/',
  footerText: 'MIT Licensed — built by <a href="https://mcp-tool-shop.github.io/" style="color:var(--color-muted);text-decoration:underline">MCP Tool Shop</a>',

  hero: {
    badge: '14 Sourced Hulls · 336 Turntable Pairs · Hugging Face MIT LoRA & Dataset',
    headline: 'True rotational ship anatomy',
    headlineAccent: 'for 2.5D naval worlds.',
    description: 'Text prompts alone collapse ship headings into generic broadsides. portlight-ships renders 14 documented vessel hulls across 8 headings and 3 elevations on a deterministic Blender turntable, distilling rig-accurate naval anatomy into a Qwen-Image LoRA (`plsvessel`).',
    primaryCta: { href: '#usage', label: 'Reproduce pipeline' },
    secondaryCta: { href: 'handbook/', label: 'Read the Handbook' },
    previews: [
      { label: 'Plate gate', code: 'python pipeline/build_pristine_workflow.py --hull xebec --plate-only --out wf.json' },
      { label: 'Normalize', code: 'python pipeline/normalize_meshes.py --src ./meshes_raw --out ./meshes_norm' },
      { label: 'Train set', code: 'python pipeline/build_training_set.py --out ./_staging/ship-training' },
    ],
  },

  sections: [
    {
      kind: 'features',
      id: 'features',
      title: 'Why 3D Turntables Beat Prompted Headings',
      subtitle: 'Built for Portlight after three pure-2D diffusion experiments failed on near-symmetric ship hulls.',
      features: [
        {
          title: '14 Ratified Hulls Across 5 Traditions',
          desc: 'Covers cold-coast (carrack, fluyt, cog), crown-naval (galleon, frigate, brig, barque), longshore (brigantine, schooner, sloop), sunward-sea (caravel, xebec, galley), and far-trade (junk).',
        },
        {
          title: 'Asymmetric Pristine-Only LoRA Design',
          desc: 'Base Qwen-Image already understands ship damage while confusing rigs. Training exclusively on 336 pristine anatomy pairs teaches rigs cleanly while generalizing zero-shot to wrecked and weathered prompts (SigLIP2 wrecked 0.982 vs 0.069).',
        },
        {
          title: 'Rig-Bridging Alpha & Zero-Clip Guards',
          desc: 'Local dilated-mask flood fill bridges enclosed rigging sky pockets at tolerance 8 without eating pale sails, while check_no_clipping() computes exact mast reach from frame center.',
        },
        {
          title: 'Open MIT LoRA & Dataset',
          desc: 'Both mcp-tool-shop/portlight-ships-anatomy-lora (step 6000, rank 16, bf16) and the 336-pair sourced dataset publish openly under MIT on Hugging Face.',
        },
      ],
    },
    {
      kind: 'code-cards',
      id: 'usage',
      title: 'Pipeline Quickstart',
      cards: [
        {
          title: 'Stage 1 & 2 — Plate Gate to Approved Mesh',
          code: 'python pipeline/build_pristine_workflow.py --hull xebec --plate-only --out plate_wf.json\npython pipeline/build_pristine_workflow.py --hull xebec --from-plate xebec_approved.png --out mesh_wf.json',
        },
        {
          title: 'Stage 3 — Turntable Pack & Verification',
          code: 'python pipeline/build_pack.py --hull galleon --meshes ./meshes_norm --assets ./assets\npython pipeline/verify_pack.py --hull galleon --assets ./assets',
        },
        {
          title: 'Run Pipeline & Spin-Viewer Tests',
          code: 'python -m unittest discover -s pipeline/tests -v\nnode --test tools/spin-viewer.test.mjs',
        },
      ],
    },
  ],
};
