// THE LIST OF GOODS, part 5: what a street eats, washes with and runs out of. Format: top of list1.js. More extras, read by catalog.js for every list:
// dept=where in the shop, eat=ready|part|bread|snack|drink (how it is eaten), use=what else for (wash+order+fun+pet+health+write+mend), n=portions or uses in one piece, open=days it keeps once begun,
// at=where it lies at home (fruitbowl, counter, breadbox, freezer, windowsill, ..), how=stand|lie|heap|hang (on the shelf), local=1 (comes by land, never in a container)
export const LIST5 = String.raw`
# grocery | Food and drink | 0808.10 | grocery | pantry | marks=cold at=fruitbowl dept=veg how=heap eat=snack
apple | Apple | none | 7.6x7.4x7.6 | .17 | .5 | 72 | fruit s=apple | red/leaf/honey;Green=lime/leaf/lemon;Golden=lemon/leaf/honey | life=60 pop=4 dept=fruit
pear | Pear | none | 6.8x10x6.8 | .18 | .6 | 60 | fruit s=pear | lemon/moss/lime;Red=brick/moss/honey | hs=0808.30 life=25 pop=2 dept=fruit
orange | Orange | none | 7.8x7.6x7.8 | .2 | .6 | 72 | fruit s=orange | orange/leaf/orange;Blood=red/leaf/orange | hs=0805.10 life=40 pop=3 dept=fruit
lemon | Lemon | none | 6x8.4x6 | .12 | .5 | 90 | fruit s=lemon | lemon/leaf/lemon;Lime=leaf/moss/lime | hs=0805.50 life=40 pop=2 eat=part dept=fruit
peach | Peach | none | 7x6.8x7 | .15 | .8 | 48 | fruit s=peach | honey/moss/red;Nectarine=red/moss/sun | hs=0809.30 life=9 dept=fruit
plumfruit | Plum | none | 4.6x5.2x4.6 | .06 | .3 | 120 | fruit s=plum | plum/moss/lilac;Yellow=sun/moss/honey | hs=0809.40 life=12 dept=fruit
kiwi | Kiwi | none | 5.4x6.4x5.4 | .09 | .4 | 100 | fruit s=kiwi | walnut/moss/leaf | hs=0810.50 life=30 dept=fruit
avocado | Avocado | none | 7x10.4x7 | .2 | 1.4 | 40 | fruit s=avocado | forest/walnut/moss | hs=0804.40 life=10 eat=bread dept=fruit
mango | Mango | none | 8.4x11x8 | .35 | 1.9 | 24 | fruit s=mango | honey/red/leaf | hs=0804.50 life=12 dept=fruit
melon | Yellow melon | none | 15x18x15 | 1.4 | 3.4 | 8 | melon | sun/cream/honey;Water=leaf/forest/red | hs=0807.19 life=18 n=6 at=counter dept=fruit
coconut | Coconut | none | 12x12x12 | .6 | 2.2 | 24 | fruit s=coconut | walnut/choc/tan | hs=0801.12 life=60 n=4 at=counter dept=fruit
grapes | Grapes | none | 14x7x10 | .5 | 3.6 | 12 | grapes | plum/moss/walnut;White=lime/moss/walnut | hs=0806.10 life=9 n=4 at=fridge dept=fruit
strawberries | Punnet of strawberries | none | 16x6x11 | .4 | 4.2 | 12 | punnet in=straw | red/leaf/ice | hs=0810.10 life=4 n=3 at=fridge how=stand dept=fruit
blueberries | Punnet of blueberries | none | 12x6x10 | .2 | 3.8 | 16 | punnet in=blue | navy/violet/ice | hs=0810.40 life=9 n=3 at=fridge how=stand dept=fruit
raspberries | Punnet of raspberries | none | 12x6x10 | .15 | 3.9 | 16 | punnet in=rasp | wine/red/ice | hs=0810.20 life=3 n=2 at=fridge how=stand dept=fruit
tomato | Tomato | none | 7x6x7 | .13 | .4 | 60 | fruit s=tomato | red/leaf/red;Yellow=sun/leaf/sun | hs=0702.00 life=10 eat=part pop=3
cherrytoms | Cherry tomatoes | none | 14x7x10 | .3 | 2.6 | 16 | punnet in=tom | red/leaf/ice | hs=0702.00 life=9 n=3 at=fridge how=stand
potatoes | Potatoes, two kilos | none | 24x12x18 | 2 | 2.7 | 10 | netbag in=potato | oak/red/cream;Sweet=clay/orange/cream | hs=0701.90 life=70 n=8 at=pantry eat=part pop=3
onion | Onion | none | 7x7.4x7 | .12 | .3 | 90 | fruit s=onion | honey/walnut/tan;Red=wine/walnut/plum | hs=0703.10 life=60 at=pantry eat=part pop=3
garlic | Garlic | none | 5.4x5.6x5.4 | .05 | .5 | 100 | fruit s=garlic | cream/lilac/tan | hs=0703.20 life=90 n=5 at=pantry eat=part
carrots | Bunch of carrots | none | 13x7x30 | .5 | 1.6 | 20 | carrots | orange/leaf/honey | hs=0706.10 life=21 n=4 at=fridge eat=part pop=3 how=lie
leek | Leek | none | 5x5x42 | .25 | 1 | 24 | stick s=leek | cream/leaf/forest | hs=0703.90 life=12 n=2 at=fridge eat=part how=lie
cucumber | Cucumber | none | 4.6x4.6x30 | .35 | .9 | 24 | stick s=cucumber | forest/leaf/lime | hs=0707.00 life=9 n=4 at=fridge eat=bread how=lie
courgette | Courgette | none | 5x5x20 | .25 | .8 | 30 | stick s=courgette | moss/forest/lime;Yellow=sun/leaf/lemon | hs=0709.93 life=10 n=2 at=fridge eat=part how=lie
aubergine | Aubergine | none | 8.4x8.4x21 | .32 | 1.3 | 20 | stick s=aubergine | plum/leaf/ink | hs=0709.30 life=10 n=3 at=fridge eat=part how=lie
pepperveg | Sweet pepper | none | 8x9x8 | .18 | 1 | 40 | pepper | red/leaf/red;Yellow=sun/leaf/sun;Green=leaf/moss/leaf | hs=0709.60 life=12 n=2 at=fridge eat=part pop=2
chilli | Handful of chillies | none | 12x3x9 | .08 | 1.2 | 40 | chillies | red/leaf/orange;Green=leaf/moss/lime | hs=0709.60 life=14 n=6 at=fridge eat=part
sweetcorn | Corn on the cob | none | 6.4x6.4x23 | .3 | .9 | 30 | corn | sun/leaf/lime | hs=0709.99 life=6 at=fridge eat=part how=lie
lettuce | Lettuce | none | 20x13x20 | .35 | 1.5 | 12 | leafy s=lettuce | leaf/lime/cream;Red=wine/leaf/lime | hs=0705.11 life=6 n=4 at=fridge eat=part pop=2
cabbage | Cabbage | none | 18x16x18 | 1.1 | 1.9 | 10 | leafy s=cabbage | mint/lime/cream;Red=plum/lilac/cream | hs=0704.90 life=40 n=6 at=fridge eat=part
broccoli | Broccoli | none | 15x14x15 | .4 | 1.8 | 14 | broccoli | forest/lime/leaf | hs=0704.10 life=8 n=3 at=fridge eat=part
cauliflower | Cauliflower | none | 18x14x18 | .8 | 2.4 | 10 | broccoli s=cauli | cream/lime/leaf | hs=0704.10 life=10 n=4 at=fridge eat=part
mushrooms | Punnet of mushrooms | none | 17x7x12 | .25 | 2 | 12 | punnet in=mush | cream/stone/navy | hs=0709.51 life=6 n=3 at=fridge eat=part how=stand
pumpkin | Pumpkin | none | 24x19x24 | 2.6 | 3.9 | 4 | pumpkin | orange/moss/honey;Green=moss/walnut/leaf | hs=0709.93 life=90 n=8 at=counter eat=part
basil | Pot of basil | fern | 13x20x13 | .3 | 1.9 | 10 | herbpot | leaf/clay/lime;Rosemary=moss/clay/forest;Mint=leaf/clay/mint | hs=1211.90 life=20 n=10 at=windowsill eat=part how=stand local=1

# grocery | Food and drink | 1905.90 | grocery+bakery | pantry | local=1 at=breadbox dept=bread how=heap eat=bread
loaf | Tin loaf | none | 12x13x26 | .8 | 3.4 | 8 | loaf s=tin | honey/cream/oak;Dark=walnut/tan/choc | life=5 n=12 pop=4 how=lie made=1
sourdough | Round country loaf | none | 24x12x24 | .9 | 5.2 | 6 | loaf s=round | oak/cream/walnut | life=6 n=12 pop=2 how=lie made=1
rye | Rye block | none | 11x10x20 | .75 | 4.4 | 10 | loaf s=rye | choc/tan/walnut | life=12 n=14 how=lie made=1
baguette | Long white stick | none | 7x6x58 | .3 | 1.9 | 20 | loaf s=long | honey/cream/oak | life=2 n=4 pop=3 how=lie made=1
plait | Plaited loaf with seeds | none | 14x9x30 | .5 | 4.6 | 8 | loaf s=plait | honey/cream/oak | life=4 n=8 how=lie made=1
bun | White roll | none | 9x6x9 | .07 | .6 | 48 | roll s=bun | honey/cream/oak;Seeded=oak/ink/honey;Poppy=honey/ink/oak | life=2 pop=3 made=1
croissant | Croissant | none | 15x6x9 | .07 | 1.8 | 30 | roll s=croissant | honey/oak/walnut;Chocolate=oak/choc/walnut | life=2 pop=3 eat=snack dept=pastry made=1
bagel | Bagel | none | 10x4x10 | .1 | 1.2 | 40 | roll s=ring | honey/oak/cream;Seeded=oak/cream/ink | life=3 made=1
cinnamon | Cinnamon bun | none | 10x5x10 | .11 | 2.4 | 24 | roll s=swirl | oak/walnut/cream | life=2 eat=snack pop=2 dept=pastry made=1
doughnut | Doughnut | none | 9x4x9 | .08 | 1.7 | 24 | roll s=doughnut | oak/pink/white;Chocolate=oak/choc/sun;Lemon=oak/lemon/white | life=2 eat=snack dept=pastry made=1
pretzel | Salt pretzel | none | 14x3.4x12 | .1 | 1.5 | 24 | roll s=pretzel | walnut/white/oak | life=2 eat=snack dept=pastry made=1
muffin | Blueberry muffin | none | 8x8x8 | .1 | 2.2 | 24 | muffin | honey/navy/cream;Chocolate=choc/cream/sun | life=4 how=stand eat=snack dept=pastry made=1
applecake | Apple cake | none | 24x7x24 | 1.1 | 16 | 4 | cake s=apple | honey/oak/cream | life=4 n=10 at=fridge how=stand eat=snack dept=pastry made=1
creamcake | Strawberry cream cake | none | 24x11x24 | 1.3 | 24 | 2 | cake s=cream | white/red/pink;Lemon=cream/lemon/leaf | life=3 n=10 at=fridge how=stand eat=snack marks=up dept=pastry made=1
choccake | Too much chocolate cake | none | 22x9x22 | 1.4 | 22 | 2 | cake s=choc | choc/walnut/red | life=5 n=12 at=fridge how=stand eat=snack pop=2 dept=pastry made=1
fishpie | Fisherman's pie, small | none | 14x6x14 | .5 | 5.9 | 12 | pie | honey/oak/cream | life=3 n=2 at=fridge how=stand eat=ready dept=deli
cookies | Bag of oat cookies | none | 15x18x7 | .3 | 3.9 | 12 | cookiebag | oak/choc/cream | life=20 n=8 at=pantry how=stand eat=snack dept=pastry made=1

# grocery | Food and drink | 0401.20 | grocery | pantry | marks=cold at=fridge dept=dairy how=stand eat=part
cowmilk | Whole milk, one litre | snowcap | 9x24x9 | 1.07 | 1.6 | 12 | bottle s=milk | white/blue/blue;Half fat=white/sea/teal | life=10 open=5 n=5 pop=4 eat=drink local=1 marks=cold+fragile
yoghurt | Plain yoghurt | snowcap | 10x11x10 | .5 | 2.2 | 12 | pot | white/blue/ice;Vanilla=cream/honey/white | hs=0403.20 life=28 open=6 n=4 pop=2 eat=snack local=1
fruityoghurt | Fruit yoghurt | snowcap | 7x8x7 | .15 | .9 | 24 | pot s=small | pink/wine/white;Peach=honey/brick/white;Blueberry=lilac/navy/white | hs=0403.20 life=28 pop=3 eat=snack local=1
creampot | Cream | snowcap | 6.4x9x6.4 | .2 | 1.5 | 24 | pot s=small | ice/navy/sun | hs=0401.50 life=16 open=4 n=3 local=1
eggs | Ten eggs | none | 25x7x11 | .65 | 3.9 | 18 | eggbox | stone/clay/cream;White=mint/white/cream | hs=0407.21 marks=cold+fragile life=28 n=10 pop=3 local=1
wedge | Wedge of Skar | snowcap | 13x5x9 | .3 | 6.4 | 20 | wedge | honey/blue/cream;Old=clay/navy/honey;Blue vein=cream/sea/blue | hs=0406.90 life=45 open=14 n=8 dept=cheese pop=2 eat=bread
goatcheese | Goat cheese roll | halloumi | 14x4.6x4.6 | .15 | 4.8 | 24 | cheeseroll | white/leaf/moss;Pepper=white/ink/coal | hs=0406.10 life=21 open=6 n=4 dept=cheese eat=bread how=lie
creamcheese | Spreading cheese | snowcap | 11x5x8 | .2 | 2.3 | 24 | tubflat | ice/blue/white;Herbs=mint/forest/white | hs=0406.10 life=50 open=10 n=8 dept=cheese eat=bread
brie | Small round soft cheese | snowcap | 11x3.4x11 | .25 | 4.6 | 20 | cheesebox | cream/blue/red | hs=0406.90 life=35 open=8 n=6 dept=cheese eat=bread

# grocery | Food and drink | 0207.13 | grocery | pantry | marks=cold at=fridge dept=deli how=lie eat=part local=1
mince | Minced beef | none | 21x5x15 | .5 | 6.2 | 12 | traypack in=mince | red/brick/white | hs=0201.30 life=3 n=4 pop=2
steak | Two steaks | none | 23x4x16 | .45 | 14 | 12 | traypack in=steak | wine/cream/white | hs=0201.30 life=5 n=2
chicken | Chicken breasts | none | 23x5x16 | .6 | 8.4 | 12 | traypack in=chicken | pink/cream/white | life=4 n=3 pop=3
sausagepack | Six sausages | none | 20x4x15 | .4 | 5.4 | 14 | traypack in=sausage | clay/brick/white | hs=1601.00 life=9 n=3 pop=2
bacon | Bacon | none | 20x2.4x15 | .2 | 4.1 | 20 | traypack in=bacon | brick/pink/white | hs=0210.12 life=21 open=5 n=6
ham | Sliced ham | none | 17x2.4x15 | .15 | 3.7 | 24 | traypack in=ham | rose/pink/white | hs=0210.19 life=18 open=4 n=6 dept=deli eat=bread
salami | Whole salami | none | 7x7x30 | .4 | 8.8 | 16 | salami | brick/white/walnut | hs=1601.00 life=90 n=20 dept=deli eat=bread
tofu | Block of tofu | none | 13x5x9 | .4 | 2.9 | 16 | traypack in=tofu | cream/leaf/white | hs=2106.90 life=24 open=3 n=3 dept=dairy

# grocery | Food and drink | 0302.89 | grocery | pantry | marks=cold at=fridge dept=fish how=lie eat=part local=1
mackerel | Mackerel | longboat | 32x5x8 | .4 | 4.2 | 16 | wholefish | sea/silver/navy | hs=0302.44 life=2 n=2
seabass | Sea bass | longboat | 36x6x11 | .6 | 11 | 10 | wholefish s=deep | silver/steel/coal;Red=coral/pink/brick | hs=0302.84 life=2 n=2
salmon | Salmon fillet | longboat | 22x4x12 | .4 | 12 | 14 | fillet | coral/pink/silver;Cod=white/ice/stone | hs=0304.41 life=3 n=2 pop=2
mussels | Net of mussels | longboat | 24x11x18 | 1 | 6.9 | 8 | netbag in=mussel | ink/sky/cream | hs=0307.31 life=3 n=3
crab | Crab | longboat | 24x9x18 | .8 | 13 | 8 | crab | coral/brick/cream | hs=0306.33 life=2 n=2

# grocery | Food and drink | 2004.10 | grocery | pantry | marks=cold at=freezer dept=frozen how=stand eat=part life=360
peas | Frozen peas | snowcap | 18x24x6 | .75 | 2.6 | 14 | bag s=pillow | leaf/white/sun | hs=0710.21 n=6 pop=2
chips | Oven chips | zuppa | 24x32x8 | 1 | 3.4 | 10 | bag s=pillow | sun/red/white | n=5 pop=2
frozenberries | Frozen berries | snowcap | 18x24x6 | .5 | 4.4 | 14 | bag s=pillow | wine/pink/white | hs=0811.90 n=6 eat=snack
spinach | Leaf spinach, frozen | snowcap | 16x19x4 | .6 | 2.2 | 20 | carton | forest/lime/white | hs=0710.30 n=4
pizza | Pizza, four cheeses | zuppa | 27x27x3 | .4 | 4.6 | 12 | carton pic=pizza | red/cream/sun;Mushroom=forest/cream/sun;Spicy=black/coral/sun | hs=1905.90 n=2 pop=3 eat=ready
fishfingers | Fifteen fish fingers | longboat | 20x14x5 | .45 | 4.4 | 20 | carton pic=fish | blue/white/sun | hs=1604.20 n=5 pop=2
lasagne | Lasagne for one | zuppa | 19x15x4.5 | .4 | 4.1 | 16 | carton pic=plate | wine/cream/sun;Curry=honey/wine/cream | hs=1902.20 pop=2 eat=ready
icelollies | Six ice lollies | snowcap | 19x14x6 | .4 | 3.8 | 16 | carton pic=lolly | sky/white/coral;Chocolate=choc/cream/pink | hs=2105.00 n=6 eat=snack
icecubes | Bag of ice | snowcap | 24x32x9 | 2 | 2.4 | 6 | bag s=pillow | ice/blue/white | hs=2201.90 n=20 eat=drink

# grocery | Food and drink | 2002.10 | grocery | pantry | at=pantry dept=tins how=stand eat=part life=1000
choppedtoms | Chopped tomatoes | zuppa | 7.5x11x7.5 | .45 | 1.2 | 24 | tin ring=1 | white/red/leaf | n=3 pop=4
chickpeas | Chickpeas | zuppa | 7.5x11x7.5 | .45 | 1.1 | 24 | tin ring=1 | sand/brick/leaf | hs=2005.59 n=3 pop=2
kidneybeans | Kidney beans | zuppa | 7.5x11x7.5 | .45 | 1.1 | 24 | tin ring=1 | wine/cream/sun | hs=2005.51 n=3
sweetcorntin | Sweetcorn, tin | zuppa | 8.5x7x8.5 | .3 | 1.2 | 24 | tin ring=1 | sun/forest/white | hs=2005.80 n=2 pop=2
coconutmilk | Coconut milk | tilda | 7.5x11x7.5 | .42 | 2.1 | 24 | tin ring=1 | teal/white/lime | hs=2106.90 n=3
peachtin | Peach halves | quince | 10x12x10 | .85 | 2.9 | 12 | tin ring=1 | honey/wine/leaf | hs=2008.70 n=4 eat=snack
mackereltin | Mackerel in tomato | longboat | 11x2.6x7.5 | .15 | 2.2 | 48 | sardine | red/white/navy | hs=1604.15 eat=bread
tomatopaste | Tomato paste | zuppa | 5.4x7x5.4 | .15 | .9 | 48 | tin ring=1 | red/cream/forest | n=4
passata | Passata | zuppa | 7.6x25x7.6 | .75 | 2.3 | 12 | bottle s=syrup | red/cream/leaf | hs=2002.90 marks=fragile n=3 dept=pasta pop=2
pesto | Green pesto | halloumi | 6.6x9x6.6 | .19 | 3.6 | 24 | jar lid=forest | leaf/cream/forest;Red=brick/cream/red | hs=2103.90 marks=fragile open=14 n=3 dept=sauce pop=2
mustard | Coarse mustard | tilda | 6.8x9x6.8 | .2 | 2.7 | 24 | jar lid=ink | honey/cream/ink | hs=2103.30 marks=fragile open=180 n=20 dept=sauce eat=bread
ketchup | Ketchup | tilda | 7x20x5 | .5 | 2.6 | 20 | bottle s=squeeze | red/white/leaf;Mayonnaise=cream/blue/sun | hs=2103.20 open=120 n=25 dept=sauce eat=bread pop=2
soysauce | Soy sauce | tilda | 6x17x6 | .3 | 3.1 | 24 | bottle s=sauce | black/red/red | hs=2103.10 marks=fragile open=300 n=25 dept=sauce
vinegar | Cider vinegar | quince | 7x25x7 | .8 | 2.8 | 12 | bottle s=syrup | honey/cream/leaf | hs=2209.00 marks=fragile n=40 dept=sauce
sunoil | Sunflower oil | mill | 8x28x8 | 1 | 2.9 | 12 | bottle s=pet | sun/forest/sun | hs=1512.19 open=120 n=40 dept=sauce pop=2
gherkins | Small gherkins | quince | 8x13x8 | .6 | 2.4 | 12 | jar in=pickle lid=leaf | moss/cream/leaf | hs=2001.10 marks=fragile open=60 n=8 dept=sauce eat=bread
peanutbutter | Peanut butter | bixby | 8x10x8 | .4 | 3.9 | 12 | jar lid=red | oak/cream/red;Crunchy=walnut/cream/blue | hs=2008.11 open=90 n=16 dept=spread eat=bread pop=2
chocspread | Hazelnut spread | bixby | 8.4x11x8.4 | .4 | 3.6 | 12 | jar lid=cream | choc/cream/honey | hs=1806.90 open=90 n=16 dept=spread eat=bread pop=2
marmalade | Thick cut marmalade | quince | 7x9x7 | .45 | 4 | 12 | jar lid=cloth | orange/cream/orange | hs=2007.91 marks=fragile open=60 n=16 dept=spread eat=bread

# grocery | Food and drink | 1902.19 | grocery | pantry | at=pantry dept=pasta how=stand eat=part life=500
penne | Penne | zuppa | 13x22x6 | .5 | 1.7 | 16 | carton win=pasta | blue/white/sun;Shells=forest/white/sun;Fusilli=red/white/sun | n=5 pop=4
lentils | Red lentils | mill | 11x18x6 | .5 | 2.2 | 16 | bag s=block | coral/cream/brick;Green=moss/cream/forest | hs=0713.40 n=6
ricebag | Long rice, one kilo | mill | 12x19x6 | 1 | 2.8 | 12 | bag s=block | white/teal/sun;Risotto=cream/wine/leaf | hs=1006.30 n=12 pop=3
couscous | Couscous | halloumi | 11x17x6 | .5 | 2.4 | 16 | carton | sun/brick/cream | hs=1902.40 n=6
stock | Stock cubes | tilda | 8x6x4 | .08 | 1.6 | 36 | carton | sun/red/forest | hs=2104.10 n=8
oats | Porridge oats | mill | 13x20x8 | .75 | 1.9 | 12 | bag s=block | red/cream/sun | hs=1104.12 n=15 dept=breakfast eat=ready pop=2
muesli | Muesli | bixby | 16x25x7 | .75 | 4.2 | 12 | bag s=block | moss/cream/orange | hs=1904.20 n=12 dept=breakfast eat=ready pop=2
cornflakes | Corn flakes | bixby | 19x30x7 | .5 | 3.1 | 14 | carton bowl=1 | sun/red/leaf | hs=1904.10 n=14 dept=breakfast eat=ready pop=2
crispbread | Crispbread | mill | 14x7x9 | .25 | 2 | 20 | carton | cream/brick/honey | hs=1905.10 n=12 dept=breakfast eat=bread
brownsugar | Brown sugar | mill | 10x14x6 | .5 | 1.9 | 16 | bag s=block | tan/cream/walnut | hs=1701.13 n=50 dept=baking life=0
bakingpowder | Baking powder | mill | 7x10x7 | .17 | 1.6 | 24 | groundtub | red/cream/sun | hs=2102.30 n=15 dept=baking
raisins | Raisins | quince | 10x14x5 | .25 | 1.8 | 24 | carton | plum/cream/honey | hs=0806.20 n=8 dept=baking eat=snack
vanilla | Vanilla sticks in a tube | quince | 3x15x3 | .02 | 5.8 | 40 | vial | walnut/cream/honey | hs=0905.10 n=4 dept=baking

# grocery | Food and drink | 1704.90 | grocery | pantry | use=fun at=pantry dept=sweets how=stand eat=snack life=300
winegums | Harbour gums | bixby | 14x18x4 | .2 | 1.9 | 20 | bag s=pillow | red/white/sun;Sour=lime/violet/white;Salt liquorice=black/white/coral | n=5 pop=3
toffees | Tin of toffees | bixby | 13x8x13 | .3 | 7.9 | 12 | tin wide=1 | violet/cream/sun | n=10
lollies | Jar of lollies | bixby | 11x17x11 | .4 | 6.5 | 8 | lollyjar | coral/ice/red | n=20
marshmallows | Marshmallows | bixby | 16x20x7 | .2 | 2 | 16 | bag s=pillow | pink/wine/white | n=6
peanuts | Salted peanuts | bixby | 13x18x4 | .2 | 2 | 20 | bag s=pillow | navy/sun/white;Pistachios=mint/forest/cream | hs=2008.11 n=5 dept=snacks
popcornbag | Popcorn | bixby | 20x28x9 | .1 | 2.1 | 14 | bag s=pillow | cream/red/sun | hs=1904.10 n=3 dept=snacks
nutbar | Nut bar | bixby | 13x3x3 | .04 | 1.2 | 48 | wrapbar | honey/walnut/cream;Date=wine/cream/honey;Oat=sea/cream/sun | n=1 pop=2 how=lie

# grocery | Food and drink | 2202.10 | grocery | pantry | at=fridge dept=drinks how=stand eat=drink life=300
water | Still water | snowcap | 8x31x8 | 1.55 | .8 | 12 | bottle s=pet | ice/blue/blue;Sparkling=mint/teal/teal | hs=2201.10 open=5 n=6 pop=3
orangejuice | Orange juice | halloumi | 7x23x7 | 1.05 | 2.4 | 12 | gable | orange/white/leaf;Apple=lime/white/red;Tomato=red/white/leaf | hs=2009.12 marks=up open=5 n=5 pop=3
cola | Cola, can | bixby | 6.6x12x6.6 | .35 | .9 | 24 | can | wine/cream/sun;Orange=orange/white/leaf;Elderflower=mint/forest/white | pop=3
beercan | Harbour lager, can | bixby | 6.6x16.5x6.6 | .52 | 1.7 | 24 | can | navy/cream/brass;Dark=choc/cream/copper;No alcohol=sky/white/navy | hs=2203.00 pop=2 use=fun
sixpack | Six bottles of ale | bixby | 20x24x13 | 3.6 | 11 | 4 | sixpack | brick/cream/brass | hs=2203.00 marks=fragile+heavy n=6 use=fun
squash | Raspberry squash | quince | 8x28x8 | .8 | 3.2 | 12 | bottle s=syrup | wine/cream/leaf | hs=2106.90 marks=fragile open=60 n=25 at=pantry
cocoa | Cocoa powder | ninebells | 9x13x9 | .25 | 4.3 | 18 | tin | choc/cream/sun | hs=1805.00 n=20 at=pantry dept=coffee
instantcoffee | Coffee in a hurry | ninebells | 8x14x8 | .1 | 5.9 | 12 | jar lid=navy | walnut/cream/navy | hs=2101.11 marks=fragile n=50 at=pantry dept=coffee pop=2
teabags | Eighty tea bags | heron | 15x12x8 | .25 | 4 | 12 | carton | brick/cream/sun;Camomile=lemon/forest/white | hs=0902.40 n=80 at=pantry dept=coffee pop=3

# household | Home and cleaning | 3402.50 | grocery+household | cupboard | use=order at=cupboard dept=cleaning how=stand life=0
dishtabs | Dishwasher tablets | brisk | 18x16x8 | .7 | 8.9 | 10 | carton | navy/white/sun | n=40 pop=2
bleach | Strong stuff, mind your eyes | brisk | 9x26x6 | .8 | 2.6 | 12 | bottle s=duck | leaf/white/red;Lemon=sun/white/red | hs=3808.94 n=20
softener | Fabric softener | mistral | 11x25x7 | 1 | 3.9 | 10 | bottle s=canister | lilac/white/plum;Linen=sky/white/blue | hs=3809.91 n=28 use=order+wash
liquidwash | Washing liquid | brisk | 13x27x8 | 1.6 | 9.4 | 8 | bottle s=canister | teal/white/sun | n=30 use=order+wash pop=2
binbags | Roll of bin bags | brisk | 7x24x7 | .4 | 3.1 | 24 | wraproll | black/white/sun;Small=white/leaf/sun | hs=3923.21 n=20 pop=2 dept=paper
kitchenroll | Two kitchen rolls | brisk | 24x23x12 | .5 | 3.4 | 12 | rollpack | white/teal/sun | hs=4818.30 n=60 pop=2 dept=paper
foil | Kitchen foil | brisk | 31x5x5 | .3 | 3 | 24 | longbox | silver/navy/red;Baking paper=cream/brick/leaf;Cling film=ice/blue/white | hs=7607.11 n=30 how=lie dept=paper
cloths | Five cleaning cloths | brisk | 16x18x3 | .15 | 3.6 | 24 | hangcard in=cloth | sun/teal/pink | hs=6307.10 n=100 how=hang
gloveswash | Rubber gloves | brisk | 13x26x2 | .07 | 2.4 | 36 | hangcard in=glove | sun/teal/white;Pink=pink/teal/white | hs=4015.19 n=80 how=hang
tealights | Fifty tea lights | mistral | 20x16x9 | .7 | 5.4 | 12 | bag s=pillow | cream/plum/honey | hs=3406.00 n=50 use=fun+order

# pharmacy | Pharmacy and bathroom | 3306.10 | pharmacy+grocery | bathroom | use=wash at=bath dept=bath how=stand life=900
showergel | Shower gel | mistral | 7x20x4.5 | .28 | 3.2 | 18 | bottle s=shampoo | sea/white/lemon;Citrus=sun/white/orange;Woods=forest/cream/walnut | hs=3401.30 n=25 pop=3
conditioner | Conditioner | mistral | 7x19x4.5 | .28 | 4.4 | 18 | bottle s=shampoo | plum/cream/lilac | hs=3305.90 n=25
handsoap | Hand soap with a pump | mistral | 7x18x7 | .35 | 2.9 | 12 | bottle s=pump | mint/white/sea;Lavender=lilac/white/plum | hs=3401.30 n=90 pop=2
toothbrush1 | Toothbrush | bodkin | 7x23x2.4 | .03 | 2.6 | 48 | hangcard in=toothbrush | sky/white/coral;Green=mint/white/forest;Red=red/white/navy | hs=9603.21 n=180 how=hang pop=2
deodorant | Deodorant | foxglove | 5x15x5 | .15 | 3.9 | 24 | spraycan | ice/navy/silver;Rose=pink/wine/silver | hs=3307.20 n=60 pop=2
cottonpads | Cotton pads | foxglove | 7x26x7 | .1 | 1.9 | 24 | wraproll s=pads | white/pink/wine | hs=5601.21 n=80
tissues | Box of tissues | mistral | 23x9x12 | .25 | 1.8 | 18 | tissuebox | sky/white/sea;Leaves=mint/forest/white;Coral=coral/cream/wine | hs=4818.20 n=100 use=order+wash pop=2 dept=paper
hairbrush | Hair brush | foxglove | 7x24x4.6 | .12 | 8.9 | 20 | hairbrush | oak/ink/cream | hs=9603.29 life=0 n=0 how=lie
sunscreen | Sun cream | bodkin | 6x17x4 | .2 | 11 | 24 | bottle s=shampoo | sun/white/coral | hs=3304.99 n=30
vitamins | Vitamin tablets | bodkin | 6x11x6 | .1 | 7.8 | 24 | pillpot | orange/white/leaf | hs=3004.50 n=60 use=health
bandage | Bandages, two | bodkin | 8x7x5 | .06 | 3.4 | 36 | carton | white/red/teal | hs=3005.90 n=2 use=health
nappies | Nappies, a week of them | hopla | 32x36x18 | 1.8 | 13 | 4 | bag s=pillow | sky/white/sun | hs=9619.00 n=42 use=wash+order

# office | Paper and desk | 4820.10 | office | study | use=write at=desk dept=desk how=stand life=0
envelopes | Fifty envelopes | inkwell | 23x3x12 | .3 | 4.2 | 20 | paperpack s=env | cream/navy/red;Blue=sky/navy/red | hs=4817.10 n=50 how=lie
gluestick | Glue stick | inkwell | 3x9x3 | .03 | 1.4 | 60 | gluestick | red/white/sun | hs=3506.10 n=40
eraser | Two erasers | inkwell | 9x12x2 | .05 | 1.6 | 60 | hangcard in=eraser | pink/sky/white | hs=4016.92 n=90 how=hang
ruler | Ruler, thirty | inkwell | 31x.8x4 | .04 | 1.9 | 40 | ruler | oak/ink/red;Clear=ice/navy/red | hs=9017.20 how=lie n=0
stickynotes | Sticky notes | inkwell | 8x3x8 | .1 | 2.8 | 48 | notecube | sun/pink/mint | hs=4820.10 n=300
markers | Four felt pens | inkwell | 9x15x2 | .06 | 4.4 | 30 | hangcard in=marker | black/red/leaf | hs=9608.20 n=60 how=hang
ballpens | Three ball pens | inkwell | 7x17x2 | .04 | 2.4 | 40 | hangcard in=pen | navy/red/ink | hs=9608.10 n=90 how=hang pop=2
greetings | Greeting card | paperlane | 12x17x.6 | .02 | 2.9 | 60 | cardenv | coral/cream/navy;Sea=sea/cream/sun;Flower=pink/leaf/wine | hs=4909.00 n=1 use=fun+write pop=2
wrapping | Wrapping paper | paperlane | 5x70x5 | .15 | 3.2 | 30 | paperroll | red/white/sun;Dots=sky/white/navy;Stars=navy/sun/cream | hs=4811.90 n=5 use=fun
shoppinglist | List pad with a magnet | inkwell | 10x21x1 | .08 | 2.6 | 40 | listpad | cream/teal/coral | hs=4820.10 n=60

# hardware | Tools and building | 7318.15 | hardware | shed | use=mend at=toolbox dept=small how=hang life=0
nails | Nails, two hundred | grizzle | 9x15x3 | .3 | 3.4 | 30 | hangcard in=nail | orange/steel/ink | hs=7317.00 n=20
plugs | Wall plugs and screws | plumb | 9x15x3 | .12 | 3.9 | 30 | hangcard in=plug | navy/red/steel | hs=3925.90 n=15 pop=2
hooks | Brass picture hooks | plumb | 9x14x2 | .06 | 3.2 | 40 | hangcard in=hook | forest/brass/cream | hs=8302.50 n=8 pop=2
hinges | Pair of hinges | plumb | 11x14x2 | .18 | 4.6 | 30 | hangcard in=hinge | navy/brass/steel | hs=8302.10 n=1
washers | Tap washers | plumb | 8x13x1.6 | .03 | 2.2 | 50 | hangcard in=washer | red/ink/steel | hs=4016.93 n=10
fuses | Five fuses | ohm | 8x13x2 | .04 | 3 | 50 | hangcard in=fuse | sun/ink/copper | hs=8535.10 n=5
bulbsmall | Two candle bulbs | lumo | 10x14x4 | .06 | 5.4 | 24 | hangcard in=bulb | white/sun/navy | hs=8539.52 marks=fragile n=2 use=order+mend
keyrings | Key ring and tag | plumb | 7x12x1.6 | .04 | 2.4 | 50 | hangcard in=key | teal/brass/red;Red=red/steel/navy | hs=7326.20 n=0
sandpaper | Sand paper, ten sheets | grizzle | 23x1x28 | .2 | 3.6 | 30 | paperpack s=sand | brick/tan/cream | hs=6805.20 n=10 how=lie
cabletie | Cable ties | ohm | 9x22x2 | .1 | 3.3 | 40 | hangcard in=tie | sun/ink/white | hs=3926.90 n=50
extension | Extension lead, three metres | ohm | 26x6x16 | .5 | 11 | 12 | extension | white/coal/red | hs=8544.42 how=lie n=0
masking | Masking tape | gable | 11x5x11 | .18 | 3.4 | 36 | taperoll | sand/blue/cream;Strong=coal/red/silver | hs=4811.41 how=lie n=12

# pets | Pets | 2309.10 | pets+grocery | kitchen | use=pet at=cupboard dept=pets how=stand life=500
dogtin | Beef in gravy, for dogs | wag | 7.5x11x7.5 | .45 | 1.9 | 24 | tin ring=1 | brick/cream/sun;Chicken=honey/brick/cream | n=1 pop=2
catpouch | Fish pouch, for cats | wag | 10x14x2 | .1 | .9 | 48 | pouch | sky/navy/coral;Chicken=sun/brick/white;Duck=mint/forest/orange | n=1 pop=3
catcrunch | Cat biscuits | wag | 16x26x8 | .8 | 5.6 | 8 | bag s=block | teal/cream/coral | n=20 pop=2
dogchews | Dog chews | wag | 13x19x4 | .2 | 3.8 | 20 | bag s=pillow | leaf/cream/brick | n=7
catlitter | Cat litter | wag | 26x34x14 | 7 | 7.2 | 1 | sack | sky/navy/white | hs=2508.10 marks=heavy n=14 use=pet+order life=0
birdseed | Seed for small birds | wag | 15x22x8 | 1 | 4.1 | 10 | bag s=block | lemon/forest/brick | hs=2309.90 n=25

# grocery | Food and drink | 1905.90 | grocery+bakery | pantry | local=1 made=1 at=breadbox dept=pastry how=heap eat=snack
almondhorn | Almond horn | none | 14x5x10 | .1 | 2.6 | 24 | roll s=croissant | tan/cream/choc | life=3
jamstar | Jam star | none | 9x3x9 | .07 | 1.9 | 30 | roll s=star | honey/red/white;Apricot=honey/orange/white | life=2
lemontart | Little lemon tart | none | 9x4x9 | .1 | 3.4 | 24 | tart | honey/lemon/white;Berry=honey/wine/navy;Chocolate=oak/choc/cream | life=2 how=stand at=fridge
ryeroll | Rye roll | none | 9x6x9 | .08 | .8 | 48 | roll s=bun | walnut/tan/choc | life=2 dept=bread eat=bread
flatbread | Flat bread | none | 26x2.4x20 | .25 | 2.4 | 20 | flatbread | oak/cream/walnut | life=2 n=4 dept=bread eat=bread
cheesestick | Cheese stick | none | 24x4x5 | .08 | 1.6 | 30 | roll s=twist | honey/sun/oak | life=2 dept=bread how=lie

# grocery | Food and drink | 0406.90 | grocery | pantry | marks=cold at=fridge dept=cheese how=stand eat=bread local=1
gouda | Yellow cheese, sliced | snowcap | 17x2.4x15 | .2 | 3.2 | 24 | traypack in=slices | sun/honey/blue;Smoked=oak/walnut/brick | life=40 open=8 n=8 how=lie pop=2
mozzarella | Two balls in brine | halloumi | 12x9x8 | .3 | 2.8 | 20 | pouch | white/leaf/red | hs=0406.10 life=18 open=2 n=3 eat=part
grillcheese | Cheese for the pan | halloumi | 13x3x9 | .22 | 4.4 | 20 | traypack in=tofu | cream/moss/brass | hs=0406.90 life=60 open=4 n=3 how=lie eat=part
feta | White cheese, salty | halloumi | 11x5x9 | .2 | 3.4 | 20 | tubflat | white/moss/sky | life=60 open=6 n=4

# grocery | Food and drink | 1602.49 | grocery | pantry | marks=cold at=fridge dept=deli how=lie eat=bread local=1
pate | Farmhouse pate | none | 12x6x12 | .2 | 4.9 | 16 | tubflat | clay/cream/brick | life=14 open=4 n=5 how=stand
frankfurters | Four long sausages | none | 24x4x12 | .35 | 4.2 | 16 | traypack in=sausage | brick/clay/white | life=20 n=2 eat=ready
olivesalad | Olives by the tub | halloumi | 11x7x11 | .25 | 3.9 | 16 | tubclear in=olive | moss/plum/white | life=12 n=6 how=stand eat=snack

# grocery | Food and drink | 0306.17 | grocery | pantry | marks=cold at=fridge dept=fish how=lie eat=part local=1
shrimps | Boiled shrimps by the tub | longboat | 11x7x11 | .25 | 6.9 | 16 | tubclear in=shrimp | coral/pink/white | life=2 n=3 how=stand
herring | Herring, four | longboat | 26x4x15 | .4 | 4.6 | 14 | wholefish s=small | steel/silver/navy | life=2 n=2
squid | Squid | longboat | 26x5x9 | .3 | 6.2 | 14 | squid | cream/pink/lilac | life=2 n=2
smokedsalmon | Smoked salmon | longboat | 24x1.6x14 | .1 | 7.4 | 24 | traypack in=salmon | coral/brass/navy | hs=0305.41 life=20 open=3 n=3 eat=bread

# grocery | Food and drink | 2106.90 | grocery | pantry | marks=cold at=fridge dept=chilled how=stand eat=ready local=1 life=3
greensalad | Bowl of green salad | none | 17x7x17 | .25 | 4.6 | 12 | tubclear in=salad | leaf/red/white;Pasta=honey/red/white;Beans=brick/leaf/white | n=1 pop=2
potatosalad | Potato salad | none | 12x8x12 | .4 | 3.4 | 16 | tubclear in=potato | cream/leaf/white;Cabbage=mint/orange/white | n=2
sandwich | Egg sandwich | none | 13x13x6 | .18 | 3.9 | 24 | sandwich | cream/sun/leaf;Ham=cream/pink/leaf;Cheese=oak/honey/red | life=2 pop=3
wrap | Rolled up lunch | none | 6x20x6 | .22 | 4.8 | 20 | lunchwrap | cream/leaf/red;Spicy=oak/red/leaf | life=2 pop=2
sushi | Eight small rolls | none | 20x4x13 | .22 | 7.9 | 16 | traypack in=sushi | black/coral/white | life=1 how=lie
soupcup | Soup of the day | none | 11x12x11 | .45 | 4.2 | 16 | pot | orange/cream/brick;Green=leaf/cream/forest | life=4 n=1
ravioli | Fresh ravioli | zuppa | 18x3x16 | .25 | 4.1 | 18 | traypack in=ravioli | sun/forest/white | life=20 n=2 how=lie
hummus | Hummus | halloumi | 11x5x11 | .2 | 2.6 | 20 | tubflat | sand/moss/brick;Beetroot=wine/cream/leaf | life=24 open=4 n=6 eat=bread
smoothie | Smoothie | halloumi | 6x17x6 | .27 | 3.1 | 24 | bottle s=pet | coral/white/wine;Green=lime/white/forest;Blue=violet/white/navy | life=12 eat=drink pop=2
freshjuice | Orange juice pressed here | none | 7x20x7 | .5 | 4.4 | 16 | bottle s=pet | orange/white/leaf | life=2 n=2 eat=drink made=1

# grocery | Food and drink | 2106.90 | grocery | pantry | at=pantry dept=spread how=stand eat=bread life=400
syrupmaple | Tree syrup | quince | 8x17x8 | .35 | 6.4 | 12 | bottle s=syrup | walnut/cream/red | marks=fragile n=20 dept=breakfast
pretzelsticks | Salt sticks | bixby | 13x20x5 | .2 | 1.6 | 20 | bag s=pillow | brick/cream/sun | n=5 dept=snacks eat=snack
nachos | Corn chips | tilda | 20x28x8 | .2 | 2.4 | 14 | bag s=pillow | orange/black/leaf | n=4 dept=snacks eat=snack
wineglass | Fizzy wine | halloumi | 8.6x31x8.6 | 1.5 | 13 | 6 | bottle s=wine | wine/cream/brass;Pale=lime/cream/brass | hs=2204.10 marks=fragile+up n=6 dept=wine eat=drink use=fun life=1500
curry | Curry sauce | tilda | 8x14x8 | .4 | 3.2 | 12 | jar lid=red | honey/cream/red;Green=leaf/cream/forest | marks=fragile n=3 dept=sauce eat=part

# garden | Garden and plants | 0603.11 | grocery+garden | living | marks=cold local=1 at=vase dept=flowers how=stand use=fun life=7
tulips | Bunch of tulips | none | 16x38x16 | .3 | 6.9 | 10 | bouquet s=tulip | red/leaf/cream;Yellow=sun/leaf/cream;Pink=pink/leaf/cream | pop=3
roses | Seven roses | none | 17x44x17 | .4 | 14 | 8 | bouquet s=rose | red/forest/tan;White=white/forest/tan;Peach=coral/forest/tan | life=8 pop=2
sunflowers | Three sunflowers | none | 20x50x20 | .5 | 8.9 | 8 | bouquet s=sun | sun/leaf/tan | life=8
daisies | Bunch of daisies | none | 18x32x18 | .25 | 5.4 | 10 | bouquet s=daisy | white/leaf/sky;Mixed=lilac/leaf/cream | life=9
lavender | Lavender, tied | none | 12x32x12 | .15 | 5.9 | 12 | bouquet s=lavender | lilac/moss/tan | life=30
mixedbunch | A bit of everything | none | 22x38x22 | .5 | 16 | 6 | bouquet s=mix | coral/leaf/tan;Blue=sky/leaf/tan | life=7 pop=2
`;
