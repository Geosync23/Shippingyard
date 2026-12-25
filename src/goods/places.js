// WHERE IT COMES FROM AND WHERE IT GOES. All invented.
export const PORTS = { // miles by sea to Port Linnet
  kes: { name: 'Kessang', land: 'Kessar', code: 'KSKES', miles: 6120 }, lia: { name: 'Lianwei', land: 'East Orrin', code: 'EOLIA', miles: 9840 }, oya: { name: 'Oyama Point', land: 'Nihara', code: 'NHOYA', miles: 10260 },
  tam: { name: 'Tamarin Bay', land: 'Sorrel Coast', code: 'SCTAM', miles: 4380 }, mir: { name: 'San Miro', land: 'Valdemira', code: 'VDMIR', miles: 1490 }, ves: { name: 'Vesterholm', land: 'Skarland', code: 'SKVES', miles: 610 },
  hal: { name: 'Port Halloran', land: 'New Ayre', code: 'NAHAL', miles: 3150 }, nur: { name: 'Qasr Nur', land: 'Hadira', code: 'HDNUR', miles: 5270 }, pal: { name: 'Palmera', land: 'Isla Verde', code: 'IVPAL', miles: 4015 },
};
export const HOME = { id: 'lin', name: 'Port Linnet', land: 'Linnet', code: 'LNPLT', miles: 0 };
// shops and firms of the town and the land behind it. kinds = what they sell: goods look for a buyer whose kinds match item.sold
export const BUYERS = [
  ['Marigold Market', ['grocery', 'bakery', 'household'], 'town'], ['Finch & Fennel', ['grocery', 'kitchen'], 'town'], ['Cornerstone Foods', ['grocery', 'household', 'pets'], 'inland'], ['Hobb\'s Hardware', ['hardware', 'garden', 'household'], 'town'], ['Nail & Plank', ['hardware', 'garden', 'furniture'], 'inland'],
  ['The Tin Soldier', ['toys', 'books'], 'town'], ['Little Harbour Toys', ['toys'], 'inland'], ['Lantern Books', ['books', 'office', 'art'], 'town'], ['Needle & Tide', ['clothes'], 'town'], ['Sixpence Shoes', ['clothes', 'sports'], 'town'], ['Harbour Street Outfitters', ['clothes', 'sports'], 'inland'],
  ['Wire & Valve', ['electronics', 'music'], 'town'], ['Bright Side Electric', ['electronics', 'kitchen', 'household'], 'inland'], ['Mole End Furniture', ['furniture', 'household'], 'town'], ['Attic to Cellar', ['furniture', 'kitchen', 'household'], 'inland'], ['Greenfinch Nursery', ['garden'], 'town'],
  ['Bell Lane Pharmacy', ['pharmacy'], 'town'], ['Wellwater Chemists', ['pharmacy', 'household'], 'inland'], ['Paws on Pier Road', ['pets'], 'town'], ['The Second Half', ['sports'], 'town'], ['Quaver & Son', ['music'], 'town'], ['Copper Pan', ['kitchen', 'bakery'], 'town'],
  ['The Blue Easel', ['art', 'office'], 'town'], ['Ledger & Pine', ['office', 'furniture'], 'inland'], ['Three Loaves Bakery', ['bakery'], 'town'], ['Fairweather Stores', ['grocery', 'clothes', 'toys', 'kitchen', 'household', 'furniture', 'electronics', 'sports'], 'inland'],
].map(([name, kinds, where]) => ({ name, kinds, where }));
export const FORWARDERS = ['Albatross Forwarding', 'Dovetail Freight', 'Plimsoll & Pike', 'Kestrel Logistics', 'Long Reach Agents', 'Tidewater Consolidators'];
export const STREETS = ['Pier Road', 'Bell Lane', 'Ropewalk', 'Lantern Street', 'Gull Steps', 'Chandler Row', 'Old Tide Lane', 'Orchard Hill', 'Mole End', 'Saltmarket', 'Cobbler Close', 'Beacon Way', 'Fig Tree Yard', 'Tern Terrace', 'Weavers Walk'];
export const FIRST = ['Ada', 'Bruno', 'Celia', 'Dario', 'Edith', 'Femi', 'Greta', 'Hugo', 'Ines', 'Jonah', 'Kaya', 'Leopold', 'Mina', 'Noor', 'Otis', 'Petra', 'Quentin', 'Rosa', 'Soren', 'Tilde', 'Umar', 'Vera', 'Wim', 'Xenia', 'Yusuf', 'Zelda', 'Agnes', 'Basil', 'Cora', 'Dilys', 'Emil', 'Frida'];
export const LAST = ['Applegarth', 'Birdwhistle', 'Coppola', 'Dunmore', 'Eklund', 'Farrow', 'Gantry', 'Holloway', 'Iyer', 'Juniper', 'Kowalke', 'Lindqvist', 'Marchetti', 'Nakagawa', 'Okoro', 'Pettigrew', 'Quill', 'Rasmussen', 'Sallow', 'Thimble', 'Underhill', 'Varga', 'Wetherby', 'Yarrow', 'Zimmer', 'Ashdown', 'Brandt', 'Castellan'];
