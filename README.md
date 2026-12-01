# portfolio-site

Source of [www.themuleforce.dev](https://www.themuleforce.dev/): plain HTML, CSS and JavaScript served by GitHub Pages from the `main` branch. There is no build step; a page is live as soon as it is on `main`.

## What is where

| Path | What it is |
| --- | --- |
| `index.html`, `categories.html`, `about.html`, `contact.html`, `privacy.html` | Home, the topic hub, and the site pages. |
| `blog/` | Articles. |
| `soql-builder.html`, `apex-builder.html`, `governor-limits.html` and the other tool and reference pages | The SF Dev Toolkit. Each page has its own inline CSS and shares `toolkit.js` (theme toggle, tabs, copy buttons, the builders). |
| `api-explorer.html`, `api-explorer.js`, `data/`, `scripts/`, `.github/workflows/` | The Free API Explorer, described below. |

## Free API Explorer

A catalog of public APIs that need no sign-up. Each one shows whether it answered last night, whether a browser is allowed to call it, and whether it needs a key. Each has a Try it box and ready-to-paste cURL, JavaScript, Apex and Mule 4 code.

| File | What it does |
| --- | --- |
| `api-explorer.html` | The page. |
| `api-explorer.js` | Its code. No dependencies. |
| `data/apis.json` | The catalog: one entry per API. |
| `data/LICENSE-public-api-lists.txt` | MIT licence of the list the catalog was started from. |
| `scripts/check-apis.mjs` | The status checker. Node 18 or newer, no dependencies. |
| `scripts/run-check.sh` | Runs the checker and publishes its result. |
| `.github/workflows/api-check.yml` | Runs that script every day at 09:17 UTC, or on demand. |

### How the pieces fit

1. The workflow runs `scripts/run-check.sh`, which makes each API's sample request from GitHub's servers and writes down what came back (status, speed, whether the body had the expected fields, the CORS header, whether it looks like it wants a key). Thirty days of history are kept per API.
2. The result is published as `status.json` on a branch named `api-status`. That branch holds one commit and is replaced on every run, so the repository does not grow.
3. The page loads the catalog from the site and `status.json` from `raw.githubusercontent.com`. If the status file is missing or late, the page still works and falls back to the labels in the catalog.

The status goes on its own branch because a commit pushed by a workflow with the built-in token does not start a GitHub Pages build, so a daily commit to `main` would never reach the live site.

### Turn the nightly check on

1. Get these files onto `main`.
2. On GitHub, open **Actions**, choose **API status check**, and press **Run workflow**. The first run creates the `api-status` branch.
3. If the run fails at the push step, open **Settings**, then **Actions**, then **General**, and under **Workflow permissions** choose **Read and write permissions**.
4. Read the first run's log. Any API marked `DOWN` has a wrong or moved sample URL (or was down that minute): fix `request.url` in `data/apis.json`.

GitHub turns off scheduled workflows in a public repository after 60 days with no repository activity. If the page says the last check is old and the nightly job may be paused, open the Actions tab and re-enable the workflow (any push also resets the clock).

### Run it on your own machine

```sh
# See the page. Opening the file directly will not work: browsers block its data file.
python3 -m http.server          # then open http://localhost:8000/api-explorer.html

# Check the catalog file only, no requests
node scripts/check-apis.mjs --validate

# Check the APIs and keep the result here instead of publishing it
NO_PUBLISH=1 bash scripts/run-check.sh                          # writes ./status.json (git-ignored)
NO_PUBLISH=1 CHECK_ARGS="--only nager-date" bash scripts/run-check.sh

node scripts/check-apis.mjs --help
```

### Add an API

Add an object to `apis` in `data/apis.json`, then run `node scripts/check-apis.mjs --validate`.

| Field | Meaning |
| --- | --- |
| `id` | Lower case letters, digits and dashes. Used in the page link, `#api-<id>`. |
| `name`, `category`, `description` | Shown on the card. Categories are created as you use them. |
| `docs` | Link to the provider's documentation (`http` or `https`). |
| `inList`, `listed` | `true` and `{ "auth": "No", "https": true, "cors": "Yes" }` if the entry came from public-api-lists, otherwise `false` and `null`. The page compares these labels with what the checker saw and flags differences. |
| `request` | `{ "method": "GET", "label": "...", "url": "https://...", "headers": { } }`. The URL must be `https` and must need no key. `{year}` is replaced with the current year. |
| `expect` | What a healthy answer looks like: `{ "keys": ["a", "b"] }` for an object, or `{ "array": true, "itemKeys": ["a"] }` for a list. If the answer stops matching, the card says "Changed". |
| `tags`, `note` | Search words, and an optional note shown on the card. |

Sample requests are sent from GitHub's servers every night, so keep them light, keep them to `GET`, and keep personal data out of them.

### Credits

The starting list of APIs comes from [public-api-lists](https://github.com/public-api-lists/public-api-lists) (MIT licence, copy in `data/LICENSE-public-api-lists.txt`). Its auth, https and CORS labels are community maintained and sometimes wrong, which is why the page shows what the nightly check saw next to them.
