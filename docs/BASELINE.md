# Baseline (version 1, before the expansion)

Measured 2026-12-26 in headless Chrome, software rendering, 2 CPU cores, 390x760 at 3x.

- One file, index.html: 68,196 bytes. Loads in 142 ms from disk.
- Drawing the busiest day (12): median 19.9 ms a frame, 95th percentile 21.2 ms. No GPU here, so a phone is faster; use this only to compare versions on the same machine.
- Automatic player (think time 0.6 s, no upgrades), six runs a day: wins every run.

| Day | Median time (s) | Gold star (s) | Limit (s) | Coins from chores |
|---|---|---|---|---|
| 1 | 38 | 55 | 140 | 16 |
| 2 | 115 | 115 | 260 | 33 |
| 3 | 143 | 140 | 310 | 41 |
| 4 | 155 | 145 | 330 | 57 |
| 5 | 172 | 170 | 390 | 67 |
| 6 | 156 | 155 | 350 | 63 |
| 7 | 192 | 200 | 450 | 89 |
| 8 | 179 | 180 | 410 | 67 |
| 9 | 206 | 205 | 460 | 99 |
| 10 | 210 | 215 | 480 | 98 |
| 11 | 223 | 230 | 510 | 112 |
| 12 | 258 | 270 | 600 | 132 |
| 13 (endless) | 266 | 280 | 618 | 136 |
