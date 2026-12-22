# Working rules for this repository

This is the **public demo** of Lit Arcade (see `README.md` and `docs/demo.md`). It has no server,
no database and no calls to KYN or any other service.

## Top priorities (set by the owner, Jan)

1. **Safe to be public.** No secrets, internal addresses, internal documents or personal data,
   ever. The real app's server code and KYN details live in the private repo, not here.
2. **Readable for a new developer a year from now.** Plain-English names, one responsibility per
   file, small files, comments that say *why*.
3. **Nothing existing breaks.** Tests for every change. CI must pass before merge.

## Hard rules

- No secrets in code, tests, fixtures, docs, commit messages or chat.
- No real personal data in fixtures or tests. Use obviously fake values.
- No network calls to outside services. Every `/api/...` request is answered by `apps/web/src/demo/`.
- Demo opponents are bots and must be labelled "Bot" on screen. The real Face-Off is real players only.
- Work on a branch, never directly on `main`. One feature or fix per pull request.
- Update `docs/` (api-contract, decisions, changelog) in the same pull request as the code.
- Colours and sizes come from `apps/web/src/design-system/tokens.css` only (a test enforces it).

## How to explain changes to the owner

The owner is a product manager with no coding background. Before code changes, give a 2-3 line plan
in plain English (what changes, which files, what could break). Label things **Existing**,
**Proposed** or **Future**.
