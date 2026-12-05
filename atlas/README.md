# portlight-ships: how it works

Mapped at 2026-12-05 from commit 3363564 by Atlas 1.28.0.

## What this is

9 parts, mostly images (254 files); code in Python (17), HTML (2) and PowerShell (1). Work enters through 1 door, and none of them runs a file this map can see.

## What changed since the last map

This is the first map.

## What comes in

1. **Atlas.** On a pull request to main except when only **/*.md changes; on a push to main except when only **/*.md changes; or by hand. Runs no file this map can see.

## What breaks what

- **hulls/** holds files written by pipeline and read by pipeline, the repository root and tools; a hand edit reaches every reader.

## What tends to change together

No two source files changed together often enough to name.

Window: 180 days; a pair counts from 3 shared commits, since the window holds fewer than 30 qualifying commits.

## What no test touches

No test files were found by name.

## Written but never read

Every written place has a reader.

## Helpers that look duplicated

No two parts export a helper that looks alike.

## Generated, never hand-edited

- **hulls/** holds files written by pipeline/build_pack.py and pipeline/make_spin_gif.py.

## Hand-authored

People write .github/, docs/, hf/ and the repository root. The data in .claude/ and assets/ is written by no code this map names; 1 write with a path built at run time may land here.

## Where to start

No door runs a file this map can see, so there is no path through this repository to follow.

## What this map cannot see

- 1 write and 5 reads use paths built at run time and are not named here.
- 15 writes and 6 reads go to a path their caller passes, not to this repository.
- 2 writes and 3 reads go to the directory the command is run in or a path their caller passes, not to this repository.
- Statistics confidence is low: fewer than 30 qualifying commits in the window, and fewer than 20 source files reach 10 revisions.

Regenerate with `npx --yes @dogfood-lab/atlas map`.
