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

open; awaits human review at route end.
