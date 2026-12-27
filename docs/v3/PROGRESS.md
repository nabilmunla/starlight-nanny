# Version 3: progress

A new game beside the earlier one: the same nanny, but a villa seen from above at an angle, small people, dirty furniture that glows, a clock, a counter, chains. One house, three levels. The earlier game at `../` is untouched.

| What | Result |
|---|---|
| Rules | `rules` 79 cases; `bot` 20 runs a level and 200 runs of random tapping: no hang, nothing lost, counter always right |
| Pictures | 54 pieces of furniture, clean and dirty, dirty to be seen without the glow |
| Interface | Russian and English; 390x664, 375x553, 844x340, 768x1024, 1280x800 |
| Sound | 58 KB; 87 of 87 events make their sound once; loudness within .6 dB |
| Times | perfect 1:30, 4:00, 5:15; limit 4:00, 8:00, 11:00 (longer since a real player asked for it) |
| Speed (test machine, no graphics chip) | script 3.3 to 3.6 ms a frame, 13 to 14 ms with drawing, pictures 73 MB, ready after 1.1 s |

## Bugs worth remembering: where it showed, where it started

- The game stood in the pause for no reason. Showed: at the end of a level in the test. Started: Chrome gives a tap that lands a few px beside a button to the button. The menu pill no longer has a touch area wider than it looks.
- A slow phone could be thrown into the pause when the browser's bar moved. Started: the coarser picture for slow phones was chosen in the middle of a level, and the next measuring took it for a turned phone. The choice is now made only when a level begins; `tests/fingers.py`.
- A phone that saves power lost fire, steam and fish. Started: 30 pictures a second were taken for slowness.
- A finger from the edge of the screen would have led "back" out of the game. Started: only `touchmove` was cancelled, Safari asks at `touchstart`.
- The camera could look at more lawn than house. Started: its limits were a rectangle, the house is a diamond.
