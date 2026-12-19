# api-status

Written by `.github/workflows/api-check.yml` (`scripts/check-apis.mjs`). This branch holds one
file, `status.json`, which the API Explorer page reads. Every run replaces the branch with a
single commit; each API's rolling history is kept inside `status.json`. Do not edit by hand.
