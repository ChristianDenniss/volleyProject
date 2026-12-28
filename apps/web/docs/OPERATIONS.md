# Operations

How the live site at `https://volleyball4-2.com` is deployed, configured, and
filled with league data. Run Wrangler commands from `apps/web`.

## Deploying

Every push to `main` runs `.github/workflows/deploy.yml`. It applies pending D1
migrations to `volley-project`, deploys the `volley-images` worker, deploys the
`volley-project` worker, and prunes old worker versions. A failed migration
stops the deploy. You can also start it manually with `workflow_dispatch`,
which has a `skip_migrations` option for emergencies.

The workflow needs the GitHub secrets `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`.

## Previews

Pull requests upload a preview version of the `volley-project` worker. Previews
use the production bindings, secrets, and D1 database, so anything written
through a preview URL changes live data. Treat previews as read-only.

To try sign-in, imports, or portal edits safely, use a local database:

```
bun run mock-dev
```

## Worker secrets

| Name | Purpose |
|---|---|
| `BETTER_AUTH_SECRET` | Signs sessions. Rotating it signs everyone out. |
| `BETTER_AUTH_URL` | `https://volleyball4-2.com` |
| `ROBLOX_CLIENT_ID` | Roblox OAuth app client id |
| `ROBLOX_CLIENT_SECRET` | Roblox OAuth app client secret |
| `ROOT_ROBLOX_IDS` | Roblox ids promoted to `superadmin` on sign-in |
| `CHALLONGE_API_KEY` | Challonge bracket import |
| `R2_ACCESS_KEY_ID` | Signs image upload URLs |
| `R2_SECRET_ACCESS_KEY` | Signs image upload URLs |
| `R2_ACCOUNT_ID` | Cloudflare account that owns the uploads bucket |
| `R2_BUCKET_NAME` | `volley-project-uploads` |

```
bunx wrangler secret list
bunx wrangler secret put <NAME>
```

Setting a secret deploys a new version of the production worker immediately.
Locally, copy `.dev.vars.example` to `.dev.vars`.

The Roblox OAuth app's redirect URI is
`https://volleyball4-2.com/api/auth/callback/roblox`.

## Admin access

See [bootstrap-admin.md](../tooling/bootstrap-admin.md). Once an admin exists,
other users' roles can be changed on `/portal/users`.

## Loading league data

### A whole season from Google Sheets

1. Make sure each sheet is viewable by anyone with the link.
2. Open `/portal/seasons` and choose **Import from Sheets**.
3. Enter the season number and start date. The end date can stay TBH.
4. Paste the master schedule sheet URL and any NA, EU, or AS stats sheet URLs.
5. Choose **Preview**, review the warnings, and exclude rows you don't want.
6. Choose **Confirm import**.

This creates the season with its teams, players, games, and stats, then queues
a records recalculation. Importing an existing season number resumes into that
season.

### Teams and rosters for an existing season

Open `/portal/teams` and choose **Import from Sheets**. Pick the season and one
of **Teams only**, **Teams + players**, or **Players only (existing teams)**.

### Challonge brackets

Create the teams first, because Challonge participants are matched to teams by
name. Then open `/portal/games`, choose **Import from Challonge**, and enter the
tournament id, season, phase, and region. Matches already imported from that
tournament are skipped.

### Stats and records

`/portal/stats` has **Upload CSV** for pasting stat lines. After editing stats
by hand, use **Recalculate records** on `/portal/records`.

### Manual edits

Each resource has its own portal page for creating, editing, and deleting rows.

## After an import

Check `/`, `/schedules`, `/stats`, `/teams`, and `/players` for the season in
each region. Public pages are cached, so a change can take a short while to
appear.
