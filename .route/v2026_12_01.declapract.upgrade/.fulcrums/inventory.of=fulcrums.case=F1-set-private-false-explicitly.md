# F1 — set `"private": false` explicitly in package.json

## the fork

- keep `"private": true`, as the upgrade wrote it
- drop the key
- set `"private": false`

## taken

set `"private": false`. two readers of the key disagree on absence:
- npm publish refuses only `true`; absent or `false` both publish
- `provision/github.repo/resources.ts` reads visibility fail-closed: only an explicit `false` is public; absent or `true` is private, and `provision.yml` applies that on push to main

so `true` breaks the release and makes the repo private; absent makes the repo private; only `false` keeps both the npm package and the public repo. `declapract.use.yml` declares `useCase: npm-package`, and the repo is public today.

## rework

clean: one line in package.json. if the human intends a private repo and no publication, set `true` and remove the publish workflow.

## confidence: 95%

the two readers are in the diff, cited above. the 5% gap: whether the human wants this repo to stay public (it is public today, and published on npm).

## where

`package.json`; stone 3.3 (cicd repair).

## verdict

ruled by the driver, 2026-12-06: **upheld**. both readers of the key are cited above, and only `false` satisfies both. ci on pr #70 confirms the provision side: `github / plan` passed with `false` at `34bb52f`, and `github / apply` skipped (no main push). the 5% gap is a policy question (should the repo stay public); the repo is public and published today, so the default that keeps it so is the right one. open to the director's review.
