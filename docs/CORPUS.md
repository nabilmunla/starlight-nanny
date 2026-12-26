# Test corpus

The game opens no outside files, so the corpus is saves and screens.

| Item | What it stresses |
|---|---|
| Empty save | First launch |
| Version 1 save, day 1 done: `{"lv":1,"st":{},"coins":160,"up":{"shoes":1},"snd":1,"ru":0}` | Old progress must carry over |
| Version 1 save, all 12 days done, all upgrades: `{"lv":14,"st":{"0":1,"3":1,"11":1},"coins":900,"up":{"shoes":3,"mop":3,"wash":3,"cook":3,"arms":3,"beans":3},"snd":0,"ru":1}` | Late save, sound off, Russian |
| Broken save: `{oops` | Must start clean, never crash |
| 375x553 | iPhone SE inside Safari, the smallest case |
| 390x664 | iPhone 14 to 16 inside Safari |
| 393x852 | iPhone from the Home Screen icon |
| 430x932 | Large iPhone |
| 1280x800 | Desktop |
