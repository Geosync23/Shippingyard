// BOATS: sizes, speeds and where people stand on board. Boat frame: origin at midships on the waterline, +x bow, +y up, +z starboard.
// crew: [role, x, y, z, heading in the boat's frame (0 = looks to the bow), pose]. Heights are deck heights of the models in src/view/sea/fleet.js
const H = Math.PI;
export const BOATS = {
  tug: { len: 28, beam: 10.4, v: 6.4, a: .5, turn: .55, crew: [['officer', 1.2, 5.6, 0, 0, 'drive'], ['seafarer', 9.6, 2.5, -1.4, 0, 'stand'], ['seafarer', -9, 1.5, 1.6, H, 'stand']] },
  pilot: { len: 15.6, beam: 4.9, v: 11, a: .9, turn: .7, crew: [['officer', .6, 1.75, -.7, 0, 'drive'], ['seafarer', 5, 1.45, .9, .6, 'stand']] },
  patrol: { len: 18, beam: 5.2, v: 8, a: .8, turn: .5, crew: [['guard', .8, 1.9, -.6, 0, 'drive'], ['guard', -5.6, 1.35, .8, H * .8, 'stand']] },
  launch: { len: 13.5, beam: 4.4, v: 6, a: .7, turn: .6, crew: [['seafarer', 3, 1.5, 0, 0, 'drive'], ['seafarer', -3.4, .95, -1, H, 'stand']] },
  bunker: { len: 66, beam: 12.6, v: 3.6, a: .18, turn: .12, crew: [['officer', -24, 6.2, 0, 0, 'drive'], ['seafarer', 4, 2.25, 2, 1.4, 'stand'], ['seafarer', -8, 2.25, 3.4, 1.6, 'scan']] },
  fishing: { len: 16.5, beam: 5.4, v: 4.8, a: .5, turn: .4, crew: [['fisher', 2.6, 2.6, 0, 0, 'drive'], ['fisher', -3.6, 1.3, .9, 1.7, 'crouch'], ['fisher', -5.4, 1.3, -1, -1.2, 'lift']] },
  ferry: { len: 43, beam: 11, v: 9.2, a: .4, turn: .3, crew: [['officer', 9.4, 7.7, 0, 0, 'drive'], ['tourist', -4, 7.45, 3.6, 1.6, 'lookup'], ['tourist', -6.2, 7.45, 3.8, 1.5, 'stand'], ['tourist', -9.6, 7.45, -3.9, -1.6, 'phone'], ['tourist', -12, 7.45, -3.8, -1.5, 'lookup'], ['tourist', -13.4, 7.45, 1.2, H, 'stand'], ['tourist', 1.4, 7.45, -3.7, -1.5, 'stand'], ['seafarer', 17.6, 2.7, 1.2, 0, 'stand']] },
  tanker: { len: 84, beam: 13.6, v: 4.4, a: .08, turn: .06, crew: [['officer', -29, 10.4, 5.4, 1.5, 'stand'], ['seafarer', 33, 5, 2, 0, 'stand'], ['seafarer', 2, 3.1, 4, 1.5, 'scan']] },
  coaster: { len: 62, beam: 10.8, v: 4.6, a: .1, turn: .09, crew: [['officer', -21.5, 7.9, 0, 0, 'drive'], ['seafarer', 24.6, 3.9, 1.6, 0, 'stand'], ['seafarer', 4, 2.35, 4.6, 1.5, 'point']] },
  dredger: { len: 58, beam: 13, v: 3.6, a: .15, turn: .1, crew: [['officer', -20, 8.4, 0, 0, 'drive'], ['seafarer', 2, 2.35, -5.2, -1.5, 'point'], ['seafarer', 14, 2.35, 5.2, 1.5, 'stand']] },
  yacht: { len: 11.5, beam: 3.6, v: 2.9, a: .3, turn: .35, crew: [['tourist', -3.9, .75, .5, 0, 'sit'], ['tourist', -1.9, .95, -1.05, 1.5, 'sit']] },
  cruise: { len: 240, beam: 29.6, v: 5.6, a: .05, turn: .02, crew: [] },
};
export const YACHTS = ['Blue hour', 'Little dipper', 'Monday club', 'Saltimbocca', 'Second wind', 'Paper boat'];
export const NAMES = { tug1: 'Badger', tug2: 'Otter', tug3: 'Wolverine', pilot: 'Pilot Linnet', patrol: 'Harbour patrol 2', launch: 'Errand', bunker: 'Black Treacle', fish1: 'Early Bird', fish2: 'Hannelore', fish3: 'Three Sisters', fish4: 'Codsend', fish5: 'Nocturne', ferry: 'Isle of Finch', tanker: 'Amber Drop', coaster: 'Barley Moon', dredger: 'Mudlark', cruise: 'Grand Albatross' };
