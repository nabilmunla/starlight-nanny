# Version 3: progress

A new game beside the earlier one: the same nanny, but a house seen from above at an angle, small people, dirty furniture that glows, a clock, a counter, chains. Four houses are planned, forty levels; the first three houses and their thirty levels are playable. The earlier game at `../` is untouched.

| What | Result |
|---|---|
| Levels | 1 to 10 in Villa Mimosa. New since the first release: sand, a dog, hide and seek, a photographer, a child in tears, a child that helps, rain, a leaking roof, a doorbell, a second course. 11 to 20 in the Cloud Nine Penthouse: twins, a parrot, a dress to be ironed, a telephone, an aria, guests by the lift, a photographer at two windows, foam, popcorn, evening light. 21 to 30 in Bullfinch Lodge: three generations, triplets and a St Bernard; snow that melts, a fire that wants logs, a bowl, tea, three quarrels in a circle, a storm and a blown fuse (the house is dark and stays playable), a tree to trim, a sleepwalker by moonlight, a photographer dressed as a snowman, New Year's Eve; Beetle, the robot of the shop |
| Around them | page of the houses, story before each level, closing cards, present, shop with steps, outfit, the game as a code for another phone; an invitation and a travel card between the houses |
| Earlier players | a save written by the first release opens with everything it had and goes on with level 4, one written after ten levels goes on into the penthouse, one after twenty into the chalet; `play.py save moved moved2` |
| Rules | levels 1 to 3 as in the first release, seed for seed; `rules`, `bot` |
| Real taps | all thirty levels won by taps and drags at 390x664, seven more each at 844x340 and 1280x800, four at 375x553; none of 2557 taps meant something else |
| Change of house | 0.7 to 1.2 s at 3 px to the px; pictures 61 MB in the villa, 66 in the penthouse, 70 in the chalet, the same after going round twice; no flicker, also when the phone is turned on the way; a lost file leaves everything as it was |
| Sound | 206 of 206 events make exactly their sound |
| Speed (test machine, no graphics chip) | script 2 to 5 ms a frame, 5 to 19 ms with drawing (the most in the storm of level 26), pictures and canvas 82 MB on level 30 |

## Bugs worth remembering: where it showed, where it started

- A pale dotted line ran across the floor where two rooms meet without a kerb. Started: each floor is clipped to its room, the soft edges of two clips let the snow under them through. One board lies under all floors now.
- Laid over smoothly, the small picture of the light cost 9 ms a frame, point by point 3. On a phone with 3 px to the px nobody sees the points.
- The game stood in the pause for no reason. Showed: at the end of a level in the test. Started: Chrome gives a tap that lands a few px beside a button to the button. The menu pill no longer has a touch area wider than it looks.
- A slow phone could be thrown into the pause when the browser's bar moved. Started: the coarser picture for slow phones was chosen in the middle of a level, and the next measuring took it for a turned phone. The choice is now made only when a level begins; `tests/fingers.py`.
- A drag did nothing, four times in a row, now and then. Started: the yellow pointer of a hint was a button of its own and lay where the thumb begins to drag, just when she wants to go there. A finger now goes through it to the house; `tests/fingers.py`.
- A phone that saves power lost fire, steam and fish. Started: 30 pictures a second were taken for slowness.
- A finger from the edge of the screen would have led "back" out of the game. Started: only `touchmove` was cancelled, Safari asks at `touchstart`.
- The camera could look at more lawn than house. Started: its limits were a rectangle, the house is a diamond.
- Now and then a whole row of taps "hit the wrong thing" (27 of 163, then never again). Started: the sign of a thing caught fingers up to 24 px from its middle, 7 px beyond its rim, also when they lay on another useful piece right beside it. Whoever tapped the dishwasher got the coffee pot, every time from the same place. What lies under the finger now beats the air round a sign; `play.py` tells of each miss what was hit instead.
- A tap could miss when the camera had just set out after the nanny on its own. The finger was aimed at the picture of a moment ago, and that is where it counts now.
- Chrome left the game when a drag began on the broom. Started: only drags on the house were cancelled, not those on the buttons over it.
