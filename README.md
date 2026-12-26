# Звёздная няня / Starlight Nanny

A cosy time-management game for phones, in Russian and English. Dasha becomes a nanny to a family of film stars "just until summer". Tap the mess, juggle the laundry, the dinner and the baby, soak the photographer in the hedge, and get everybody to bed.

**Play:** https://nabilmunla.github.io/starlight-nanny/

- 40 days of story in five places, two half-days with a surprise, and an endless mode
- Illustrated scenes, an album, a room to furnish, four small games
- With the clock or without it. Without it, nothing is lost by taking your time
- No accounts, no ads, no purchases, nothing sent anywhere

## On an iPhone

Open the link in Safari, tap Share, then **Add to Home Screen**, and play from that icon. The icon keeps its own progress, separate from the Safari tab, and Safari may forget websites that are not visited for a week. To move a game to another phone or browser, use **Move your game** in the settings: it gives a short code to copy.

## A dedication

Hold a finger on the moon on the title screen for three seconds and type a line. It appears at the very end and then stays in the album. Giving the game away? Type it on their phone, or, on a game not yet started, send the code that follows with the link.

## Files

| Where | What |
|---|---|
| `index.html`, `css/`, `js/` | The game. Plain files, no build step, no libraries |
| `fonts/` | Lobster, Rubik and Caveat, under the SIL Open Font License |
| `docs/` | How it was designed and built. `DESIGN.md` gives the whole story away |
| `docs/v1/` | The first version, still playable |
| `tests/` | `bash tests/all.sh` runs everything, `bash tests/all.sh quick` only the rules |

Everything on screen is painted by code, and the music is played by it.

## Updating

Push to `main`; GitHub Pages serves the new version at the same address a few minutes later. Raise the number after `?v=` in `index.html` so that phones fetch the new files. Saves live in the browser under `starlight-nanny-2`; `js/save.js` reads older ones, so keep it able to.
