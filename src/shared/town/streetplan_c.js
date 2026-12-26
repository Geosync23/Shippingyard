// THINGS ON THE PAVEMENTS OF BLOCK C, in the shape of streetplan.js, which has everything else (carriageways, crossings, bays, stops, racks). To be joined to its lists when it suits; see docs/TOWN.md, section 8
export const BENCH_C = [[652.4, -519.2, 0], [668.6, -519.2, 0], [668.6, -500.9, Math.PI], [686.2, -500.9, Math.PI], [655, -578.4, 0], [668, -588.8, 0]].map(([x, z, ry]) => ({ x, z, ry }));
export const TREES_C = [[631.4, -516.8], [648.4, -516.8], [670.4, -516.8], [616.6, -503.2], [648.8, -503.2], [664.6, -503.2]].map(([x, z]) => ({ x, z }));
// solid things: k, x, z middle, w along the street, d deep
export const OUTSIDE_C = [['tables', 621.2, -519.1, 8.6, 1.4], ['mannequins', 634.2, -519.3, 2.4, .8], ['umbrellas', 641.6, -519.4, 1, .6], ['scales', 675.8, -519.4, 1, .7], ['weights', 660.4, -500.7, 2.2, .8], ['ferns', 610.6, -500.7, 1.6, .8], ['ferns', 639.6, -500.7, 1.6, .8]].map(([k, x, z, w, d]) => ({ k, x, z, w, d }));
