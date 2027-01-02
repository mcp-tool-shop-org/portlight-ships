# portlight-ships: how it works

Mapped at 2027-01-02 from commit 20e438b by Atlas 1.28.0.

## What this is

9 parts, mostly images (254 files); code in Python (18), HTML (2), JavaScript (1) and PowerShell (1). Work enters through 3 doors; the busiest is CI, which reaches 3 parts.

## What changed since 2027-01-02 (2442ac2)

- assets/galleon__01-pristine__sails-open/albedo/front.png is now read by tools/spin-viewer.test.mjs.
- assets/galleon__01-pristine__sails-open/normal/front.png is now read by tools/spin-viewer.test.mjs.
- hulls/galleon/pack.json is now also read by tools/spin-viewer.test.mjs.
- And 1 more new writer or reader of a place.
- 4 files changed content, across 3 parts.

## What comes in

1. **CI.** On a pull request to main; on a push to main touching 5 paths; or by hand. Runs pipeline/tests/; checks hulls/, pipeline/ and tools/.
2. **Atlas.** On a pull request to main except when only **/*.md changes; on a push to main except when only **/*.md changes; or by hand. Runs no file this map can see.
3. **OpenSSF Scorecard.** On a `branch_protection_rule` event; on a schedule (`13 10 * * 6`), Saturday at 10:13 UTC; or by hand. Runs no file this map can see.

## What happens through CI

1. The workflow runs pipeline/tests/ in pipeline; it checks hulls/ in hulls, pipeline/ in pipeline and tools/ in tools.

## Who reads the results

CI writes nothing this map can see.

## The other doors

**Atlas** runs no file this map can see.

**OpenSSF Scorecard** runs no file this map can see and uploads a SARIF report to code scanning.

## What breaks what

- **hulls/** holds files written by pipeline and read by pipeline, the repository root and tools, and by 1 test; a hand edit reaches every reader.

## What tends to change together

No two source files changed together often enough to name.

Window: 180 days; a pair counts from 3 shared commits, since the window holds fewer than 30 qualifying commits.

## What no test touches

- **pipeline** is imported by no test.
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
- 15 writes and 9 reads go to a path their caller passes, not to this repository.
- 2 writes and 3 reads go to the directory the command is run in or a path their caller passes, not to this repository.
- Statistics confidence is low: fewer than 30 qualifying commits in the window, and fewer than 25 source files reach 10 revisions.

Regenerate with `npx --yes @dogfood-lab/atlas map`.
