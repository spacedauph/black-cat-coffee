/* DATA: everything about the game's content lives here.
   To add a drink, copy a line in DRINKS and change the values. The game works out the steps by itself. */
const DRINKS=[
 // at = total stars needed. pumps = how many are allowed (the order picks one). fill = the milk, cream or water. art = ends with latte art, and names the picture shown in menus.
 {id:'usual',name:'THE USUAL',about:'ICED ESPRESSO, MOCHA, CREAM TO THE TOP',at:0,syrup:'MOCHA',pumps:[2,1],ice:[6,8],fill:'CREAM'},
 {id:'vlat',name:'ICED VANILLA LATTE',about:'SWEET, MILKY AND COLD',at:6,syrup:'VANILLA',pumps:[2,3],ice:[4,6],fill:'MILK'},
 {id:'hlat',name:'HOT LATTE',about:'STEAMED MILK WITH ART ON TOP',at:14,hot:1,fill:'MILK',art:'heart'},
 {id:'capp',name:'CAPPUCCINO',about:'FOAMY, WITH A DUSTING OF COCOA',at:31,hot:1,fill:'MILK',top:'COCOA',art:'tulip'},
 {id:'hmoc',name:'HOT MOCHA',about:'WHIPPED CREAM ON TOP',at:41,hot:1,syrup:'MOCHA',pumps:[2,3],fill:'MILK',whip:1,top:'COCOA'},
 {id:'cara',name:'ICED CARAMEL LATTE',about:'GOLDEN AT THE BOTTOM',at:51,syrup:'CARAMEL',pumps:[2,3],ice:[5,7],fill:'MILK'},
 {id:'amer',name:'ICED AMERICANO',about:'JUST COFFEE, ICE AND WATER',at:79,ice:[6,8],fill:'WATER'},
 {id:'hony',name:'HONEY LATTE',about:'HONEY AND A PINCH OF CINNAMON',at:104,hot:1,syrup:'HONEY',pumps:[1,2],fill:'MILK',top:'CINNAMON',art:'leaf'},
 // seasonal drinks arrive early when it is their season
 {id:'pepp',name:'PEPPERMINT MOCHA',about:'A WINTER TREAT WITH WHIPPED CREAM',at:62,season:'WINTER',hot:1,syrup:'PEPPERMINT',pumps:[2,3],fill:'MILK',whip:1,top:'COCOA'},
 {id:'rose',name:'ICED ROSE LATTE',about:'PINK AND FLORAL, FOR SPRING',at:70,season:'SPRING',syrup:'ROSE',pumps:[2,3],ice:[4,6],fill:'MILK'},
 {id:'coco',name:'COCONUT ICED COFFEE',about:'A BEACH DAY IN A CUP',at:117,season:'SUMMER',syrup:'COCONUT',pumps:[1,2],ice:[7,9],fill:'CREAM'},
 {id:'pump',name:'PUMPKIN LATTE',about:'AUTUMN WITH CINNAMON ON TOP',at:91,season:'AUTUMN',hot:1,syrup:'PUMPKIN',pumps:[2,3],fill:'MILK',whip:1,top:'CINNAMON'}];
// m = material of the syrup, l = label color
const SYRUPS={MOCHA:{m:'choc',l:'gold'},VANILLA:{m:'cream',l:'cream'},CARAMEL:{m:'gold',l:'amber'},HONEY:{m:'gold',l:'gold'},PEPPERMINT:{m:'pink',l:'steel'},ROSE:{m:'pink',l:'pink'},COCONUT:{m:'cream',l:'teal'},PUMPKIN:{m:'amber',l:'leaf'}};
// latte art, easiest first. Pouring one well brings the next into orders. Positions: 0,0 is the middle of the cup, 1 is the rim, y goes down.
// pours = where to hold still [x, y, size], or wiggle = [start y, end y, width, how many wiggles]. area and layers = what a good one looks like, lean = how uneven it may be
const ARTS=[
 {id:'heart',name:'HEART',pours:[[0,-.12,.5]],area:[.13,.5],layers:1},
 {id:'tulip',name:'TULIP',pours:[[0,.36,.34],[0,-.02,.32],[0,-.4,.3]],area:[.14,.5],layers:3},
 {id:'leaf',name:'LEAF',wiggle:[.46,-.54,.62,10],area:[.1,.6],layers:4,lean:.5}];
const FREE={id:'free',name:'FREE POUR',free:1}; // no plan and no wrong answer
const CUPS=[
 {id:'heart',name:'HEART CUP',at:0,art:'heart',body:'cream',straw:['pink','cream']},
 {id:'cat',name:'WYBIE CUP',at:3,art:'cat',body:'gold',straw:['cat','gold'],ink:'cat'},
 {id:'star',name:'STAR CUP',at:36,art:'star',body:'teal',straw:['gold','cream'],ink:'gold'},
 {id:'rose',name:'ROSE GLASS',at:67,art:'heart',body:'pink',straw:['pink','steel'],rim:'pink'},
 {id:'moon',name:'MIDNIGHT CUP',at:123,art:'moon',body:'steel',straw:['steel','cat'],ink:'gold',rim:'steel'},
 {id:'bloom',name:'FLOWER CUP',at:130,art:'flower',body:'leaf',straw:['leaf','cream'],ink:'pink'},
 {id:'paw',name:'GOLDEN PAW CUP',at:155,art:'paw',body:'cat',straw:['gold','cream'],ink:'choc',rim:'gold'}];
// one decoration per spot, so the cafe never gets crowded
const DECOR=[
 {slot:'wall',id:'print',name:'LEAF PRINT',at:0},{slot:'wall',id:'quilt',name:'CAT QUILT',at:56},{slot:'wall',id:'neon',name:'NEON HEART',at:97},
 {slot:'lamp',id:'rose',name:'ROSE LAMP',at:0},{slot:'lamp',id:'teal',name:'TEAL LAMP',at:46},{slot:'lamp',id:'moon',name:'PAPER MOON',at:110},
 {slot:'lights',id:'none',name:'NO LIGHTS',at:0},{slot:'lights',id:'fairy',name:'FAIRY LIGHTS',at:10},{slot:'lights',id:'lantern',name:'LANTERNS',at:138},
 {slot:'bed',id:'sage',name:'SAGE BLANKET',at:0},{slot:'bed',id:'basket',name:'ROPE BASKET',at:18},{slot:'bed',id:'gold',name:'GOLD QUILT BED',at:85},
 {slot:'counter',id:'none',name:'CLEAR COUNTER',at:0},{slot:'counter',id:'candle',name:'CANDLE',at:26},{slot:'counter',id:'radio',name:'OLD RADIO',at:73},{slot:'counter',id:'jar',name:'COOKIE JAR',at:146},
 // these come from filled stamp cards instead of stars: card 1 earns the first, and so on
 {slot:'wall',id:'clock',name:'CAT CLOCK',card:1},{slot:'counter',id:'cake',name:'CAKE STAND',card:2},{slot:'bed',id:'box',name:'CARDBOARD BOX',card:3},
 {slot:'lights',id:'stars',name:'PAPER STARS',card:4},{slot:'lamp',id:'glass',name:'STAINED GLASS LAMP',card:5},{slot:'counter',id:'record',name:'RECORD PLAYER',card:6}];
const SLOTS={wall:'WALL',lamp:'LAMP',lights:'LIGHTS',bed:'CAT BED',counter:'COUNTER'};
const SEASONS=['WINTER','SPRING','SUMMER','AUTUMN'],TIMES=['MORNING','DAY','EVENING','NIGHT'],SKIES=['CLEAR','CLOUDY','RAIN','SNOW','FOG'];
// chance of each sky, in the order CLEAR, CLOUDY, RAIN, SNOW, FOG
const ODDS={WINTER:[.25,.2,.12,.38,.05],SPRING:[.5,.2,.27,0,.03],SUMMER:[.75,.15,.1,0,0],AUTUMN:[.35,.25,.28,0,.12]};
// why today's special suits the sky: [if it is hot, if it is iced]
const WHY={CLEAR:['CLEAR SKIES AND A WARM MUG','BRIGHT OUT, SO SOMETHING COLD'],CLOUDY:['A SOFT GREY DAY WANTS A WARM MUG','CLOUDY OUT, COOL IN THE CUP'],RAIN:['RAIN ON THE WINDOW, SOMETHING WARM INSIDE','RAIN OUTSIDE, ICE CLINKING INSIDE'],SNOW:['SNOW OUTSIDE, SO SOMETHING TO WARM YOUR HANDS','SNOW OUTSIDE, AND ICE IN THE CUP TO MATCH'],FOG:['FOGGY OUT, COZY IN HERE','A COOL DRINK FOR A MISTY DAY']};
