// WHAT PARCELS LOOK LIKE. The index in this list is a parcel's `look`. No three.js.
// kind: box | printed | mailer (soft bag) | padded | bag (sack of smalls) | tube | tyre | wrap (odd shape, wrapped) | cooler | crate | tote | pallet
// color = ground, accent = printing, tape, share = how common, size = typical [l, w, h] in metres (sim.goods.parcel gives each parcel its own), weather = 0 new .. 1 travelled
const R = (id, name, kind, color, accent, brand, tape, marks, share, size, wear = .3) => ({ id, name, kind, color, accent, brand, tape, marks, share, size, wear });
export const PACKAGING = [
  R('kraftS', 'Small brown box', 'box', '#c39a68', '#6e4d2e', null, '#d9b98a', [], 9, [.25, .2, .15]),
  R('kraftM', 'Brown box', 'box', '#b98d5a', '#6e4d2e', null, '#a87a45', [], 11, [.4, .3, .25]),
  R('kraftL', 'Large brown box', 'box', '#a97c4c', '#5f4127', null, '#c79a63', [], 6, [.6, .4, .4]),
  R('kraftOld', 'Used box, taped twice', 'box', '#9d7346', '#4f3823', null, '#e0cfae', [], 3, [.45, .35, .3], .9),
  R('kraftUp', 'Box with arrows', 'box', '#bd9260', '#b5382c', null, '#d9b98a', ['up'], 3, [.35, .3, .4]),
  R('kraftGlass', 'Box marked fragile', 'box', '#c39a68', '#c8372d', null, '#d8402f', ['fragile', 'up'], 4, [.35, .3, .3]),
  R('kraftHeavy', 'Heavy box', 'box', '#a97c4c', '#26282c', null, '#f2b134', ['heavy'], 2, [.5, .4, .3]),
  R('whiteS', 'Small white box', 'box', '#f1efe8', '#4f9d95', null, '#ffffff', [], 5, [.22, .16, .1], .15),
  R('whiteM', 'White box', 'box', '#ecebe4', '#8d99a6', null, '#dfe4e6', [], 5, [.38, .28, .2], .2),
  R('flat', 'Book wrap', 'box', '#cda676', '#7a4f33', 'Paper Lane', null, [], 4, [.3, .22, .05], .2),
  R('mothbox', 'Moth Audio box', 'printed', '#2b2a33', '#d08a4e', 'Moth Audio', '#2b2a33', ['battery'], 1.2, [.4, .3, .22], .1),
  R('pebblebox', 'Pebble box', 'printed', '#eceff1', '#4f9d95', 'Pebble', '#ffffff', ['battery'], 1.6, [.32, .24, .12], .1),
  R('tumblebox', 'Tumbledown Toys box', 'printed', '#fbd9d3', '#c23b4a', 'Tumbledown Toys', '#4aa3c7', [], 1.5, [.42, .32, .28], .15),
  R('heronbox', 'Heron & Pot box', 'printed', '#1f5a5a', '#eef3ee', 'Heron & Pot', '#e58f5c', ['fragile', 'up'], 1.4, [.32, .26, .26], .1),
  R('volleybox', 'Volley shoe box', 'printed', '#f2f2f0', '#d0382f', 'Volley', null, [], 1.6, [.34, .23, .13], .15),
  R('hoplabox', 'Hopla box', 'printed', '#ffd23e', '#2f6fc0', 'Hopla', '#ffd23e', [], 1.2, [.36, .3, .28], .15),
  R('foxbox', 'Foxglove gift box', 'printed', '#f7dbe5', '#7b2740', 'Foxglove', '#7b2740', [], 1, [.24, .18, .1], .1),
  R('wagbox', 'Wag & Whisker box', 'printed', '#fdeab7', '#8a4b2a', 'Wag & Whisker', '#4aa3c7', [], 1.1, [.45, .3, .3], .25),
  R('grizzlebox', 'Grizzle Tools box', 'printed', '#ee7b30', '#23282e', 'Grizzle Tools', '#23282e', ['heavy'], 1, [.48, .34, .24], .4),
  R('foldpack', 'Fold flat pack', 'printed', '#caa271', '#23303d', 'Fold', '#f7f5ef', ['heavy'], 2.2, [1.2, .5, .14], .4),
  R('longflat', 'Long flat pack', 'box', '#b98d5a', '#5f4127', null, '#a87a45', ['heavy', 'up'], 1.4, [1.5, .4, .16], .5),
  R('magpie', 'Magpie Parcels box', 'printed', '#f6f3ea', '#22303c', 'Magpie Parcels', '#39b6a5', [], 3, [.36, .27, .2], .2),
  R('mailGrey', 'Grey mailer', 'mailer', '#a4abb1', '#4a5560', null, null, [], 10, [.32, .24, .05], .4),
  R('mailWhite', 'White mailer', 'mailer', '#eeeeea', '#d1496b', 'Marlow Outfitters', null, [], 7, [.35, .26, .06], .3),
  R('mailBlack', 'Black mailer', 'mailer', '#2b2d33', '#f0dfc0', null, null, [], 4, [.36, .28, .06], .3),
  R('mailPink', 'Pink mailer', 'mailer', '#f08fae', '#ffffff', 'Foxglove', null, [], 4, [.3, .22, .05], .2),
  R('mailTeal', 'Teal mailer', 'mailer', '#39b6a5', '#ffffff', 'Magpie Parcels', null, [], 5, [.34, .25, .06], .2),
  R('padBrown', 'Padded envelope', 'padded', '#d2ab74', '#7a4f33', null, null, [], 7, [.27, .2, .03], .3),
  R('padYellow', 'Yellow padded envelope', 'padded', '#efc04e', '#26476b', 'Inkwell & Blot', null, [], 3, [.24, .17, .03], .3),
  R('sack', 'Sack of small parcels', 'bag', '#2f6f8f', '#f2b134', 'Magpie Parcels', null, ['heavy'], 0, [.7, .5, .4], .5),
  R('tube', 'Cardboard tube', 'tube', '#c9a06c', '#3a5a78', null, '#ffffff', [], 1, [.9, .1, .1], .3),
  R('tubeRug', 'Rolled rug in film', 'tube', '#a9604a', '#e7dccb', null, '#dfe4e6', ['heavy'], .4, [1.7, .2, .2], .4),
  R('tyre', 'Bicycle and scooter tyres', 'tyre', '#2c2e31', '#e8e6df', null, '#f2b134', [], .3, [.6, .6, .16], .5),
  R('wrapped', 'Something wrapped in film', 'wrap', '#cfd8d8', '#7f8b8d', null, '#dfe4e6', [], .4, [.8, .45, .4], .5),
  R('wrapBrown', 'Brown paper and string', 'wrap', '#b7875a', '#efe3cc', null, '#efe3cc', [], .5, [.45, .3, .25], .3),
  R('cooler', 'Cold box', 'cooler', '#f4f7f8', '#2f8fc9', 'Snowcap Dairy', '#8cc3e6', ['cold', 'up'], 1.2, [.42, .32, .32], .2),
  R('crate', 'Wooden crate', 'crate', '#c9a26c', '#7a4f33', null, null, ['heavy', 'fragile', 'up'], .3, [.8, .6, .6], .5),
  R('tote', 'Blue tote', 'tote', '#2f6fc0', '#ffffff', 'Magpie Parcels', null, [], 0, [.6, .4, .32], .4),
  R('pallet', 'Wrapped pallet', 'pallet', '#b98d5a', '#c9a26c', null, '#dfe8ea', ['heavy'], 0, [1.2, .8, 1.5], .3),
];
export const LOOK = Object.fromEntries(PACKAGING.map((p, i) => [p.id, i]));
// sizes a carton factory offers: [l, w, h] in metres
export const CLASSES = { S: [.25, .2, .15], M: [.4, .3, .25], L: [.6, .4, .4], XL: [.8, .5, .3], mailer: [.32, .24, .05] };
