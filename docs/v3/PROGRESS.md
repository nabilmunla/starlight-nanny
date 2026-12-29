# Version 3: progress

A new game beside the earlier one: the same nanny, but a house seen from above at an angle, small people, dirty furniture that glows, a clock, a counter, chains. Four houses, forty levels and a finale are playable from the first card to the last. The earlier game at `../` is untouched.

| What | Result |
|---|---|
| Levels | 1 to 10 in Villa Mimosa. New since the first release: sand, a dog, hide and seek, a photographer, a child in tears, a child that helps, rain, a leaking roof, a doorbell, a second course. 11 to 20 in the Cloud Nine Penthouse: twins, a parrot, a dress to be ironed, a telephone, an aria, guests by the lift, a photographer at two windows, foam, popcorn, evening light. 21 to 30 in Bullfinch Lodge: three generations, triplets and a St Bernard; snow that melts, a fire that wants logs, a bowl, tea, three quarrels in a circle, a storm and a blown fuse (the house is dark and stays playable), a tree to trim, a sleepwalker by moonlight, a photographer dressed as a snowman, New Year's Eve; Beetle, the robot of the shop. 31 to 40 in Pomegranate Court: a toddler, a peacock who walks off and shows his wheel, a fountain that runs over, a robot that spreads dust, five suitcases, lemonade from the press, a dance class, a photographer as a palm, the search for the ring, forty degrees with plants that wilt again, a feast by lantern light with guests from all houses |
| Around them | page of the houses, story before each level, closing cards, present, shop with steps, outfit, the game as a code for another phone; an invitation and a travel card between the houses; after level 40 the finale (DESIGN 12): the photograph with everybody from all houses, the second green sock, the best seat, lanterns over the wall and the last words; then "to be continued" |
| Earlier players | a save written by the first release opens with everything it had and goes on with level 4, one written after ten levels goes on into the penthouse, one after twenty into the chalet, one after thirty into the court; `play.py save moved moved2 moved3` |
| Rules | levels 1 to 3 as in the first release, seed for seed; `rules`, `bot` |
| Real taps | all forty levels won by taps and drags at 390x664, nine more each at 844x340 and 1280x800, six at 375x553, and on through the finale; 3 of 3400 taps meant something else |
| Change of house | 0.8 to 1.4 s at 3 px to the px; pictures 58 to 62 MB in every house, the same after going round twice; no flicker, also when the phone is turned on the way; a lost file leaves everything as it was |
| Sound | 242 of 242 events make exactly their sound |
| Speed (test machine, no graphics chip) | script 2 to 6 ms a frame, 5 to 20 ms with drawing, 23 in the storm of level 26; the finale 9; pictures and canvas 73 MB on level 40. `perf.py` allows the script 5 ms: on a busy machine it goes over that on levels 3, 26 and 38 |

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
