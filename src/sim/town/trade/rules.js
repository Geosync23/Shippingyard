// WHAT IS SPECIAL ABOUT EACH BUSINESS: what it sells, who works there and when, what each of them does, when it orders and gets goods.
const sold = (...c) => G => G.items.filter(i => !i.odd && i.sold.some(s => c.includes(s)));
const P = (title, from, to, post) => ({ title, from, to, post });
export const RULES = {
  grocery: { range: sold('grocery'), visitors: 430, size: [3, 17],
    posts: [P('Baker', 270, 750, 'bakery'), P('Stock keeper', 325, 805, 'store'), P('Shelf filler', 330, 810, 'fill'), P('Fishmonger', 345, 825, 'fish'), P('Manager', 390, 960, 'manager'), P('Cheese and deli', 400, 880, 'deli'), P('Cashier', 405, 885, 'till'), P('Cafe', 430, 1000, 'cafe'), P('Shelf filler', 480, 960, 'fill'), P('Cashier', 540, 1020, 'till'), P('Baker', 600, 1080, 'bakery'), P('Stock keeper', 780, 1290, 'store'), P('Shelf filler', 800, 1290, 'fill'), P('Cashier', 810, 1275, 'till'), P('Cheese and deli', 820, 1275, 'deli'), P('Cashier', 870, 1275, 'till')],
    does: { bakery: ['serve:pastry', 'bake', 'tidy'], store: ['office', 'receive', 'putcold', 'clean', 'fill', 'putaway'], fill: ['clean', 'fill', 'receive', 'putaway', 'tidy'], fish: ['serve:fish', 'serve:deli', 'serve:cheese', 'counterfill', 'tidy'], deli: ['serve:deli', 'serve:cheese', 'serve:fish', 'counterfill', 'tidy'], till: ['cashier', 'fill', 'tidy'], cafe: ['serve:cafe', 'serve:pastry', 'counterfill', 'tidy'], manager: ['office', 'cashier', 'clean', 'tidy'], any: ['fill', 'tidy'] },
    role: { store: 'loader', bakery: 'canteen', fish: 'canteen', deli: 'canteen', cafe: 'canteen' },
    orders: [{ at: 560, due: 860 }, { at: 1225, due: 1440 + 350 }], pull: { fruit: 3, veg: 2.4, bread: 3, pastry: 1.6, dairy: 2.6, chilled: 1.5, frozen: 1.2, deli: 1.2, cheese: 1.3, fish: .8, flowers: .6, homeware: .3, pets: .5, wine: .8 } },
};
