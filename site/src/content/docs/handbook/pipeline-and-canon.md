---
title: Fleet Canon, Framing & Cutout Laws
description: How the 14 hulls, double-underscore naming contract, mast-reach framing, and rig-bridging alpha cutouts operate.
sidebar:
  order: 2
---

## The 14-Hull Fleet & Five Maritime Traditions

Rather than tying ships to real-world calendar centuries, `portlight-ships` organizes historical hull anatomy into five world traditions:

- **`cold-coast` (`carrack`, `fluyt`, `cog`):** Rounded high-capacity cargo hulls with prominent forecastles and sterncastles.
- **`crown-naval` (`galleon`, `frigate`, `brig`, `barque`):** Tall square-rigged warships and ocean traders with gun decks and stern ornament.
- **`longshore` (`brigantine`, `schooner`, `sloop`):** Fast, unadorned fore-and-aft coastal runners.
- **`sunward-sea` (`caravel`, `xebec`, `galley`):** Low-freeboard hulls carrying sweeping lateen yards and oar banks.
- **`far-trade` (`junk`):** Full-length battened lugsails, flat slab stern, and bowsprit-free foredeck.

## Double-Underscore Naming Contract

Every generated subject and training image obeys a fixed-arity delimiter scheme so hyphenated hull names parse unambiguously via `split("__")`:

```text
Subject ID:    <hull>__<state>__<rig>       ->  galleon__03-moderate__sails-open
Training Pair: <hull>__<elev>__<heading>    ->  xebec__mid__front_left
```

- **Damage states** carry zero-padded numeric prefixes (`01-pristine` through `05-destroyed`, which pairs with `sails-none`) so alphabetical sorting matches physical damage order.
- **Patina** (`new`, `seasoned`, `weathered`, `ancient`) stays separate from `01-pristine` so historical age never contaminates the baseline damage ladder.

## Hard-Won Optical & Cutout Calibration

1. **Reach From Center Beats Bounding-Box Span:** A sailing ship's hull mass sits low while tall masts extend asymmetrically upward. Setting ortho camera scale from total bbox span clipped `15/240` renders; `check_no_clipping()` measures true radial/vertical reach from the camera target (`--frame 12.78` after adding the `junk`).
2. **Dilated Rig-Bridging Alpha Cutout (`pipeline/cutout_plates.py`):** Standing and running rigging partition background pixels into closed sky triangles that edge flood-fill cannot reach. `cutout_plates.py` floods a morphologically dilated mask (`--bridge`) to cross thin lines, then intersects back against the strict tolerance-`8` colour mask (`--tol 8`) so pale canvas sails survive intact.
3. **Measured Turntable Lighting:** Inherited character-armour lighting (`> 1.0`) washed `46–78%` of hull saturation out of pale wood and canvas. Turntables lock `--light 0.35 --world 0.18`.
