# Changelog

## Unreleased

- One-file build: `npm run build:single` makes `dist/single/index.html`, the whole game in one HTML file that opens by double-clicking (no server). Scripts, styles, fonts and images are inside the file; page addresses use `#/...`; progress is saved in the browser.
- New Lit Coin rules (Jan, 23 Dec 2026): each daily game pays 10 LC when it ends unsolved and 20 LC when solved, nothing for giving up, once per game per day. The streak bonus on top is 20 LC a day (40 from day 30, 45 from day 100) and chests are 200 to 2,700 LC. Results show what the game paid; Help and Streak rewards explain it.
- All screens restyled to the design prototype: Home, How to play, the 8 games, solo results (full-screen card, podium tabs, share sheet, confetti once), Face-Off hub, host, join, find, countdown, live board with quick chat, between rounds and final podium, and the 1 vs 1 arena (waiting, VS, tug of war, between rounds, won and lost podium).
- Shared word keyboard for KYNdicto, One by One, dictoKYN and AcrossDown. Sudoku has notes, undo and reset.
- A 2-player private room now gets a bot so it can start.
- Rank rows show how many places each player moved today (green up, red down), worked out from the games you played.
- Badges as stickers in a grid, milestone progress bars, tagline chooser with each badge's goal.
- Guest welcome, guest Home, invite link and "You're in" as in the design; season page with its winter header.
- Lit Coin store as in the design: Poses, Avatars and Backgrounds tabs on sunburst cards, balance in the top bar. Friend profile with their avatar on a scene.
- Page motion from the design: a tapped card grows into its page, deeper pages slide in from the right and back out to the left, tabs fade up while the ink pill slides to the new tab, bottom sheets slide up, and Face-Off stages rise in part by part. Phones set to reduce motion get a short fade instead.
- Sound and buzz from the design: taps, tabs, switches, keyboard keys, wrong moves, countdown beeps and "go", and a cheer with confetti. The Sound switch in Settings turns sound off.
- First version of the public demo, built from the design-review build: all 8 daily games, streak road, Lit Coins and store, looks, badges, Rank, Chat, Face-Off rooms and 1 vs 1 duels, seasons and contests, all answered in the browser with sample data.
- Removed "restore your progress" (and claim with a code) from the first visit: display name goes straight to Home.
- Removed tribe features: tribe row on Home, tribe rank scopes, tribe members, tribe chat room, tribe rooms filter, tribe line on profiles, tribe boards.
- Face-Off and duel opponents are labelled "Bot"; quick match is a bot.
- GitHub Pages hosting: `.github/workflows/pages.yml`, app and images work under `/litarcade-demo/`, deep links work through `404.html`.
