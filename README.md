# Followproof for n8n

Influencer audit and vetting in your n8n workflows, with the [Followproof](https://followproof.com) REST API. Check whether an Instagram, TikTok or YouTube creator's audience is real (audience quality score, engagement rate against same-size accounts, posting cadence, rate estimates), compare creators, find new ones by niche and keep shortlists. This community node sends ordinary HTTP resource requests and returns JSON responses. It does not connect to an MCP server or use JSON-RPC.

## Installation

Install `n8n-nodes-followproof` from **Settings → Community nodes** in your n8n instance. You can also install the npm package in a self-hosted n8n installation.

## Authentication

Create the **Followproof OAuth2 API** credential, select **Connect my account**, sign in to Followproof, and approve the connection. Credentials use dynamic registration, OAuth authorization code flow, PKCE, expiring access tokens, and refresh tokens. The API resource is `https://followproof.com/v1`; these tokens are separate from AI app (MCP) tokens and API keys. Disconnect at any time from `https://followproof.com/oauth/n8n/connections`.

A free Followproof account includes 3 full creator reports, 2 creator searches and 10 quick checks to try it. Starter and Pro include daily checks and monthly reports and searches.

## Resources and operations

Choose a **Resource**, then an **Operation**. Only operations and input fields for that resource are shown. Resources: Account, Creator, List.

| Operation             | HTTP request                                       | What it does                                                                                                   |
| --------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Account → Get         | `GET /v1/account`                                  | Your plan, what is used and left, compare and list limits.                                                     |
| Creator → Check       | `POST /v1/checks`                                  | Quick check: audience quality score and grade, engagement rate, cadence, sponsored-post rate. One quick check. |
| Creator → Get Report  | `GET /v1/creators/:platform/:handle`               | Full report: every signal, peers, sponsored posts, rate and earnings estimates. Counts once per creator.       |
| Creator → Compare     | `POST /v1/comparisons`                             | 2 to 4 creators side by side: score, grade, engagement, posts per week, rates.                                 |
| Creator → Search      | `POST /v1/searches`                                | Creators by niche or keyword, platform, follower range and country. One search.                                |
| List → Get Many       | `GET /v1/lists`                                    | Your saved lists with item counts.                                                                             |
| List → Create         | `POST /v1/lists`                                   | A new saved list, such as a campaign shortlist.                                                                |
| List → Get            | `GET /v1/lists/:listId`                            | The creators in a list with notes and their latest score, followers and engagement.                            |
| List → Add Creator    | `POST /v1/lists/:listId/items`                     | Saves a creator to a list with an optional note. Free.                                                         |
| List → Remove Creator | `DELETE /v1/lists/:listId/items/:platform/:handle` | Removes a creator from a list.                                                                                 |

Scores and rates are estimates from public data. A likely fake-follower share is only given when several signals agree. Nothing in this node posts, messages creators or spends money.

## Example

Create a campaign shortlist, then save a creator to it using the new list's ID.

1. Add a **Followproof** node, choose **List → Create** and set **Name** to `Spring campaign shortlist`. The output:

   ```json
   {
   	"id": "6f1c2a9e-4b7d-4e2a-9c31-8d5e0f7a2b14",
   	"name": "Spring campaign shortlist"
   }
   ```

2. Add a second **Followproof** node, choose **List → Add Creator**, set **List ID** to the expression `{{ $json.id }}` (here `6f1c2a9e-4b7d-4e2a-9c31-8d5e0f7a2b14`), **Platform** to `Instagram` and **Handle** to `natgeo`. The output:

   ```json
   {
   	"ok": true,
   	"list": "6f1c2a9e-4b7d-4e2a-9c31-8d5e0f7a2b14",
   	"platform": "instagram",
   	"handle": "natgeo"
   }
   ```

The package includes this workflow, plus a **List → Get** step that reads the shortlist back, as [`examples/shortlist-a-creator.json`](examples/shortlist-a-creator.json). To import it, open a new workflow in n8n, choose **⋯ → Import from File** (or paste the JSON onto the canvas), then select your Followproof credential on each Followproof node.

## Workflow behavior

Each input item produces one linked output item with the original response envelope. Plan limits (allowance used up, rate limit) fail the item with the HTTP status; enable **Continue On Fail** to keep going. HTTP errors omit credentials and raw request headers. Requests use the fixed product API origin, encode resource identifiers, and do not follow redirects.

## Development and support

Run `npm ci --ignore-scripts`, `npm test`, and `npm run review` to build and validate the package with the n8n node CLI and community package scanner. Source and release automation: [followproof/n8n-nodes-followproof](https://github.com/followproof/n8n-nodes-followproof). Report node issues in [GitHub Issues](https://github.com/followproof/n8n-nodes-followproof/issues).

Product: [Followproof](https://followproof.com) · [API docs](https://followproof.com/developers/) · [Method](https://followproof.com/method/) · [Privacy](https://followproof.com/privacy/)

MIT license.
