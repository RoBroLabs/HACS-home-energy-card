# HACS Home Energy Card

Robin's central RoBroLabs rules apply as well; this file adds what is particular to this repository.

A Home Assistant dashboard card for home energy, installed through HACS. Public repository.

## Layout

- `hacs-home-energy-card.js` (source), `dist/` (built, committed, what HACS installs)
- `demo/` (preview and background art), `test/`, `scripts/`, `docs/`, `examples/`
- `hacs.json`, `info.md` (shown inside HACS), `README.md` (shown on GitHub)

## Commands

- Install: `npm ci` (Node 22)
- Build: `npm run build`. Commit the regenerated `dist/`; CI fails if it is stale.
- Check (syntax and tests): `npm run check`
- There is no separate lint command.

## Branches and releases

- `main` only; changes go through a pull request, which runs `Validate` and `HACS`.
- Release: follow `.github/release-checklist.md`. A `vX.Y.Z` tag matching `package.json` publishes the GitHub release from the matching `CHANGELOG.md` section.

## Stricter rules

- Do not attach assets to a release: HACS would then download only that file.
- Keep `dist/` free of CDN and bare imports.
- Users have installed this by its current names. Do not rename the card type, `dist` file or `hacs.json` entries without Robin's word.
