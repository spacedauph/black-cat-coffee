/* TODAY'S SPECIAL: one drink a day that suits the season and the weather, and the stamp card it fills.
   Making the special stamps the card. A full card earns a decoration (the ones with `card` in DECOR).
   Stamps are only ever added: a missed day changes nothing.
   save.special = today's pick, save.stamps = one {d:day, id:drink} for every special made. */
const PER_CARD=5;
const dayKey=(n=new Date())=>[n.getFullYear(),n.getMonth()+1,n.getDate()].map(v=>String(v).padStart(2,'0')).join('-');
const tidyStamps=a=>(Array.isArray(a)?a:[]).filter(s=>s&&typeof s.d=='string'&&DRINKS.some(d=>d.id==s.id)).map(s=>({d:s.d,id:s.id}));
const tidySpecial=s=>s&&typeof s=='object'&&DRINKS.some(d=>d.id==s.id)&&SEASONS.includes(s.season)&&SKIES.includes(s.sky)?s:null;
// cold, wet days lean toward hot drinks and sunny ones toward ice. Drinks that belong to the season come up most
function specialOdds(d,season,sky){if(d.season&&d.season!=season)return 0;const cold={WINTER:.8,AUTUMN:.4,SPRING:-.2,SUMMER:-1}[season]+{SNOW:.9,RAIN:.5,FOG:.5,CLOUDY:0,CLEAR:-.3}[sky];return clamp(1+(d.hot?cold:-cold),.2,3)*(d.season?2.5:1)}
// picks once a day and then sticks to it, unless the season or weather is changed by hand before it is made.
// The day itself decides, so the same day and weather always give the same drink
function pickSpecial(){const day=dayKey(),set=save.out.season+' '+save.out.sky,s=save.special,today=s&&s.day==day;if(today&&(s.done||s.set==set))return s;
 const was=today?s.was:s?s.id:'',list=DRINKS.filter(d=>d.id!=was).map(d=>[d,specialOdds(d,env.season,env.sky)]),[y,m,n]=day.split('-').map(Number);
 let r=hash(y*400+m*31+n,77)*list.reduce((t,[,o])=>t+o,0),d=list.find(([,o])=>(r-=o)<0)||list[0];
 save.special={day,id:d[0].id,was,season:env.season,sky:env.sky,set,done:0};try{localStorage.setItem('coffee-save',JSON.stringify(save))}catch{}return save.special}
const cardGift=n=>DECOR.find(x=>x.card==n);
// called when a drink is finished. Any rating counts, and it does not matter which menu the drink was started from
function stampSpecial(o){const s=save.special;if(!s||s.done||s.id!=o.id)return false;s.done=1;save.stamps.push({d:s.day,id:s.id});
 if(save.stamps.length%PER_CARD==0){const x=cardGift(save.stamps.length/PER_CARD);if(x){const u={kind:'decor',x};if(!owned(u)){save.got.push(tag(u));cur.gifts.unshift(u)}}}return true}

/* ---------- the stamp card ---------- */
const pawStamp=on=>snap(21,21,()=>{for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){const r=Math.hypot(x,y);if(!on){if(r>8.6&&r<9.7&&(Math.atan2(y,x)*5.1+20|0)%2)put(x+10,y+10,ID.ui,.62);continue}
  if(r<10&&(r>8.5||pawAt(x/7,y/7))&&hash(x+20,y+50)>.05)put(x+10,y+10,ID.ui,.42)}});
// fresh = the last stamp was just earned, so show it landing
function stampCard(fresh){const n=save.stamps.length,first=Math.max(0,Math.ceil(n/PER_CARD)-1),turn=!fresh&&n&&n%PER_CARD==0?first+1:first,got=save.stamps.slice(turn*PER_CARD,(turn+1)*PER_CARD),x=cardGift(turn+1),left=PER_CARD-got.length,row=box('stamps');
 for(let i=0;i<PER_CARD;i++){const s=got[i],e=box(s&&fresh&&i==got.length-1?'stamp new':'stamp',shown(pawStamp(!!s)));if(s){const[,m,d]=s.d.split('-');e.append(T(+m+'/'+ +d,{c:'#85443a'}))}row.append(e)}
 row.setAttribute('role','img');row.setAttribute('aria-label',got.length+' of '+PER_CARD+' stamps');
 return box('stampcard',T('STAMP CARD '+(turn+1)),row,T(!left?(x?'A FULL CARD! THERE IS A GIFT FOR YOU.':'A FULL CARD! THE CAFE HAS NEVER BEEN BUSIER.'):x?left+' MORE FOR THE '+x.name:left+' MORE TO FILL THIS CARD',{c:'#85443a',max:sheetW()-70}))}
function showSpecial(){look();const s=pickSpecial(),d=drinkOf(s),o=makeOrder(d),w=Math.min(sheetW()-50,420);
 openSheet("TODAY'S SPECIAL",null,'',[box('stack',shown(photo(perfect(o))),T(d.name,{big:1.5,max:w}),T(WHY[s.sky][d.hot?0:1],{c:'#85443a',max:w}),box('row',btn(s.done?'MAKE IT AGAIN':'MAKE IT',()=>begin(o),{cls:'go'})),stampCard(),...(s.done||!save.stamps.length?[T(s.done?'STAMPED FOR TODAY. A NEW SPECIAL COMES TOMORROW.':'STAMPS NEVER RUN OUT, SO ANY DAY IS A GOOD DAY.',{c:'#85443a',max:w})]:[]))],true)}
// after the special is finished: the stamp lands, then any gifts follow however the card is put away
function showStamped(gifts){openSheet('STAMPED!',null,'',[box('stack',stampCard(true),box('row',btn(gifts.length?'OPEN THE GIFT':'LOVELY',()=>closeSheet(),{cls:'go'})))],true);afterSheet=gifts.length?()=>showGift(gifts):null;setTimeout(()=>Sound.thunk(),still?0:560);announce('Stamp '+save.stamps.length+' earned')}

/* ---------- the chalkboard on the counter ---------- */
const boardAt=()=>[G.tall?4:Math.max(6,Math.min(G.mx-46,30)),G.edge-3];
const onBoard=(x,y)=>{const[X,b]=boardAt();return x>X-4&&x<X+42&&y>b-42&&y<b+6};
function board(off=0){const s=save.special;if(!s)return;const I=ID,[x0,b]=boardAt(),x=Math.round(x0+off),y=b-37,d=drinkOf(s),sy=SYRUPS[d.syrup];if(x<-44||x>W)return;shadow(x+20,b,22,4);
 thing(()=>{rect(x+3,b-5,3,6,I.wood,.4);rect(x+32,b-5,3,6,I.wood,.4);slab(x,y,38,34,I.wood,.68);rect(x+3,y+3,32,28,I.cat,(i,j)=>.2+noise(i/7,j/4)*.14)},b,x-3,x+42);
 say('TODAY',x+6,y+6,I.steel,.86);
 // the drink, sketched in chalk: a mug or a tall glass, tinted with its syrup
 const X=x+(s.done?7:13),Y=y+14,chalk=(a,c)=>put(X+a,Y+c,I.steel,.72+hash(a,c)*.2),tint=sy?I[sy.m=='choc'?'gold':sy.m]:I.cream;
 if(d.hot){for(let i=0;i<11;i++){chalk(i,3);if(i>1&&i<9)chalk(i,13)}for(let j=4;j<13;j++){chalk(j>10?1:0,j);chalk(j>10?9:10,j);if(j<12)for(let i=2;i<9;i++)if((i+j)%2)put(X+i,Y+j,tint,.62)}for(const[a,c]of[[11,5],[12,6],[12,7],[12,8],[11,9]])chalk(a,c);for(const a of[3,7]){chalk(a,1);chalk(a+1,0)}}
 else{for(let j=1;j<14;j++){const e=j>7?1:0;chalk(1+e,j);chalk(9-e,j);if(j>3&&j<13)for(let i=3+e;i<8-e+1;i++)if((i+j)%2)put(X+i,Y+j,tint,.62)}for(let i=1;i<10;i++)chalk(i,1);for(let i=2;i<9;i++)chalk(i,13);line(X+6,Y+5,X+8,Y-1,I.pink,.7)}
 if(s.done)for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){if(pawAt(i/6,j/6))put(x+27+i,y+21+j,I.pink,.68)}
 else if(!still&&clock%5<1.2){const t=clock%5/1.2,z=t<.3||t>.7?1:2;for(let i=-z;i<=z;i++){put(x+35+i,y+2,I.glow,.95);put(x+35,y+2+i,I.glow,.95)}}}

/* ---------- decorations from the card that move ---------- */
const clockAt=()=>{const[x,y,w]=G.art;return[Math.round(x+w/2),y+1]};
// the still part of the cat clock hangs with the other wall art. This is its eyes, hands and tail (which hangs behind the machine)
function clockLife(){const[x,y]=clockAt(),I=ID,t=still?0:Math.sin(clock*3.1),n=new Date(),m=n.getMinutes()/60*6.283-1.571,h=(n.getHours()%12+n.getMinutes()/60)/12*6.283-1.571;
 for(const s of[-1,1])rect(x+s*4-1+Math.round(t),y+6,2,3,I.cat,.03);
 line(x,y+19,x+Math.cos(m)*5,y+19+Math.sin(m)*5,I.choc,.2);line(x,y+19,x+Math.cos(h)*3,y+19+Math.sin(h)*3,I.pink,.5);
 for(let j=0;j<9;j++){const o=Math.round(t*(j/8)**1.4*6);for(let i=-1;i<2;i++)if(bM[(y+27+j)*W+x+o+i]==I.wall)put(x+o+i,y+27+j,I.cat,j==8?.6:.42)}}
function clockStill(){const[x,y]=clockAt(),I=ID;catShape(()=>{for(const s of[-1,1])for(let j=0;j<6;j++)rect(s<0?x-8:x+8-Math.min(5,j+1)+1,y-1+j,Math.min(5,j+1),1,I.cat,.36);ell(x,y+7,8,5.6,I.cat,.36);ell(x,y+19,8,8.4,I.cat,.36)},x-12,x+13);
 for(const s of[-1,1]){ell(x+s*4,y+7,2.4,2.2,I.glow,.75);put(x+s*4,y-1,I.pink,.4)}rect(x-1,y+10,3,1,I.pink,.7);
 ell(x,y+19,6,6,I.cream,.92);for(let i=0;i<4;i++)put(x+Math.round(Math.cos(i*1.571)*5),y+19+Math.round(Math.sin(i*1.571)*5),I.choc,.3);for(const s of[-1,1])ell(x+s*3,y+12,2,1.4,I.pink,.62);rect(x-1,y+12,2,2,I.gold,.8)}
function recordLife(x,b){const a=still?0:clock*2.2;for(let i=0;i<2;i++)for(let r=5;r<9;r++)put(x-3+Math.cos(a+i*3.14)*r,b-14+Math.sin(a+i*3.14)*r*.32,ID.steel,.62)}
function decorLife(){if(decor.wall=='clock'&&G.art[2]>=30)clockLife();if(decor.counter=='record')recordLife(G.ax,G.ay)}
