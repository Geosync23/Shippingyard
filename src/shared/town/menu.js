// THE MENU of The Slow Gull. Plain data. needs = [item, pieces for so many plates]: [['salmon', .5]] means one salmon makes two plates. time = seconds at the stove, at = where it is made. look = how the plate is painted.
// course: 's' to begin with, 'm' main, 'd' sweet. day: 'l' only at lunch, 'n' only in the evening
export const DISHES = [
  { id: 'chowder', name: 'Harbour chowder', course: 's', look: 'soup', at: 'range', time: 16, price: 7, needs: [['mussels', .25], ['potatoes', .2], ['creampot', .25], ['onion', .3]] },
  { id: 'tomsoup', name: 'Tomato soup with basil', course: 's', look: 'soup', at: 'range', time: 14, price: 5.5, needs: [['choppedtoms', .5], ['basil', .1], ['onion', .3]] },
  { id: 'crabcake', name: 'Crab cakes', course: 's', look: 'fried', at: 'fryer', time: 18, price: 9, needs: [['crab', .5], ['eggs', .1], ['flour', .05]] },
  { id: 'leaves', name: 'Green leaves with feta', course: 's', look: 'salad', at: 'prep', time: 10, price: 6, needs: [['lettuce', .3], ['feta', .25], ['cherrytoms', .2]] },
  { id: 'mackplate', name: 'Smoked mackerel on rye', course: 's', look: 'fish', at: 'prep', time: 11, price: 7, needs: [['mackereltin', .5], ['rye', .15], ['pickles', .1]] },
  { id: 'bass', name: 'Sea bass with lemon', course: 'm', look: 'fish', at: 'grill', time: 26, price: 17, needs: [['seabass', 1], ['lemon', .5], ['potatoes', .3]] },
  { id: 'salmonherb', name: 'Salmon under herbs', course: 'm', look: 'fish', at: 'grill', time: 24, price: 16, needs: [['salmon', .5], ['basil', .1], ['peas', .2]] },
  { id: 'musselpot', name: 'A pot of mussels', course: 'm', look: 'soup', at: 'range', time: 20, price: 14, needs: [['mussels', .6], ['garlic', .3], ['wine', .15]] },
  { id: 'friedfish', name: 'Fried fish and chips', course: 'm', look: 'fried', at: 'fryer', time: 22, price: 11, needs: [['herring', 1], ['potatoes', .5], ['sunoil', .04], ['flour', .05]] },
  { id: 'steakpep', name: 'Steak with pepper', course: 'm', look: 'roast', at: 'grill', time: 28, price: 21, needs: [['steak', .5], ['potatoes', .3], ['pepperveg', .3]] },
  { id: 'chickenpie', name: 'Chicken pie', course: 'm', look: 'pie', at: 'range', time: 26, price: 13, needs: [['chicken', .25], ['carrots', .2], ['flour', .1], ['creampot', .2]] },
  { id: 'squidpasta', name: 'Pasta with squid', course: 'm', look: 'pasta', at: 'range', time: 22, price: 14, needs: [['squid', .5], ['pasta', .25], ['garlic', .3], ['choppedtoms', .3]] },
  { id: 'mushpasta', name: 'Pasta with mushrooms', course: 'm', look: 'pasta', at: 'range', time: 18, price: 11, needs: [['mushrooms', .5], ['pasta', .25], ['creampot', .2]] },
  { id: 'pumpkinroast', name: 'Roast pumpkin with goat cheese', course: 'm', look: 'roast', at: 'grill', time: 24, price: 12, needs: [['pumpkin', .25], ['goatcheese', .3], ['honey', .05]] },
  { id: 'ploughman', name: 'Cheese, pickles and bread', course: 'm', day: 'l', look: 'salad', at: 'prep', time: 10, price: 9, needs: [['cheese', .3], ['pickles', .2], ['sourdough', .25]] },
  { id: 'toast', name: 'Mushrooms on toast', course: 'm', day: 'l', look: 'roast', at: 'range', time: 14, price: 8.5, needs: [['mushrooms', .4], ['sourdough', .2], ['butter', .1]] },
  { id: 'applepie', name: 'Apple pie, still warm', course: 'd', look: 'pie', at: 'prep', time: 9, price: 6, needs: [['apples', .4], ['flour', .05], ['butter', .1]] },
  { id: 'chocpot', name: 'Too much chocolate cake', course: 'd', look: 'cake', at: 'prep', time: 7, price: 6.5, needs: [['choccake', .125]] },
  { id: 'berryice', name: 'Ice cream with berries', course: 'd', look: 'ice', at: 'prep', time: 7, price: 5.5, needs: [['icecream', .2], ['frozenberries', .15]] },
  { id: 'lemonice', name: 'Lemon tart', course: 'd', look: 'cake', at: 'prep', time: 6, price: 6, needs: [['lemontart', .5]] },
];
export const DISH = Object.fromEntries(DISHES.map(d => [d.id, d]));
// drinks from the bar: what is poured out of which bottle
export const POURS = [{ id: 'wineglass', name: 'A glass of wine', price: 5, needs: [['wine', .2]] }, { id: 'beer', name: 'A beer', price: 4, needs: [['beercan', 1]] }, { id: 'water', name: 'Water', price: 2, needs: [['water', .3]] }, { id: 'juice', name: 'Apple and ginger', price: 3.5, needs: [['ginger', .5]] }];
// how many plates a normal day needs in stock, by item: worked out once
export const PANTRY = (() => { const m = {}; for (const d of [...DISHES, ...POURS]) for (const [i, n] of d.needs) m[i] = (m[i] || 0) + n * (d.course == 'm' ? 15 : d.course ? 11 : 34); return m; })();
// what the kitchen buys at the market across the street in the morning, and what comes from the boats
export const MARKET = ['potatoes', 'onion', 'garlic', 'basil', 'lettuce', 'cherrytoms', 'carrots', 'mushrooms', 'pumpkin', 'pepperveg', 'lemon', 'apples'], BOATS = ['seabass', 'salmon', 'mussels', 'crab', 'herring', 'squid'], BAKER = ['sourdough', 'rye'];
