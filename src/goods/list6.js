// THE LIST OF GOODS, part 6: what belongs to the season (the town stands in autumn, and thinks of midwinter already), and things nobody needs and somebody wants.
// sold=none: no shop has it and no container is filled with it by chance; it only travels when somebody orders it (filmreel: the picture house).
// Format: top of list1.js and list5.js. say= (the rest of the line) is what is told about it when it travels, like why= of the odd ones, but these are ordinary goods and stand in shops.
export const LIST6 = String.raw`
# grocery | Food and drink | 2106.90 | grocery | pantry | life=200
tinypumpkin | Pumpkin for a windowsill | none | 11x8x11 | .3 | 1.6 | 24 | pumpkin | orange/moss/honey;White=cream/moss/sand | marks=cold hs=0709.93 life=120 at=windowsill dept=veg how=heap use=order local=1 pop=5 say=Too small for soup. It knows.
cranberryjam | Cranberry sauce | quince | 7x9x7 | .4 | 3.6 | 12 | jar lid=red | red/cream/wine | hs=2007.99 marks=fragile dept=sauce eat=part n=12 pop=5
applebutter | Apple butter, slow | quince | 7x10x7 | .45 | 4.8 | 12 | jar lid=cloth | walnut/cream/red | hs=2007.99 marks=fragile dept=breakfast eat=bread n=20 pop=5 say=Stirred for nine hours by somebody with a good radio.
hotcider | Spiced cider, to be warmed | bixby | 8x29x8 | 1.3 | 6.5 | 6 | bottle s=wine | rust/cream/honey | hs=2206.00 marks=fragile+up dept=drinks eat=drink n=6 pop=5
cocoatin | Midwinter cocoa | ninebells | 10x14x10 | .4 | 9.5 | 12 | tin | wine/cream/brass;Orange peel=orange/cream/choc | hs=1806.10 dept=coffee eat=drink n=20 pop=5
gingerstars | Ginger stars | mill | 15x18x7 | .3 | 4.9 | 12 | cookiebag | rust/white/cream | hs=1905.20 life=90 n=10 dept=sweets eat=snack pop=5
sprucetea | Spruce tip tea | heron | 9x12x9 | .15 | 8.5 | 24 | tin square=1 | forest/cream/red | hs=2106.90 dept=coffee eat=drink n=40 say=Tastes like a walk that somebody else took.
# household | For the house | 3406.00 | household | living | life=0
longcandle | Six long candles for the dark half of the year | mistral | 24x26x9 | .7 | 12 | 12 | candlesticks | cream/honey;Red=red/brass;Pine=forest/brass | marks=fragile use=order pop=5
driedflowers | Dried flowers | none | 16x34x16 | .15 | 11 | 10 | bouquet s=lavender | plum/moss/tan;Straw=honey/walnut/cream | hs=0604.90 sold=household+garden use=order pop=5
windowmoon | Paper moon for the window | lumo | 34x46x20 | .5 | 24 | 8 | paperlamp | honey/white;Red=red/honey | hs=9405.41 marks=fragile pop=5
leafbasket | Basket for leaves, or a cat | drift | 38x26x38 | 1.1 | 29 | 6 | basket s=tall | tan/walnut | hs=4602.19 home=garden sold=household+garden pop=5 say=The label says leaves. The cat has read it differently.
drafts | Mouse, retired | wag | 12x4x5 | .02 | 4 | 60 | toymouse | grey/pink;Forest=moss/coral | hs=9503.00 home=living sold=pets say=It was chased for nine years. Now it would like to sit on a shelf.
# textiles | Fabrics | 6301.20 | household | bedroom | life=0
harvestblanket | Blanket in the colours of the hill | woolly | 38x14x30 | 1.7 | 79 | 4 | blanket | rust/honey/wine;Pine=forest/cream/red | home=living pop=5
winterquilt | Quilt for very cold rooms | drift | 48x26x36 | 3.2 | 149 | 2 | quilt | wine/cream/forest | hs=9404.40
# clothes | Clothes | 6110.20 | clothes | wardrobe | life=0
stormhat | Hat for a north-easter | woolly | 22x26x22 | .16 | 27 | 36 | beanie | sun/navy;Berry=wine/cream | hs=6505.00 home=hall pop=5
verylongscarf | Scarf for two | woolly | 32x12x26 | .6 | 44 | 12 | scarf | honey/navy;Red=red/white | hs=6214.20 home=hall say=Four metres. It only works if both go the same way.
woolsocks | Socks from the cold side of the island | woolly | 24x26x6 | .3 | 18 | 48 | socks | cream/red/forest;Fog=grey/white/sky | hs=6115.94 pop=5
# toys | Toys | 9503.00 | toys | bedroom | life=0
kitestorm | Kite for strong wind only | orbit | 80x90x8 | .4 | 26 | 12 | kite | red/sun/navy;Bat=black/violet/coral | flat=1 pk=86x9x9
shyghost | Night light, a shy ghost | pebble | 20x13x12 | .3 | 24 | 12 | whale | white/cream/ink | home=bedroom sold=toys+household say=It is a whale. It would like to be a ghost for the season.
# garden | Garden | 6602.00 | garden | garden | life=0
springseeds | Seeds to forget until spring | fern | 14x20x6 | .4 | 8 | 24 | seedpack | red/leaf/sun;White=white/leaf/sky | hs=1209.91 sold=garden+hardware
gnomewinter | Gnome in winter clothes | gnomic | 17x36x15 | 2.3 | 31 | 4 | gnome | white/red/forest | hs=6913.90 marks=fragile box=1 say=He has been out there since May. Now he is dressed for it.
# household | For the house | 9705.10 | household | living | life=0
gnomesecond | Second gnome, so the first is not alone | gnomic | 17x36x15 | 2.2 | 27 | 4 | gnome | violet/honey/cream | hs=6913.90 marks=fragile box=1 say=Nobody has asked the first one.
cakestandsmall | Cake dome for one very small cake | heron | 28x24x28 | 1.3 | 39 | 4 | cakestand | cream/sea | hs=6912.00 marks=fragile home=kitchen sold=kitchen say=For people who find that one is enough, and want it to be seen.
backclock | Clock that runs backwards | ohm | 31x31x5 | .8 | 45 | 6 | wallclock | black/cream/red | hs=9105.21 marks=fragile box=1 sold=household+electronics say=For somebody who is always late. By evening it comes out even.
deskduck | Duck to explain things to | tumble | 10x9x9 | .06 | 6 | 60 | duck | white/orange/ink | home=study sold=toys+office say=It listens. Most problems are solved by the second sentence.
bustcousin | Plaster bust of somebody's cousin | umber | 24x42x22 | 4.8 | 85 | 2 | bust | pink/stone | hs=9703.90 marks=fragile+heavy box=1 sold=art+household say=Nobody knows whose. That is why it was cheap.
leftmugs | Four cups that do not get along | heron | 24x10x9 | .7 | 19 | 12 | cupset | coral/teal | hs=6912.00 marks=fragile home=kitchen sold=kitchen say=All the handles want to be on the left.
# art | Art supplies | 3706.10 | none | study | life=0
filmreel | Film in a tin | none | 38x4x38 | 3.2 | 180 | 5 | filmtin | steel/cream/ink;Green=moss/cream/ink;Red=red/cream/ink | pop=0 how=lie say=Two hours of somebody else's life, wound up very tightly.
`;
