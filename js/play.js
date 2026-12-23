/* PLAY: the hands-on part. Every step has:
   start() its fresh state g, how() the instruction, down/move/up for the finger, tick() for time passing,
   back()/front() to draw its props behind and in front of the cup, pose() for where the cup stands,
   hint() for the little hand, and auto() which plays the step for the space bar. */
const cv=$('c'),ctx=cv.getContext('2d'),nav=$('nav'),sheet=$('sheet');
let img,buf,k=2,mode='home',cur=null,D=newDrink(),pop=null,love=0,doneAt=0,starsShown=0,tick=0;
const strokeLine=(...a)=>line(...a);
const TOUCH={on:false,x:0,y:0,sx:0,sy:0,vx:0,vy:0,grab:null,id:null};
// o.r = the recipe itself, for drinks the player came up with
const drinkOf=o=>o.r||DRINKS.find(d=>d.id==o.id)||save.own.find(d=>d.id==o.id)||DRINKS[0];
const stepsFor=d=>['grind','tamp',d.syrup&&'syrup','shot',d.ice&&'ice',d.hot&&d.fill!='WATER'&&'steam','fill',d.whip&&'whip',d.top&&'top',d.art&&'art'].filter(Boolean);
const hit=(x,y,X,Y,r)=>Math.hypot(x-X,y-Y)<r;
const go=(a,b,k)=>a+(b-a)*k;
const hum=(k,on)=>on?Sound.start(k):Sound.stop(k);
let auto=false;

/* ---------- where things stand ---------- */
const spotBench=()=>{const t=G.tall,z=t?1:.8,cx=Math.round(W*(t?.56:.62)),y=t?Math.round(Math.min(H*.7,H-96)):Math.round(H*.7);return{z,cx,y,lock:[cx,y-14*z],b:Math.round(y-46*z),rest:[cx-46*z,y+12*z],crank:[cx,Math.round(y-46*z)-58*z],tamp:[cx-62*z,y+16*z]}};
const spotSyrup=()=>{const t=G.tall,z=1.45,gap=Math.min(52,W*.25),m=t?W-gap-18:W*.72,b=t?Math.round(Math.min(H*.76,H-72)):H-40;return{z,b,xs:[-1,0,1].map(i=>Math.round(m+i*gap)),nz:-12*z,h:60*z-13}};
// how far down the QUIT button reaches. On short screens the glass shrinks a little to keep the machine's lever below it
const underQuit=()=>Math.ceil((Math.min(innerWidth,innerHeight)>600?78:64)/unit);
const spotShot=()=>{const t=G.tall,z=t?1:.78,cx=Math.round(W*(t?.55:.62)),b=t?Math.round(Math.min(H*.79,H-76)):H-38,tall=Math.min(H*.28,116,Math.max(66,b-126)),h=t?(D.hot?tall:Math.min(tall,Math.max(54,b-104-underQuit()))):Math.min(H*.38,b-110*z-2),top=b-(D.hot?h*.62:h);return{z,cx,b,h,hb:Math.round(top-12*z),rest:t?[Math.max(26,cx-72),b-16]:[cx+66,b-14]}};
const spotSteam=()=>{const t=G.tall,q=t?2.5:2,cx=Math.round(W*(t?.52:.62)),b=t?Math.round(Math.min(H*.78,H-86)):H-38;return{q,cx,b,top:b-26*q,tip:b-32*q}};
// where the cup stands for cream and sprinkles: a mug, or the glass for iced drinks
const spotMug=()=>{if(!D.hot){const t=G.tall,b=t?Math.round(Math.min(H*.78,H-74)):H-36,h=Math.round(t?Math.min(H*.34,W*.78):H*.37);return{x:Math.round(W*(t?.5:.6)),b,h,R:h*.28,top:b-h}}const t=G.tall,b=t?Math.round(Math.min(H*.78,H-74)):H-36,h=t?W*.78:H*.55,x=Math.round(W*(t?.5:.6))-8;return{x,b,h,R:h*.62*.56,top:b-h*.62}};
const cupRim=()=>{const h=D.hot?78*.62:G.ch;return{x:G.cup,top:G.base-h,R:D.hot?h*.56:h*.28}};

/* ---------- the steps. zone = the perfect range, soft = how quickly points fall off outside it ---------- */
const STEPS={
 grind:{view:'near',row:()=>'GRIND 18 G',how:(o,g)=>g.lock?'TURN THE CRANK IN CIRCLES. STOP AT 18 GRAMS':'DRAG THE FILTER UP INTO THE GRINDER',max:26,zone:[17.2,18.9],soft:7,unit:'G',now:'THAT IS 18 GRAMS! LET GO',over:'TOO MUCH COFFEE.',low:'LESS THAN 18 GRAMS OF COFFEE TASTES THIN.',high:'TOO MUCH COFFEE MAKES A HARSH SHOT.',
  start(){const p=spotBench();return{lock:0,x:p.rest[0],y:p.rest[1],a:-.8,busy:0,n:0}},
  down(g,x,y){const p=spotBench();if(!g.lock)return hit(x,y,g.x+12*p.z,g.y+8*p.z,46*p.z)&&'filter';if(hit(x,y,...p.crank,54*p.z)){g.last=Math.atan2(y-p.crank[1],x-p.crank[0]);return'crank'}},
  move(g,x,y,w){const p=spotBench();if(w=='filter'){g.x+=x-TOUCH.px;g.y+=y-TOUCH.py;if(hit(g.x,g.y,...p.lock,15*p.z)){g.lock=1;[g.x,g.y]=p.lock;Sound.clunk();TOUCH.grab=null;fresh()}}
   else{if(hit(x,y,...p.crank,4))return;const a=Math.atan2(y-p.crank[1],x-p.crank[0]);let d=a-g.last;d-=Math.round(d/6.2832)*6.2832;g.last=a;this.turn(g,d)}},
  turn(g,d){g.a+=d;const m=Math.abs(d);set(Math.min(this.max,val()+m/6.2832*3.1));g.busy=.16;g.n+=m;if(g.n>.55){g.n=0;Sound.crunch()}},
  up(g,w){if(w=='crank')judge()},tick(g,dt){g.busy=Math.max(0,g.busy-dt);if(!g.lock&&!TOUCH.grab){const p=spotBench();g.x=go(g.x,p.rest[0],dt*9);g.y=go(g.y,p.rest[1],dt*9)}},
  auto(g,dt){const p=spotBench();if(!g.lock){g.lock=1;[g.x,g.y]=p.lock;Sound.clunk()}this.turn(g,dt*9)},
  hint(g,t){const p=spotBench();return g.lock?[p.crank[0]+Math.cos(t*6.28-.8)*23*p.z,p.crank[1]+Math.sin(t*6.28-.8)*23*p.z]:[mix(p.rest[0],p.lock[0],sm(t*1.4)),mix(p.rest[1],p.lock[1],sm(t*1.4))+8]},
  back(g,x,y){const p=spotBench();if(!y)grinderStand(p.cx+x,p.b,p.z,Math.round(p.y+24*p.z));grinder(p.cx+x,p.b+y,p.z,g.a,g.busy>0);if(g.busy>0)for(let i=0;i<30;i++){const t=(hash(i,1)+clock*2.6)%1;put(p.cx+x+(hash(i,tick)-.5)*(4+t*12)*p.z,p.b+y+t*24*p.z,ID.choc,.4+hash(i,9)*.45)}},
  filter:g=>[g.x,g.y,(cur&&cur.v.grind)||0,0]},
 tamp:{view:'near',once:1,row:()=>'TAMP 30 LB',how:(o,g)=>g.on?'PUSH DOWN. LET GO AT 30 POUNDS':'PICK UP THE TAMPER AND SET IT ON THE COFFEE',max:60,zone:[26,34],soft:26,unit:'LB',now:'30 POUNDS! LET GO',over:'PRESSED TOO HARD.',under:'NOT PRESSED ENOUGH.',low:'PRESS HARDER, OR WATER RUSHES THROUGH THE COFFEE.',high:'PRESSED TOO HARD, SO WATER STRUGGLES TO GET THROUGH.',
  start(){const p=spotBench();return{on:0,x:p.tamp[0],y:p.tamp[1],k:0}},
  down(g,x,y){const p=spotBench();if(!cur.locked&&Math.abs(x-g.x)<30*p.z&&y>g.y-60*p.z&&y<g.y+14*p.z){g.hx=g.x;g.hy=g.y;return'tamper'}},
  move(g,x,y){const p=spotBench();g.hx+=x-TOUCH.px;g.hy+=y-TOUCH.py;const over=Math.abs(g.hx-p.cx)<17*p.z&&g.hy>p.y-26*p.z,was=g.on;g.on=over?1:0;if(over){g.x=p.cx;const f=g.hy-(p.y-4*p.z);set(clamp(f/(H*.16)*45,0,60));g.y=f<0?g.hy:p.y-4*p.z+val()/60*8*p.z;if(!was){Sound.tap();fresh()}}else{g.x=g.hx;g.y=g.hy;set(0)}},
  up(g){if(g.on&&val()>3){cur.locked=true;Sound.thunk();g.k=1;judge()}else{set(0);g.on=0}},
  tick(g,dt){g.k=Math.max(0,g.k-dt*3);if(!TOUCH.grab&&!auto&&(!g.on||cur.locked)){const p=spotBench();if(cur.locked&&g.k>0)return;g.x=go(g.x,p.tamp[0],dt*7);g.y=go(g.y,p.tamp[1],dt*7)}},
  auto(g,dt){if(cur.locked)return;const p=spotBench();g.on=1;set(Math.min(60,val()+dt*16));g.x=p.cx;g.y=p.y-4*p.z+val()/60*8*p.z},
  hint(g,t){const p=spotBench();if(g.on)return null;const a=sm(t*2.2),b=sm(t*2.6-1.5);return[mix(p.tamp[0],p.cx,a),mix(p.tamp[1]-36*p.z,p.y-50*p.z,a)-Math.sin(a*3.14)*16+b*26]},
  back(){},front(g,x,y){const p=spotBench();if(!g.on&&g.y>p.y+8*p.z)shadow(g.x+x+4,g.y+3+y,Math.round(27*p.z),4);tamper(g.x+x,g.y+y,p.z);if(g.on&&val()>1){const v=val();for(const s of[-1,1])for(let i=0;i<3;i++)if(v>i*14+6)line(p.cx+s*(37+i*6)*p.z+x,p.y-8*p.z,p.cx+s*(37+i*6)*p.z+x,p.y+2*p.z,ID.glow,.75)}},
  filter:()=>{const p=spotBench();return[p.cx,p.y,cur?.v.grind||0,cur?.v.tamp||0]}},
 syrup:{view:'near',count:1,row:o=>o.p+(o.p>1?' PUMPS ':' PUMP ')+drinkOf(o).syrup,how:o=>'SLIDE THE CUP UNDER '+drinkOf(o).syrup+', THEN PUSH THE PUMP DOWN '+(o.p>1?o.p+' TIMES':'ONCE'),want:o=>o.p,now:'THAT IS ALL THE SYRUP',over:'TOO MANY PUMPS.',low:'IT NEEDED MORE SYRUP.',high:'THAT WAS EXTRA SWEET.',
  // the cup starts beside the bottles, so it never hides a label
  side(){const p=spotSyrup(),w=p.h*(D.hot?.35:.28);return Math.round(Math.max(w+2,p.xs[0]-11*p.z-w+4))},
  start(){return{x:this.side(),press:[0,0,0],armed:1,sq:-9,si:0,spl:[]}},
  down(g,x,y){const p=spotSyrup();for(let i=0;i<3;i++)if(Math.abs(x-p.xs[i]+4*p.z)<17*p.z&&y>p.b-74*p.z&&y<p.b-42*p.z){g.y0=y;return'pump'+i}if(Math.abs(x-g.x)<26&&y>p.b-p.h-8&&y<p.b+16)return'cup'},
  move(g,x,y,w){const p=spotSyrup();if(w=='cup'){g.x=clamp(g.x+x-TOUCH.px,Math.min(this.side(),p.xs[0]+p.nz-6),p.xs[2]+p.nz+6);return}const i=+w[4],v=clamp((y-g.y0)/11);g.press[i]=v;if(v>.88&&g.armed){g.armed=0;this.squirt(g,i)}if(v<.4)g.armed=1},
  squirt(g,i){const p=spotSyrup(),n=p.xs[i]+p.nz;g.sq=clock;g.si=i;if(Math.abs(g.x-n)<(D.hot?17:13)){if(val()>=6)return;Sound.pump();cur.n[i]++;D.p=val()+1;D.syr=cur.kinds[cur.n.indexOf(Math.max(...cur.n))];set(D.p);count()}else{Sound.plop();g.spl.push([n,i]);react('wow');say_('OOPS! WHERE IS THE CUP?')}},
  up(g){g.armed=1;const p=spotSyrup(),n=p.xs.map(x=>x+p.nz),i=n.map(a=>Math.abs(a-g.x)).indexOf(Math.min(...n.map(a=>Math.abs(a-g.x))));if(Math.abs(n[i]-g.x)<16&&TOUCH.was=='cup'){g.to=n[i];Sound.tap()}},
  tick(g,dt){for(let i=0;i<3;i++)if(TOUCH.grab!='pump'+i)g.press[i]=Math.max(0,g.press[i]-dt*7);if(g.to!=null&&TOUCH.grab!='cup'){g.x=go(g.x,g.to,Math.min(1,dt*14));if(Math.abs(g.x-g.to)<.5){g.x=g.to;g.to=null}}},
  auto(g,dt){const p=spotSyrup(),i=cur.kinds.indexOf(drinkOf(cur.o).syrup);g.x=p.xs[i]+p.nz;g.t=(g.t||0)+dt;if(g.t>.5&&val()<cur.o.p){g.t=0;g.press[i]=1;this.squirt(g,i)}},
  hint(g,t){const p=spotSyrup(),i=cur.kinds.indexOf(drinkOf(cur.o).syrup),n=p.xs[i]+p.nz;if(Math.abs(g.x-n)>13)return[mix(g.x,n,sm(t*1.5)),p.b-p.h*.4];return[p.xs[i]-4*p.z,p.b-62*p.z+sm(Math.sin(t*12.56)*.5+.5)*10]},
  pose(g){const p=spotSyrup();return{x:g.x,b:p.b+5,h:p.h,o:{handle:false}}},
  back(g,x,y){const p=spotSyrup();cur.kinds.forEach((k,i)=>{shadow(p.xs[i]+x,p.b,Math.round(15*p.z),4);bottle(p.xs[i]+x,p.b+y,k,p.z,g.press[i])});for(const[X,i]of g.spl)ell(X+x,p.b+7,8,2.4,ID[SYRUPS[cur.kinds[i]].m],.55);shadow(g.x+x,p.b+7,24,4)},
  front(g,x,y,r){const p=spotSyrup(),a=clock-g.sq;if(a<.34){const m=ID[SYRUPS[cur.kinds[g.si]].m],n=p.xs[g.si]+p.nz+x,over=Math.abs(g.x-p.xs[g.si]-p.nz)<17,y0=p.b-56*p.z+3,y1=over&&r?r.sy:p.b+7;rect(n-1,y0+Math.max(0,a-.2)*400,3,Math.max(1,(y1-y0)*Math.min(1,a*7)-Math.max(0,a-.2)*400),m,.62)}}},
 shot:{view:'near',once:1,row:()=>'SHOT 25-30 S',how:(o,g)=>g.st==0?'LIFT THE FILTER INTO THE MACHINE':g.st==1?'SWING THE HANDLE TO THE RIGHT TO LOCK IT':g.lev>.5?'LIFT THE LEVER BETWEEN 25 AND 30':'PULL THE LEVER DOWN TO BREW',max:45,zone:[24.6,30.4],soft:18,unit:'S',now:'LIFT THE LEVER NOW!',over:'THE SHOT RAN TOO LONG.',under:'THE SHOT STOPPED EARLY.',low:'STOPPED EARLY, SO THE SHOT IS SOUR.',high:'RAN LONG, SO THE SHOT IS BITTER.',
  start(){const p=spotShot();return{st:0,x:p.rest[0],y:p.rest[1],q:0,lev:0,run:0}},
  mount(){const p=spotShot();return[p.cx,p.hb-18*p.z]},
  down(g,x,y){const p=spotShot(),m=this.mount();if(cur.locked)return;if(g.st==0)return hit(x,y,g.x,g.y+8,36)&&'filter';if(g.st==1){g.q0=g.q;return hit(x,y,m[0],m[1]+12*p.z,60*p.z)&&'swing'}const l=leverAt(p.cx,p.hb,p.z,g.lev);if(hit(x,y,l[2],l[3],26)||hit(x,y,l[0]+8,l[1],24)){g.l0=g.lev;return'lever'}},
  move(g,x,y,w){const p=spotShot(),m=this.mount();if(w=='filter'){g.x+=x-TOUCH.px;g.y+=y-TOUCH.py;if(hit(g.x,g.y,...m,17)){g.st=1;[g.x,g.y]=m;Sound.tap();TOUCH.grab=null;fresh()}}
   if(w=='swing'){g.q=clamp(g.q0+(x-TOUCH.sx)/(48*p.z));if(g.q>=1){g.st=2;Sound.clunk();TOUCH.grab=null;fresh()}}
   if(w=='lever'){g.lev=clamp(g.l0+(y-TOUCH.sy)/(34*p.z));this.flip(g)}},
  flip(g){if(!g.run&&g.lev>.6){g.run=1;Sound.clunk();fresh()}else if(g.run&&g.lev<.4)this.halt(g)},
  halt(g){g.run=0;cur.locked=true;Sound.clunk();if(TOUCH.grab)TOUCH.grab=null;judge()},
  up(g,w){if(w=='swing'&&g.st==1&&g.q<.15)g.q=0},
  tick(g,dt){const p=spotShot();if(g.st==0&&!TOUCH.grab){g.x=go(g.x,p.rest[0],dt*9);g.y=go(g.y,p.rest[1],dt*9)}if(TOUCH.grab!='lever'){g.lev=go(g.lev,g.run?1:0,Math.min(1,dt*12))}hum('shot',!!g.run);if(g.run){set(Math.min(this.max,val()+dt*4));D.shot=clamp((val()-2)/25);if(val()>=this.max)this.halt(g)}},
  auto(g,dt){if(cur.locked)return;if(g.st<2){g.st=2;g.q=1;[g.x,g.y]=this.mount();Sound.clunk()}if(!g.run){g.lev=1;this.flip(g)}},autoUp(g){if(g.run){g.lev=0;this.halt(g)}},
  hint(g,t){const p=spotShot(),m=this.mount(),e=sm(t*1.5);if(g.st==0)return[mix(p.rest[0],m[0],e),mix(p.rest[1],m[1],e)+8];if(g.st==1)return[m[0]+mix(-40,16,e)*p.z,m[1]+16*p.z];if(g.run&&val()<20)return null;const l=leverAt(p.cx,p.hb,p.z,g.run?1-e:e);return[l[2],l[3]]},
  pose(){const p=spotShot();return{x:p.cx,b:p.b,h:p.h}},
  back(g,x,y){const p=spotShot();machineBack(p.cx+x,p.hb,p.z,p.b)},
  front(g,x,y,r){const p=spotShot(),m=this.mount(),v=val();groupHead(p.cx+x,p.hb+y,p.z,g.lev,g.run?.72+Math.sin(clock*20)*.02:clamp(g.lev*.3));if(g.st==0)shadow(g.x+x,Math.max(g.y+20,p.b),20,3);filterUp(g.x+x,g.y+y,p.z*(g.st?1:1),g.st==0?.9:mix(-1.25,.45,g.q));
   if(v>2&&(g.run||clock-cur.touch<.5)&&r){const pale=.3+clamp((v-14)/26)*.5,thin=g.run?1:0;for(const s of[-1,1]){const X=p.cx+x+s*7*p.z,Y=m[1]+20*p.z;for(let j=Y;j<r.sy;j++){if(!thin&&hash(j,tick)>.3)continue;put(X+(still?0:Math.sin(j*.3-clock*16+s)*.5),j,ID.liquid,pale);if(v>7&&thin)put(X+1,j,ID.liquid,pale-.12)}}}}},
 ice:{view:'room',count:1,row:o=>o.ice+' ICE CUBES',how:o=>'TOSS '+o.ice+' ICE CUBES INTO THE CUP',want:o=>o.ice,now:'THAT IS ALL THE ICE',over:'TOO MUCH ICE.',low:'A LITTLE MORE ICE KEEPS IT COLD.',high:'EXTRA ICE LEAVES LESS ROOM FOR THE DRINK.',
  start:()=>({held:null,fly:[]}),at:()=>[G.jug[0]+12,G.jug[1]],
  down(g,x,y){const[bx,by]=this.at();if(hit(x,y,bx,by-18,30)){g.held=[x,y];Sound.tap();return'cube'}},move(g,x,y){g.held=[x,y]},
  up(g){if(!g.held)return;const[x,y]=g.held,r=cupRim();g.held=null;if(Math.abs(x-r.x)<r.R&&y>=r.top-2&&y<G.base){this.land(g);return}let vx=clamp(TOUCH.vx,-260,200),vy=clamp(TOUCH.vy,-300,220);const fall=r.top-y;if(fall<0&&vy<-60&&vx*(r.x-x)>0)vy=Math.min(vy,-Math.sqrt(1040*(18-fall)));const up=vy*vy+1040*fall; // a kind hand: a throw that would nearly land is nudged so it does
   if(up>0){const t=(Math.sqrt(up)-vy)/520,aim=(r.x-x)/Math.max(.05,t);if(Math.abs(x-r.x)<r.R*1.4)vx=aim;else if(vx*aim>0&&vx/aim>.55)vx=aim}g.fly.push({x,y,vx,vy,r:0,n:0,t:0})},
  land(){if(val()>=9)return;D.ice.push(.12);set(val()+1);setTimeout(Sound.clink,90);count()},
  tick(g,dt){const r=cupRim();for(let s=0;s<3;s++)for(const f of g.fly){const h=dt/3,y=f.y;f.vy+=520*h;f.x+=f.vx*h;f.y+=f.vy*h;f.r+=f.vx*h*.06;f.t+=h;if(f.vy>0&&y<r.top&&f.y>=r.top&&Math.abs(f.x-r.x)<r.R+1){f.t=9;this.land(g)}
    else if(f.vy>0&&f.y>G.base+3&&f.t<9){f.y=G.base+3;f.vy*=-.38;f.vx*=.6;if(f.n++<2)Sound.tap();if(f.n==2&&wybIce(f))f.t=9;if(f.n==1)say_('MISSED! TRY AGAIN')}}g.fly=g.fly.filter(f=>f.t<2.2&&f.x>-20&&f.x<W+20)},
  auto(g,dt){g.t=(g.t||0)+dt;if(g.t>.3&&val()<cur.o.ice){g.t=0;this.land(g)}},
  hint(g,t){const[bx,by]=this.at(),r=cupRim(),e=sm(t*1.5);return[mix(bx,r.x+6,e),mix(by-20,r.top-12,e)-Math.sin(e*3.14)*24]},
  pose:()=>roomCup(),back(g,x,y){const[bx,by]=this.at();shadow(G.cup+2+x,G.base+2,27,5);bucket(bx+x,by)},
  front(g,x){for(const f of g.fly)if(f.t<1.6||tick%2)iceCube(f.x+x,f.y,f.r);if(g.held)iceCube(g.held[0],g.held[1],.2)}},
 steam:{view:'near',row:()=>'STEAM 145 F',how:()=>cur.foam<.55?'LIFT THE JUG. KEEP THE TIP JUST UNDER THE MILK FOR FOAM':'NICE FOAM! LIFT HIGHER TO HEAT, THEN DROP IT AT 145',from:40,max:190,zone:[139,152],soft:55,unit:'F',now:'145! LOWER THE JUG NOW',over:'TOO HOT! THE MILK IS BURNT.',low:'COOL MILK MAKES A FLAT, THIN FOAM.',high:'OVER 150 DEGREES MILK STARTS TO TASTE BURNT.',
  start(){cur.foam=cur.foam||0;return{l:0,d:-1}},down(g,x,y){const p=spotSteam();if(Math.abs(x-p.cx-4*p.q)<26*p.q&&y>p.top-g.l-14&&y<p.b-g.l+18){g.l0=g.l;return'jug'}},
  move(g,x,y){const p=spotSteam();g.want=clamp(g.l0-(y-TOUCH.sy),0,28*p.q)},up(g){g.want=0;if(val()>this.from+3)judge()},
  tick(g,dt){const p=spotSteam();if(!TOUCH.grab&&!auto)g.want=0;g.l=go(g.l,g.want||0,Math.min(1,dt*14));const f=cur.foam;g.d=(p.tip-(p.top-g.l+(10-f*6)*p.q))/p.q;const inside=g.d>0,deep=g.d>4.8;hum('steam',inside);if(!inside)return;Sound.bend('steam',deep?900+val()*5:3300);set(Math.min(this.max,(val()||this.from)+dt*(deep?19:8)));if(!deep)cur.foam=Math.min(1,f+dt*.19);D.good=val()>=125&&val()<=165&&cur.foam>.4?1:0},
  auto(g){const p=spotSteam();g.want=(16+(cur.foam<.6?2.6-cur.foam*6:8))*p.q},autoUp(g){g.want=0;judge()},
  hint(g,t){const p=spotSteam();return[p.cx+22*p.q,p.top+16*p.q-sm(t*1.4)*18*p.q]},
  back(g,x,y){const p=spotSteam(),q=p.q,T=p.top-g.l,X=p.cx+x,s=T+(10-cur.foam*6)*q,I=ID;shadow(X+6,p.b,Math.round(40-g.l*.2),6);jug(Math.round(X-14*q),Math.round(T),0,q);
   for(let j=3*q;j<24*q;j++){const w=(8+j/q*.05)*q;for(let i=-w;i<=w;i++){const Y=T+j,e=Math.abs(i)>w-1.5||j<3*q+1.5||j>24*q-2;if(e)put(X+i,Y,I.steel,.42);else if(Y<s)put(X+i,Y,I.steel,.2);else{const d=(Y-s)/q,fo=cur.foam*7;put(X+i,Y,I.cream,d<fo?.98-(hash(i+90,(j|0)+(g.d>0?tick>>1:0))>.72?.2:0):.8-clamp((val()-158)/32)*.24-(i/w)**2*.2+(g.d>0?(noise(i/6+clock*3,j/6-clock*4)-.5)*.16:0))}}}},
  front(g,x,y){const p=spotSteam(),q=p.q,X=p.cx+x,I=ID,wd=Math.round(3*q/2);const line=(a,b,c,d,m,s)=>{for(let i=-1;i<wd;i++)for(const o of[0,1])strokeLine(a+i,b+o,c+i,d+o,m,s-(i>wd/2?.3:0)+(i<0?-.15:0))};thing(()=>{line(X+26*q,-2+y,X+10*q,p.tip-22*q+y,I.steel,.7,wd);line(X+10*q,p.tip-22*q+y,X+1*q,p.tip+y,I.steel,.88,wd);rect(X,p.tip-2+y,wd+2,4,I.steel,.95)},0,X-4,X+32*q);
   const on=g.d>0;if(!still&&(on||val()>90))for(let i=0;i<60;i++){const a=(i/60+clock*(on?.5:.16))%1;if(hash(i,2)>a*.9)lighten(X+Math.sin(a*6+i*2.4)*(6+a*26),p.top-g.l-4-a*60*(q/2.5),.3*(1-a),I.wall)}}},
 fill:{view:'room',row:o=>drinkOf(o).art?'MILK 2/3 FULL':drinkOf(o).fill+' TO LINE',how:o=>drinkOf(o).art?'POUR MILK, BUT LEAVE ROOM ON TOP FOR ART':'PULL THE JUG OVER THE CUP TO POUR',max:1,get zone(){return D.art!=null?[.62,.71]:[.85,.91]},soft:.4,get now(){return D.art!=null?'ROOM LEFT FOR ART! LET GO':'AT THE LINE! LET GO'},over:'OVER THE LINE.',get low(){return D.art!=null?'FILL TWO THIRDS BEFORE STARTING THE ART.':'THERE WAS ROOM FOR MORE IN THE CUP.'},get high(){return D.art!=null?'LEAVE MORE ROOM ON TOP FOR THE ART.':'A LITTLE TOO FULL. MIND THE SPILLS!'},
  start(){return{x:G.jug[0]-1,y:G.jug[1]-26,a:0,f:0}},down(g,x,y){if(x>g.x-14&&x<g.x+44&&y>g.y-22&&y<g.y+40){g.ox=g.x-x;g.oy=g.y-y;return'jug'}},move(){},up(){if(D.milk>.02)judge()},
  tick(g,dt){const r=cupRim(),on=TOUCH.grab=='jug'||auto;let x=G.jug[0]-1,y=G.jug[1]-26,a=0;if(on){x=auto?r.x+2:Math.max(r.x-5,TOUCH.x+g.ox);y=auto?0:TOUCH.y+g.oy;if(x<r.x+r.R+18){y=Math.min(y,r.top-9);if(x<r.x+r.R+4)y=Math.max(y,r.top-34)}a=clamp((r.x+r.R+6-x)/(r.R+8))}
   const q=Math.min(1,dt*13);g.x=go(g.x,x,q);g.y=go(g.y,y,q);g.a=go(g.a,g.y<r.top+4?a:0,Math.min(1,dt*10));g.f=g.y<r.top&&Math.abs(g.x-r.x)<r.R-1?clamp((g.a-.3)/.65)**1.4:0;hum('pour',g.f>.02);if(g.f>0){D.milk=Math.min(1,D.milk+dt*.3*g.f);set(level(D));Sound.bend('pour',420+level(D)*900+g.f*200)}},
  auto(){},autoUp(){if(D.milk>.02)judge()},hint(g,t){const r=cupRim(),e=sm(t*1.5);return[mix(G.jug[0]+14,r.x+16,e),mix(G.jug[1]-10,r.top-14,sm(e*1.6))]},
  pose:()=>roomCup({line:true}),back(g,x){shadow(G.cup+2+x,G.base+2,27,5);if(g.y>G.jug[1]-34)shadow(G.jug[0]+14+x,G.jug[1],17,4)},
  front(g,x,y,r){if(g.f>.02&&r){obj=++uid;const m=D.fill=='WATER'?ID.sky:ID.cream,w=1+Math.round(g.f*3);for(let j=g.y+3;j<r.sy+2;j++)rect(g.x+x+1+(still?0:Math.round(Math.sin(j*.22-clock*14)*.45)),j,w,1,m,a=>a==0?1:a==1?.92:.7);for(let i=0;i<g.f*7;i++)put(g.x+x+2+(hash(i,tick)-.5)*13,r.sy-hash(i,tick+3)*5,m,.95);obj=0}jug(g.x+x,g.y+y,g.a*1.08)}},
 whip:{view:'near',row:()=>'WHIPPED CREAM',how:()=>'MOVE IN CIRCLES OVER THE '+(D.hot?'MUG':'GLASS')+' TO SWIRL THE CREAM',max:1.3,zone:[.72,1],soft:.7,now:'LOOKS GREAT! LET GO',over:'THAT IS A LOT OF CREAM.',low:'IT COULD USE A TALLER SWIRL.',high:'THAT IS A LOT OF WHIPPED CREAM!',
  start(){const p=spotMug();return{x:p.x+18,y:p.top-26,f:0}},down(g,x,y){return y<spotMug().b&&'can'},move(g,x,y){const p=spotMug(),d=Math.hypot(x-TOUCH.px,y-TOUCH.py);if(Math.abs(x-p.x)<p.R+12&&d>.3){D.whip=Math.min(this.max,D.whip+Math.min(d,14)*.0017);set(D.whip);g.f=.14}},up(){if(D.whip>.03)judge()},
  tick(g,dt){const p=spotMug(),pile=p.top-D.whip*p.R*1.05-6;g.f=Math.max(0,g.f-dt);hum('whip',g.f>0);const on=TOUCH.grab=='can';g.x=go(g.x,on?clamp(TOUCH.x,p.x-p.R,p.x+p.R):auto?p.x+Math.cos(clock*7)*p.R*.5:p.x+18,Math.min(1,dt*16));g.y=go(g.y,on||auto?pile:pile-14,Math.min(1,dt*12))},
  auto(g,dt){D.whip=Math.min(this.max,D.whip+dt*.3);set(D.whip);g.f=.14},autoUp(){judge()},hint(g,t){const p=spotMug();return[p.x+Math.cos(t*12.56)*18,p.top-24+Math.sin(t*12.56)*9]},
  pose(){const p=spotMug();return{x:p.x,b:p.b,h:p.h}},back(g,x){const p=spotMug();shadow(p.x+4+x,p.b+3,Math.round(p.h*.3),6)},
  front(g,x,y){const X=g.x+x,Y=g.y+y;if(g.f>0){const p=spotMug();rect(X-2,Y,5,Math.max(3,p.top-D.whip*p.R*.8-Y),ID.cream,.92)}thing(()=>{cyl(X,Y-36,10,28,ID.steel,.7);rect(X-10,Y-24,21,9,ID.pink,.6);cyl(X,Y-9,6,8,ID.pink,.65,3)},0,X-14,X+14)}},
 top:{view:'near',count:1,row:o=>drinkOf(o).top+' X3',how:o=>'SHAKE THE '+drinkOf(o).top+' UP AND DOWN 3 TIMES',want:()=>3,now:'THAT IS ENOUGH',over:'TOO MANY SHAKES.',low:'A FEW MORE SHAKES NEXT TIME.',high:'THAT WAS PLENTY OF TOPPING.',
  start(){const p=spotMug();return{x:p.x+16,y:0,off:0,dn:0,sh:-9}},rest(){const p=spotMug();return p.top-D.whip*p.R*1.05-24},
  down(g,x,y){g.dn=0;return y<spotMug().b&&'shaker'},move(g,x,y){const d=y-TOUCH.py;if(d>0)g.dn+=d;else if(d<-.4){if(g.dn>7)this.shake(g);g.dn=0}},up(g){if(g.dn>7)this.shake(g);g.dn=0},
  shake(g){if(val()>=6)return;const p=spotMug();if(Math.abs(g.x-p.x)>p.R+4){say_('OVER THE '+(D.hot?'MUG!':'GLASS!'));return}D.dust=val()+1;set(D.dust);g.sh=clock;g.shx=g.x;Sound.shake();count()},
  tick(g,dt){const p=spotMug(),on=TOUCH.grab=='shaker';g.x=go(g.x,on?TOUCH.x:p.x+16,Math.min(1,dt*18));g.off=go(g.off,on?clamp(TOUCH.y-TOUCH.sy,-34,12):0,Math.min(1,dt*20))},
  auto(g,dt){g.t=(g.t||0)+dt;g.x=spotMug().x;if(g.t>.4&&val()<3){g.t=0;this.shake(g)}},hint(g,t){const p=spotMug();return[p.x+16,this.rest()-14+Math.sin(t*18.8)*9]},
  pose(){const p=spotMug();return{x:p.x,b:p.b,h:p.h}},back(g,x){const p=spotMug();shadow(p.x+4+x,p.b+3,Math.round(p.h*.3),6)},
  front(g,x,y){const X=g.x+x,Y=this.rest()+g.off+y,m=D.top=='CINNAMON'?ID.amber:ID.choc,s=clock-g.sh,p=spotMug(),pile=p.top-D.whip*p.R*.7;thing(()=>{cyl(X,Y-24,11,22,m,.7);rect(X-8,Y-17,17,8,ID.cream,.85);cyl(X,Y-3,12,6,ID.steel,.78)},0,X-16,X+16);if(s<.7)for(let i=0;i<26;i++){const t=s/.7*(.6+hash(i,2)*.6);if(t<1)put(g.shx+x+(hash(i,3)-.5)*(20+t*24),Y+5+t*(pile-Y),m,.62)}}}};
/* ---------- latte art. A tap starts the milk right there, just above the finger. It never has to be dragged in from outside the cup ---------- */
const spotArt=()=>{const t=G.tall,room=t?[H>320?88:50,H-Math.ceil((Math.min(innerWidth,innerHeight)>600?82:66)/unit)-50]:[12,H-8],R=Math.round(t?Math.min(W*.41,(room[1]-room[0])/2.3):Math.min(H*.4,(W-104)*.36)),x=Math.round(t?W*.47:Math.max(W*.6,100+R)),y=Math.round(t?(room[0]+room[1])/2-R*.1:H*.47),h=R/.56/.62;return{x,y,R,h,b:Math.round(y+h*.62*.46)}};
const artShape=()=>{const p=spotArt();return mugShape(p.x,p.b,Math.round(p.h)*.62,level(D),1)};
STEPS.art={view:'near',tilt:1,row:o=>o.a=='free'?'FREE POUR':'POUR A '+artOf(o.a).name,get now(){return'THAT IS BEAUTIFUL!'},get under(){return cur.art?cur.art.tip:''},get over(){return this.under},
 how(o,g){const a=artOf(o.a);if(a.free&&g.tool=='pen')return'DRAG TO DRAW A FINE LINE. HOLD STILL FOR A DOT';if(a.free)return g.s.used>=JUG?'THE JUG IS EMPTY. TRY THE PEN':g.s.blobs.length?'TAP TO POUR MORE. A SLOW POUR SPREADS, A QUICK ONE DRAWS':'TAP THE COFFEE AND DRAW ANYTHING YOU LIKE';const n=movesOf(a),m=this.stage(g,a);if(m>=n-1)return TOUCH.grab?'NOW SWIPE STRAIGHT DOWN TO FINISH':'SWIPE STRAIGHT DOWN TO FINISH';if(a.wiggle)return m?'KEEP WIGGLING, AND MOVE UP SLOWLY':'HOLD AND WIGGLE SIDE TO SIDE, MOVING UP';return a.pours.length==1?'TAP AND HOLD ANYWHERE TO FILL THE RING':g.wait?'FULL! LIFT, THEN TAP AGAIN':m?'TAP AND HOLD TO FILL THE NEXT RING':'TAP AND HOLD ANYWHERE TO FILL THE RING'},
 start(){const p=spotArt(),s=newPour();s.dust=dustSpots(D.dust);return{s,x:p.x+p.R*.72,y:p.y+p.R*.45,a:0,f:0,n:0,got:0,wait:0,off:[0,0],over:0,tool:'jug',past:[],now:null,rev:0,trail:[],path:[],m0:D.milk,done:-9,dir:0,ex:0,rev:0,end:0}},
 stage:(g,a)=>Math.min(g.n,movesOf(a)-1),
 to(x,y){const q=artShape();return[(x-q.cx)/q.rx,(y-7-q.y0)/q.rs]},
 top:a=>a.wiggle?a.wiggle[1]:a.pours[a.pours.length-1][1]-a.pours[a.pours.length-1][2]*.95,
 // where the next move wants to begin
 mark(g,a){const m=this.stage(g,a);return m>=movesOf(a)-1?[0,this.top(a)]:a.wiggle?(g.trail.length?g.trail[g.trail.length-1]:zigzag(a,0)):a.pours[m]},
 at(u,v){const q=artShape();return[q.cx+u*q.rx,q.y0+v*q.rs]},
 // a tap anywhere starts the milk where the next move begins, and from there it follows the finger
 down(g,x,y){if(cur.locked)return;const p=this.to(x,y),a=artOf(cur.o.a);if(a.free){const[jx,jy]=this.rest(),[nx,ny]=this.stand(),out=Math.hypot(...p)>1,pick=!out?'':Math.abs(x-nx)<15&&y>ny-42&&y<ny+16?'pen':g.tool=='pen'&&x>jx-4&&x<jx+42&&y>jy-6&&y<jy+54?'jug':'';if(pick){this.swap(g,pick);return}
   if(g.tool=='pen'){if(out)return;g.s.lines.push({p,w:NIB});g.still=1;g.rev++;[g.nx,g.ny]=[x,y-7];return'pen'}if(g.s.used>=JUG){say_('THE JUG IS EMPTY');return}}const last=!a.free&&this.stage(g,a)>=movesOf(a)-1;g.trail=[];g.path=[p];g.wait=0;g.over=0;this.begin(g,p,a.free?(Math.hypot(...p)<.95?p:[0,0]):this.mark(g,a),last);const[X,Y]=this.at(...g.from);g.x=X+3;g.y=Y-20;g.a=.5;return'pour'},
 begin(g,p,at,swipe){liftJug(g.s);const a=artOf(cur.o.a);if(!a.free&&!a.wiggle)g.s.at=g.n+1; // topping up a ring stays one layer
  g.s.pull=swipe;g.from=[...at];g.off=[at[0]-p[0],at[1]-p[1]]},
 move(g,x,y,w){if(w=='pen'){const l=g.s.lines[g.s.lines.length-1].p,p=this.to(x,y),r=Math.hypot(...p),n=l.length;if(r>.93){p[0]*=.93/r;p[1]*=.93/r}if(Math.hypot(p[0]-l[n-2],p[1]-l[n-1])>(g.still?.05:.03)){if(g.still)g.s.lines[g.s.lines.length-1].w=NIB;g.still=0;l.push(...p);g.rev++}return}g.path.push(this.to(x,y))},
 // the two tools stand either side of the cup in a free pour. Tapping one picks it up
 rest:()=>{const p=spotArt();return[p.x+p.R*.72,p.y+p.R*.45]},
 stand:()=>{const p=spotArt();return G.tall?[Math.max(12,p.x-p.R*.93),p.y+p.R*1.16]:[p.x-p.R-9,p.y+p.R*.72]},
 swap(g,t){g.tool=t;Sound.tap();fresh();announce(t+'. '+advice())},
 // every lift is one step that UNDO can take back
 note(g){g.past.push(g.now||{s:{...newPour(),dust:dustSpots(D.dust)},m:g.m0});if(g.past.length>12)g.past.shift();g.now={s:copyPour(g.s),m:D.milk};if(g.past.length==1)buttons();if(g.tool=='pen')learn('art:pen');else if(g.past.length>1)learn('art:free')},
 undo(g){const q=g.past.pop();if(!q)return;g.now=q;g.s=copyPour(q.s);D.milk=q.m;g.rev++;artField=null;this.keepArt(g);Sound.tap();fresh();if(!g.past.length)buttons()},
 keepArt(g){const any=g.s.blobs.length||g.s.lines.length;set(any?1:0);cur.art=any?{score:100,tip:''}:null;D.art=any?packArt(develop(g.s,128)):''},
 // where the milk really goes. While a ring fills it stays inside the ring, so a wandering finger can't draw a stray line
 steer(g,p){const a=artOf(cur.o.a);if(a.free)return g.s.used<JUG?[p[0]+g.off[0],p[1]+g.off[1]]:null;const last=this.stage(g,a)>=movesOf(a)-1;let u=p[0]+g.off[0],v=p[1]+g.off[1];if(g.wait){if(!last)return null;g.low=Math.min(g.low,v);if(v-g.low<.07)return null;g.wait=0;g.trail=[];this.begin(g,p,[0,this.top(a)],true);return g.from}
  if(!a.wiggle&&!last){const du=u-g.from[0],dv=v-g.from[1],d=Math.hypot(du,dv);if(d>.12)return[g.from[0]+du/d*.12,g.from[1]+dv/d*.12]}return[u,v]},
 // milk lands at u, v for a moment. Also keeps count of how far along the picture is
 milk(g,u,v,dt){const a=artOf(cur.o.a),b=g.s.sum;pourAt(g.s,u,v,dt);g.trail.push([u,v,clock]);g.trail=g.trail.filter(p=>clock-p[2]<1.2);D.milk=mix(g.m0,Math.max(g.m0,.86),clamp(a.free?g.s.used/JUG*1.4:g.s.sum/.24));if(a.free)return;const last=movesOf(a)-1;if(g.n>=last)return;
  if(a.wiggle){const d=u-g.ex;if(!g.dir){if(Math.abs(d)>.12)g.dir=Math.sign(d)}if(d*g.dir>0)g.ex=u;else if(Math.abs(d)>.2){g.dir*=-1;g.ex=u;g.s.at++;this.step(g)}if(v<a.wiggle[1]+.06&&g.n>=3)g.n=last;if(g.n>=last&&v>a.wiggle[1]+.2)g.n=last-1;if(g.n>=last)this.full(g,v)}
  else{const r=a.pours[g.n][2];g.got+=g.s.sum-b;if(g.got>r*r*.92&&!g.wait){g.got=0;this.step(g);this.full(g,v)}}},
 // this part is done: the milk pauses until the finger lifts, or swipes down for the finish
 full(g,v){g.wait=1;g.low=g.raw?g.raw[1]+g.off[1]:v},
 step(g){g.n++;Sound.star(Math.min(4,g.n-1));fresh()},
 swiped(g){const t=g.trail;let best=0;for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++){const y=t[j][1]-t[i][1];if(y>best&&Math.abs(t[j][0]-t[i][0])<y*.4)best=y}return best>.62&&t[t.length-1][1]>.35},
 up(g,w){if(w=='pen'){this.keepArt(g);this.note(g);return}this.flow(g,1/30);const a=artOf(cur.o.a),s=g.s;liftJug(s);if(cur.locked)return;if(g.wait)g.wait=0;if(a.free){this.keepArt(g);this.note(g);return}const swipe=this.swiped(g);cur.art=judgeArt(s,a,swipe);if(s.blobs.length){set(1);D.art=packArt(develop(s,96))}if(swipe){if(s.sum<.05){say_('POUR SOME MILK FIRST');g.trail=[];return}this.finish(g)}},
 finish(g){cur.locked=true;TOUCH.grab=null;auto=false;g.done=clock;g.n=movesOf(artOf(cur.o.a));D.milk=Math.max(D.milk,.84);hum('pour',false);const p=cur.art.score;react(p>=80?'happy':'',2.4);say_(p>=99?'PERFECT!':p>=80?'LOVELY!':p>=60?'NICE TRY!':'GETTING THERE!');Sound.art(p>=80);announce(advice());cur.ready=p>=99?clock+2.6:0;buttons()},
 flow(g,dt){const q=g.path;g.path=q.length?[]:g.path;const at=q.length?q:g.raw?[g.raw]:[];if(g.over){g.f=0;return}for(const p of at){g.raw=p;const w=this.steer(g,p);if(!w){g.f=0;liftJug(g.s);continue}const[u,v]=w;const r=Math.hypot(u,v);g.pos=[u,v];g.f=1;if(r<1.05){this.milk(g,u,v,dt/at.length);continue}
  // over the rim ends this pour. Coming back in would draw a line from the side, so the next one needs a new tap
  g.over=1;g.f=0;liftJug(g.s);if(v>.7&&this.swiped(g)&&g.s.sum>.05)this.up(g);return}},
 tick(g,dt){const on=TOUCH.grab=='pour',p=spotArt();if(!on&&!auto){g.pos=g.raw=null;g.f=0}if(on)this.flow(g,dt);if(TOUCH.grab=='pen'){const l=g.s.lines[g.s.lines.length-1];if(g.still&&l.w<DOT){l.w=Math.min(DOT,l.w+dt*.16);g.rev++}const k=Math.min(1,dt*40);g.nx=go(g.nx,TOUCH.x,k);g.ny=go(g.ny,TOUCH.y-7,k)}hum('pour',g.f>0);if(g.f)Sound.bend('pour',700+g.s.sum*1500+Math.min(g.s.speed,4)*160);
  const live=(on||auto)&&g.pos&&!g.over&&!cur.locked,[x,y]=live?this.at(...g.pos):[p.x+p.R*.72,p.y+p.R*(cur.locked?.9:.45)],k=Math.min(1,dt*(live?30:7));g.x=go(g.x,x,k);g.y=go(g.y,y-(live?7:0),k);g.a=go(g.a,live?.95:0,Math.min(1,dt*14))},
 auto(g,dt){const a=artOf(cur.o.a);if(a.free&&(g.s.used>=JUG||g.t>13)){g.f=0;return}g.t=(g.t||0)+dt;const q=ideal(a,g.t);if(q===null){this.up(g);return}if(q){if(q[2]&&!g.s.pull){liftJug(g.s);g.s.pull=true;g.trail=[]}g.pos=[q[0],q[1]];g.f=1;this.milk(g,q[0],q[1],dt)}else{g.f=0;g.wait=0;liftJug(g.s)}},
 autoUp(g){g.f=0;liftJug(g.s);if(artOf(cur.o.a).free)return this.up(g);if(g.s.blobs.length&&!cur.locked){set(1);cur.art=judgeArt(g.s,artOf(cur.o.a),false);D.art=packArt(develop(g.s,96))}},
 score:()=>cur.art?cur.art.score:15,tip:()=>cur.art?cur.art.tip:'POUR A PICTURE BEFORE THE CUP GOES OUT.',
 hint(g,t){const a=artOf(cur.o.a),m=this.stage(g,a),e=sm(t*1.5);let q;if(a.free){if(g.s.blobs.length||g.s.lines.length)return null;q=[Math.cos(t*6.28)*.35,Math.sin(t*6.28)*.35]}else if(m>=movesOf(a)-1){q=[0,mix(this.top(a),.8,sm(t*1.8))]}else if(a.wiggle)q=zigzag(a,t);else q=a.pours[m];const[x,y]=this.at(q[0],q[1]);return[x,y+7]},
 pose(g){const p=spotArt(),s=g.s;const seen=s.sum+s.blobs.length+g.rev*1e3;if(g.seen!=seen||!artField){artField=develop(s,160);g.seen=seen}return{x:p.x,b:p.b,h:p.h,o:{tilt:1,field:artField,ripple:g.f&&!still?[...g.pos,1]:null,gloss:still?-1:(clock-g.done-.25)/.9<1?(clock-g.done-.25)/.9:-1}}},
 back(g,x){const p=spotArt();shadow(p.x+x+p.R*.12,p.b+p.R*.38,Math.round(p.R*.98),Math.round(p.R*.4))},
 front(g,x,y,r){const a=artOf(cur?cur.o.a:'heart'),p=spotArt(),m=this.stage(g,a);
  if(r&&cur&&!cur.locked&&g.done<0&&adviceKind()=='go')this.guide(g,a,m);
  if(g.done>0&&r){const s=clock-g.done;if(!still&&cur.art.score>=80&&s<2.6)for(let i=0;i<7;i++){const t=(s-.2-i*.11)/1.5;if(t>0&&t<1)art(ART.heart,p.x-3+(hash(i,31)-.5)*p.R*1.7+Math.sin(t*6+i)*3,p.y-p.R*.1-t*p.R*(.7+hash(i,32)*.5),ID.pink,.5+t*.4)}if(cur.art.score>=99&&s>.2)sparkle(p.x,p.y,p.R*1.02)}
  const X=g.x+x,Y=g.y+y;if(g.f&&r){const[tx,ty]=this.at(...g.pos),w=g.s.speed>1.5?2:3;obj=++uid;for(let j=Math.round(Y)+2;j<=ty;j++)rect(mix(X,tx,clamp((j-Y)/Math.max(1,ty-Y)))-1,j,w,1,ID.cream,i=>i==0?.96:.84);obj=0}
  if(!g.f)shadow(X+22,Y+40,20,5);jug(Math.round(X),Math.round(Y),g.a,1.25);
  if(cur&&a.free){const[nx,ny]=this.stand(),held=TOUCH.grab=='pen',[jx,jy]=this.rest();if(!held)shadow(nx+x+3,ny+y+1,7,2);pen(held?g.nx:nx+x,held?g.ny:ny+y,held?1:-1);
   if(!held&&TOUCH.grab!='pour'&&!auto)for(const[t,X,Y]of[['pen',nx+2,ny+5],['jug',jx+20,jy+36]])toolTag(X+x,Y+y,t.toUpperCase(),g.tool==t)}},
 // dotted rings and lines on the coffee that show where the milk goes next
 guide(g,a,m){if(a.free)return;const dot=(u,v,i)=>{const[x,y]=this.at(u,v),on=still||((i-Math.floor(clock*7))%6+6)%6<3;if(on){put(x,y,ID.glow,.72);put(x+1,y,ID.glow,.72);put(x,y+1,ID.glow,.35);put(x+1,y+1,ID.glow,.35)}};
  if(m>=movesOf(a)-1){const t=this.top(a);for(let i=0;i<22;i++)dot(0,mix(t,.8,i/21),i);const[x,y]=this.at(0,.84);for(let i=0;i<5;i++)rect(x-4+i,y+i,10-i*2,1,ID.glow,.72)}
  else if(a.wiggle){const n=90,done=clamp((a.wiggle[0]-(g.pos||g.trail[g.trail.length-1]||[0,9])[1])/(a.wiggle[0]-a.wiggle[1]));for(let i=0;i<n;i++)if(i/n>=done)dot(...zigzag(a,i/n),i)}
  else{const[x,y,r]=a.pours[m];for(let i=0;i<36;i++)dot(x+Math.cos(i/36*6.2832)*r,y+Math.sin(i/36*6.2832)*r,i)}},
 // one block per move, so it is clear how much is left
 meter(g,x,y,w){const a=artOf(cur.o.a);if(a.free){const k=clamp(1-g.s.used/JUG);rect(x,y,w,9,ID.ui,.03);rect(x+1,y+1,w-2,7,ID.ui,.55);rect(x+1,y+1,Math.round((w-2)*k),7,ID.ui,.98);say('MILK',x+4,y+2,ID.ui,.12);return}const n=movesOf(a),bw=Math.floor((w+2)/n);for(let i=0;i<n;i++){const X=x+i*bw,k=i<g.n?1:i==g.n&&!a.wiggle&&i<n-1?clamp(g.got/(a.pours[i][2]**2*.92)):0;rect(X,y,bw-2,9,ID.ui,.03);rect(X+1,y+1,bw-4,7,ID.ui,.55);rect(X+1,y+1,Math.round((bw-4)*k),7,k>=1?ID.glow:ID.ui,k>=1?.6:.42);if(i==n-1){const c=X+(bw>>1)-1;for(let j=0;j<3;j++)rect(c-2+j,y+3+j,5-j*2,1,ID.ui,.05)}}}};
// a steel point on a wooden handle, drawn from its tip. lean = which way the handle goes
function pen(x,y,lean){thing(()=>{for(let i=0;i<36;i++){const X=x+lean*i*(lean>0?.62:.16),w=i<3?1:i<8?3:i<11?5:6;for(let a=0;a<w;a++)put(X-(w>>1)+a,y-i,i<8?ID.steel:i<11?ID.pink:ID.gold,.95-a*.09)}},0,x-26,x+32);put(x,y,ID.steel,.95)}
const toolTag=(x,y,t,on)=>{const w=wide(t)+6;x=Math.round(clamp(x-w/2,1,W-w-1));y=Math.round(y);obj=++uid;rect(x,y,w,9,ID.ui,(i,j)=>i==0||j==0||i==w-1||j==8?.05:on?.4:.72);say(t,x+3,y+2,ID.ui,on?.98:.12);obj=0};
cv.addEventListener('keydown',e=>{if(e.key.toLowerCase()=='p'&&mode=='step'&&key()=='art'&&cur.o.a=='free'&&!TOUCH.grab)STEPS.art.swap(cur.g,cur.g.tool=='pen'?'jug':'pen')});
let artField=null;
// while pouring, the counter and the mug never change, so they are drawn once and kept. Only the coffee is drawn again each frame
let shell=null;
function artScene(g){const p=STEPS.art.pose(g),key=[camX,camY,p.x,p.b,p.h,D.skin.id].join();
 if(!shell||shell.key!=key){nearBase();STEPS.art.back(g,0,0);vessel(p.x,p.b,p.h,D,{...p.o,part:1});shell={key,M:M.slice(),S:S.slice()}}
 else{const b=BG.near;M.set(shell.M);S.set(shell.S);L=b.L;LW=b.LW}
 wybPeek();STEPS.art.front(g,0,0,vessel(p.x,p.b,p.h,D,{...p.o,part:2}))}
const roomCup=(o={})=>({x:G.cup,b:G.base,h:D.hot?78:G.ch,o});

/* ---------- scoring ---------- */
const key=()=>cur&&cur.steps[cur.i],st=()=>cur&&STEPS[key()];
const val=()=>cur.v[key()]||0,set=v=>cur.v[key()]=v;
const touched=()=>{const s=st(),n=key();return cur.locked||(n=='tamp'||n=='shot'?false:n=='fill'?D.milk>.02:(cur.v[n]||0)>(s.from||0)+(s.count?0:.2))};
function scoreStep(n){const s=STEPS[n],v=cur.v[n]??s.from??0;if(s.score)return s.score();if(s.want){let p=100-32*Math.abs(v-s.want(cur.o));if(n=='syrup')p=D.syr!=drinkOf(cur.o).syrup?Math.min(p,30):p-32*wrongPumps();return Math.max(15,p)}const d=v<s.zone[0]?s.zone[0]-v:v>s.zone[1]?v-s.zone[1]:0,foam=n=='steam'?Math.max(0,.5-(cur.foam||0))*70:0;return Math.max(15,Math.round(100-d/s.soft*100-foam))}
function tipFor(n){const s=STEPS[n],v=cur.v[n]??0;if(s.tip)return s.tip();if(n=='syrup'&&wrongPumps())return'SOME OF THAT CAME FROM THE WRONG SYRUP BOTTLE.';if(scoreStep(n)>=99)return'';if(n=='steam'&&(cur.foam||0)<.5&&v>=s.zone[0]&&v<=s.zone[1])return'HOLD THE STEAM TIP NEAR THE SURFACE FOR MORE FOAM.';return v<(s.want?s.want(cur.o):s.zone[0])?s.low:s.high}
// where a step stands right now: 'go' keep going, 'now' stop here, 'under' or 'over' it is finished and missed, 'wrong' bottle
function adviceKind(){const s=st(),n=key(),v=n=='fill'?level(D):cur.v[n]??s.from??0;if(n=='syrup'&&wrongPumps())return'wrong';if(s.score)return!cur.locked?'go':scoreStep(n)>=99?'now':'under';if(s.want){const w=s.want(cur.o);return v>w?'over':v==w?'now':'go'}if(v>s.zone[1])return'over';if(v>=s.zone[0])return'now';return cur.locked?'under':'go'}
function advice(){const s=st(),a=adviceKind(),held=TOUCH.grab||auto,out=cur.redo?' REDO IT, OR TAP NEXT TO KEEP IT':' TAP NEXT TO CARRY ON',thin=key()=='steam'&&cur.foam<.5;
 if(a=='go')return s.how(cur.o,cur.g);if(a=='now')return thin&&!held?'HOT ENOUGH, BUT NOT MUCH FOAM.'+out:scoreStep(key())>=99&&(cur.locked||!held&&!cur.g.run)?'JUST RIGHT!':s.now;
 return(a=='wrong'?'WRONG BOTTLE.':s[a])+(held&&key()=='steam'?' LOWER THE JUG':out)}
// what the card says. Once a step has been done before it stays quiet, apart from naming a miss
const stepKey=()=>howKey(key(),drinkOf(cur.o),cur.o.a,cur.g.tool);
function cardText(){if(!knows(stepKey()))return advice();const a=adviceKind();if(a=='go')return'';if(a=='now')return key()=='steam'&&cur.foam<.5&&!TOUCH.grab&&!auto?'HOT ENOUGH, BUT NOT MUCH FOAM.':'';return a=='wrong'?'WRONG BOTTLE.':st()[a]}
const wrongPumps=()=>{const i=cur.kinds.indexOf(drinkOf(cur.o).syrup);return cur.n.reduce((a,b,j)=>a+(j==i?0:b),0)};
const starsFor=p=>p>=93?5:p>=80?4:p>=64?3:p>=45?2:1;
const say_=t=>{pop={t,at:clock};announce(t)};
const fresh=()=>{cur.touch=clock};let told='';
// after a finger lifts: praise, or say which way it was off. A perfect step moves on by itself
function judge(){react(scoreStep(key())>=99?'happy':adviceKind()=='over'?'wow':'',1.6);const s=st(),p=scoreStep(key()),v=cur.v[key()]??0,good=p>=99;say_(good?'PERFECT!':key()=='steam'&&v>=s.zone[0]&&v<=s.zone[1]?'NEEDS MORE FOAM':v>s.zone[1]?(p>=75?'JUST OVER!':'A BIT MUCH'):s.once?(p>=75?'SO CLOSE!':'A BIT LOW'):p>=75?'ALMOST THERE!':'KEEP GOING');good?Sound.good():Sound.soft();announce(advice());cur.ready=good?clock+1.15:0;buttons()}
function count(){const s=st(),v=val(),w=s.want(cur.o),good=scoreStep(key())>=99;cur.ready=0;if(good){react('happy',1.6);say_('PERFECT!');Sound.good();cur.ready=clock+1.15}else{const a=adviceKind();if(a!='go')react('wow');say_(a=='wrong'?'WRONG BOTTLE!':v>w?'ONE TOO MANY':String(v))};buttons()}

/* ---------- the finger ---------- */
const spot=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/unit,(e.clientY-r.top)/unit]};
function let_go(){TOUCH.on=false;TOUCH.grab=null;auto=false}
cv.addEventListener('pointerdown',e=>{Sound.wake();const[x,y]=spot(e);if(!sheet.hidden){if(mode=='home'||mode=='visit')closeSheet();return}if(trip||TOUCH.on)return;
 if(mode=='step'||mode=='visit'){Object.assign(TOUCH,{on:true,id:e.pointerId,x,y,px:x,py:y,sx:x,sy:y,vx:0,vy:0,t:e.timeStamp});if(mode=='visit'){try{cv.setPointerCapture(e.pointerId)}catch{}e.preventDefault();Visit.down(x,y);return}const g=st().down(cur.g,x,y);TOUCH.grab=TOUCH.was=g||null;if(g){cur.ready=0;cur.touch=clock;try{cv.setPointerCapture(e.pointerId)}catch{}e.preventDefault();return}}
 const pet=()=>{love=1;if(Math.random()<.4)Sound.meow();Sound.start('purr');clearTimeout(cv.purr);cv.purr=setTimeout(()=>Sound.stop('purr',.8),2600);announce('Wybie purrs');petCount()};
 if(mode!='home'&&!(mode=='step'&&st().view=='room')){if(wyb.up>.5&&Math.abs(x-peekX())<16&&Math.abs(y-peekY()+9)<16)pet();return}if(mode=='home'&&!wyb.m&&Visit.onSign(x,y)){Sound.tap();Visit.open();return}const[sx,sy]=wybSpot();if(x>sx-28&&x<sx+30&&y>sy-46&&y<sy+6){if(!wyb.m)pet();return}
 if(Math.hypot(x-G.lx,y-G.ly+4)<20){lampOn=!lampOn;Sound.tap();return}
 if(mode=='home'&&onBoard(x,y)){Sound.tap();showSpecial();return}
 const[wx,wy,ww,wh]=G.win;if(mode=='home'&&x>wx-4&&x<wx+ww+4&&y>wy-4&&y<wy+wh){if(y<wy+27&&hungPics().length)showBook('PICTURES');else showCafe('OUTSIDE')}});
cv.addEventListener('pointermove',e=>{if(!TOUCH.on||e.pointerId!=TOUCH.id)return;for(const q of(e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])){const[x,y]=spot(q),dt=Math.max(1,q.timeStamp-TOUCH.t)/1000;TOUCH.vx=go(TOUCH.vx,(x-TOUCH.x)/dt,.35);TOUCH.vy=go(TOUCH.vy,(y-TOUCH.y)/dt,.35);TOUCH.t=q.timeStamp;TOUCH.px=TOUCH.x;TOUCH.py=TOUCH.y;TOUCH.x=x;TOUCH.y=y;if(mode=='visit')Visit.move(x,y);if(TOUCH.grab&&mode=='step'&&!trip){cur.touch=clock;st().move(cur.g,x,y,TOUCH.grab)}}});
const lift=e=>{if(!TOUCH.on||e.pointerId!=TOUCH.id)return;const g=TOUCH.grab;if(e.timeStamp-TOUCH.t>90)TOUCH.vx=TOUCH.vy=0;TOUCH.on=false;TOUCH.grab=null;if(mode=='visit')Visit.up();if(g&&mode=='step'){cur.touch=clock;st().up(cur.g,g)}};
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('keydown',e=>{if(e.key==' '){e.preventDefault();Sound.wake();if(!e.repeat&&mode=='visit')Visit.key();if(!e.repeat&&mode=='step'&&!trip&&!cur.locked){auto=true;cur.ready=0}}});
const autoOff=()=>{if(!auto)return;auto=false;if(mode!='step')return;const s=st();if(s.autoUp)s.autoUp(cur.g);else if(!s.count){if(key()=='tamp'){if(val()>3)s.up(cur.g)}else if(val()>0)judge()}};
cv.addEventListener('keyup',e=>{if(e.key==' ')autoOff()});cv.addEventListener('blur',autoOff);
addEventListener('keydown',e=>{if(e.key=='Escape')closeSheet()});
// puts a step's things back in place for the screen as it is now, keeping how far it got
function refit(){const s=st(),n=s.start(),o=cur.g;cur.g={...n,...Object.fromEntries(Object.entries(o).filter(([k])=>!['x','y','fly','held','spl','l','want','to'].includes(k)))};if(o.lock)[cur.g.x,cur.g.y]=spotBench().lock;if(key()=='shot'&&o.st)[cur.g.x,cur.g.y]=s.mount()}
addEventListener('resize',()=>{let_go();wyb.m='';wyb.ice=null;layout();if(mode=='step'&&!trip)refit()});

/* ---------- moving between scenes ----------
   One camera for the whole game. Close-up steps sit side by side along the counter, so the camera slides past them.
   Going to or from the room, it pushes in or pulls back. The cup itself is carried from place to place. */
let trip=null,camX=0,camY=0;
// the far edge of the counter on screen. It climbs as the camera rises to look down into the cup
const lineOf=n=>{if(n=='visit')return Visit.line();if(n=='art'){const p=spotArt();return Math.round(G.tall?p.y-p.R*1.02:26)}if(n=='done'&&D.art){const p=donePose();return Math.round(G.tall?p.b-p.R0*1.8:26)}return floorY()};
const peekY=()=>camY||floorY();
const viewOf=n=>n=='home'?'room':n=='done'||n=='visit'?'near':STEPS[n].view;
function travel(from,to,oldD){if(!from){trip=null;return}trip={from,to,t:0,dur:still?.01:viewOf(from)==viewOf(to)?.75:.95,g:STEPS[from]&&trip_g,D:oldD||null,cam:camX,y:camY||floorY()};Sound.swoosh()}
let trip_g=null; // the last step's state, so its props can leave the way they were
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
function nearBase(){const b=BG.near,f=peekY(),f0=floorY(),fold=x=>{x=((x%(2*W))+2*W)%(2*W);return x<W?x:2*W-1-x},far=Math.round(camX*.35),close=Math.round(camX),A=new Int16Array(W),B=new Int16Array(W);for(let x=0;x<W;x++){A[x]=fold(x+far);B[x]=fold(x+close)}
 for(let y=0,i=0;y<H;y++){const T=y<f?A:B,g=y*W,edge=y==f?.3:0,r=(y<f?y+Math.max(0,f0-f):y<f0?y+(f0-f):y)*W,wood=y>=f;for(let x=0;x<W;x++,i++){if(wood&&f<f0){M[i]=ID.wood;S[i]=GRAIN[g+T[x]]+edge;continue}M[i]=b.M[r+T[x]];S[i]=b.S[r+T[x]]}}L=b.L;LW=b.LW}
function roomBase(){M.set(BG.room.M);S.set(BG.room.S);L=BG.room.L;LW=BG.room.LW;roomLife();glows()}
let mixL,mixLW;
// e = 0 is the room, e = 1 is the close-up. The room grows toward the cup while the close-up appears through it
function blendBase(e){roomBase();const rM=M.slice(),rS=S.slice();nearBase();if(!mixL||mixL.length!=W*H){mixL=new Float32Array(W*H);mixLW=new Float32Array(W*H)}const z=1+e*1.15,fx=G.cup,fy=G.base-G.ch*.5,a=sm((e-.25)/.6)*1.02,l=BG.room,n=BG.near;
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){if(a>(BAY[(y&3)*4+(x&3)]+.5)/16){mixL[i]=n.L[i];mixLW[i]=0;continue}const X=clamp(Math.round(fx+(x-fx)/z),0,W-1),q=clamp(Math.round(fy+(y-fy)/z),0,H-1)*W+X;M[i]=rM[q];S[i]=rS[q];mixL[i]=l.L[q];mixLW[i]=l.LW[q]}L=mixL;LW=mixLW}
const poseOf=(n,g)=>n=='home'?{...roomCup(),o:{straw:1.4}}:n=='done'?donePose():STEPS[n]?.pose?STEPS[n].pose(g):null;
const filterOf=(n,g)=>STEPS[n]&&STEPS[n].filter?STEPS[n].filter(g):null;
const drawCup=(p,d,x=0,y=0)=>vessel(p.x+x,p.b+y,p.h,d,p.o||{});
const drawFilter=(f,x=0,y=0)=>basket(f[0]+x,f[1]+y,spotBench().z,f[2],f[3]);
function scenery(n,g,x,y,cup,d=D){ // one step or place, shifted by x and y. cup=false when the cup is being carried
 if(n=='visit')return;
 if(n=='home'){board(-Math.abs(x));shadow(G.jug[0]+14+x,G.jug[1],17,4);jug(G.jug[0]-1+x,G.jug[1]-26+y,0);shadow(G.cup+2+x,G.base+2,27,5);if(cup)drawCup(poseOf(n),d,x,y);return}
 if(n=='done'){const p=donePose();shadow(p.x+4+x,p.b+3,Math.round(p.h*.28),6);if(cup)drawCup(p,d,x,y);return}
 const s=STEPS[n],f=filterOf(n,g);s.back(g,x,y);if(f&&cup!='nofilter')drawFilter(f,x,y);let r=null;if(s.pose&&cup)r=drawCup(s.pose(g),d,x,y);s.front&&s.front(g,x,y,r)}
function drawTrip(){const{from,to,g:g0,t,D:old}=trip,e=ease(clamp(t/trip.dur)),a=viewOf(from),b=viewOf(to),g1=cur?.g;camY=a=='near'&&b=='near'?Math.round(mix(trip.y,lineOf(to),e)):b=='near'?lineOf(to):trip.y;
 if(from=='grind'&&to=='tamp'){camX=trip.cam;nearBase();const f0=filterOf(from,g0),f1=filterOf(to,g1);wybPeek(0,wyb.up-e*3);const p=spotBench(),gx=e*W;grinderStand(p.cx+gx,p.b,p.z,Math.round(p.y+24*p.z));grinder(p.cx+gx,p.b,p.z,g0.a,false);shadow(p.cx,p.y+26*p.z,30,4);drawFilter([mix(f0[0],f1[0],e),mix(f0[1],f1[1],e)-Math.sin(e*3.14)*5,f1[2],0]);STEPS.tamp.front(g1,-(1-e)*W*.7,-Math.sin(e*3.14)*12);return}
 const span=W*1.15,pan=a=='near'&&b=='near';camX=pan?trip.cam+e*span:trip.cam;
 if(pan)nearBase();else if(a!=b)blendBase(b=='near'?e:1-e);else roomBase();
 if(a=='near')wybPeek(pan?-e*span:0,Math.min(wyb.up,1-e*3));const x0=pan||old?-e*span:a=='near'?-e*span:0,x1=pan||old?(1-e)*span:b=='near'?(1-e)*span:0,pa=poseOf(from,g0),pb=poseOf(to,g1),carry=pa&&pb&&!old;
 const leave=a=='room'&&b=='near'?e*e*W*1.2:x0,come=b=='room'&&a=='near'?(1-e)*W*1.2:x1; // the room's loose props slide off to the side
 if(e<.999)prop(from,g0,leave,carry||a!=b&&from=='home'&&!old?false:true,old||D);
 prop(to,g1,come,!carry);
 if(carry){const o=e<.5?pa.o:pb.o,p={x:mix(pa.x,pb.x,e),b:mix(pa.b,pb.b,e)-Math.sin(e*3.14)*12,h:mix(pa.h,pb.h,e),o:{...o,line:false,tilt:mix(pa.o?.tilt||0,pb.o?.tilt||0,e),field:null,straw:to=='done'||from=='done'?1.26:0,sink:to=='done'?1-e:0}};shadow(p.x+3,mix(pa.b,pb.b,e)+3,Math.round(p.h*.27),5);drawCup(p,D)}
 if(a=='room'&&b=='room')wybCounter()}
function prop(n,g,x,cup,d){if(Math.abs(x)>W*1.12)return;if(n=='home'&&!cup){board(-Math.abs(x));shadow(G.jug[0]+14+x,G.jug[1],17,4);jug(G.jug[0]-1+x,G.jug[1]-26,0);return}if(n=='done'&&!cup)return;
 if(!cup&&STEPS[n]){const s=STEPS[n],f=filterOf(n,g);s.back(g,x,0);if(f)drawFilter(f,x,0);if(n=='shot'||n=='steam'||n=='tamp'||n=='fill'||n=='top'||n=='whip'||n=='ice'||n=='art')s.front(g,x,0,null);return}scenery(n,g,x,0,cup,d)}

/* ---------- cards ---------- */
function ticket(off=0){const o=cur.o,d=drinkOf(o),all=cur.steps.map((n,i)=>[cur.free?'JUST FOR FUN':STEPS[n].row(o),i]),n=G.tall&&H>320?all.length:G.tall?3:4,from=n==all.length?0:clamp(cur.i-1,0,Math.max(0,all.length-n)),rows=all.slice(from,from+n),w=Math.max(wide(d.name),...all.map(r=>wide(r[0])+9))+11,h=17+rows.length*8,Y=6-Math.round(off);
 card(5,Y,w,h);rect(5+w/2-6,Y-3,12,5,ID.steel,(i,j)=>.9-j*.15);say(cur.free?'FREE POUR':d.name,10,Y+5,ID.ui,.05);rect(10,Y+12,w-10,1,ID.ui,.52);
 rows.forEach(([t,i],j)=>{const y=Y+16+j*8;if(i<cur.i)say('=',10,y,ID.ui,.42);else if(i==cur.i)for(let a=0;a<3;a++)rect(10+a,y+a,1,5-a*2,ID.ui,.42);say(t,18,y,ID.ui,i==cur.i?.05:i<cur.i?.55:.22)});return[5,6,w,h]}
function hud(n,g,off,box){const s=STEPS[n],o=cur.o,[,ty,tw,th]=box,w=G.tall?Math.min(W-16,176):Math.max(tw,88),ls=wrap(n==key()&&mode=='step'?(told=cardText()):told,w-10),foam=n=='steam',h=ls.length*8+18+(foam?8:0),foot=Math.ceil((Math.min(innerWidth,innerHeight)>600?82:66)/unit),x=G.tall?(W-w)>>1:5-Math.round(off*(w+12)),y=Math.round((G.tall?(s.view=='near'?H-foot-h-6:Math.min(G.edge+12,H-foot-h-4)):ty+th+7)+(G.tall?off*(h+foot+14):0));
 card(x,y,w,h);ls.forEach((l,i)=>say(l,x+5,y+5+i*8,ID.ui,.12));let by=y+ls.length*8+5;const v=cur.v[n]??s.from??0;
 if(s.meter)s.meter(n==key()&&mode=='step'?cur.g:trip.g,x+5,by,w-10);
 else if(s.want){const t=s.want(o);for(let i=0;i<Math.max(t,v);i++)ell(x+8+i*10,by+4,3,3,ID.ui,i<v?(i<t?.42:.2):.55)}
 else{const q0=n=='fill'?level(D):v,lo=s.from||0,bw=w-10,q=a=>Math.round(clamp((a-lo)/(s.max-lo))*(bw-2));if(foam){say('FOAM',x+5,by+1,ID.ui,.22);rect(x+28,by,bw-23,6,ID.ui,.03);rect(x+29,by+1,bw-25,4,ID.ui,.55);rect(x+29,by+1,Math.round((bw-25)*clamp((cur.foam||0)/.6)),4,cur.foam>=.5?ID.glow:ID.ui,cur.foam>=.5?.6:.42);by+=8}
  rect(x+5,by,bw,9,ID.ui,.03);rect(x+6,by+1,bw-2,7,ID.ui,.55);rect(x+6,by+1,q(q0),7,ID.ui,q0>s.zone[1]?.22:.42);const z0=q(s.zone[0]),z1=q(s.zone[1]);rect(x+6+z0,by+1,Math.max(3,z1-z0),7,ID.glow,q0>=s.zone[0]?.75:.55);if(n==key()&&mode=='step'&&q0>=s.zone[0]&&q0<=s.zone[1])for(const j of[-1,9])rect(x+5,by+j,bw,1,ID.glow,.75);rect(x+5+q(q0),by-1,2,11,ID.ui,.02);if(s.unit)say(Math.round(q0)+' '+s.unit,x+8,by+2,ID.ui,q(q0)>30?.95:.05)}
 if(pop&&off<.01&&clock-pop.at<2.2){const pw=wide(pop.t)+10,below=!G.tall&&s.tilt,px=G.tall?(W-pw)>>1:below?x:clamp(x+w+6,0,W-pw-4),py=G.tall?y-17-Math.min(3,(clock-pop.at)*12):below?y+h+6:y+2;rect(px,py,pw,13,ID.ui,(i,j)=>j==0||j==12||i==0||i==pw-1?.05:.95);say(pop.t,px+5,py+4,ID.ui,.42)}}

/* ---------- drawing the current moment ---------- */
function roomLife(){weather();decorLife();drawString();wybRoom();machineSteam()}
// the recap: every step with its number and a tick or a cross, then what to change next time, worst first
const LABEL=n=>n=='fill'?drinkOf(cur.o).fill:n=='top'?drinkOf(cur.o).top:n=='art'?artOf(cur.o.a).name:n=='whip'?'WHIP':n.toUpperCase();
function recapRows(){return cur.steps.map((n,i)=>{const q=STEPS[n],v=cur.v[n]??q.from??0;return[LABEL(n),q.score?cur.p[i]+'%':q.unit?Math.round(v)+' '+q.unit:q.want?v+'/'+q.want(cur.o):Math.round(v*100)+'%',cur.p[i]>=99]})}
let lastPose=null;
// works out the space the recap needs, so the drink fits under it (portrait) or beside it (landscape)
function recap(){const t=G.tall,w=t?W-16:Math.max(82,Math.min(142,Math.round(W*.64-H*.6*(D.hot?.44:.32)-16))),cols=t?2:1,rows=recapRows(),name=wrap(drinkOf(cur.o).name,w),y0=(t?12:10)+name.length*8+17,rh=Math.ceil(rows.length/cols)*8,room=t?(H>320?5:3):Math.floor((H-y0-rh-(Math.min(innerWidth,innerHeight)>600?14:12)-(D.art?Math.ceil(56/unit):W>300?0:16))/8);
 const tips=cur.steps.map((n,i)=>[cur.p[i],tipFor(n)]).filter(a=>a[1]).sort((a,b)=>a[0]-b[0]);let ls=[];for(const[,l]of tips){const a=wrap(l,w-10);if(ls.length&&ls.length+a.length>room)break;ls.push(...a)}if(!tips.length)ls=wrap(cur.o.m?moodOf(cur.o).thanks:'EVERY STEP WAS SPOT ON.',w-10);
 return{w,cols,rows,name,y0,rh,ls,h:rh+ls.length*8+12}}
const donePose=()=>{const t=G.tall;if(!cur||!cur.p)return lastPose||{x:W>>1,b:Math.round(H*.8),h:H*.4,o:{}};const r=recap();if(D.art){const top=r.y0+r.h+(t?23:0),bot=H-(t?40:6),R=t?Math.min(W*.4,(bot-top)/2.3):Math.min((bot-8)/2.3,(W-r.w-20)*.4),y=t?(top+bot)/2-R*.2:8+R*.95;return lastPose={x:Math.round(t?W*.45:r.w+7+(W-r.w-7)*.47),b:Math.round(y+R*.82),h:R/.56/.62,R0:R,o:{tilt:1}}}const b=t?H-60:H-38,h=t?Math.min(H*.46,W*(D.hot?.78:1.15),(b-r.y0-r.h-6)/(D.hot?(D.whip>.02?1.02:.8):D.whip>.02?1.3:1.13)):H*.6;return lastPose={x:Math.round(W*(t?.5:.64)-(D.hot?t?-W*.01:h*.09:0)),b,h,o:{straw:1.26}}};
function doneCard(){const t=G.tall,p=donePose(),I=ID,age=clock-doneAt,n=Math.min(cur.stars,Math.floor((age-.5)/.32));while(starsShown<n)Sound.star(starsShown++);if(starsShown>=5&&starsShown==cur.stars)p.R0?sparkle(p.x,p.b-p.R0*.8,p.R0*1.02):sparkle(p.x,p.b-p.h*.5,p.h*.42);
 const r=recap(),drop=Math.round(Math.max(0,.4-age)*90),X=l=>t?(W-wide(l))>>1:10;let y=(t?12:10)-drop;for(const l of r.name){say(l,X(l)+1,y+1,I.wall,.05);say(l,X(l),y,I.ui,.98);y+=8}stars(t?(W>>1)-21:10,y+2,Math.max(0,starsShown),I.glow,.55);
 y=r.y0-drop;const x=t?8:7;card(x,y,r.w,r.h);const per=Math.ceil(r.rows.length/r.cols),cw=(r.w-6)/r.cols,seen=still?99:(age-.35)/.13;
 r.rows.forEach(([a,v,ok],i)=>{if(i>seen)return;const cx=Math.round(x+5+(i/per|0)*cw),cy=y+5+(i%per)*8;say(ok?'=':'X',cx,cy,I.ui,ok?.42:.2);say(a,cx+9,cy,I.ui,ok?.22:.05);say(v,Math.round(cx+cw-(i<per&&r.cols>1?10:5)-wide(v)),cy,I.ui,ok?.42:.05)});
 rect(x+5,y+r.rh+5,r.w-10,1,I.ui,.52);if(starsShown>=cur.stars)r.ls.forEach((l,i)=>say(l,x+5,y+r.rh+9+i*8,I.ui,.12))}
function homeCard(off){const g=nextGift(),b=g?'NEXT GIFT IN '+g:'ALL GIFTS FOUND',w=wide(b)+11,y=6-Math.round(off);card(5,y,w,21);rect(5+w/2-6,y-3,12,5,ID.steel,(i,j)=>.9-j*.15);say('* '+save.stars,10,y+5,ID.ui,.42);say(b,10,y+13,ID.ui,.15)}
function helper(){const s=st(),idle=clock-cur.touch;a=adviceKind();if(TOUCH.grab||auto||cur.locked||cur.ready||a!='go'&&!(a=='now'&&cur.g.run))return;const t=handTime(idle,knows(stepKey()));if(t!=null)showHand(s.hint(cur.g,t),t)}
function frame(){if(!W||!bM)return;tick++;O.fill(0);obj=uid=0;
 if(trip){drawTrip();const e=clamp(trip.t/trip.dur),{from,to}=trip;if(from=='home')homeCard(e*60);if(to=='home')homeCard((1-e)*60);if(from=='visit'||to=='visit')Visit.fly();if(cur&&mode=='step'){const b=ticket(from=='home'?(1-ease(e))*110:0);if(STEPS[from]&&e<.4)hud(from,trip.g,ease(e*2.5),b);if(e>.55)hud(to,cur.g,1-ease((e-.55)/.45),b)}}
 else{const n=mode=='step'?key():mode;if(viewOf(n)=='near')camY=lineOf(n);if(n=='art')artScene(cur.g);else{viewOf(n)=='near'?nearBase():roomBase();if(viewOf(n)=='near')wybPeek();scenery(n,cur?.g,0,0,true)}if(viewOf(n)=='room')wybCounter();if(mode=='home'){homeCard(0);Visit.sign()}else if(mode=='visit')Visit.draw();else if(mode=='done'){doneCard();wybSneak()}else{hud(n,cur.g,0,ticket());helper()}}
 paint(buf);ctx.putImageData(img,0,0)}
function update(dt){clock+=dt;if(!trip)wybTick(dt);else if(wyb.m)viewOf(trip.to)=='near'?wyb.m='':wybTick(dt);love=Math.max(0,love-dt*.42);D.ice.forEach((a,i)=>D.ice[i]=a+dt);if(trip){if((trip.t+=dt)>=trip.dur){if(trip.from!='grind'||trip.to!='tamp')camX=viewOf(trip.from)=='near'&&viewOf(trip.to)=='near'?trip.cam+W*1.15:trip.cam;camX%=W*40;trip=null;wyb.up=0;wyb.till=-9;if(cur)cur.touch=clock}else return}
 if(mode=='visit')return Visit.tick(dt);if(mode!='step'||!sheet.hidden)return;const s=st();trip_g=cur.g; // an open menu pauses the step, so a running shot waits
 s.tick(cur.g,dt);if(mode!='step')return;if(auto&&!cur.locked)s.auto(cur.g,dt);if(touched()!=!!cur.shown){cur.shown=touched();buttons()}if(cur.ready&&clock>cur.ready&&!wyb.m&&!TOUCH.grab&&!auto&&sheet.hidden)nextStep()}
