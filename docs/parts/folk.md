# Residents of the first street (folk)
232 people behind 123 doors, simulated one by one. `src/sim/town/`: `index.js` (sim.town, what all parts share), `folk.js` (households, jobs, names, cards), `needs.js` (needs, cupboards, dishes, shopping list, spoiling), `days.js` (decisions and everything people do), `floors.js` (places and ways indoors), `pastimes.js`, `names.js` (words). Contract for others: INTERFACES.md, "town, common part and residents".

## How it works
- **Households** come from `household(id)` in `src/shared/town/homes.js` (kind, number, children, hobby, cat), because beds are made for them. Folk adds ages, names, looks, character (`tidy`, `warm`, `lark`), two likes, purse, birthday. The seed of a person is chosen so that grey hair and size in the crowd fit the age.
- **Jobs**: 50 in the ten businesses (posts and hours from `trade.POSTS`), 14 are people of the port's own roster and 12 of the hub's (the same person, same face: `r.staff`, `r.hubE`), the rest away, at home, at school, retired. Small children stay in the club until the first grown-up is back.
- **The loop** (`Days.life`): `choose()` scores what is possible now (need, time of day, cupboards, opening hours, who is at home), adds a little chance, takes the best and runs it to its end. Every candidate carries its reason (`r.why`). Duty beats everything; things that no longer fit before it are not offered.
- **Needs** are worked out only when somebody asks (`settle`: value then minus rate times time). `order` belongs to the home: dishes, washing, dust, bin.
- **Goods**: a home holds stacks `{lot, n, left}`. Portions come from the catalogue (`item.eat.n`, `item.uses`). A dish needs its ingredients for all who eat. Empty packs are `used` and land in the bin, which is carried down. Old food is thrown away. `trade.check()` must stay empty.
- **The chain**: cupboard low -> shopping list -> shop -> bag -> cupboard -> cooked -> eaten; wish -> shop or parcel -> its place at home -> a pastime with that very thing (new things are used first).
- **Places for things**: `floors.spots()` offers shelves, free floor, walls, sofa and bed; the person carries it there (`home.place`, a job a game may take over).
- **Together**: one cooks for all who are in, others join; talks on the stairs make friends, friends ring at the door and are given coffee; birthdays with cake.
- **The doorbell** interrupts anything done at home (`bell()` inside `spend()`), and the person returns to the same place afterwards.
- **Closed floors cost nothing**: a walk indoors is a waiting time of the same length, `r.pos` says where somebody is. `town.look(b, f)` opens a floor: those on it get a place in the picture and walk from then on. The decisions are the same.

## Numbers
26 hours: about 600 meals, 700 packs used, 730 trips out, 60 visits, 12 late starts, nobody lost, no jump over .9 m while floors were opened and closed. About .02 ms a tick for the residents alone.

## Mistakes worth knowing
- A field name used twice (`r.up` for the time of getting up and for the place to rise from) sent people back to bed after breakfast.
- Without lunch at work half the town came home starving; `shift()` feeds them half way.
- A walker caught under a parking car searched for a way out on the grid of the port (while backing off, `p.grid` is 'back') and stood there all day: `p.from` keeps the real grid.
- Households must exist before any other part of the town starts (`settle()` is called first in `index.js`).

## Tests
`node tools/town/days.mjs hours start day [full]`; `LOOK=n4:1` opens floors in turn and prints jumps, `WHO="Name"` prints every decision of one person, `HUNGRY=1` who has an empty stomach, `STANDS` lines = somebody outdoors who does not get on. Pictures: `tools/town/look.sh name 1100x760 "t=1140&run=60" js...`.

## Next
Children with grown-ups on the green, illness, clothes that wear out, wages and rent that come from somewhere.
