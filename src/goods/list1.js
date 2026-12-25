// THE LIST OF GOODS, part 1. One line each:  id | name | maker | w x h x d in cm | kg | price | units in a carton | how it is drawn (family key=value ..) | variants (colours split by /, variants by ;, optional name=) | extras
// A line starting with # opens a category: # id | words | customs code | where sold | where it stands at home | defaults
// Extras: life=days, hs=, marks=fragile+up+cold+battery+heavy, box=1 (retail box with a picture of it), flat=1 (comes as a flat pack), home=, sold=, pop=how common (1)
// To add something: add a line. A new shape needs a function in models*.js; everything else (cartons, prices, containers, cards) follows by itself.
export const LIST1 = String.raw`
# grocery | Food and drink | 2106.90 | grocery | pantry | life=400
coffee | Nine Bells coffee, whole bean | ninebells | 9x20x6 | .5 | 9.5 | 12 | bag s=block | navy/cream/sun;Early shift=brick/cream/sun;Night watch=black/cream/coral | hs=0901.21 pop=3
groundtin | Nine Bells harbour blend, tin | ninebells | 10x14x10 | .42 | 11 | 12 | tin | navy/cream/sun | hs=0901.21
teatin | Kettle's On breakfast tea | heron | 9x12x9 | .25 | 7.5 | 24 | tin square=1 | teal/cream/orange;Evening mint=forest/cream/lime;Smoky=coal/cream/red | hs=0902.30 pop=2
jam | Quince jam | quince | 7x9x7 | .45 | 4.2 | 12 | jar lid=cloth | orange/cream/wine;Plum=plum/cream/wine;Fig=wine/cream/moss | hs=2007.99 marks=fragile pop=2
honey | Clover honey | quince | 7x10x7 | .55 | 6.8 | 12 | jar s=hex lid=brass | honey/cream/brass | hs=0409.00 marks=fragile life=900
pickles | Very loud pickles | quince | 9x15x9 | .9 | 3.9 | 8 | jar in=pickle lid=red | moss/cream/red | hs=2001.10 marks=fragile
olives | Green olives | halloumi | 8x13x8 | .7 | 5.1 | 12 | jar in=olive lid=forest | leaf/cream/forest | hs=2005.70 marks=fragile
oliveoil | Olive oil | halloumi | 8x29x8 | 1.4 | 14 | 6 | bottle s=oil | moss/cream/brass;Lemon=lemon/cream/moss | hs=1509.20 marks=fragile+up pop=2
wine | Red wine from the south slope | halloumi | 8x31x8 | 1.3 | 12 | 6 | bottle s=wine | wine/cream/brass;White=lime/cream/brass;Rose=pink/cream/brass | hs=2204.21 marks=fragile+up pop=2 life=2000
ginger | Ginger beer | bixby | 7x23x7 | .6 | 2.4 | 24 | bottle s=beer | honey/cream/red;Lemonade=lemon/cream/teal | hs=2202.10 marks=fragile+up pop=2
soup | Tomato soup | zuppa | 7.5x11x7.5 | .45 | 1.8 | 24 | tin ring=1 | red/white/leaf;Pea=leaf/white/sun;Pumpkin=orange/white/forest | hs=2104.10 life=1100 pop=3
beans | Baked beans | zuppa | 7.5x11x7.5 | .46 | 1.3 | 24 | tin ring=1 | teal/white/orange | hs=2005.51 life=1100 pop=2
sardines | Sardines in oil | longboat | 11x2.6x7.5 | .16 | 2.9 | 48 | sardine | blue/white/lemon;With chilli=red/white/lemon | hs=1604.13 life=1500 pop=2
tuna | Tuna, solid | longboat | 8.5x4x8.5 | .22 | 3.2 | 48 | tin ring=1 | navy/white/lemon | hs=1604.14 life=1500
pasta | Spaghetti | zuppa | 8x28x5 | .5 | 1.9 | 20 | bag s=pasta | sun/red/white;Farfalle=honey/leaf/white | hs=1902.19 pop=3
rice | Long rice, big sack | mill | 38x55x14 | 10 | 22 | 1 | sack | cream/blue/red | hs=1006.30 marks=heavy pop=2
flour | Tide mill flour | mill | 11x18x7 | 1 | 2.1 | 10 | bag s=block | cream/blue/honey;Rye=stone/walnut/honey | hs=1101.00 pop=2
sugar | Cane sugar | mill | 9x14x7 | 1 | 1.9 | 10 | bag s=block | rose/white/wine | hs=1701.99
salt | Sea salt flakes | longboat | 9x14x5 | .25 | 3.4 | 12 | carton | ice/blue/navy | hs=2501.00 life=0
biscuits | Lemon biscuits, tin | bixby | 20x7x20 | .6 | 8.9 | 8 | tin wide=1 | sun/wine/cream;Ginger=rust/cream/sun;Shortbread=red/cream/sun | hs=1905.31 pop=2
crackers | Captain's crackers | bixby | 7x22x7 | .25 | 2.3 | 18 | carton | orange/wine/cream | hs=1905.90
cereal | Oat rounds | bixby | 19x29x7 | .4 | 3.7 | 14 | carton bowl=1 | sky/navy/sun;Cocoa=choc/cream/sun;Honey=honey/wine/cream | hs=1904.10 pop=2
chocolate | Dark chocolate, sea salt | bixby | 8x16x1.2 | .1 | 2.8 | 40 | chocbar | choc/sun/cream;Milk=blue/cream/sun;Orange=orange/choc/cream | hs=1806.32 pop=3 life=300
pralines | Box of pralines | bixby | 22x4x16 | .3 | 14 | 12 | pralines | wine/brass/cream;Rose=pink/wine/brass | hs=1806.90 life=200
crisps | Vinegar crisps | bixby | 20x28x7 | .15 | 2.1 | 12 | bag s=pillow | leaf/white/sun;Paprika=red/white/sun;Salted=blue/white/sun | hs=2005.20 life=150 pop=2
milk | Oat milk | snowcap | 7x23x7 | 1.05 | 2.2 | 12 | gable | sky/blue/white;Cocoa=tan/choc/white | hs=2202.99 marks=up life=270 pop=2
cheese | Skar cheese, whole wheel | snowcap | 30x11x30 | 8 | 96 | 1 | cheese | honey/blue/cream;Red rind=red/cream/cream | hs=0406.90 marks=cold life=180
butter | Salted butter | snowcap | 10x4x6.5 | .25 | 3.1 | 40 | butter | ice/blue/lemon | hs=0405.10 marks=cold life=90
bananas | Bananas | none | 24x9x18 | 1.2 | 2.6 | 15 | bananas | lemon/choc/leaf | hs=0803.90 marks=cold life=21 pop=2
oranges | Oranges in a net | none | 20x18x18 | 2 | 3.9 | 8 | net | orange/red/leaf;Lemons=lemon/leaf/leaf | hs=0805.10 marks=cold life=40 pop=2
pineapple | Pineapple | none | 13x30x13 | 1.7 | 3.2 | 6 | pineapple | honey/moss/leaf | hs=0804.30 marks=cold life=20
apples | Crate of apples | none | 40x20x30 | 9 | 16 | 1 | fruitcrate | red/leaf/birch;Green=lime/leaf/birch;Pears=lemon/moss/birch | hs=0808.10 marks=cold life=90
hotsauce | Small but regretful hot sauce | tilda | 4.5x15x4.5 | .2 | 4.4 | 24 | bottle s=sauce | red/cream/black;Green=leaf/cream/black | hs=2103.90 marks=fragile life=700
spices | Six spices in a rack | quince | 24x11x6 | .7 | 19 | 8 | spicerack | red/sun/moss | hs=0910.91 marks=fragile box=1 home=kitchen life=700
noodles | Cup noodles | tilda | 10x11x10 | .1 | 1.6 | 24 | cup | red/cream/sun;Curry=honey/cream/red | hs=1902.30 pop=2
icecream | Ice cream, vanilla | snowcap | 10x9x10 | .4 | 5.2 | 12 | tub | cream/blue/sky;Pistachio=mint/forest/cream;Raspberry=rose/wine/cream | hs=2105.00 marks=cold life=300
prawns | Frozen prawns | longboat | 18x24x4 | .8 | 13 | 10 | bag s=pillow | blue/white/coral | hs=0306.17 marks=cold life=360
# bakery | Bakery supplies | 1901.20 | bakery | kitchen | life=0
bakerflour | Baker's flour, 25 kg | mill | 45x70x15 | 25 | 31 | 1 | sack | white/blue/honey | hs=1101.00 marks=heavy life=300 pop=2
yeast | Dry yeast | mill | 10x14x6 | .5 | 5.5 | 20 | bag s=block | red/cream/sun | hs=2102.10 life=600
sprinkles | Hundreds and thousands | bixby | 6x12x6 | .25 | 4.1 | 24 | jar in=sprinkle lid=white | white/coral/sky | hs=1704.90 marks=fragile life=700
rollingpin | Rolling pin | tilda | 42x6x6 | .7 | 12 | 12 | rollingpin | birch/walnut | hs=4419.90 sold=bakery+kitchen
cakestand | Cake stand with dome | heron | 30x26x30 | 2.6 | 46 | 2 | cakestand | mint/rose/cream;White=white/choc/cream | hs=6911.10 marks=fragile box=1 sold=bakery+kitchen
cookiecutters | Harbour cookie cutters | tilda | 18x4x18 | .3 | 11 | 12 | cutters | copper/steel | hs=7323.99 box=1 sold=bakery+kitchen
bakingtray | Muffin tray | tilda | 35x4x27 | .8 | 14 | 10 | muffintray | coal/coal;Copper=copper/copper | hs=7323.99 sold=bakery+kitchen
piping | Piping bag and six nozzles | tilda | 30x14x14 | .2 | 13 | 20 | pipingbag | sky/steel/cream;Pink=pink/steel/cream | hs=3924.10 box=1
candles | Birthday candles | bixby | 9x11x2 | .05 | 2.2 | 60 | birthday | coral/sky/lemon | hs=3406.00
dough | Dough scraper and brush | tilda | 15x5x20 | .3 | 9 | 24 | doughset | birch/steel/red | hs=8215.99
proofbasket | Proofing basket | mill | 24x9x24 | .5 | 16 | 10 | basket s=coil | birch/tan | hs=4602.19
# kitchen | Kitchen and table | 7323.93 | kitchen | kitchen | life=0
teapot | Heron teapot | heron | 24x17x15 | 1.2 | 34 | 6 | teapot | sea/cream/walnut;Cream=cream/sea/brass;Cobalt=navy/white/brass;Clay=clay/cream/walnut | hs=6912.00 marks=fragile box=1 pop=3
mug | Harbour mug | heron | 12x10x9 | .35 | 9 | 24 | mug | sea/cream;Coral=coral/cream;Sunday=sun/white;Night=navy/sky;Rose=rose/cream | hs=6912.00 marks=fragile pop=3
plates | Six dinner plates | heron | 27x8x27 | 3.6 | 48 | 2 | plates | cream/sea;Blue rim=white/blue;Speckle=stone/rust | hs=6911.10 marks=fragile box=1 pop=2
bowls | Nest of bowls | heron | 24x13x24 | 2.4 | 39 | 4 | bowls | coral/sun/sea;Sea=teal/sky/ice;Earth=clay/sand/cream | hs=6912.00 marks=fragile box=1
glasses | Six tumblers | pebble | 26x11x18 | 1.9 | 24 | 6 | glasses | ice/sky;Amber=honey/honey;Smoke=grey/grey | hs=7013.37 marks=fragile box=1 pop=2
carafe | Carafe with cork | pebble | 12x27x12 | .9 | 21 | 6 | bottle s=carafe | ice/oak/sky | hs=7013.49 marks=fragile box=1
kettle | Whistling kettle | tilda | 23x23x20 | 1.3 | 42 | 4 | kettle | red/black/steel;Mint=mint/walnut/steel;Sun=sun/black/steel;Steel=steel/black/steel | hs=7323.93 box=1 pop=2
saucepan | Copper saucepan | tilda | 38x12x20 | 1.6 | 64 | 4 | pan s=sauce | copper/brass/steel;Steel=steel/black/steel | hs=7418.10 box=1
fryingpan | Iron frying pan | tilda | 46x7x27 | 2.7 | 38 | 4 | pan s=fry | black/black/coal | hs=7323.91 marks=heavy pop=2
casserole | Sunday casserole | tilda | 31x18x25 | 5.2 | 118 | 1 | casserole | orange/cream/steel;Sea=teal/cream/steel;Wine=wine/cream/brass | hs=7323.92 marks=heavy box=1 pop=2
knifeblock | Knife block, five knives | tilda | 13x33x23 | 3.4 | 89 | 2 | knifeblock | oak/black/steel | hs=8211.10 box=1
utensils | Wooden spoons in a jar | tilda | 14x34x14 | 1.1 | 27 | 4 | utensils | cream/birch/walnut;Sea=sea/oak/walnut | hs=4419.90 marks=fragile
cuttingboard | Olive wood board | halloumi | 42x3x24 | 1.4 | 32 | 8 | board | oak/walnut | hs=4419.11
grater | Box grater | tilda | 12x24x9 | .4 | 15 | 12 | grater | steel/red;Mint=steel/mint | hs=8205.51
scales | Kitchen scales with a pan | ohm | 23x25x22 | 1.9 | 41 | 3 | scales | red/white/steel;Mint=mint/white/steel;Cream=cream/ink/brass | hs=8423.10 box=1
moka | Moka pot | ninebells | 16x21x10 | .6 | 29 | 8 | moka | steel/black/red;Red=red/black/red | hs=7615.10 box=1 pop=2
peppermill | Tall pepper mill | tilda | 7x32x7 | .5 | 26 | 12 | peppermill | walnut/brass;Red=red/brass;Black=black/steel | hs=8210.00
whisk | Balloon whisk | tilda | 7x30x7 | .15 | 9 | 24 | whisk | steel/walnut | hs=8205.51
lunchbox | Lunch box | hopla | 20x9x14 | .3 | 12 | 20 | lunchbox | sun/blue/red;Sea=sea/cream/coral;Pink=pink/wine/sun | hs=3924.10 pop=2
thermos | Flask for long shifts | ninebells | 9x31x9 | .7 | 28 | 12 | thermos | forest/steel/sun;Navy=navy/steel/coral;Red=red/steel/sun | hs=9617.00 pop=2
teatowels | Three tea towels | drift | 24x5x18 | .3 | 13 | 24 | folded stripe=1 n=3 | cream/red/blue;Sea=ice/teal/navy | hs=6302.91
apron | Baker's apron | drift | 28x4x24 | .35 | 24 | 20 | folded stripe=1 n=1 | navy/cream;Rust=rust/cream | hs=6211.42 sold=kitchen+bakery
cutlery | Cutlery for four | tilda | 26x6x20 | 1.4 | 52 | 6 | cutlery | steel/wine;Brass=brass/navy | hs=8215.20 box=1
vase | Tall vase | heron | 15x32x15 | 1.6 | 37 | 4 | vase | sea/cream;Clay=clay/cream;White=white/ink;Sun=sun/rust | hs=6913.90 marks=fragile box=1 home=living
# appliances | Small and large machines | 8509.40 | electronics+kitchen | kitchen | life=0 box=1
toaster | Two slice toaster | ohm | 29x19x17 | 1.8 | 45 | 4 | toaster | cream/steel/red;Red=red/steel/black;Mint=mint/steel/black;Steel=steel/steel/black | hs=8516.72 pop=2
mixer | Stand mixer | ohm | 36x36x23 | 9.5 | 289 | 1 | mixer | mint/steel/white;Red=red/steel/white;Cream=cream/steel/white;Black=black/steel/steel | hs=8509.40 marks=heavy
blender | Blender | ohm | 18x40x18 | 3.1 | 78 | 2 | blender | red/ice/steel;White=white/ice/steel | hs=8509.40 marks=fragile
espresso | Espresso machine | ninebells | 28x36x34 | 8.2 | 349 | 1 | espresso | steel/black/walnut;Red=red/steel/black;Cream=cream/steel/walnut | hs=8516.71 marks=heavy
elkettle | Electric kettle | pebble | 22x23x16 | 1.1 | 39 | 6 | elkettle | white/grey/sea;Black=black/steel/coral | hs=8516.79 pop=2
microwave | Microwave | pebble | 48x28x36 | 11.5 | 119 | 1 | microwave | white/black/sea;Red=red/black/cream | hs=8516.50 marks=heavy
fridge | Round shouldered fridge | snowcap | 60x152x66 | 68 | 799 | 1 | fridge | sky/steel/white;Cream=cream/steel/red;Red=red/steel/white;Mint=mint/steel/white | hs=8418.10 marks=heavy+up box=0
washer | Washing machine | brisk | 60x85x58 | 66 | 529 | 1 | washer | white/steel/sky | hs=8450.11 marks=heavy+up box=0 home=laundry sold=electronics+household
vacuum | Vacuum cleaner | brisk | 42x30x30 | 6.2 | 149 | 1 | vacuum | red/black/steel;Teal=teal/black/steel | hs=8508.11 home=cupboard sold=electronics+household
fan | Desk fan | ohm | 32x42x24 | 2.4 | 47 | 2 | fan | mint/steel/white;Black=black/brass/steel | hs=8414.51 home=bedroom sold=electronics+household pop=2
iron | Steam iron | brisk | 30x15x12 | 1.4 | 49 | 6 | iron | blue/white/steel;Rose=rose/white/steel | hs=8516.40 home=laundry sold=electronics+household
sewing | Sewing machine | ohm | 40x30x18 | 7.4 | 219 | 1 | sewing | mint/steel/walnut;Black=black/brass/walnut | hs=8452.10 marks=heavy home=study sold=electronics+art
waffle | Waffle iron | ohm | 26x11x30 | 2.3 | 44 | 4 | waffle | red/steel/black;Black=black/steel/black | hs=8516.60
hairdryer | Hair dryer | brisk | 21x24x9 | .7 | 34 | 12 | hairdryer | coral/black/steel;White=white/grey/rose | hs=8516.31 home=bathroom sold=electronics+pharmacy
heater | Little oil heater | pebble | 36x46x20 | 7.8 | 72 | 1 | heater | cream/steel/red | hs=8516.29 marks=heavy home=living sold=electronics+hardware
# household | Home and cleaning | 3924.90 | household | cupboard | life=0
dishsoap | Dish soap | brisk | 8x22x5 | .55 | 2.6 | 16 | bottle s=squeeze | lime/white/leaf;Orange=orange/white/red | hs=3402.50 marks=up pop=2 home=kitchen
spray | Window cleaner | brisk | 9x27x6 | .8 | 3.8 | 12 | bottle s=spray | sky/white/blue;Bathroom=pink/white/plum | hs=3402.50 marks=up pop=2
detergent | Washing powder | brisk | 22x30x12 | 3 | 12 | 6 | carton handle=1 | teal/white/sun | hs=3402.50 marks=heavy home=laundry pop=2
floorsoap | Floor soap, five litres | brisk | 19x29x13 | 5.2 | 9 | 4 | jerry | cream/teal/sun;Pine=leaf/white/sun | hs=3402.90 marks=heavy+up
sponges | Six sponges | brisk | 14x9x10 | .06 | 2.4 | 48 | sponges | lemon/leaf | hs=6805.30 home=kitchen
bucket | Bucket and mop | brisk | 36x120x32 | 2.2 | 28 | 3 | mop | red/oak/cream;Blue=blue/oak/cream | hs=9603.90
broom | Proper broom | plumb | 38x145x8 | .9 | 17 | 6 | broom | oak/red/sand | hs=9603.10 sold=household+hardware
dustpan | Dustpan and brush | brisk | 24x9x32 | .4 | 8 | 12 | dustpan | sun/oak/black;Sea=sea/oak/black | hs=9603.90
toiletroll | Nine toilet rolls | brisk | 33x30x33 | 1.1 | 5.9 | 6 | rolls | white/sky | hs=4818.10 pop=3 home=bathroom sold=household+grocery
bulbs | Light bulb, warm | lumo | 7x12x7 | .06 | 6 | 60 | bulb | cream/steel/honey | hs=8539.52 marks=fragile box=1 sold=household+hardware+electronics pop=2
matches | Lighthouse matches | tilda | 11x4x6 | .05 | 1.2 | 100 | matchbox | red/cream/birch | hs=3605.00
umbrellastand | Umbrella stand | fold | 24x50x24 | 3.1 | 44 | 1 | umbrellastand | teal/red/sun | hs=7326.90 home=hall sold=household+furniture
laundrybasket | Laundry basket | drift | 45x55x35 | 1.6 | 36 | 4 | basket s=tall | tan/cream;Grey=stone/cream | hs=4602.19 home=laundry
clotheshorse | Drying rack | fold | 57x100x60 | 2.9 | 31 | 2 | dryingrack | white/steel/sky | hs=7323.99 home=laundry flat=1
ironingboard | Ironing board | brisk | 124x90x36 | 5.1 | 48 | 1 | ironingboard | ice/steel/coral | hs=7323.99 home=laundry flat=1
wallclock | Kitchen clock | lumo | 30x30x5 | .8 | 34 | 8 | wallclock | red/white/black;Sea=sea/cream/ink;Sun=sun/white/ink | hs=9105.21 box=1 marks=battery home=kitchen
alarmclock | Alarm clock with two bells | ohm | 13x17x7 | .5 | 22 | 18 | alarmclock | red/cream/brass;Mint=mint/cream/steel;Black=black/cream/brass | hs=9105.11 box=1 home=bedroom pop=2
candle | Scented candle | foxglove | 9x10x9 | .4 | 19 | 12 | candle | pink/wine/cream;Fig=moss/cream/cream;Sea air=sky/navy/cream | hs=3406.00 marks=fragile box=1 home=living
mirror | Round mirror | drift | 60x60x4 | 4.6 | 79 | 2 | mirror | brass/ice;Oak=oak/ice | hs=7009.92 marks=fragile home=hall
# textiles | Beds and soft things | 6302.31 | household+furniture | bedroom | life=0
towels | Bath towels | drift | 36x20x28 | 1.9 | 38 | 6 | folded n=4 | sea/ice/coral/sun;Sand=sand/cream/stone/tan;Rose=rose/pink/wine/cream | hs=6302.60 home=bathroom pop=2
sheets | Bed linen, one bed | drift | 34x8x28 | 1.5 | 62 | 8 | folded n=2 stripe=1 | white/sky;Clay=clay/cream;Moss=moss/cream | hs=6302.31 pop=2
pillow | Pillow | drift | 66x18x44 | .8 | 27 | 6 | pillow | white/sky | hs=9404.90
cushion | Cushion | drift | 45x16x45 | .6 | 24 | 8 | pillow s=button | coral/cream;Sea=sea/cream;Mustard=honey/cream;Navy=navy/sun | hs=9404.90 home=living pop=2
blanket | Wool blanket | woolly | 38x14x30 | 1.8 | 88 | 4 | blanket | red/cream/navy;Grey=grey/white/coral;Moss=moss/cream/rust | hs=6301.20 home=living pop=2
rug | Rolled rug | hearth | 170x18x18 | 9 | 165 | 1 | rugroll | wine/cream/navy;Sea=teal/sand/coral;Clay=clay/cream/ink | hs=5702.42 marks=heavy home=living
curtains | Pair of curtains | drift | 40x10x30 | 2.2 | 69 | 4 | folded n=2 | sun/cream;Navy=navy/sky;Leaf=leaf/cream | hs=6303.92 home=living
quilt | Patchwork quilt | drift | 44x20x34 | 2.4 | 129 | 2 | quilt | coral/sea/sun;Blue=navy/sky/cream | hs=9404.40
hammock | Striped hammock | drift | 40x18x22 | 1.6 | 49 | 6 | hammock | red/sun/blue;Sea=teal/cream/coral | hs=6306.90 home=garden sold=household+garden
yarn | Six balls of wool | woolly | 30x18x20 | .6 | 28 | 8 | yarn | coral/sun/sea;Heather=lilac/plum/grey;Sea=teal/sky/navy | hs=5109.10 home=living sold=art+household pop=2
`;
