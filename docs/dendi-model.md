# How the page and Dendi's model meet

Written for the clay trial (rejected); the interface below is still the one in use.


## The seam: web/dendi.js
`window.DendiModel(THREE, {skin, calm})` is all the page knows about Dendi. Replace this one file (and add web/dendi.glb plus a loader);
leave dendi3d.js (scene, camera, glove, signs), app.js, voice.js and surprises.js to the simulator session.
Add new files to the cp line in mcu/web.sh. Three.js is the global build (window.THREE, r15x), not a module: see web/index.html.

It returns:
| name | meaning |
|---|---|
| ready | promise; resolves when she can be shown. A GLB loads asynchronously, so `root` may be empty until then |
| root | Object3D put into the scene |
| touch | array of meshes for raycasts (glove, mouse, finger), non-recursive. userData.s: 1 fur (head, trunk, ears, tail), 6 nose, 16 collar button, 32 legs. It is read again on every hit, so fill the same array later. A SkinnedMesh raycast is slow and follows the pose only if bounds are updated; simple invisible proxies on the bones may be better |
| nose(v), perch(v), crown(v), face(v) | world points: middle of the snout (glove distance), top of the snout (butterfly), top of the head (bird sits here), middle of the head |
| react(what) | "cheer" happy hop, "wriggle" giggle, "hic" one jolt; on top of any mood |
| pose(s, t, dt) | one picture; t and dt in seconds, dt at most 0.05 |

Units: head about 2 wide; origin on the ground between her feet; y up; she looks to +z. Now: trunk centre y 1.18, head centre about (0, 1.96, .72),
snout about (0, 1.76, 1.92), feet at x +-.45, z .42 and -.75, collar button about (0, .82, .98). Whole height with ears about 3.2.
Camera: 30 degrees, at (0, 2.35, 9 to 12) looking at (0, 1.72, 0). Ground is a ball of radius 8 with its top at y 0.
Calm version: `calm` is prefers-reduced-motion.

### pose(s)
| field | range | source |
|---|---|---|
| mood | 0-21, below | Blood |
| t | ticks of 10 ms since the mood began (16 bits) | Blood |
| legs | -127..127, speed of the legs, 0 stands | Blood |
| snout | 0..255, how far the snout is pushed out | Blood |
| phase | radians, grows with legs; the ground turns by phase * .055, so feet must follow it | page |
| dance | the next pat starts a dance, not a walk (colour of the light) | Blood |
| plan | the command she is about to do, a mood number | Blood |
| light | the collar light says "speak now" | Blood |
| wide | big eyes and attention: the listening window | page |
| listen | ears up | page |
| sleep | asleep or stirring or switched off | page |
| dark | 0 day .. 1 night, already smoothed | scene |
| gaze {x,y} | -1..1, where to look; moves eyes and head | page |
| hear | 0..1 loudness of the child; ears rise | page |
| huh | seconds since she did not understand; head tilts one way, then the other, for 1.7 s | page |
| talk | 0..1 mouth opening while she speaks | page |
| strip | >0 in the lesson; the camera uses it, not the model | page |

### Moods and how they look today
0 Idle; 1 Walk (8 s); 2 Dance (12 s, sway at 4 and 6.5 rad/s; the tune has a beat every 0.48 s); 3 Sniff; 4 Sneeze (3 s, head jerks with snout);
5 Cuddle (eyes shut); 6 Kiss (2 s nose hold earned it, 1.2 s, leans forward); 7 Eat (10 s, apple shrinks in 4 bites); 8 Beg; 9 Asleep; 10 Ouch; 11 Hello;
12 Listen (5 s); 13 Joy; 14 Jump (1.6 s: two hops of 70 ticks); 15 Flip (1.7 s: one turn forward in ticks 15-125, height 1.15);
16 Tongue, 17 Puff (cheeks), 18 Grump (each 2.5 s; one eye winks in 16); 19 Got (0.6 s); 20 Bedtime (9 s: yawn to tick 150, lids close by 500, lies down from 250);
21 Stir (one eye opens to a peek).
The page computes everything from the table above: head turn up to +-.42 rad, nod, tilt +-.42, ear raise, lids 0-1, blink every 1.6-5 s, mouth 0-1, jump height, somersault angle.
Exact formulas: pose() in web/dendi.js. Lengths: HOME in brain.blood:47 (the shop mode is shorter).

## Picture buttons
Hand-written SVG in web/pics.js (window.PICS: one string per name, viewBox -4 -4 108 108). app.js puts them into the buttons, the lesson and the signs.
A replacement may be <img> strings of the same names; keep them readable at 60 px and in total small.

## What must not break
- Blood decides moods, time and touch; the page and the model decide nothing about behaviour. Laws in law_tests.blood pass.
- Voice, touch and the glove answer at once. If poses are stepped at 12 a second, step only inside pose(); nose(), crown() and touch must match what is drawn.
- Works from plain static files on 127.0.0.1 and on iPhone Safari; nothing is fetched from other servers beyond what index.html already does.
- The bird sits on crown(), the butterfly on perch(): both may move with squash and stretch.
- Do not write to the served copy or stop port 8137. Test ports used here: 8138 (yours: 8151).
- One headless browser at a time across both sessions. Headless Chrome slows requestAnimationFrame to 1 Hz: override it with setTimeout 16 in tests.

## Checks worth reusing
Freeze performance.now, Math.random and requestAnimationFrame, call TEST.D.draw(state) (open the page with #test) for every mood and read the pixels.
Page tests of the simulator session: tools/ (cdp.mjs, pix.mjs, glove.mjs, ev2.mjs).
