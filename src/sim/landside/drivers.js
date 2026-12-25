// WHO DRIVES THE TRUCKS. Names, hauliers, temper. All invented.
import { LIVERIES, HAULIERS } from '../../shared/vehicles.js';
const FIRST = 'Agnes Alba Anton Basil Bram Cleo Conrad Dagny Desmond Elke Enzo Fenna Florian Gwen Henk Imke Ingrid Jasper Joost Karin Klaus Lena Leopold Marga Marlon Nell Nico Odile Oskar Piet Quirin Ragna Rufus Selwyn Sunniva Tamsin Tobias Ulla Vera Wim Yvo Zelda'.split(' ');
const LAST = 'Achterberg Barley Bosun Brandt Calloway Dorn Eide Falk Greaves Haugen Iversen Joosten Kettle Lorne Maddox Nygaard Ostrow Pell Quayle Rook Sandvik Thorne Ulvang Verity Wessel Yarrow'.split(' ');
const TALK = [['Radio on, window down', 'Singing along, badly', 'Has coffee and time', 'Three jobs today, this is the good one'], ['Tapping on the wheel', 'Thinks the other lane is faster', 'Writing down the time', 'Lunch is getting cold'], ['Has called the office twice', 'Will remember this gate', 'Says the word again', 'Engine off, arms folded']];
export function newDriver(rng, h = rng.pick(HAULIERS)) { return { name: `${rng.pick(FIRST)} ${rng.pick(LAST)}`, livery: h, haulier: LIVERIES[h].name, mood: .75 + rng.next() * .25, k: rng.int(4), text: '' }; }
export function temper(w, d) { w.mood = Math.max(0, Math.min(1, w.mood + d)); w.text = TALK[w.mood > .6 ? 0 : w.mood > .3 ? 1 : 2][w.k]; }
