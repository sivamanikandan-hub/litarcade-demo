# Decisions

Newest first. Each entry: date, decision, why, who decided.

- **2026-12-26** A one-file build of the demo, for sharing as a single HTML file (Jan asked for a working HTML file). It uses `vite-plugin-singlefile`, a hash router (a file has no server to answer `/rank`), and packs `public/looks/` into the page as data URLs (`lib/assetUrl.singleFile.ts`, swapped in by the build). The hosted demo is unchanged. Proposed by Claude.

- **2026-12-23** Every daily game pays Lit Coins when it ends: 10 LC unsolved (out of guesses or time), 20 LC solved, 0 for giving up or closing, once per game per IST day. The streak pays a bonus on top: 20 LC a day on days 1-29, 40 on 30-99, 45 from day 100, plus chests (7: 200, 14 and 21: 300, 30: 500, 50: 1,000, 100 and 150: 1,500, 200/250/300: 2,000, 365: 2,700; after a year 2,000 every 50 days and 2,700 every 365). This replaces the 15 Dec streak road amounts and the rule that games pay nothing. Face-Off, duels, season games and guests still pay no game coins. Decided by Jan ("Pay more for solving"); chest amounts set to keep a perfect year inside 100,000 LC.

- **2026-12-23** Screens follow the design prototype (v2): its own stylesheet (`design-system/design.css`), result podiums, Face-Off live board with quick chat, the 1 vs 1 arena and podium. Jan asked for the demo to look and work like the real game.
- **2026-12-23** Game rules stay as in the live game where the design's sample differs (Tile Match 12 pairs, One by One one word, StackD 1 minute, Vowel Hunt 30 seconds, AcrossDown live themes). Sudoku gained notes, undo and reset from the design. Proposed by Claude; Jan can switch.
- **2026-12-23** Page motion is chosen in one place (`lib/motion/pageMotion.ts`) and played by one wrapper around every page (`PageMotion.tsx`), with the Web Animations API, so screens don't each handle motion. Any tapped link at least 120 by 56 px counts as a card that grows into its page. Proposed by Claude.
- **2026-12-23** Sounds are made in the browser with Web Audio (no sound files), copied from the design prototype. One listener plays tap, tab and switch sounds for the whole app; game moments call `feedback()` themselves (`lib/feedback/`). Phone buzz uses `navigator.vibrate`, which iPhones don't support. Proposed by Claude.
- **2026-12-23** "Moved today" on Rank = your place before today's games versus now, so you climb and the players you pass drop. Proposed by Claude.
- **2026-12-23** Quick chat in Face-Off rooms is presets and emojis only (no typing), bots answer with presets, labelled "Bot". From the design (V6A/V6B).

- **2026-12-22** Hosted on GitHub Pages from a GitHub Actions workflow: free for a public repository, no account or keys to manage, and every merge to `main` updates the demo. Proposed by Claude.
- **2026-12-22** Face-Off and duel opponents are bots, labelled "Bot" in the lobby, the live lane, between rounds, on the podium and on duel cards, with a note on the Face-Off and 1 vs 1 screens. Jan asked for bots for duels; a real Face-Off is real players only. Decided by Jan; labelling Proposed by Claude.
- **2026-12-22** No "restore your progress" at the start: first visit is sign-in pause, display name, then Home. Decided by Jan.
- **2026-12-22** No tribe features (tribe boards, tribe rank, tribe rooms, tribe chat, tribe members), because there are no tribe calls. Decided by Jan.
- **2026-12-22** The demo is its own public repository, built from the design-review build: the app's requests are answered in the browser (`apps/web/src/demo/`) with sample data. Decided by Jan.
- **2026-12-22** Game screens serve daily games, Face-Off rounds, guests and season games through one switch (`games/shared/playSource.tsx`), so a rule or layout fix lands everywhere. Proposed by Claude.
- **2026-12-22** Badge names and goals come from a proposed launch list of 28 (`shared/badges/badgeCatalog.ts`), still awaiting Jan. Proposed by Claude.
- **2026-12-15** A streak day counts after any 3 games are played that IST day, finished or not. The streak shows next to every player name. Decided by Jan.
- **2026-12-15** Store prices and streak unlocks in `shared/looks/lookCatalog.ts` are Proposed, awaiting Jan. Streak unlocks use the best streak, so a broken streak never takes a look away. Proposed by Claude.
