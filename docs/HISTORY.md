# History: what happened, and mistakes worth remembering
Newest first. Not a commit log: only what somebody should know before touching the same thing.

## 25 December, evening: the first street
- **From plan to 232 living residents in 75 minutes**: worked because the contract (docs/TOWN.md) and one shared plan file existed before anybody started, and because every part had a simple version registered in its first hour.
- **Only real touches find what stops a player**: teaching sheets that froze a game, a crane that ignored small corrections while lowering, a tug whose ship did not move. Automatic players had passed all of them. Every level is played by `tools/play/touch.cjs` before it counts as done.
- **A comment in the middle of a one-line file** stopped a whole game (the courier, for two minutes of commits). Rule 5 of CLAUDE.md is there for this.
- **Weight that nobody saw**: garden details of a hill lane drawn from 200 m away, shadows of things outside the light, a sea behind the hill. Leaving out what cannot be seen halved the town without a visible difference.
- **Games that only looked real**: four shop games ran their own little world and nothing reached the shop. Rule one of docs/GAMES.md is checked first from now on: what the player makes must be found in the simulation afterwards.
- **An unfinished edit of a shared file stopped the page for everybody** (a property defined twice in the kit for games). Larger edits on a copy; open the page once before a shared file stays changed.
- **Triangles**: a beautifully furnished floor or shop costs twice the budget at once. Simple shapes for the view from above belong to the first version, not to the last.

## 25 December, second round: everything runs together
- **Traffic stood still for good in whole-day runs.** Causes, one by one: trains stood so that both gantries shared one lane; the terminal sent tractors to the train without asking for room; a bend passed too close to parking bays; two manoeuvring vehicles waited for each other; staff coaches all arrived at once. Lesson: only 24 h runs with all parts show this, each part alone was clean.
- **A handsome hall can still be empty**: the hub was finished in structure, but wide floors and few parcels made it dull. Judge density at a quiet hour too, not only at the peak.
- **550 MB of script memory** on opening: every standing thing was held three times (work arrays of the builder, geometry, graphics card). `Builder.build()` now lets its arrays go, and `engine.js` drops big standing geometry after the upload: 225 MB. Price: whoever needs vertex numbers later must set `geometry.userData.keep`, and a lost graphics context reopens the page.
- **"Done" in a report is not "beautiful" in a picture**: the first moving water had oily patches with hard edges, because mirrored things were switched on and off per pixel. Always look yourself, from low, middle and high.
- **A job given back half way stowed a box twice.** Found by a test that claims `crane.move` like a game would. Such tests belong to every job a game may take.
- **Speed**: with all parts a tick cost 3 ms on the busy machine; people, traffic and the garbage collector were the largest shares. Standing people and vehicles must cost nothing. Second round: from 1.5 to 0.95 ms. The time went into objects that changed their inner shape after birth (every fraction written made a new number object, 195 KB a tick, now about 90), into a path search that was recompiled all the time because of closures inside it, and into waking 170 walkers one by one. The clock on a crowded machine misled for hours: compare old and new alternately, and count allocations, which do not depend on the load.

## 25 December: foundation and start of the parts
- **Light masts stood in the way** of the eastbound rail road lane and of the hatch covers that cranes swing ashore. Now z = -231.3 and -60. Lesson: a fixed thing must be checked against what moves over it, not only against roads.
- **The shared page did not build**: the start page imported files that did not exist yet. Lesson: write new files first, import them last.
- **The simulation crashed for everybody** during an unfinished change of the traffic (a route was replanned while a loop ran over it). Lesson: long experiments on a copy; the shared folder always runs.
- **An empty test result was nearly taken for a pass**: `simtest | grep errors` prints nothing when the test crashes. Always look for the last line with "errors 0".
- **Stand-in and real part collided**: the stand-in's ships lacked fields that the real harbour expects. Stand-ins switch themselves off when the real part is present.
- **Gridlock with random trips.** Causes: junctions too close together for a truck with trailer, and vehicles entering a junction without room behind it. Cure: links of at least 22 m (row pitch 40 m), no second quay road, in-gate north of the out-gate, and booking of the whole chain of junctions up to the next long lane, older requests first.
- Trade sites could not be opened from the building machine; the research comes from search extracts and is marked as sourced, trade knowledge or own design.
- **A view file asked for a house that was not joined yet**, and the page stopped for everybody although the build was fine. Lesson: `tools/opens.cjs` before every save, without `EARLY`.
- **A task that repeats without using time freezes the world for good.** Found once in a teacher's afternoon, by a long run with another seed. Every loop of a task waits at least one tick.
- **Staff left by a back door into a yard without a way out**, and up to ten walks a day found no way. Cure: a gate in the plan, not an exception in the code. `tools/lostways.mjs` finds such places.
- **Following somebody into a closed house showed the middle of the port**, because the crowd only knew the people it was drawing. Positions come from the simulation, never from the picture.
- **Flats cost up to 1.6 million triangles seen from inside**, most of it land and houses behind walls. `src/view/town/peep.js` draws only what doors and windows let one see.
- **Every shop in the street showed plain blocks when it was cut because it stood in the way**; nobody noticed until the check looked across the street. Look at things from the wrong side as well.
- **Every visit opened with the same three stories**, since everything started from one seed. What a visitor meets first needs a seed of its own.
