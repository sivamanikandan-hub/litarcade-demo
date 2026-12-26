# Lit Arcade demo

A playable demo of Lit Arcade, KYN's daily word and puzzle game, for design review.

**Play it:** once GitHub Pages is switched on, the demo lives at
`https://<github-user>.github.io/litarcade-demo/` (see [docs/demo.md](docs/demo.md)).

## What this is

- All 8 daily games, the streak road, Lit Coins and the Lit Coin store, looks, badges, Rank,
  Chat, Face-Off rooms and 1 vs 1 duels, seasons and contests.
- **No server.** Every request the app makes is answered inside the browser by
  `apps/web/src/demo/`, with a sample player and sample data. Progress is saved in that browser
  only.
- **No outside calls:** no KYN sign-in, no tribes, no "restore your progress".
- **Face-Off and duel opponents are bots**, labelled "Bot" on every screen.

Not for real players. Nothing here is real money, and nothing is shared between players.

## Run it on your computer

```sh
npm ci
npm run dev      # opens the demo at http://localhost:5173
npm run check    # type check, lint, tests and build, the same as CI
```

## Where things are

| Folder | What it holds |
|---|---|
| `apps/web/src/` | The screens (React). `features/` per area, `games/` per game, `faceoff/` for Face-Off and duels, `design-system/` for colours, sizes and shared parts. |
| `apps/web/src/demo/` | The pretend server: answers `/api/...` in the browser with sample data. Demo only. |
| `shared/games/` | Game rules (pure functions with tests), shared by the screens and the pretend server. |
| `docs/` | [demo.md](docs/demo.md) (hosting and limits), [api-contract.md](docs/api-contract.md), [decisions.md](docs/decisions.md), [changelog.md](docs/changelog.md). |

## Secrets

This repository is public. It needs no keys, and none may ever be committed. CI runs a secret scan
on every pull request.

## One HTML file

`npm run build:single` writes `dist/single/index.html`: the whole demo in one file (about 3 MB) that opens by double-clicking, with no server and no internet needed. Progress is saved in that browser.
