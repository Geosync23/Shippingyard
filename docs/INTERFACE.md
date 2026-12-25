# The interface: how it should be and why
The model is the finished railway station of the same family: beautiful, very clear, and above all it **explains its own simulation** well. We take over its structure and its manner, and give it the look of a port and a parcel hub. (The owner of the part writes how it is built into `parts/ui.md`.)

## What makes the station's interface work, and what we take over
1. **A way in, not a cold start.** The page opens on the living place with its name on a hanging sign and one line of live facts (time, day, how many people and trains). Below it a few big choices, each with a pictogram, a short name and one friendly sentence: watch, play, how it works, settings.
2. **The tutorial: a few pictures, then you know everything.** Four pages. Each is one idea: a short title, two or three plain sentences, two small steps with pictograms (tap, drag, look, think). The upper half stays the live simulation, and **the camera flies to exactly what the page talks about**. Dots show the way, one big button says next. No arrows over everything, no forced clicks, can be left and reopened at any time.
3. **Moments worth watching.** A list of times and places with a line that makes one curious; one tap goes there.
4. **"How it works": every system on one map.** Drawn like a transit map: one coloured line per subject, one stop per system, a sentence in plain words, and **beside it what that system is doing at this very moment**. The page opens with how many systems run at once.
5. **Pictures instead of tables.** A river of people whose width is their number, a day as a ring, the staff as a rank of figures. Every picture has a headline that says the result as a sentence, a line on how to read it, and is drawn from live figures.
6. **One dock, few words, two materials**, big type, thumb-sized buttons, sheets that leave part of the scene visible.
7. A rule is explained at the first mistake, not before (for the games).

## Ours
**Look.** Port: signal flags, stencilled lettering as on boxes, container steel, safety yellow, navy and off-white, the split between painted metal (choosing) and paper (reading: a waybill, a delivery note). Hub: same frame, with label white, barcode black, conveyor grey and Magpie's own colour, tape and tear-off edges. One family, two accents; the change is seen when the camera moves from port to hub. The flags that already mark the subjects stay.

**Home.** Name on a container end wall or a crane-hung sign, one live line ("10:02 on a Tuesday. 3 ships in, 2,140 boxes ashore, 612 parcels on the belts"). Choices: watch the port · **follow a package** · how it works · settings. "Play" appears when the first game exists: no empty doors.

**The tutorial.** Suggested pages, camera in brackets:
1. *Every box is real.* It has a number, contents and somewhere to be. Tap one. [boxes on a ship under a crane]
2. *One box at a time.* Ship, crane, tractor, yard, gate: everybody waits for the one before. [a crane lifting, then its tractor]
3. *Then it gets small.* In the hub a container becomes hundreds of parcels, and each finds its own way. [roof opens over the sorter]
4. *Follow one.* The story of the package, from the ship to the van. [a parcel, then its van leaving]
5. *Getting about.* Clock and speeds, fingers, places.

**How it works.** Two maps in one: the port lines (sea, quay, yard, land, rail, people) and the hub lines (receiving, belts, sorter, vans, people), joined at the one station where they really meet: the container at the hub's door. Every stop: name, one sentence, live reading, and a button that goes there.

**Pictures of the operation.** The river of boxes (ship to yard to road, rail, hub) · the day as a tide ring with ships, trains and van waves · a ship as its bay plan, emptying · the yard breathing · the sorter as a ring with real carriers · the staff as figures by shift · the journey of one package as a line. The control room keeps its pages; the overview starts with a sentence and a picture, not with twelve small number tiles.

**Tap anything.** The card says in this order: what it is, what it is doing now and why, what comes next, where it came from and where it goes (each a link that leads there), then figures. Follow is always in reach.

## Built to be reused
Every business of the town will offer the same doors: watch, understand, people, connections, play (docs/CITY.md). So the frame (home, tutorial pages, moments, system map, cards, pictures) takes its content from a plain description per place. Port and hub are the first two users of it; a cafe must be able to be the third without new frame code.

## Judged by
- Somebody who knows nothing about ports understands after one minute what happens here, and after five why a truck is waiting.
- Upright 412x915 and sideways 915x412: nothing overlaps, nothing cut off, readable at arm's length.
- Every figure shown is true at that moment. A system that does not run yet is not shown.
