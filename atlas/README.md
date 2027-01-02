# portlight-ships: how it works

Mapped at 2027-01-02 from commit 7a4cb5c by Atlas 1.28.0.

## What this is

9 parts, mostly images (256 files); code in Python (19), Astro (3), CSS (2), HTML (2), JavaScript (2), TypeScript (2) and PowerShell (1). Work enters through 4 doors; the busiest is CI, which reaches 3 parts. It deploys a site to GitHub Pages.

## What changed since 2027-01-02 (2038e99)

- Deploy site to GitHub Pages (.github/workflows/pages.yml) is a new door. It starts on a push to main touching 2 paths; or by hand. It runs site/astro.config.mjs and site/src/.
- assets/ is now read by site/src/content/docs/handbook/getting-started.md.
- site/src/content/docs/ is now read by site/astro.config.mjs.
- site/src/content/docs/handbook/ is now read by site/astro.config.mjs.
- And 1 more new writer or reader of a place.
- site/astro.config.mjs is new and belongs to no part, so atlas check fails on it against the previous map.
- site/package-lock.json is new and belongs to no part, so atlas check fails on it against the previous map.
- site/package.json is new and belongs to no part, so atlas check fails on it against the previous map.
- And 14 more new files that belong to no part.
- 20 files added and 2 changed content, across 2 parts.

## What comes in

1. **CI.** On a pull request to main; on a push to main touching 5 paths; or by hand. Runs pipeline/tests/; checks hulls/, pipeline/ and tools/.
2. **Atlas.** On a pull request to main except when only **/*.md changes; on a push to main except when only **/*.md changes; or by hand. Runs no file this map can see.
3. **Deploy site to GitHub Pages.** On a push to main touching 2 paths; or by hand. Runs site/astro.config.mjs and site/src/.
4. **OpenSSF Scorecard.** On a `branch_protection_rule` event; on a schedule (`13 10 * * 6`), Saturday at 10:13 UTC; or by hand. Runs no file this map can see.

## What happens through CI

1. The workflow runs pipeline/tests/ in pipeline; it checks hulls/ in hulls, pipeline/ in pipeline and tools/ in tools.

## Who reads the results

CI writes nothing this map can see.

## The other doors

**Atlas** runs no file this map can see.

**Deploy site to GitHub Pages** runs site/astro.config.mjs and site/src/, and deploys the site.

**OpenSSF Scorecard** runs no file this map can see and uploads a SARIF report to code scanning.

## What breaks what

- **hulls/** holds files written by pipeline and read by pipeline, the repository root and tools, and by 1 test; a hand edit reaches every reader.

## What tends to change together

No two source files changed together often enough to name.

Window: 180 days; a pair counts from 3 shared commits, since the window holds fewer than 30 qualifying commits.

## What no test touches

- **tools** is imported by no test.

## Written but never read

Every written place has a reader.

## Helpers that look duplicated

No two parts export a helper that looks alike.

## Generated, never hand-edited

- **hulls/** holds files written by pipeline/build_pack.py and pipeline/make_spin_gif.py.

## Hand-authored

People write .github/, docs/, hf/ and the repository root. The data in .claude/ and assets/ is written by no code this map names; 1 write with a path built at run time may land here.

## Where to start

CI runs no code this map can follow; it only checks code, so there is no path of files to read in order.

## What this map cannot see

- 1 write and 4 reads use paths built at run time and are not named here.
- 15 writes and 10 reads go to a path their caller passes, not to this repository.
- 2 writes and 3 reads go to the directory the command is run in or a path their caller passes, not to this repository.
- 17 files belong to no part: site/astro.config.mjs, site/package-lock.json, site/package.json and 14 more.
- Statistics confidence is low: fewer than 30 qualifying commits in the window, and fewer than 25 source files reach 10 revisions.

Regenerate with `npx --yes @dogfood-lab/atlas map`.
