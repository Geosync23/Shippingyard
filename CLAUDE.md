# Port Linnet: start here
A living container port and the parcel hub next to it, in one web page (three.js, ES modules, esbuild). Ships, cranes, trucks, trains, belts, vans and everybody who works there are simulated one by one. It runs on a high-end phone. **The simulation is the heart; every later game is a job or a story played inside that one simulation.** A town comes next.

New here, or memory shortened: `docs/HANDOFF.md` first (where things stand, what is next, health check).
Then read in this order: `docs/PLAN.md` (what is being built, who owns what) · `docs/DESIGN.md` (wishes, taste, decisions) · `docs/ARCHITECTURE.md` (code, coordinates, contracts) · `docs/INTERFACES.md` (what each part offers the others) · `docs/TESTING.md` · `docs/research/` (how real terminals and parcel hubs work, with numbers) · `docs/ROADMAP.md`, `docs/GAMES.md`, `docs/CITY.md` (what comes next) · `docs/HISTORY.md` (mistakes worth remembering) · `docs/parts/` (each part from the inside).
Whoever changes how something works updates its document in the same commit. At milestones and before stopping: `docs/parts/<your part>.md`, and the lead renews HANDOFF.

## Rules
- One simulation. Nothing is faked for the picture: a box on a truck is the box that was on the ship. Nothing appears or vanishes in view: things come and go through the portals (sea, rail, road, doors).
- `src/sim` and `src/shared` never import three.js or touch the page: they run in node.
- Invented names only: no real shipping lines, parcel companies, makers, places or people.
- This repository is public: no personal details, no keys, no model names, nothing the owner said word for word.
- Player text: short, plain, sentence case, readable at arm's length. Touch first; mouse and keyboard also work.
- Everything is procedural: no image, sound or model files, no network (one web font with a system fallback).
- Say what was not tested. A real phone and the sound cannot be tested here.

## Working side by side
- One shared working folder. Each file has an owner (docs/PLAN.md). In a file you do not own: small exact replacements only, re-read just before, never reformat, never `git checkout`, `stash`, `reset` or `add -A`.
- Save often: `tools/save.sh "message" path...` commits only those paths and pushes.
- Lines up to about 160 characters. Never put `//` into the middle of a line of code.
- Build to your own folder: `node tools/build.mjs --out=dist-<you>`. Pictures into `shots/<you>/`.
- Four cores for everybody: wrap every browser run and every simulation run over 20 s in `tools/slot.sh <command>`. Keep single runs under a minute; split longer ones.
- Stop only processes you started.
