# Звёздная няня / Starlight Nanny

A cosy time-management game for phones, in Russian and English. Karina becomes a nanny to a family of film stars "for a week". Tap the mess, carry the laundry, serve the dinner, soak the photographer, and bring the whole house to a shine.

**Play:** https://nabilmunla.github.io/starlight-nanny/

- Five houses seen from above, 50 levels, and more houses on the way
- Coins, a shop, outfits, a map of the houses
- No accounts, no ads, no purchases, nothing sent anywhere

## On an iPhone

Open the link in Safari, tap Share, then **Add to Home Screen**, and play from that icon. The icon keeps its own progress, separate from the Safari tab, and Safari may forget websites that are not visited for a week. To move a game to another phone or browser, use **Move your game** in the settings: it gives a short code to copy.

## Files

| Where | What |
|---|---|
| `v3/` | The game. Plain files, no build step, no libraries. Its papers: `docs/v3/`, its tests: `v3/tests/` |
| `index.html` | The same page as `v3/index.html` with one line more, `<base href="v3/">`. `load.js` checks it |
| `css/`, `js/`, `tests/`, `docs/v1/` | Earlier work, no longer used by the game |
| `fonts/` | Lobster, Rubik and Caveat, under the SIL Open Font License |
| `docs/` | How it was designed and built. `DESIGN.md` gives the whole story away |

Everything on screen is painted by code, and the music is played by it.

## Updating

Push to `main`; GitHub Pages serves it at the same address a few minutes later. Raise the number after `?v=` in `v3/index.html` and copy the page to `index.html` with its one line more, so that phones fetch the new files. Saves live in the browser; `v3/js/save.js` reads all older ones, so keep it able to.
