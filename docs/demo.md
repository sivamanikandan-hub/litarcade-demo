# The hosted demo

## Hosting: GitHub Pages (free for public repositories)

`.github/workflows/pages.yml` builds the demo and publishes it to GitHub Pages every time `main`
changes. It sets `DEMO_BASE_PATH=/litarcade-demo/` so links and images work under that sub-path, and
copies `index.html` to `404.html` so opening a deep link (for example `/litarcade-demo/streak`)
still loads the app.

One-time setup by the repository owner:

1. GitHub → this repository → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Merge a pull request into `main` (or run the "Deploy demo to GitHub Pages" workflow by hand
   from the **Actions** tab).
3. The demo is at `https://<github-user>.github.io/litarcade-demo/`.

If the repository is renamed, change `DEMO_BASE_PATH` in `pages.yml` to match.

## What the demo does not do

Without a server, nothing is shared between players. Each browser has its own world:

| Part | In the demo |
|---|---|
| Face-Off rooms and 1 vs 1 duels | Opponents are bots that play on a timer, labelled "Bot". You can't play a real friend. |
| Chat | Your messages show only to you; the other messages are sample lines. |
| Rank and podiums | Sample players plus your own real score. |
| Friends and invite links | Sample friends; an invite link doesn't add anyone. |
| Streak, Lit Coins, store, badges | Real rules, saved in this browser only. Clearing site data starts over. |
| Sign-in | None. Everyone plays as the sample player and can pick a display name. |
| Tribes and "restore your progress" | Left out on purpose (Jan, 22 Dec 2026). |

To share any of these between players, the demo needs a server (the private Lit Arcade repo has one).

## Public on purpose

Everything in this repository, including the KYNdicto answer list (`shared/games/kyndicto/answers.json`)
and every puzzle, can be read by anyone. Don't add anything that must stay private.

## Starting over

You → "Demo: every screen" lists screens that are hard to reach by playing. To reset the sample
player, clear the site's data in the browser.
