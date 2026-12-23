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
// m = material of the syrup, l = label color, t = how it feels, which is what mood orders look at
// n = how a long name is split over the lines of its bottle label
const SYRUPS={MOCHA:{m:'choc',l:'gold',t:'cozy rich choc'},VANILLA:{m:'cream',l:'cream',n:'VANI LLA',t:'soft toasty'},CARAMEL:{m:'gold',l:'amber',n:'CARA MEL',t:'cozy rich toasty'},HONEY:{m:'gold',l:'gold',t:'cozy soft garden'},PEPPERMINT:{m:'pink',l:'steel',n:'PEPPER MINT',t:'fresh wintry pink'},ROSE:{m:'pink',l:'pink',t:'soft garden pink'},COCONUT:{m:'cream',l:'teal',n:'COCO NUT',t:'beach fresh'},PUMPKIN:{m:'amber',l:'leaf',n:'PUMP KIN',t:'cozy spice'}};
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
/* MOODS: orders with no recipe. The player decides what fits.
   say = what the customer asks for, name = short version for the order card, when = only while the window matches (leave out for any time).
   want = what they hope for: [how much it matters, words that would do, the tip if none of them fit]. The words are explained at feelOf in mine.js.
   thanks = shown when the drink fits and every step went well. */
const MOODS=[
 {id:'rain',name:'SOMETHING COZY',say:'SOMETHING COZY FOR A RAINY NIGHT',when:{sky:['RAIN'],time:['EVENING','NIGHT']},thanks:'NOW THE RAIN SOUNDS NICE.',want:[[45,'hot','A RAINY NIGHT CALLS FOR A HOT DRINK.'],[35,'cozy','MOCHA, CARAMEL, HONEY OR PUMPKIN WOULD BE COZIER.'],[20,'whip top art','SOMETHING ON TOP WOULD MAKE IT COZIER.']]},
 {id:'snow',name:'A SNOW DAY DRINK',say:'IT IS SNOWING! SOMETHING TO WARM MY HANDS',when:{sky:['SNOW']},thanks:'WARM HANDS, HAPPY HEART.',want:[[50,'hot','COLD HANDS WANT A HOT MUG.'],[25,'wintry cozy','PEPPERMINT OR MOCHA TASTES LIKE A SNOW DAY.'],[25,'whip','WHIPPED CREAM LOOKS JUST LIKE SNOW.']]},
 {id:'cool',name:'A BIG COOL DOWN',say:'IT IS SO HOT OUTSIDE. COOL ME DOWN',when:{season:['SUMMER']},thanks:'AH. SO MUCH BETTER.',want:[[45,'iced','THEY WERE HOT ALREADY. ICE WOULD HELP.'],[30,'icy','LOTS OF ICE COOLS YOU DOWN FASTER.'],[25,'light fresh','WATER, COCONUT OR PEPPERMINT IS MORE REFRESHING.']]},
 {id:'leaves',name:'AN AUTUMN WALK',say:'SOMETHING THAT TASTES LIKE CRUNCHY LEAVES',when:{season:['AUTUMN']},thanks:'THAT IS AUTUMN IN A CUP.',want:[[50,'spice','PUMPKIN OR CINNAMON TASTES LIKE AUTUMN.'],[30,'hot','A HOT DRINK SUITS A CHILLY WALK.'],[20,'cozy','A COZY SYRUP WOULD ROUND IT OUT.']]},
 {id:'bloom',name:'THE FIRST WARM DAY',say:'SOMETHING LIKE THE FIRST WARM DAY OF SPRING',when:{season:['SPRING']},thanks:'IT TASTES LIKE SUNSHINE.',want:[[45,'garden','ROSE OR HONEY TASTES LIKE SPRING.'],[35,'iced','A WARM DAY IS A GOOD DAY FOR ICE.'],[20,'gentle','ONE OR TWO PUMPS KEEPS IT LIGHT.']]},
 {id:'bed',name:'A QUIET EVENING',say:'SOMETHING SOFT AND QUIET FOR THE END OF THE DAY',when:{time:['EVENING','NIGHT']},thanks:'SO GENTLE. GOOD NIGHT!',want:[[40,'hot','A HOT DRINK IS CALMER AT THE END OF THE DAY.'],[35,'soft','VANILLA, HONEY OR ROSE IS SOFTER.'],[25,'milky','MILK OR CREAM MAKES IT GENTLE.']]},
 {id:'wake',name:'A WAKE UP CALL',say:'I STAYED UP FAR TOO LATE. WAKE ME UP!',thanks:'WOW. I AM AWAKE NOW!',want:[[50,'light','WATER KEEPS THE COFFEE TASTING STRONG.'],[30,'plain hint','LESS SYRUP LETS THE COFFEE COME THROUGH.'],[20,'bare','NO TOPPINGS. THEY WERE IN A HURRY!']]},
 {id:'beach',name:'A TRIP TO THE BEACH',say:'I WISH I WAS AT THE BEACH RIGHT NOW',thanks:'I CAN HEAR THE WAVES.',want:[[45,'beach','COCONUT TASTES LIKE THE BEACH.'],[35,'iced','A BEACH DRINK SHOULD BE COLD.'],[20,'icy','A BEACH DRINK NEEDS LOTS OF ICE.']]},
 {id:'sweet',name:'A BIG SWEET TOOTH',say:'I HAVE A BIG SWEET TOOTH TODAY',thanks:'SWEET! THAT HIT THE SPOT.',want:[[50,'sweet','THREE PUMPS OR MORE WOULD BE SWEETER.'],[30,'whip','WHIPPED CREAM WOULD MAKE IT A TREAT.'],[20,'rich','MOCHA AND CARAMEL ARE THE SWEET TOOTH PICKS.']]},
 {id:'cake',name:'DESSERT IN A CUP',say:'CAN COFFEE TASTE LIKE CHOCOLATE CAKE?',thanks:'IT REALLY IS CAKE!',want:[[50,'choc','CHOCOLATE CAKE NEEDS MOCHA OR COCOA.'],[30,'creamy','CREAM WOULD BE THE FROSTING.'],[20,'top','CAKE DESERVES SPRINKLES. TRY COCOA.']]},
 {id:'photo',name:'A PRETTY PICTURE',say:'MAKE ME SOMETHING PRETTY FOR A PHOTO',thanks:'TOO PRETTY TO DRINK. ALMOST.',want:[[50,'art whip','LATTE ART OR WHIPPED CREAM LOOKS GREAT IN PHOTOS.'],[30,'pink','ROSE OR PEPPERMINT ADDS PINK.'],[20,'top','A SPRINKLE ON TOP FINISHES THE PICTURE.']]},
 {id:'hint',name:'NOT TOO SWEET',say:'NOT TOO SWEET, BUT NOT PLAIN EITHER',thanks:'EXACTLY IN THE MIDDLE.',want:[[60,'hint','ONE PUMP IS JUST A HINT OF FLAVOR.'],[25,'nowhip','WHIPPED CREAM MADE IT SWEETER.'],[15,'milky','A LITTLE MILK SMOOTHS IT OUT.']]},
 {id:'cat',name:'DARK AS A BLACK CAT',say:'I WANT A DRINK AS DARK AS YOUR CAT',thanks:'WYBIE APPROVES.',want:[[55,'light','MILK MAKES IT PALE. WATER KEEPS IT DARK.'],[25,'nowhip','WHITE CREAM ON TOP HIDES THE DARK.'],[20,'choc plain','CHOCOLATE OR NO SYRUP IS THE DARKEST.']]},
 {id:'hug',name:'A KIND CUP',say:'I HAD A HARD DAY. SOMETHING KIND, PLEASE',thanks:'THANK YOU. I NEEDED THAT.',want:[[40,'cozy soft','A COZY OR SOFT SYRUP WOULD BE KINDER.'],[30,'creamy','CREAM MAKES IT FEEL LIKE A HUG.'],[30,'whip top art','A LITTLE EXTRA ON TOP SHOWS YOU CARE.']]},
 {id:'iceberg',name:'ICE AND CREAM',say:'MY TWO FAVORITE THINGS ARE ICE AND CREAM',thanks:'YOU WERE LISTENING!',want:[[35,'iced','THEY DID SAY ICE!'],[25,'icy','THEY LOVE ICE, SO USE LOTS.'],[40,'cream','THEY ASKED FOR CREAM, ALL THE WAY UP.']]},
 {id:'fire',name:'BY THE CAMPFIRE',say:'LIKE TOASTED MARSHMALLOWS BY A FIRE',thanks:'I CAN SMELL THE SMOKE.',want:[[35,'hot','A CAMPFIRE DRINK SHOULD BE HOT.'],[35,'toasty','VANILLA OR CARAMEL TASTES LIKE MARSHMALLOW.'],[30,'whip','WHIPPED CREAM IS THE MARSHMALLOW.']]},
 {id:'fancy',name:'SOMETHING FANCY',say:'SURPRISE ME! JUST MAKE IT FANCY',thanks:'SO FANCY! I LOVE IT.',want:[[30,'syrup','A SYRUP IS A GOOD PLACE TO START.'],[40,'whip art','WHIPPED CREAM OR LATTE ART LOOKS FANCY.'],[30,'top','A SPRINKLE ON TOP IS THE FANCY PART.']]}];
