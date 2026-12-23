/* TIME WITH WYBIE: treats, toys and tricks on the counter, and how he warms up to you.
   He opens up a little with every treat, every game and every drink you finish. Nothing here can go down.
   To add a treat, toy or trick, add a line to its list, draw it in item(), and say what happens in tick(). */
const Visit=(()=>{
const RANKS=[{at:0,name:'CURIOUS'},{at:8,name:'FRIENDLY'},{at:24,name:'TRUSTING'},{at:48,name:'DEVOTED'},{at:80,name:'BEST FRIEND'}];
// lv = the rank he must reach first. how = the instruction. fav = he likes this one best
const TRAY={
 TREATS:[{id:'crunch',name:'CRUNCHY BITE',lv:0,how:'DRAG IT OUT AND DROP IT ON THE COUNTER'},{id:'fish',name:'LITTLE FISH',lv:1,how:'HOLD IT OVER HIS HEAD, THEN BRING IT DOWN TO HIM'},{id:'tube',name:'SQUEEZY SNACK',lv:2,how:'HOLD IT TO HIS NOSE UNTIL HE FINISHES'},{id:'whip',name:'WHIPPED CREAM CUP',lv:3,fav:1,how:'SET IT DOWN AND WATCH HIS NOSE'}],
 TOYS:[{id:'yarn',name:'YARN BALL',lv:0,how:'FLICK IT ACROSS THE COUNTER'},{id:'wand',name:'FEATHER WAND',lv:1,how:'SWISH IT AROUND, THEN HOLD IT STILL NEAR HIM'},{id:'mouse',name:'WIND-UP MOUSE',lv:2,how:'SET IT DOWN, PULL IT BACK AND LET GO'},{id:'box',name:'CARDBOARD BOX',lv:3,fav:1,how:'SET IT DOWN. YOU KNOW WHAT HAPPENS NEXT'}],
 TRICKS:[{id:'boop',name:'BOOP',lv:0,how:'TAP HIS NOSE'},{id:'five',name:'HIGH FIVE',lv:1,how:'SWIPE UP ON HIM, THEN TAP HIS PAW'},{id:'spin',name:'SPIN',lv:2,how:'DRAW A CIRCLE AROUND HIM'},{id:'roll',name:'ROLL OVER',lv:3,how:'SWIPE SIDEWAYS ACROSS HIM'}]};
const NAPS=[{id:'loaf',lv:0},{id:'curl',lv:1,name:'NEW NAP: CURLED UP'},{id:'belly',lv:2,name:'NEW NAP: BELLY UP'},{id:'box',lv:3,name:'NEW NAP: IN A BOX'},{id:'warm',lv:4,name:'NEW NAP: ON THE WARM MACHINE'}];
const FULL=3,HOUR_MS=36e5;

/* ---------- friendship ---------- */
// f = points, food and fun = how hungry and playful he is, at = when those last filled up, seen = the last rank celebrated
const tidyPal=p=>{p=p&&typeof p=='object'?p:{};const n=(v,d,hi)=>Number.isFinite(+v)&&v!=null?clamp(+v,0,hi):d;return{f:n(p.f,0,1e6),food:n(p.food,FULL,FULL),fun:n(p.fun,FULL,FULL),at:n(p.at,0,1e15),seen:n(p.seen,0,RANKS.length-1)}};
const rank=()=>{let r=0;RANKS.forEach((q,i)=>{if(save.pal.f>=q.at)r=i});return r};
const unlocked=q=>rank()>=q.lv;
function refill(){const p=save.pal,now=Date.now(),h=Math.floor((now-p.at)/HOUR_MS);if(h<0||p.food>=FULL&&p.fun>=FULL)p.at=now;else if(h>0){p.food=Math.min(FULL,p.food+h);p.fun=Math.min(FULL,p.fun+h);p.at=now}}
function drink(){refill();const p=save.pal;p.f++;p.food=Math.min(FULL,p.food+1);p.fun=Math.min(FULL,p.fun+1)}
function gain(kind,q,msg){const p=save.pal;refill();learn('wyb:'+q.id);learn('wyb:'+tab);if(p[kind]>0){p[kind]--;p.f+=q.fav?3:2;pop=q.fav?'HIS FAVORITE!':msg;keep()}else pop=msg;popAt=clock;love=1;purr()}

/* ---------- state while visiting ---------- */
let tab='TREATS',pick=null,held=null,toy=null,foods=[],path=null,pop='',popAt=-9,note='',cream=0,auto=0,quiet=0;
const c={x:0,h:0,d:1,act:'sit',t:0,goal:null};
const LAST={eat:1.7,no:1.5,crouch:.6,pounce:.5,bat:.3,happy:1.1,boop:.8,spin:1,roll:1.7,hopin:.45,five:5,clap:.7};
const act=(a,o={})=>Object.assign(c,{act:a,t:0,goal:null,h:0},o);
const lineY=()=>Math.round(H*(G.tall?.56:.5)),floor=()=>lineY()+(G.tall?Math.min(44,Math.round(H*.14)):42),homeX=()=>Math.round(W*(G.tall?.5:.56));
const inX=(x,m=20)=>clamp(x,m,W-m);
const purr=()=>{Sound.start('purr');clearTimeout(cv.purr);cv.purr=setTimeout(()=>Sound.stop('purr',.8),2200)};
const mouth=()=>[c.x,floor()-(c.act=='beg'?33:20)];
function open(){if(trip||mode!='home')return;closeSheet();const old=D;refill();love=0;wyb.m='';tab='TREATS';pick=held=toy=path=null;foods=[];pop=note='';quiet=clock+.95;cream=0;act('sit',{x:homeX(),d:-1});from=wybSpot();mode='visit';travel('home','visit',old);buttons();announce('Wybie hops down. '+tip())}
function leave(){if(trip)return;held=toy=path=null;foods=[];creamNose=false;cream=0;love=0;napAt=clock;perch=0;goHome('visit')}
let from=[0,0];
const setTab=t=>{tab=t;quiet=clock;pick=null;note='';held=null;if(t!='TOYS'&&toy){toy=null;if(c.act!='sit')act('sit')}buttons();announce(tip())};
const navButtons=()=>[...Object.keys(TRAY).map(t=>btn(t,()=>setTab(t),{sel:t==tab})),btn('DONE',leave)];
function tip(){if(note)return note;if(pick)return knows('wyb:'+pick.id)?'':pick.name+': '+pick.how;if(knows('wyb:'+tab))return'';const p=save.pal;
 if(tab=='TREATS')return p.food>0?'DRAG A TREAT OUT TO HIM':'HE IS FULL. HE GETS HUNGRY AGAIN AFTER YOUR NEXT DRINK';
 if(tab=='TOYS')return p.fun>0?'DRAG A TOY OUT TO PLAY':'HE IS WORN OUT, BUT HE WILL STILL PLAY';
 return'TAP A TRICK TO SEE HOW TO ASK FOR IT'}
// a new rank is celebrated once he has finished what he is doing
function celebrate(){const r=rank();if(r<=save.pal.seen||c.act!='sit'||held||foods.length||clock-popAt<1.6||!sheet.hidden)return;const was=save.pal.seen;save.pal.seen=r;keep();nap=NAPS[r].id;nextNap=nap;
 const fresh=q=>q.lv>was&&q.lv<=r,w=sheetW()-50,low=innerHeight<500,pics=[...TRAY.TREATS,...TRAY.TOYS,...TRAY.TRICKS].filter(fresh).map(q=>box('stack',shown(snap(40,32,()=>item(q.id,20,16))),T(q.name,{max:92})));Sound.gift();
 openSheet('WYBIE LIKES YOU',null,'',[box('stack',shown(snap(60,44,()=>napPose(nap,28,36,0,false)),low?.8:1.4),T(RANKS[r].name,{big:low?1:1.5,max:w}),box('grid pals',...pics),T(NAPS[r].name,{c:'#85443a',max:w}),box('row',btn('AW!',closeSheet,{cls:'go'})))],true)}

/* ---------- the finger ---------- */
const slot=i=>G.tall?[Math.round(W/2+(i-1.5)*(Math.min(W-10,220)/4)),H-Math.ceil((Math.min(innerWidth,innerHeight)>600?82:66)/unit)-19]:[W-22-(3-i)*35,H-20];
// a fingertip hides about this much, so whatever is held floats above it. The wand is longer, because its feather hangs down
const LIFT_CSS=48,DANGLE=22,above=()=>Math.round(LIFT_CSS/unit),overTray=(x,y)=>[0,1,2,3].some(i=>{const[a,b]=slot(i);return Math.abs(x-a)<20&&Math.abs(y-b)<20});
function down(x,y){quiet=clock;const i=[0,1,2,3].find(i=>{const[a,b]=slot(i);return Math.abs(x-a)<17&&Math.abs(y-b)<17});note='';
 if(i!=null){const q=TRAY[tab][i];if(!unlocked(q)){note='HE HAS TO BE '+RANKS[q.lv].name+' FIRST';pick=null;Sound.soft();announce(note);return true}pick=q;Sound.tap();announce(tip());if(tab=='TRICKS')return true;if(tab=='TOYS'){if(c.act=='inbox'||c.act=='hopin'||c.act=='run')act('sit');toy=null}const up=q.id=='wand'?above()*1.7+DANGLE:above(),ox=q.id=='wand'?-14:0;held={id:q.id,x:x+ox,y:y-up,ox,oy:-up,left:1};if(q.id=='wand')Object.assign(held,{fx:x+ox,fy:y-up+DANGLE,vx:0,vy:0,got:0,calm:0});return true}
 if(toy&&hit(x,y,toy.x,toy.y-6,toy.id=='box'?20:16)&&(toy.id=='box'||!hit(x,y,c.x,floor()-24,9))){if(toy.id=='mouse'){if(c.act=='run')act('sit');Object.assign(toy,{pull:1,x0:toy.x,vx:0});held={id:'pull'}}else if(toy.id=='yarn'){held={id:'yarn',x:toy.x,y:toy.y,ox:0,oy:-above(),n:toy.n};toy=null;if(c.act=='run')act('sit')}else held={id:'drag',ox:toy.x-x,x0:x};return true}
 path=[[x,y]];return true}
function move(x,y){if(path){path.push([x,y]);return}if(!held)return;
 if(held.id=='pull'){toy.x=clamp(x,Math.max(10,toy.x0-42),Math.min(W-10,toy.x0+42));toy.w=Math.abs(toy.x-toy.x0)/42;return}
 if(held.id=='drag'){toy.x=inX(x+held.ox,22);if(Math.abs(x-held.x0)>4)held.moved=1;if(c.act=='inbox')c.x=toy.x;return}
 held.x=clamp(x+held.ox,4,W-4);held.y=clamp(y+held.oy,8,floor()+4)}
function up(){quiet=clock;if(path){const p=path;path=null;gesture(p);return}const h=held,F=floor();held=null;if(!h)return;
 if(h.id=='pull'){toy.pull=0;const d=toy.x0-toy.x;if(Math.abs(d)>6){toy.vx=Math.sign(d)*(70+toy.w*190);toy.run=1;Sound.swoosh()}return}
 if(h.id=='drag'){if(!h.moved&&c.act=='inbox'){c.duck=1;Sound.tap()}return}
 if(overTray(TOUCH.x,TOUCH.y))return; // let go over the tray: put back
 if(h.id=='crunch'||h.id=='fish'||h.id=='whip')foods.push({id:h.id,x:inX(h.x,14),y:h.y,vy:0,left:1});
 if(h.id=='yarn')toy={id:'yarn',x:clamp(h.x,8,W-8),y:Math.min(h.y,F-3),vx:clamp(TOUCH.vx,-330,330),vy:clamp(TOUCH.vy,-260,200),n:h.n||0,a:0};
 if(h.id=='mouse')toy={id:'mouse',x:inX(h.x),y:h.y,vx:0,vy:0,w:0};
 if(h.id=='box')toy={id:'box',x:inX(h.x,24),y:h.y,vx:0,vy:0}}
// what a finger drawn on or around him means
function gesture(p){const[a,b]=p[0],[x,y]=p[p.length-1],F=floor(),dx=x-a,dy=y-b,on=Math.abs(a-c.x)<19&&b>F-42&&b<F+6;let turn=0;
 for(let i=1;i<p.length;i++){const q=Math.atan2(p[i][1]-F+17,p[i][0]-c.x)-Math.atan2(p[i-1][1]-F+17,p[i-1][0]-c.x);turn+=Math.atan2(Math.sin(q),Math.cos(q))}
 if(Math.hypot(dx,dy)<6&&Math.abs(turn)<3){if(c.act=='five'&&(on||hit(x,y,c.x+c.d*13,F-22,13))){act('clap');Sound.tap();Sound.good();did('five','HIGH FIVE!');return}if(!on||c.act!='sit')return;if(Math.abs(a-c.x)<8&&b>F-28&&b<F-12){act('boop');Sound.squish();did('boop','BOOP!');return}love=1;if(Math.random()<.4)Sound.meow();purr();announce('Wybie purrs');return}
 if(c.act!='sit')return;const t=Math.abs(turn)>4.6?'spin':on&&dy<-12&&-dy>Math.abs(dx)?'five':Math.abs(dx)>20&&Math.abs(dx)>Math.abs(dy)*1.5&&Math.min(a,x)<c.x+8&&Math.max(a,x)>c.x-8&&b>F-42&&b<F+8?'roll':'';if(t)trick(t,dx||1)}
function trick(t,d=1){const q=TRAY.TRICKS.find(q=>q.id==t);if(!unlocked(q)){note='HE DOES NOT KNOW THAT ONE YET';act('no');return}act(t,{d:Math.sign(d)||1,x:inX(c.x,36)});Sound.swoosh();if(t!='five'&&t!='boop')did(t,q.name+'!')}
const did=(id,msg)=>gain('fun',TRAY.TRICKS.find(q=>q.id==id),msg);
// the space bar does whatever the open tray is for
function key(){if(trip||!sheet.hidden||c.act!='sit'||foods.length)return;auto++;const all=TRAY[tab].filter(unlocked),q=all[auto%all.length],F=floor(),s=c.x<W/2?1:-1;note='';pick=q;announce(q.name);if(tab=='TRICKS'){if(q.id=='boop'){act('boop');Sound.squish();did('boop','BOOP!')}else trick(q.id);if(q.id=='five')act('clap'),did('five','HIGH FIVE!')}
 else if(tab=='TREATS')foods.push({id:q.id=='tube'?'crunch':q.id,x:inX(c.x+s*30),y:F-40,vy:0,left:1});
 else if(q.id=='box')toy={id:'box',x:inX(c.x+s*46,24),y:F-30,vx:0,vy:0};else if(q.id=='mouse')toy={id:'mouse',x:c.x+s*24,y:F,vx:s*150,vy:0,w:1,run:1};else toy={id:'yarn',x:c.x+s*20,y:F-20,vx:s*120,vy:0,n:0,a:0}}

/* ---------- time passing ---------- */
function runTo(x,then){x=inX(x,16);if(Math.abs(x-c.x)<3){c.x=x;then();return}act('run',{goal:{x,then},d:Math.sign(x-c.x)})}
const eatIt=f=>{c.d=Math.sign(f.x-c.x)||1;if(save.pal.food<=0){act('no',{food:f});note='HE IS FULL. HE GETS HUNGRY AGAIN AFTER YOUR NEXT DRINK';announce(note)}else act('eat',{food:f})};
const YUM={crunch:'CRUNCH CRUNCH!',fish:'GULP!',tube:'ALL GONE!',whip:'CREAM NOSE!'};
const treat=id=>TRAY.TREATS.find(q=>q.id==id),plaything=id=>TRAY.TOYS.find(q=>q.id==id);
function ate(id){gain('food',treat(id),YUM[id]);if(id=='whip'){creamNose=true;cream=clock+7}act('happy')}
function tick(dt){const F=floor();c.t+=dt;if(cream&&clock>cream){cream=0;creamNose=false}
 for(const f of foods){if(f.y<F+2){f.vy+=520*dt;f.y=Math.min(F+2,f.y+f.vy*dt);if(f.y>=F+2)Sound.tap()}if(f.bye!=null)f.bye-=dt}foods=foods.filter(f=>f.left>0&&!(f.bye<=0));
 if(toy&&!toy.pull)rolling(dt,F);
 if(held&&held.id=='wand'){const h=held,ax=(h.x-h.fx)*60-h.vx*5,ay=(h.y+DANGLE-h.fy)*60-h.vy*5;h.vx+=ax*dt;h.vy+=ay*dt;h.fx=clamp(h.fx+h.vx*dt,3,W-3);h.fy=Math.min(F,h.fy+h.vy*dt);h.calm=Math.hypot(h.vx,h.vy)<45?h.calm+dt:0}
 (DO[c.act]||DO.rest)(dt,F);if(c.act=='sit'){think(F);celebrate()}}
function rolling(dt,F){const o=toy,g=o.id=='yarn'?F:F+2,was=o.x;o.vy+=560*dt;o.y+=o.vy*dt;if(o.y>g){o.y=g;if(o.vy>70)Sound.tap();o.vy=o.id=='yarn'&&o.vy>50?-o.vy*.5:0}
 o.x+=o.vx*dt;const m=o.id=='box'?24:9;if(o.x<m||o.x>W-m){o.x=clamp(o.x,m,W-m);o.vx*=-.7;if(Math.abs(o.vx)>30)Sound.tap()}o.vx*=Math.exp(-dt*(o.id=='mouse'?.75:.9));if(Math.abs(o.vx)<8){o.vx=0;if(o.id=='mouse')o.w=0}if(o.a!=null)o.a+=(o.x-was)/6}
function think(F){const f=foods.find(f=>f.y>=F+2&&f.bye==null);if(f){runTo(f.x-Math.sign(f.x-c.x||1)*13,()=>eatIt(f));return}
 if(held){const[mx,my]=mouth();if(held.id=='fish'||held.id=='tube'){const near=Math.abs(held.x-c.x)<22;if(near&&save.pal.food<=0&&hit(held.x,held.y,mx,my,24)){act('no');note='HE IS FULL. HE GETS HUNGRY AGAIN AFTER YOUR NEXT DRINK';return}if(held.id=='fish'&&near&&held.y<F-26&&held.y>F-95)act('beg');else if(held.id=='tube'&&hit(held.x,held.y,mx,my,17))act('lick')}
  if(held.id=='wand'&&held.calm>.12&&Math.abs(held.fx-c.x)<95&&held.fy>F-75)act('crouch',{d:Math.sign(held.fx-c.x)||1});return}
 if(!toy){if(c.t>1.8&&Math.abs(c.x-homeX())>24)runTo(homeX(),()=>{});return}const far=toy.x-c.x,s=Math.sign(far)||1;
 if(toy.id=='yarn'&&toy.y>F-4&&Math.abs(toy.vx)<70&&toy.n<5)runTo(toy.x-s*15,()=>toy&&act('bat',{d:s}));
 else if(toy.id=='mouse'&&toy.run&&Math.abs(toy.vx)<120)act('crouch',{d:s});
 else if(toy.id=='box'&&toy.y>=F+2)runTo(toy.x-s*30,()=>toy&&act('hopin',{x0:c.x,d:s}))}
const end=(dt,next='sit')=>{if(c.t>=LAST[c.act]){act(next);return true}};
const DO={sit(){},rest(dt){end(dt)},
 run(dt){const g=c.goal,s=Math.sign(g.x-c.x);c.x+=s*150*dt;if((c.step=(c.step||0)+dt)>.13){c.step=0;Sound.tap()}if((g.x-c.x)*s<=0){c.x=g.x;act('sit');g.then()}},
 eat(dt){const f=c.food,b=Math.floor(c.t/.3);f.left=1-c.t/LAST.eat;if(b!=c.bite){c.bite=b;f.id=='whip'?Sound.squish():Sound.crunch()}if(c.t>=LAST.eat){foods=foods.filter(q=>q!=f);ate(f.id)}},
 no(dt){if(c.food&&c.food.bye==null&&c.t>.8)c.food.bye=.8;if(end(dt))c.food=null},
 beg(dt,F){if(!held||held.id!='fish'||Math.abs(held.x-c.x)>30){act('sit');return}const[mx,my]=mouth();if(c.t>.35&&hit(held.x,held.y,mx,my,11)){held=null;Sound.crunch();ate('fish')}},
 lick(dt){if(!held||held.id!='tube'||!hit(held.x,held.y,...mouth(),24)){act('sit');return}held.left-=dt/2.6;const b=Math.floor(c.t/.28);if(b!=c.bite){c.bite=b;Sound.plop()}if(held.left<=0){held=null;ate('tube')}},
 crouch(){const wand=held&&held.id=='wand';if(!wand&&!(toy&&toy.id=='mouse')){act('sit');return}const x=wand?held.fx:toy.x+toy.vx*.35;c.d=Math.sign(x-c.x)||c.d;if(c.t>=LAST.crouch){act('pounce',{x0:c.x,x1:inX(x,12),top:wand?clamp(floor()-held.fy-10,8,48):12});Sound.swoosh()}},
 pounce(dt,F){const t=clamp(c.t/LAST.pounce);c.x=mix(c.x0,c.x1,t);c.h=Math.sin(t*3.14)*c.top;const wand=held&&held.id=='wand';
  if(wand&&t>.25&&!c.got&&hit(held.fx,held.fy,c.x,F-c.h-12,17)){c.got=1;held.got++;held.vy+=160;pop=held.got<2?'GOT IT! ONCE MORE':'';popAt=clock;Sound.good()}
  if(t<1)return;const got=c.got;c.got=0;if(toy&&toy.id=='mouse'&&hit(toy.x,0,c.x,0,20)){Object.assign(toy,{vx:0,run:0,w:0});gain('fun',plaything('mouse'),'CAUGHT IT!');act('happy');return}
  if(wand&&got&&held.got>=2){held.got=0;gain('fun',plaything('wand'),'WHAT A LEAP!');act('happy');return}Sound.tap();act('sit')},
 bat(){if(!toy||toy.id!='yarn'){act('sit');return}if(c.t>LAST.bat*.5&&!c.hitIt){c.hitIt=1;toy.vx=c.d*(130+Math.random()*90);toy.vy=-70;toy.n++;Sound.thunk()}if(c.t>=LAST.bat){c.hitIt=0;if(toy.n==3){gain('fun',plaything('yarn'),'GOOD GAME!');act('happy')}else act('sit')}},
 hopin(){if(!toy||toy.id!='box'){act('sit');return}const t=clamp(c.t/LAST.hopin);c.x=mix(c.x0,toy.x,t);c.h=Math.sin(t*3.14)*26;if(t>=1){act('inbox');Sound.thunk();gain('fun',plaything('box'),'IF I FITS, I SITS')}},
 inbox(dt){if(!toy||toy.id!='box'){act('sit');return}c.x=toy.x;c.duck=Math.max(0,(c.duck||0)-dt*.9);if(c.duck>0&&c.duck<.1&&Math.random()<.4)Sound.meow();if(foods.length||held&&held.id!='drag'){toy=null;act('sit')}}};

/* ---------- drawing him ---------- */
const hearts=(x,y)=>{if(love)for(let i=0;i<3;i++){const t=(1-love)*1.2-i*.15;if(t>0&&t<1)art(ART.heart,x-6+i*7+Math.sin(t*6+i)*2,y-t*22,ID.pink,.62)}};
const snore=(x,y)=>{if(still||love)return;const z=clock%4;if(z<3)say('Z',Math.round(x+z*2),Math.round(y-z*4),ID.sky,.95)};
const paws=(x,y)=>{ell(x,y,2.6,2.6,ID.cat,.4);ell(x,y,1.2,1.2,ID.pink,.7)};
// low to the counter: eating, or getting ready to jump (rear = how high the back end is)
function lowCat(x,y,d,{rear=0,dip=0,eyes='open',look={}}={}){const I=ID.cat;catShape(()=>{for(let i=0;i<13;i++)rect(x-d*(15+i*.7),y-6-rear-i*.9-Math.sin(clock*5+i*.4)*1.5,2,3,I,.3);ball(x-d*8,y-7-rear,10,7,I,.3);ball(x,y-6-rear*.4,11,6,I,.28);for(const a of[5,11])rect(x+d*a-2,y-3,5,3,I,.36);catHead(x+d*9-10,y-23+Math.round(dip),eyes,look)},x-34,x+34)}
function standCat(x,y,look){const I=ID.cat,s=still?0:Math.sin(clock*6);catShape(()=>{for(let i=0;i<13;i++)rect(x+6+i,y-3-Math.max(0,i-7)*.9,2,3,I,.3);ball(x-5,y-3,5,3.4,I,.34);ball(x+5,y-3,5,3.4,I,.34);ball(x,y-11,9,10,I,.28);ball(x,y-23,7,10,I,.3);catHead(x-10,y-46,'open',{...look,wide:true});for(const e of[-1,1]){line(x+e*5,y-27,x+e*5,y-23+e*s,I,.4,3);ell(x+e*6,y-22+e*s,2.6,2.4,I,.42)}},x-22,x+26)}
function bellyCat(x,y,wave){const I=ID.cat;catShape(()=>{for(let i=0;i<12;i++)rect(x+17+i,y-4-Math.sin(i/11*2)*3,2,3,I,.3);ball(x+5,y-7,15,7,I,.3);ell(x+4,y-8,8,3,I,.44);[[-5,-14],[1,-16],[11,-15],[17,-13]].forEach(([a,b],i)=>line(x+a,y-9,x+a+Math.sin(wave+i*1.7)*2.5,y+b,I,.38,3));catHead(x-24,y-17,'shut',{flip:true})},x-30,x+34);
 [[-4,-15],[2,-17],[12,-16],[18,-14]].forEach(([a,b],i)=>paws(x+a+Math.sin(wave+i*1.7)*2.5,y+b))}
function curlCat(x,y){const I=ID.cat,b=still?0:Math.sin(clock*1.5)*.6;catShape(()=>{ball(x,y-8,17,8+b,I,.3);catHead(x-19,y-18,'shut',{});for(let i=0;i<=26;i++){const a=mix(.1,2.7,i/26);ell(x+1+Math.cos(a)*16,y-5+Math.sin(a)*4,2.4,2.1,I,i>22?.48:.4)}},x-24,x+24)}
function backCat(x,y){const I=ID.cat;catShape(()=>{ball(x,y-9,11,10,I,.28);ball(x,y-15,8,10,I,.3);catHead(x-10,y-34,'shut',{back:true});for(let i=0;i<14;i++)rect(x-1+Math.sin(i*.3)*4,y-2-i,3,2,I,.42)},x-16,x+16)}
function boxPart(x,y,front){const I=ID;if(!front){thing(()=>{rect(x-19,y-17,39,8,I.wood,.3);line(x-19,y-17,x-27,y-13,I.gold,.42,3);line(x+17,y-17,x+25,y-13,I.gold,.42,3)},0,x-30,x+30);return}
 thing(()=>{rect(x-19,y-14,39,15,I.gold,(i,j)=>(j==0?.62:.47)-(i>34?.1:0)+(hash(i>>1,j)-.5)*.04);rect(x-2,y-14,5,15,I.cream,.62);art(ART.paw,x+8,y-9,I.wood,.3)},0,x-22,x+22)}
function boxCat(x,y,eyes,look,duck=0){boxPart(x,y);const d=Math.round(Math.sin(clamp(duck)*3.14)*15);catShape(()=>{ball(x,y-8,13,8,ID.cat,.26);catHead(x-10,y-29+d,eyes,look)},x-16,x+16);boxPart(x,y,1);if(d<4)for(const s of[-1,1])thing(()=>ell(x+s*10,y-14,3,2.4,ID.cat,.36),0,x+s*10-5,x+s*10+5)}
function gaze(){const F=floor(),p=held&&held.id=='wand'?[held.fx,held.fy]:held&&held.x!=null?[held.x,held.y]:foods[0]?[foods[0].x,foods[0].y]:toy&&toy.id!='box'?[toy.x,toy.y]:TOUCH.on?[TOUCH.x,TOUCH.y]:null;return p&&[clamp((p[0]-c.x)/38,-1,1),clamp((p[1]-F+24)/45,-1,1)]}
function drawWybie(){const F=floor(),x=c.x,y=Math.round(F-c.h),t=c.t,g=gaze(),look={gaze:g,wide:!!held},a=c.act,shut=love>.05||clock%4.3<.16?'shut':'open',sit=o=>drawCat(x,y,{bed:'none',pose:'sit',eyes:shut,look,love,...o});
 if(a!='inbox')shadow(x+2,F+1,Math.round(18-c.h*.12),4);
 if(a=='run')catRun(x,y-Math.abs(Math.sin(clock*12))*3,c.d,clock*24);
 else if(a=='pounce'||a=='hopin')catRun(x,y,c.d,1.2,a=='pounce');
 else if(a=='crouch')lowCat(x+(still?0:Math.sin(clock*30)*.8),y,c.d,{rear:4,look:{gaze:g||[c.d,0],wide:true}});
 else if(a=='eat')lowCat(x,y,c.d,{dip:still?3:2+Math.sin(clock*18)*1.6,eyes:'half',look:{gaze:[c.d,1]}});
 else if(a=='beg')standCat(x,y,look);
 else if(a=='no')sit({eyes:t>.5?'shut':'half',lean:-c.d*3*sm(t*3),look:{gaze:[-c.d,-1]}});
 else if(a=='lick')sit({eyes:'half',lean:Math.sin(clock*20)*.6});
 else if(a=='bat')sit({paw:t/LAST.bat,dir:c.d,eyes:'open'});
 else if(a=='boop')sit({eyes:'open',look:{gaze:[0,1],wide:true,flat:t<.35}});
 else if(a=='spin'){const q=Math.floor(t/LAST.spin*8)%4;q==0?sit({love:0}):q==2?backCat(x,y):catRun(x,y,q==1?c.d:-c.d,0);if(q)hearts(x,y-44)}
 else if(a=='roll'){t<.25||t>1.45?lowCat(x,y,-c.d,{eyes:'half'}):bellyCat(x,y,clock*9);hearts(x,y-30)}
 else if(a=='five'||a=='clap'){sit({eyes:a=='clap'?'shut':shut});const X=x+c.d*13,Y=y-22-(a=='clap'?Math.sin(clamp(t*3)*3.14)*3:0);catShape(()=>{for(let i=0;i<4;i++)line(x+c.d*5+i-1,y-10,X+i-2,Y+2,ID.cat,.36);ell(X,Y,5,5,ID.cat,.42)},x-24,x+24);ell(X,Y+1,2.4,2,ID.pink,.72);for(const i of[-3,0,3])ell(X+i,Y-2-(i?0:1),.6,.6,ID.pink,.72);if(a=='clap'&&t<.4)sparkle(X,Y,9)}
 else if(a=='inbox'){shadow(x+2,F+3,26,5);boxCat(x,F+3,shut,look,c.duck);hearts(x,F-32)}
 else sit({lean:g?g[0]*2:0});
 if(a=='pounce')hearts(x,y-30)}
/* ---------- treats and toys ---------- */
const SPIN=['..####..','.#....#.','#.....#.','#....###','#.....#.','#.......','.#....#.','..####..'],ROLL=['..#.....','.##.....','#######.','.##....#','..#....#','.......#','..#####.'];
function item(id,x,y,o={}){const I=ID,l=o.left??1;x=Math.round(x);y=Math.round(y);
 if(id=='crunch')thing(()=>{ball(x-1,y,4*Math.max(.4,l)+1,3.4,I.amber,.6);for(const a of[-1,1])line(x+4,y,x+7,y+a*3,I.amber,.55,2)},0,x-10,x+12);
 if(id=='fish')thing(()=>{const r=Math.max(2,9*l);ball(x,y,r,4,I.steel,.62);for(const a of[-1,1])line(x+r-1,y,x+r+4,y+a*4,I.steel,.6,2);if(l>.6){put(x-5,y-1,I.cat,.05);for(let i=0;i<3;i++)put(x-1+i*3,y+(i%2),I.teal,.6)}},0,x-14,x+18);
 if(id=='tube')thing(()=>{const h=Math.round(5+13*l);for(let i=0;i<h;i++){const w=i<3?1.6:4;rect(x-w,y+i-2,w*2+1,1,i<3?I.cream:I.pink,a=>i<3?.9:.72-Math.abs(a/8-.3)*.4)}rect(x-5,y+h-3,11,2,I.steel,.7);if(l>.5)art(['#.##','.###','#.##'].map(r=>r+'#'),x-2,y+6,I.cream,.95)},0,x-9,x+10);
 if(id=='whip'){thing(()=>cyl(x,y-6,6,8,I.pink,.62,4),0,x-9,x+9);if(l>.12)thing(()=>{ball(x,y-7,6*mix(.7,1,l),3.4,I.cream,.86);if(l>.4)ball(x+1,y-10,3.6,2.8,I.cream,.9);if(l>.7)ball(x,y-13,1.6,2,I.cream,.95)},0,x-9,x+9)}
 if(id=='yarn')thing(()=>{ball(x,y-6,7,7,I.pink,.62);const a=o.a||0;for(let i=-2;i<3;i++)for(let u=-6;u<=6;u++){const X=Math.cos(a)*u-Math.sin(a)*(i*2.6+u*u*.04),Y=Math.sin(a)*u+Math.cos(a)*(i*2.6+u*u*.04);if(X*X+Y*Y<38)put(x+X,y-6+Y,I.pink,i%2?.86:.36)}},0,x-10,x+10);
 if(id=='mouse'){const d=o.d||1;thing(()=>{line(x-d*7,y-2,x-d*14,y-4+Math.sin(clock*(o.run?30:2))*1.5,I.pink,.6);ball(x,y-4,8,5,I.steel,.6);ball(x+d*7,y-3,3,3,I.steel,.66);ell(x+d*3,y-9,2.4,2.4,I.pink,.72);put(x+d*7,y-4,I.cat,.05);put(x+d*10,y-3,I.pink,.6)},0,x-17,x+17);const k=Math.round(Math.cos(clock*(o.run?22:0)+(o.w||0)*9)*3);thing(()=>{rect(x-d*2,y-12,1,3,I.gold,.7);rect(x-d*2-Math.abs(k),y-14,Math.abs(k)*2+1,3,I.gold,.8)},0,x-8,x+8)}
 if(id=='box'){boxPart(x,y);boxPart(x,y,1)}
 if(id=='feather')thing(()=>{for(const[a,m]of[[-.6,I.teal],[0,I.pink],[.6,I.gold]])for(let i=0;i<11;i++){const q=1.57+a+(o.sway||0),w=i<3?1:i<8?2:1;ell(x+Math.cos(q)*i,y+Math.sin(q)*i,w*.8,w*.8,m,.7)}ell(x,y-1,1.6,1.6,I.gold,.85)},0,x-13,x+13);
 if(id=='wand'){thing(()=>line(x-11,y+11,x+3,y-9,I.wood,.75,2),0,x-14,x+8);line(x+4,y-9,x+8,y-3,I.steel,.7);item('feather',x+8,y-2)}
 if(id=='boop')thing(()=>{ell(x,y-1,5,3,I.pink,.68);ell(x,y+2,2.4,2,I.pink,.6);rect(x-2,y-3,2,1,I.pink,.95)},0,x-9,x+9);
 if(id=='five')thing(()=>{ell(x,y+3,5,4,I.pink,.66);for(const[a,b]of[[-7,-1],[-3,-6],[3,-6],[7,-1]])ell(x+a,y+b,2,2.4,I.pink,.66)},0,x-12,x+12);
 if(id=='spin')art(SPIN,x-8,y-8,I.teal,.45,2);
 if(id=='roll')art(ROLL,x-8,y-7,I.teal,.45,2)}
// where a tray item sits so it looks centered in its square
const LIFT={yarn:6,mouse:7,box:8,whip:5,tube:-6,wand:0};
function tray(off){TRAY[tab].forEach((q,i)=>{const[x,y0]=slot(i),y=y0+off,ok=unlocked(q),out=held&&held.id==q.id||toy&&toy.id==q.id;obj=++uid;rect(x-15,y-15,31,31,ID.ui,(a,b)=>a==0||b==0||a==30||b==30?.05:q==pick?.98:b>27?.6:.8);obj=0;
 if(!ok){say('?',x-1,y-8,ID.ui,.42);art(ART.heart,x-9,y+3,ID.ui,.3);say(String(q.lv+1),x+3,y+4,ID.ui,.05)}else if(!out){if(q.id=='box'){thing(()=>{rect(x-9,y-5,19,13,ID.gold,(a,b)=>b?.48:.66);rect(x-1,y-5,3,13,ID.cream,.62);line(x-9,y-5,x-13,y-2,ID.gold,.55,2);line(x+9,y-5,x+12,y-2,ID.gold,.55,2)},0,x-15,x+15)}else item(q.id,x,y+(LIFT[q.id]||0))}})}
function board(off){const w=G.tall?W-16:Math.min(150,Math.round(W*.42)),ls=wrap(tip(),w-10),r=rank(),p=save.pal,next=RANKS[r+1],h=ls.length?31+ls.length*8:23,x=G.tall?8:5,y=6-Math.round(off);card(x,y,w,h);
 say('WYBIE',x+5,y+5,ID.ui,.05);for(let i=0;i<5;i++)art(ART.heart,x+w-47+i*9,y+4,ID.ui,i<=r?.42:.55);
 say(RANKS[r].name,x+5,y+14,ID.ui,.22);const X=x+w-47;rect(X,y+14,43,5,ID.ui,.05);rect(X+1,y+15,41,3,ID.ui,.55);rect(X+1,y+15,Math.round(41*(next?clamp((p.f-RANKS[r].at)/(next.at-RANKS[r].at)):1)),3,ID.ui,.42);
 if(ls.length)rect(x+5,y+22,w-10,1,ID.ui,.52);ls.forEach((l,i)=>say(l,x+5,y+27+i*8,ID.ui,.12));
 if(tab!='TRICKS'||p.fun){const n=tab=='TREATS'?p.food:p.fun,s=tab=='TREATS'?'HUNGRY':'PLAYFUL',Y=y+h+6;rect(x,Y,wide(s)+38,11,ID.ui,(i,j)=>i==0||j==0||j==10||i==wide(s)+37?.05:.8);say(s,x+4,Y+3,ID.ui,.15);for(let i=0;i<FULL;i++)ell(x+wide(s)+12+i*9,Y+5,2.6,2.6,ID.ui,i<n?.42:.55)}}
function loose(){for(const f of foods){shadow(f.x+1,floor()+3,8,2);item(f.id,f.x,f.y-(f.id=='whip'?0:2),f)}if(toy&&!(toy.id=='box'&&c.act=='inbox')){shadow(toy.x+1,floor()+3,toy.id=='box'?24:9,3);item(toy.id,toy.x,toy.y,{...toy,d:toy.pull?Math.sign(toy.x0-toy.x)||1:Math.sign(toy.vx)||toy.d||1});if(toy.vx)toy.d=Math.sign(toy.vx);if(toy.pull)for(let i=0;i<5;i++)if(i/5<toy.w)rect(toy.x-9+i*4,toy.y-22,3,4,ID.glow,.7)}}
function draw(){drawFront=c.act=='hopin';if(!drawFront)loose();drawWybie();if(drawFront)loose();
 if(held&&held.x!=null){if(held.id=='wand'){const h=held;thing(()=>line(h.x-h.ox,h.y-h.oy,h.x,h.y,ID.wood,.8,3),0,0,W);line(h.x,h.y,h.fx,h.fy,ID.steel,.75);item('feather',h.fx,h.fy,{sway:clamp(-h.vx/200,-.8,.8)})}else item(held.id,held.x,held.y,held)}
 board(0);tray(0);helper();if(pop&&clock-popAt<1.8){const w=wide(pop)+10,x=Math.round(clamp(c.x-w/2,4,W-w-4)),y=floor()-64-Math.min(4,(clock-popAt)*14);rect(x,y,w,13,ID.ui,(i,j)=>i==0||j==0||i==w-1||j==12?.05:.95);say(pop,x+5,y+4,ID.ui,.42)}}
let drawFront=false;
// the little hand: brings something out of the tray, or shows the motion of a trick. A trick just asked about is shown right away
function helper(){if(TOUCH.on||held||foods.length||!sheet.hidden||clock-popAt<2)return;const F=floor(),five=c.act=='five',asked=tab=='TRICKS'&&pick;if(c.act!='sit'&&!five)return;
 const known=knows('wyb:'+(pick?pick.id:tab)),idle=clock-quiet,t=handTime(asked?idle+(known?LATER:SOON)-.4:idle,known);if(t!=null)showHand(five?c.t>.8&&[c.x+c.d*13,F-20+Math.sin(t*12.56)*4]:motion(t,F),t)}
function motion(t,F){const e=sm(t*1.5),i=Math.max(0,TRAY[tab].findIndex(q=>q==pick)),id=TRAY[tab][i].id,[a,b]=slot(i),out=(x,y)=>[mix(a,x,e),mix(b,y,e)];
 if(tab=='TREATS')return save.pal.food<=0?null:id=='fish'||id=='tube'?out(c.x,mouth()[1]+above()):out(inX(c.x+30),F);
 if(tab=='TOYS'){if(!toy)return out(inX(c.x+40),F+4);return toy.id=='mouse'&&!toy.vx?[toy.x+e*34,toy.y-2]:null}
 if(!pick)return[a,b+Math.sin(t*12.56)*4];
 return id=='boop'?[c.x,F-18+Math.sin(t*12.56)*4]:id=='five'?[c.x,mix(F-6,F-40,e)]:id=='spin'?[c.x+Math.cos(t*6.9)*28,F-17+Math.sin(t*6.9)*24]:[c.x+mix(-32,32,e),F-14]}
// the jump between his spot in the room and the counter up close
function fly(){const e=sm(trip.t/trip.dur),back=trip.to!='visit',q=back?1-e:e,A=back?G.sill:from,x=mix(A[0],back?c.x:homeX(),q),y=mix(A[1],floor(),q)-Math.sin(q*3.14)*24,d=(homeX()<A[0])!=back?-1:1;if(q<.06||q>.94)drawCat(x,y,{bed:'none',pose:'sit',eyes:'open'});else catRun(x,y,d,1.2);board((1-q)*90);tray((1-q)*70)}

/* ---------- naps in the cafe, and the sign under the window ---------- */
let napAt=0,nap='loaf',nextNap='',lap=-1,perch=0;
const machineTop=()=>[G.mx+21,G.C-78];
const phase=()=>{const q=clock-napAt,n=Math.floor(q/54);if(n!=lap||nextNap){lap=n;const a=NAPS.filter(unlocked);nap=nextNap||a[Math.random()*a.length|0].id;nextNap=''}return q%54};
const awake=()=>phase()>38;
const spotNow=()=>{const[a,b]=G.sill,[x,y]=machineTop(),e=sm(perch);return[mix(a,x,e),mix(b,y,e)-Math.sin(e*3.14)*18]};
function roomTick(dt){if(wyb.m)return;const want=mode=='home'&&nap=='warm'&&!awake();perch=still?+want:clamp(perch+(want?dt:-dt)*1.3)}
function napPose(id,x,y,cheer,z=true){if(id=='curl'||id=='warm')curlCat(x,y);else if(id=='belly')bellyCat(x,y,still?0:Math.sin(clock*.9)*.8);else if(id=='box')boxCat(x,y,'shut',{});else return false;if(cheer)hearts(x,y-26);else if(z)snore(x-2,y-(id=='box'?34:24));return true}
// draws him if he is having one of the naps he learned. Says false when the usual loaf or sitting up will do
function room(cheer){if(trip&&(trip.from=='visit'||trip.to=='visit')){emptyBed();return true}if(perch>0){emptyBed();const[x,y]=spotNow();if(perch>=1)napPose('warm',x,y,cheer);else catRun(x,y,G.sill[0]>machineTop()[0]==(mode=='home'&&nap=='warm'&&!awake())?-1:1,1.2);if(love>.1)nameTag(x,y+3);return true}
 if(mode!='home'||awake()||nap=='loaf'||nap=='warm')return false;const[x,y]=G.sill,up=nap=='box'||decor.bed=='none'?0:deepBed(decor.bed)?6:2;if(nap!='box')catBed(x,y,decor.bed);napPose(nap,x,y-up,cheer);if(nap!='box'&&deepBed(decor.bed))catBed(x,y,decor.bed,1);if(love>.1)nameTag(x,y+3);return true}
const emptyBed=()=>{const[x,y]=G.sill;catBed(x,y,decor.bed)};
const signAt=()=>[G.win[0]+G.win[2]-17,G.win[1]+G.win[3]+12];
function sign(){const[x,y]=signAt(),w=43;for(const a of[-14,14])rect(x+a,y-3,1,4,ID.choc,.3);thing(()=>slab(x-21,y,w,13,ID.wood,.72),0,x-24,x+25);art(ART.paw,x-18,y+3,ID.cream,.9);say('PLAY',x-6,y+4,ID.cream,.95)}
const onSign=(x,y)=>{const[a,b]=signAt();return Math.abs(x-a)<25&&y>b-5&&y<b+19};
return{open,down,move,up,key,tick,draw,fly,drink,tidyPal,navButtons,line:lineY,room,roomTick,awake,spot:spotNow,sign,onSign,get rank(){return rank()},get state(){return{c,toy,foods,held,tab,note,pop}}}})();
const wybSpot=()=>Visit.spot();
