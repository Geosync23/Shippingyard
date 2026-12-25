# History: what happened, and mistakes worth remembering
Newest first. Not a commit log: only what somebody should know before touching the same thing.

## 25 December: foundation and start of the parts
- **Light masts stood in the way** of the eastbound rail road lane and of the hatch covers that cranes swing ashore. Now z = -231.3 and -60. Lesson: a fixed thing must be checked against what moves over it, not only against roads.
- **The shared page did not build**: the start page imported files that did not exist yet. Lesson: write new files first, import them last.
- **The simulation crashed for everybody** during an unfinished change of the traffic (a route was replanned while a loop ran over it). Lesson: long experiments on a copy; the shared folder always runs.
- **An empty test result was nearly taken for a pass**: `simtest | grep errors` prints nothing when the test crashes. Always look for the last line with "errors 0".
- **Stand-in and real part collided**: the stand-in's ships lacked fields that the real harbour expects. Stand-ins switch themselves off when the real part is present.
- **Gridlock with random trips.** Causes: junctions too close together for a truck with trailer, and vehicles entering a junction without room behind it. Cure: links of at least 22 m (row pitch 40 m), no second quay road, in-gate north of the out-gate, and booking of the whole chain of junctions up to the next long lane, older requests first.
- Trade sites could not be opened from the building machine; the research comes from search extracts and is marked as sourced, trade knowledge or own design.
