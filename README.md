<div align="center">

# RLLE

<p align="center">
  <img src="./assets/Untitled15_20260621185525.png" alt="RLLE — Remote Luau Loadstring Execution" width="100%">
</p>

### Remote Luau Loadstring Execution

A real-time script bridge between two Roblox players, built to be deployed in minutes with no backend experience required.

<p align="center">
  
  ![Views](https://komarev.com/ghpvc/?username=UwURaww-File2git2load&label=Repository%20Views&color=blue)
</p>

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/EkiraUtomo/Remote-Luau-Loadstring-Execution-Reupload-)
[![Fork this repo](https://img.shields.io/github/forks/UwURaww/Remote-Luau-Loadstring-Execution?style=for-the-badge&label=Fork&color=6c63ff)](https://github.com/UwURaww/Remote-Luau-Loadstring-Execution/fork)
[![Star this repo](https://img.shields.io/github/stars/UwURaww/Remote-Luau-Loadstring-Execution?style=for-the-badge&label=Star&color=f0a030)](https://github.com/UwURaww/Remote-Luau-Loadstring-Execution)
[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey?style=for-the-badge)](https://creativecommons.org/licenses/by-nc-sa/4.0/)



[![YouTube](https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtube.com/@zmh.j)
[![Roblox](https://img.shields.io/badge/Roblox-000000?style=for-the-badge&logo=roblox&logoColor=white)](https://www.roblox.com/users/2356970312/profile)

</div>

---

## What this is

Player 1 writes or pastes a Lua script in a small in-game executor-style window and sends it. Player 2 receives it instantly and either approves it through a popup or auto-executes it, depending on a setting in their own script.

A lightweight website handles the connection between them — it shows your live deployment URL, the connection status of both players, the two ready-to-copy scripts, and a feed of what the system is doing in real time.

There's no sign-up, no token, no password. Whoever has the URL is on the bridge.

<p align="center">
  <img src="https://img.shields.io/badge/Realtime-Bridge-6c63ff?style=flat-square" alt="Realtime Bridge">
  <img src="https://img.shields.io/badge/Zero-Auth-2dd4a0?style=flat-square" alt="Zero Auth">
  <img src="https://img.shields.io/badge/Mobile-Friendly-3b9eff?style=flat-square" alt="Mobile Friendly">
  <img src="https://img.shields.io/badge/Setup-~2_minutes-f0a030?style=flat-square" alt="2 Minute Setup">
  <img src="https://img.shields.io/badge/Backend-Vercel%20%2B%20Redis-1a1a32?style=flat-square" alt="Vercel + Redis">
</p>

---

## Quick start

Setup takes about two minutes. Skipping step 3 is the #1 reason people get stuck, so don't skip it.

**Step 1 — Star the repo (optional)**
Scroll up to the badge row at the top of this page and click **Star** if you'd like to support the project. This step is optional — you don't need to fork anything, Vercel handles copying the repo for you in the next step.

**Step 2 — Deploy with Vercel**
Click the **Deploy with Vercel** badge at the top of this page. If you're not already logged in, it'll ask you to log in with GitHub first. Once you're in, you'll land on a **New Project** screen that looks like this:

- Under **Git Scope**, your GitHub account should already be selected
- Type a name under **Private Repository Name** — this becomes your own personal copy of the repo on GitHub, you can leave it as the suggested name or change it to anything you want
- Under **Vercel Team**, your personal account/projects should already be selected
- Click the white **Create** button

Vercel will create the new repo under your GitHub account and start building it right away. Wait for the build to finish — it takes under a minute and ends with a confetti screen and a **Continue to Dashboard** button.

**Step 3 — Connect a database (required)**
From your new project's dashboard, click the **Storage** tab along the top. Scroll down to **Marketplace Database Providers**, find **Upstash**, click the small arrow to expand it, then click **Create** next to **Upstash for Redis**. A popup will ask you to name it (the default name is fine) — click **Continue**, then on the next screen make sure your project is selected under **Connect a Project**, keep **Production** and **Preview** checked, and click **Connect**.

Vercel will prompt a redeploy automatically so the database connection takes effect — let it finish.

**Step 4 — Confirm it's live**
Click **Visit** on your Vercel dashboard, or open the `.vercel.app` URL it gives you. Look at the top left of the page next to the logo — if the small dot is green and says **Online**, everything worked.

**Step 5 - Make the auto update works**
Create a Token(Classic) on your profile - developer and create token. Then add the token to your repo Secret and name it **SYNC_PAT** Then add your token and save, It will work for the Update. 

Once that's done, head to [Using it](#using-it) below to actually start sending scripts between two accounts.

---

## How it works

1. **Player 1** types a script in the executor window and hits Send
2. The script travels to `/api/bridge` on your Vercel deployment and sits in one shared channel, stored in Redis
3. **Player 2** polls that channel every few seconds, finds the script, and either runs it or asks first

Each deployment is its own isolated channel. If two different people deploy their own copy of this project, their channels never touch — different URL, different database, different everything.

---

## File structure

- `api/bridge.js` — the backend, a Vercel serverless function
- `public/index.html` — the website: URL, scripts, live log
- `public/version.json` — current version number, checked by the update notifier
- `.github/workflows/sync-upstream.yml` — lets you pull the latest code with one click
- `package.json` — tells Vercel to install @vercel/kv
- `README.md` — this file

Vercel automatically serves anything inside `public/` as your site root and anything inside `api/` as a function reachable at `/api/...`. No extra config file is needed.

---

## Setup reference

This is the same setup as the Quick Start above, kept here as a shorter reference if you just need a reminder of what each step does.

**Star** — optional, just shows support. Not required to deploy.

**Deploy with Vercel** — clones the repo straight into a new GitHub repo under your own account and builds it in one step. Just name the repo and click Create.

**Connect Upstash Redis** — required. Vercel functions don't keep anything in memory between requests, so the bridge needs Redis to remember connection state and the pending script externally. Connection details are injected automatically once you connect it under Storage.

**Confirm it's live** — visit your deployed URL. Green dot near the logo means it's working.

If you'd rather not use the one-click Deploy button, you can also do this manually:

1. Fork this repo on GitHub into your own account
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. **Add New → Project** → import your forked repo
4. Leave the settings as default → **Deploy**

---

## Using it

1. Open your website — there's no extra setup step here. The page immediately shows your bridge URL, live connection status for both players, and both scripts fully filled in
2. Toggle **"Player 2 confirms before executing"** before copying the Player 2 script if you want that setting reflected in the code
3. Copy the **Player 1 script** to the sender's account and the **Player 2 script** to the receiver's account, then run both
4. Status pills turn green as each one connects
5. On Player 1's screen, a small draggable window appears — type or paste a script and hit **Send to Player 2**
6. Player 2 either sees a confirmation popup or the script runs immediately, depending on the toggle

The **System Log** at the bottom of the site shows live activity, refreshed every few seconds. Use **Reset Connection** any time you want to clear the current state and start over.

---

## What each script actually does

**Player 1** gets a small, draggable executor-style window that works with touch on mobile. It has a code box, a Clear button, and a Send button, plus a status dot that turns green once connected. A minimize button collapses it to a small floating tab. The first time it runs, a brief two-step walkthrough explains what it does.

**Player 2** has no visible interface at all. It quietly checks for incoming scripts every few seconds. The only thing worth touching is right at the top:

```lua
local CONFIRM_BEFORE_EXECUTE = true
```

Leave it `true` and a popup appears for every incoming script, asking you to approve or deny it before anything runs. Set it to `false` and scripts execute the moment they arrive, with no review — only reasonable if you completely trust whoever's on the other end.

---

## API reference

Base URL: `https://your-deployment.vercel.app/api/bridge`

| Action | Method | Params | Description |
|---|---|---|---|
| `connect` | GET | `role` (`p1` or `p2`) | Marks that player as connected |
| `send` | POST | body: `{ script }` | Stores a script as pending |
| `poll` | GET | — | Returns and clears the pending script, or `null` |
| `status` | GET | — | Returns `{ p1Connected, p2Connected }` |
| `reset` | GET | — | Clears connection state and any pending script |
| `log` | GET | — | Returns the last 20 activity log entries |

```
GET /api/bridge?action=status
→ { "ok": true, "p1Connected": true, "p2Connected": false }
```

---

## Privacy & forking this project

This project is built so anyone can deploy their own copy with full ownership of their own data:

- **Forking creates a totally separate instance.** Your deployment gets its own URL, its own Redis database under your own Upstash account, and its own activity log. None of it is visible to, or shared with, anyone else's copy — including the original project this was forked from
- **Nothing is collected by the original author.** There's no analytics, telemetry, or callback to any central server anywhere in this code. Whatever happens on your deployment stays inside your own Vercel and Upstash accounts
- **One exception: a quiet update check.** Your deployment fetches a small public `version.json` file from this GitHub repo every 12 hours to see if a newer version exists. Nothing about you, your deployment, or your usage is sent — it's a one-way read of a static public file, the same way many self-hosted apps check for updates. If a newer version is found, a small dismissible banner appears on your site. You can dismiss it permanently for that version, and it never nags about the same version twice
- **A second exception, fully opt-in: "Count Me."** There's a button on your site labeled **Be counted (optional)**. Nothing happens unless you click it. If you do, it sends a single anonymous request to [Abacus](https://abacus.jasoncameron.dev), a free public counter API — not a server DoggoJr runs or controls. No identifying data is attached beyond what any web request naturally includes. It's never triggered automatically, and clicking it once disables the button in that browser so you can't accidentally inflate the count. Since this relies on a free third-party service rather than infrastructure either of us owns, it could theoretically change or go offline someday — if you'd rather not contribute to it at all, just remove the button, or point `STATS_HIT_URL` near the top of `public/index.html` at your own counter instead
- **The bridge URL is the only "secret."** Anyone who has it can send or receive scripts through your channel. Treat it the way you'd treat a private invite link — don't post it somewhere public
- **Player 2's confirmation popup is the real safety net.** Leave `CONFIRM_BEFORE_EXECUTE = true` unless you fully trust the person on the other end
- **You can delete everything at any time** by removing your Vercel project and Upstash database — nothing persists outside of those two services under your control

This was built for two people who already trust each other, not as a public, multi-tenant service. If you're forking this to run your own version, you inherit full responsibility for how your deployment is used and shared.

---

## Keeping your deployment updated

When this project gets improved, your already-deployed copy doesn't update itself automatically — it's a separate, independent repo and deployment. To make catching up easy, every deployment ships with a small GitHub Action (`.github/workflows/sync-upstream.yml`) that can pull the latest code from this repo into yours with one click, which Vercel then redeploys automatically since it's already watching your repo for changes.

**The easy way:** when an update is available, a banner appears at the top of your site with an **Update My Deployment** button. Clicking it opens your repo's Actions tab in a new tab — from there, click the green **Run workflow** button, and within a minute or two your repo (and then your live site) will be on the latest version.

**The manual way:** go to your repo on GitHub → **Actions** tab → **Sync Upstream** in the sidebar → **Run workflow**.

A few things worth knowing:

- This only pulls in the official code from this repo. It never touches, reads, or needs your Vercel/Upstash credentials — GitHub Actions uses its own short-lived, repo-scoped token to push the update, which is the standard safe way this kind of thing is done
- **This always overwrites with the latest upstream version, including any personal customizations you've made.** Because of how the initial clone works, your repo has no shared history with this one, so git can't reliably tell "you changed this on purpose" apart from "this file is just outdated" — so the sync always takes the official version. If you've hand-edited anything (colors, text, your own tweaks) and care about keeping it, back those files up before running the sync, or just don't run it
- The **Update My Deployment** button needs your Vercel project to have **"Automatically expose System Environment Variables"** enabled (Project Settings → Environment Variables) — this is on by default for new projects. If the button can't detect your repo, it'll fall back to linking you to this repo directly with instructions instead

---

## Troubleshooting

**Site says "Offline" near the logo**
The API can't reach Redis. Confirm your Upstash database is connected under Storage in Vercel, then redeploy.

**Status dots stay grey in-game**
Check that your executor allows `HttpService` requests, and that the URL inside the script matches your deployed URL exactly.

**Player 1's window doesn't show up**
Some executors block `CoreGui`. Try swapping `game:GetService("CoreGui")` for `game.Players.LocalPlayer.PlayerGui` inside the script.

**Nothing happens after pressing Send**
Watch the System Log on the site — if "Script sent" never appears, the request isn't reaching your server. Double check the URL at the top of the script.

---

## License

This project is licensed under **CC BY-NC-SA 4.0** (Attribution-NonCommercial-ShareAlike).

In plain terms: fork it, modify it, deploy your own version, learn from it — all for free. Just credit DoggoJr as the original creator, don't sell it or charge for access to it, and if you share a modified version, release it under this same license. See [`LICENSE`](./LICENSE) for the full text.

---

## Credits

Built by **DoggoJr**.

[![YouTube](https://img.shields.io/badge/YouTube-FF0000?style=flat-square&logo=youtube&logoColor=white)](https://youtube.com/@zmh.j)
[![Roblox](https://img.shields.io/badge/Roblox_Profile-000000?style=flat-square&logo=roblox&logoColor=white)](https://www.roblox.com/users/2356970312/profile)

Feel free to fork, modify, and deploy your own version.

<sub>Want the banner above to show up when this repo's link gets shared elsewhere? Set it as your repo's social preview image under **Settings → General → Social preview**.</sub>
