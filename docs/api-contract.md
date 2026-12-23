# API contract (demo)

The demo has no server. `apps/web/src/api/litArcadeApi.ts` sends every request to
`apps/web/src/demo/demoServer.ts`, which answers in the browser with the shapes below and keeps
the player's progress in the browser's localStorage. A real server would offer the same shapes.

There are no calls to any outside service: no sign-in, no tribe catalogue, no "restore your
progress". Endpoints that change data use the generic errors `{ "error": "..." }`.

## Daily games, streak, coins and looks

| Endpoint | Input | Output | Status |
|---|---|---|---|
| `GET /api/me` | none | `{ name, streakDays, look: { avatarId, poseId, backgroundId } }` or 401 | Proposed |
| `GET /api/streak` | none | `{ currentDays, bestDays, lastPlayDate }` (0 days if yesterday was missed) | Proposed |
| `GET /api/games/{gameId}/today` | `gameId` = `kyndicto`, `stackd`, `one_by_one`, `dictokyn`, `vowel_hunt`, `tile_match`, `sudoku`, `across_down` | Today's play: `{ gameId, puzzleId, date, status: "in_progress"\|"ended", endReason: "completed"\|"gave_up"\|null, timeLimitMs, elapsedMs, board, result }`. `board` is the game's own view (see each game's `view` in `shared/games/<game>/`); it does not show the answer while playing (in the demo the answer is in the browser, so this is not a security line). `result` = `{ score, solved, durationMs }` once ended, else `null`. The first call starts the clock and counts the game for the streak | Proposed |
| `POST /api/games/{gameId}/moves` | `{ puzzleId, move }` (exactly these two fields). `move` shape per game, e.g. KYNdicto `{ type: "guess", word }`, StackD `{ type: "word", tileIds }`, Tile Match `{ type: "flip", tile }`, AcrossDown `{ type: "word", clueId, letters }` | The play view. 400 bad move shape; 422 `{ error: "not_a_word"\|"too_short"\|"already_used"\|"not_allowed"\|"no_hints_left", view }` (nothing counted); 409 `{ error: "already_ended"\|"time_up", view }`; 404 if the puzzle is older than yesterday, another game's, or not yours | Proposed |
| `POST /api/games/{gameId}/give-up` | `{ puzzleId }` | The ended play view (`endReason: "gave_up"`). Also the End button of timed games. 409 if already ended | Proposed |
| `GET /api/coins` | none | `{ balance, earnedThisYear, yearlyCap, unclaimed: [{ date, streakDay, kind: "daily"\|"chest", amount }] }`. Balance = sum of ledger rows | Proposed |
| `POST /api/coins/claim` | no body | `{ paid, ...same as GET /api/coins }`. Pays every waiting streak road reward once (yearly cap may pay less) | Proposed |
| `GET /api/store` | none | `{ balance, bestStreakDays, current: { avatarId, poseId, backgroundId }, looks: [{ id, kind: "avatar"\|"pose"\|"background", name, price, streakDays, avatarId?, owned }] }` | Proposed |
| `POST /api/store/buy` | `{ lookId }` (exactly this field) | The store view after buying. Price comes from the server only. 409 `{ error: "not_enough_coins"\|"already_owned"\|"not_for_sale" }`; 404 unknown look | Proposed |
| `PUT /api/looks` | `{ avatarId, poseId, backgroundId }` (poseId may be null) | The store view with the new current look. 409 `{ error: "not_owned" }` if any part isn't owned or the pose belongs to another avatar | Proposed |

## The rest of the design

| Endpoint | Input | Output |
|---|---|---|
| `GET /api/home` | none | `{ date, playedGameIds, playingNow, activity, rank (with `change`, places moved since yesterday), events (tone includes `violet`) }` |
| `GET /api/rank?period=today\|week&scope=global\|friends` | query | Rows with place, name, streak, points, look; my row. Unit is `RANK_UNIT` (open with Jan: what the weekly board ranks by) |
| `GET /api/games/{gameId}/podium?scope=friends\|lit_arcade\|global` | query | `{ scope, top: [3 rows with pose], myPlace, total, board (the full list, for the podium tabs), today: { playedGameIds, played, streakDays, streakCountedToday } }` |
| `GET /api/streak/road` | none | `{ currentDays, bestDays, todayDay, countedToday, gamesToday, gamesNeeded, startedOn, nextChest, road: [{ day, amount, chest, status }], earnedThisStreak, bigDays, freeRestoresLeft, rewards }` |
| `GET /api/chat/rooms`, `GET /api/chat/rooms/{id}` | none | Rooms (spoiler rooms locked until that game is finished); messages |
| `POST /api/chat/rooms/{id}/messages` | `{ text }` ≤ 40 chars, a preset, emoji or sticker only | The room |
| `GET /api/you`, `POST /api/you/email` | none | Profile summary; email adds 200 LC once (`email_added`) |
| `GET /api/coins/history` | none | `{ balance, rows: [{ id, label, amount, date }] }` |
| `GET /api/badges`, `PUT /api/badges/tagline` | `{ badgeId \| null }` (earned only, else 409 `not_earned`) | `{ total, earned, locked (with progress), tagline, taglineBadgeId }`. Badge list PROPOSED (`shared/badges/badgeCatalog.ts`) |
| `GET /api/milestones` | none | `{ rows: [{ id, label, value, goal, reward }], done }` |
| `GET /api/friends`, `POST /api/friends/{name}/remove\|block\|report` | none | `{ inviteLink, invited, inviteCap, friends }`. Friends only by link |
| `GET /api/players/{name}` | none | Profile: tagline, streak, place today, duel record, earned badge names only |
| `GET /api/settings`, `PUT /api/settings` | `{ streakReminder?, whatsappReminders?, sound? }` | Settings view |
| `POST /api/you/delete` | `{ confirm: "DELETE" }` | `{ deleted: true }` |
| `GET /api/you/stats`, `GET /api/you/face-off-history` | none | Per-game played/solved/best time; duel W/L and recent matches (places only) |
| `PUT /api/display-name` | `{ name }` 3-16 letters, numbers, `_` | `{ name }` or 422 `bad_name` |
| `GET/POST /api/guest/games/{gameId}/{today\|moves\|give-up}` | as daily games | A guest's puzzle; nothing is saved to an account |
| `GET /api/face-off/rooms` | none | Public rooms |
| `POST /api/face-off/rooms` | `{ gameId, rounds 1-5, roundSeconds 60\|180\|300, maxPlayers 2-10, visibility }` | Match view |
| `POST /api/face-off/rooms/join` | `{ code }` 4 letters | Match view, or 404 |
| `GET /api/face-off/duels/opponents`, `POST /api/face-off/duels` | `{ gameId, bestOf 1\|3\|5, roundSeconds, opponent \| null (quick match) }` | Friends with records; match view |
| `GET /api/face-off/matches/{id}`, `POST .../start`, `POST .../leave` | none | `{ id, kind, code, gameId, roundCount, roundSeconds, maxPlayers, status, players (each with `isBot`), currentRound, rounds: [{ round, places }], standings }` |
| `.../rounds/{n}/{today\|moves\|give-up}`, `GET .../rounds/{n}/live`, `POST .../rounds/{n}/finish` | as daily games | Your play in that round; live lane (display only, one entry per player, your own first with `isMe: true`); the placed round |
| `GET /api/seasons/current`, `.../seasons/{id}/games/{seasonGameId}/{today\|moves\|give-up}` | as daily games | The live season with themed games and contests |
| `GET /api/contests/{id}`, `PUT .../answers`, `POST .../submit`, `GET .../results` | answers: up to 5 strings ≤ 200 chars | Contest, your saved answers, submit once (422 `answer_every_riddle`, 409 `already_submitted`), winners once announced |

In the demo every Face-Off and duel opponent is a bot (`isBot: true`), labelled "Bot" on screen.
A real Face-Off would be real players only, never bots.

- Tile Match board view also returns `streak` (matches in a row) and `misses`, for the design's "3 in a row · 1 miss" line.
- `GET /api/rank` rows also return `change`: places moved today (up is positive).
- When a daily game ends (`completed`), the server adds one coin ledger line for it: 20 LC if `result.solved`, else 10 LC; `gave_up` adds nothing. The line's request id is the play's puzzle id, so a play is never paid twice. `GET /api/coins/history` labels these "Daily game solved" and "Daily game finished".
