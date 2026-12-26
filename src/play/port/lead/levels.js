export const LEVELS = [
  { id: 'early', name: 'Early shift', text: 'Three people, one port. It begins gently', time: 110, par: 1.72, gap: [15, 11], kinds: ['crane', 'truck', 'captain', 'hook'], light: 7.2 * 60 },
  { id: 'cold', name: 'The fish are complaining', text: 'Cold boxes do not wait, and neither do captains', time: 135, par: 2, gap: [13, 9], kinds: ['crane', 'reefer', 'truck', 'captain', 'lamp'], light: 13 * 60 },
  { id: 'storm', dentist: true, name: 'Everything at once', text: 'Wind, rain and four telephones', time: 160, par: 2.35, gap: [11, 7], kinds: ['crane', 'reefer', 'truck', 'captain', 'lamp', 'hook'], light: 17 * 60, wx: { kind: 'rain', amount: .7, wind: 9 } },
  { id: 'night', dentist: true, name: 'Night shift', text: 'Longer, darker, and nobody at the other end of the line', time: 210, par: 2.9, gap: [10, 6.5], kinds: ['crane', 'crane', 'reefer', 'truck', 'captain', 'lamp', 'hook'], light: 23.4 * 60 },
];
