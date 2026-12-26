// THE FILMS of the Lantern Picture House, all invented. mood: funny | sad | thrill | love | wonder: what the hall does while it runs. pull = how many come (1 = an ordinary film), mins = length on the clock, reels = how many boxes arrive
export const FILMS = [
  { id: 'gulls', title: 'The Gulls Know Everything', year: 1958, mood: 'thrill', pull: 1.15, mins: 98, reels: 5, line: 'A harbour, a letter, and something on the roof' },
  { id: 'umbrella', title: 'Your Umbrella or Mine', year: 1961, mood: 'love', pull: 1.2, mins: 94, reels: 4, line: 'Two strangers, one bus shelter, eleven rainy evenings' },
  { id: 'parsnip', title: 'Uncle Parsnip Goes to Sea', year: 1949, mood: 'funny', pull: 1.25, mins: 88, reels: 4, line: 'He only wanted to look at the ship' },
  { id: 'lighthouse', title: 'The Last Keeper', year: 1972, mood: 'sad', pull: .85, mins: 104, reels: 5, line: 'Forty years of light, and one switch' },
  { id: 'moonferry', title: 'Ferry to the Moon', year: 1966, mood: 'wonder', pull: 1.1, mins: 96, reels: 5, line: 'Second class, window seat' },
  { id: 'brass', title: 'Eleven Trombones', year: 1955, mood: 'funny', pull: 1, mins: 92, reels: 4, line: 'A village band, a competition, a missing goose' },
  { id: 'midnightbus', title: 'The Midnight Bus Does Not Stop', year: 1974, mood: 'thrill', pull: 1.2, mins: 101, reels: 5, line: 'Everybody has a ticket. Nobody bought one' },
  { id: 'letters', title: 'Letters to Number Nine', year: 1963, mood: 'sad', pull: .95, mins: 99, reels: 5, line: 'The postman read only the envelopes. At first' },
  { id: 'gardener', title: 'The Gardener and the Admiral', year: 1968, mood: 'love', pull: 1, mins: 93, reels: 4, line: 'One hedge, two gardens, thirty years' },
  { id: 'whale', title: 'A Whale on Main Street', year: 1970, mood: 'wonder', pull: 1.3, mins: 90, reels: 4, line: 'Nobody saw it arrive' },
  { id: 'soup', title: 'Too Many Cooks in Port Isolde', year: 1959, mood: 'funny', pull: 1.05, mins: 89, reels: 4, line: 'Six chefs, one soup, no survivors' },
  { id: 'clockmaker', title: 'Ten to Four', year: 1953, mood: 'thrill', pull: 1.05, mins: 97, reels: 5, line: 'Every clock in the hotel shows the same time' },
];
export const FILM = Object.fromEntries(FILMS.map(f => [f.id, f]));
// shows of a day: minute at which the film itself begins, and how full the ninety seats get from Monday to Sunday. The main one is at eight
export const SHOWS = [{ at: 900, kids: true, full: [.24, .22, .4, .24, .3, .62, .66] }, { at: 1042, full: [.3, .3, .34, .36, .5, .6, .5] }, { at: 1200, full: [.52, .55, .58, .64, .92, 1, .7] }, { at: 1340, late: true, full: [.1, .1, .12, .14, .42, .48, .1] }], DOORS_OPEN = 28, ADVERTS = 6, CREDITS = 4;
// two films a week: the new one starts on Thursday and stays for a week in the evening, the one from last week goes to the afternoon
export const programme = (week, seed = 0) => { const n = FILMS.length, k = (week * 5 + seed * 7) % n; return { evening: FILMS[(k + n) % n], matinee: FILMS[(k - 5 + 2 * n) % n] }; };
