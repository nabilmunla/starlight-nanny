# Version 3: progress

A new game beside the earlier one: the same nanny, but a house seen from above at an angle, small people, dirty furniture that glows, a clock, a counter, chains. Four houses are planned, forty levels; the first house and its ten levels are finished. The earlier game at `../` is untouched.

| What | Result |
|---|---|
| Levels | 1 to 10 in Villa Mimosa. New since the first release: sand, a dog, hide and seek, a photographer, a child in tears, a child that helps, rain, a leaking roof, a doorbell, a second course |
| Around them | page of the houses, story before each level, closing cards, present, shop with steps, outfit, the game as a code for another phone |
| Earlier players | a save written by the first release opens with everything it had and goes on with level 4; `play.py save` |
| Rules | levels 1 to 3 as in the first release, seed for seed; `rules`, `bot` |
| Real taps | all ten levels won by taps and drags at 390x664, three more each at 844x340 and 1280x800; 1 of 777 taps meant something else (her arrow came gliding under the finger) |
| Sound | 129 of 129 events make exactly their sound |
| Speed (test machine, no graphics chip) | script 3 to 4 ms a frame, 7 to 14 ms with drawing, pictures 72 MB, page ready 1.04 to 1.09 times as late as with three levels |

## Bugs worth remembering: where it showed, where it started

- The game stood in the pause for no reason. Showed: at the end of a level in the test. Started: Chrome gives a tap that lands a few px beside a button to the button. The menu pill no longer has a touch area wider than it looks.
- A slow phone could be thrown into the pause when the browser's bar moved. Started: the coarser picture for slow phones was chosen in the middle of a level, and the next measuring took it for a turned phone. The choice is now made only when a level begins; `tests/fingers.py`.
- A phone that saves power lost fire, steam and fish. Started: 30 pictures a second were taken for slowness.
- A finger from the edge of the screen would have led "back" out of the game. Started: only `touchmove` was cancelled, Safari asks at `touchstart`.
- The camera could look at more lawn than house. Started: its limits were a rectangle, the house is a diamond.
- Now and then a whole row of taps "hit the wrong thing" (27 of 163, then never again). Started: the sign of a thing caught fingers up to 24 px from its middle, 7 px beyond its rim, also when they lay on another useful piece right beside it. Whoever tapped the dishwasher got the coffee pot, every time from the same place. What lies under the finger now beats the air round a sign; `play.py` tells of each miss what was hit instead.
- A tap could miss when the camera had just set out after the nanny on its own. The finger was aimed at the picture of a moment ago, and that is where it counts now.
- Chrome left the game when a drag began on the broom. Started: only drags on the house were cancelled, not those on the buttons over it.
