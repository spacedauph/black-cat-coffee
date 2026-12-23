/* GAME: orders, the steps, scoring, unlocks, saving, menus and the main loop */
/* ---------- saving: this device always, and the player's account when the page offers it ---------- */
const FRESH={v:1,t:0,stars:0,got:[],found:[],made:[],own:[],best:{},art:{},learned:[],pics:[],pal:{},special:null,stamps:[],cup:'heart',decor:{wall:'print',lamp:'rose',lights:'none',bed:'sage',counter:'none'},out:{season:'AUTO',time:'AUTO',sky:'AUTO'},snd:true,mus:true};
const tidy=s=>{s=s&&typeof s=='object'?s:{};const o={...FRESH,...s,decor:{...FRESH.decor,...s.decor},out:{...FRESH.out,...s.out},best:{...s.best},art:{...s.art}};o.stars=Math.max(0,+o.stars||0);o.pal=Visit.tidyPal(o.pal);o.pics=(Array.isArray(o.pics)?o.pics:[]).filter(p=>p&&typeof p.a=='string'&&p.a);o.special=tidySpecial(o.special);o.stamps=tidyStamps(o.stamps);o.got=Array.isArray(o.got)?o.got.map(String):[];o.found=Array.isArray(o.found)?o.found.filter(k=>SECRETS[k]):[];o.own=(Array.isArray(o.own)?o.own:[]).map(cleanDrink).filter(d=>d&&d.id).slice(0,OWN);o.made=(Array.isArray(o.made)?o.made:[]).filter(m=>m&&(m.r=cleanDrink(m.r)||undefined,m.r||DRINKS.some(d=>d.id==m.d))).slice(-60);o.learned=tidyLearned(s,o);return o};
let save=tidy(),cloud=null,cloudBusy=false,cloudDirty=false;
try{save=tidy(JSON.parse(localStorage.getItem('coffee-save')))}catch{}
async function pushCloud(){cloudDirty=true;if(!cloud||cloudBusy)return;cloudBusy=true;while(cloudDirty){cloudDirty=false;try{await cloud.set(JSON.parse(JSON.stringify(save)))}catch{break}}cloudBusy=false}
function keep(){save.t=Date.now();try{localStorage.setItem('coffee-save',JSON.stringify(save))}catch{}pushCloud()}
(async()=>{try{const u=await window.claude?.use?.('user'),db=await window.claude?.use?.('db'),id=u&&await u.id();if(!db||!id)return;const doc=db.doc('data/users/'+id+'/save'),snap=await doc.get();if(snap.metadata?.fromCache&&!snap.exists)return;const far=snap.exists?tidy(snap.data()):null;cloud=doc;
 if(far&&(far.stars>save.stars||(far.stars==save.stars&&far.t>save.t))){save=far;try{localStorage.setItem('coffee-save',JSON.stringify(save))}catch{}if(mode=='home')goHome();else applyLook()}else if(save.t)pushCloud()}catch{}})();

/* ---------- unlocks ---------- */
const ALL=()=>[...DRINKS.map(x=>({kind:'drink',x})),...CUPS.map(x=>({kind:'cup',x})),...DECOR.filter(x=>x.id!='none').map(x=>({kind:'decor',x}))];
const tag=u=>u.kind+':'+(u.x.slot?u.x.slot+'/':'')+u.x.id,needs=u=>u.x.card?Infinity:u.x.season==realSeason()&&u.x.season?Math.min(u.x.at,22):u.x.at;
const owned=u=>save.stars>=needs(u)||save.got.includes(tag(u));
const claim=()=>{const fresh=ALL().filter(u=>needs(u)>0&&save.stars>=needs(u)&&!save.got.includes(tag(u)));fresh.forEach(u=>save.got.push(tag(u)));return fresh};
const nextGift=()=>{const a=ALL().filter(u=>!u.x.card&&!owned(u)).map(needs);return a.length?Math.min(...a)-save.stars:0};

/* ---------- season, time and weather: real by default, or picked by the player ---------- */
const realSeason=()=>SEASONS[Math.floor(((new Date().getMonth()+1)%12)/3)];
function look(){const n=new Date(),h=n.getHours(),o=save.out;env.season=SEASONS.includes(o.season)?o.season:realSeason();env.time=TIMES.includes(o.time)?o.time:h<5?'NIGHT':h<10?'MORNING':h<16?'DAY':h<20?'EVENING':'NIGHT';
 if(SKIES.includes(o.sky))env.sky=o.sky;else{let r=hash(n.getFullYear()*400+n.getMonth()*31+n.getDate(),h/6|0);env.sky='CLEAR';for(let i=0;i<5;i++){r-=ODDS[env.season][i];if(r<0){env.sky=SKIES[i];break}}}}
const skin=()=>CUPS.find(c=>c.id==save.cup)||CUPS[0];
function applyLook(){look();decor={...save.decor};pickSpecial();Sound.set(save.snd,save.mus);Sound.outside({...env});layout()}

/* ---------- screen ---------- */
let unit=2;
function layout(){const dpr=devicePixelRatio||1,w=innerWidth,h=innerHeight;if(!w||!h)return;k=Math.max(1,Math.round(Math.min(w,h)*dpr/190));alloc(Math.ceil(w*dpr/k),Math.ceil(h*dpr/k));
 cv.width=W;cv.height=H;cv.style.width=W*k/dpr+'px';cv.style.height=H*k/dpr+'px';unit=k/dpr;document.documentElement.style.setProperty('--p',Math.max(2,Math.round(2*dpr)/dpr)+'px');
 img=ctx.createImageData(W,H);buf=new Uint32Array(img.data.buffer);plan(h);buildRooms()}
// text for buttons and menus, drawn with the same lettering
function pix(s,{c='#3a1636',max=999,big=1}={}){const dpr=devicePixelRatio||1,roomy=Math.min(innerWidth,innerHeight)>600,z=Math.max(1,Math.round((roomy?3:2)*big*dpr))/dpr,ls=wrap(s,Math.floor(max/z)),w=Math.max(...ls.map(wide)),e=document.createElement('canvas'),g=e.getContext('2d');e.width=w;e.height=ls.length*8-3;g.fillStyle=c;ls.forEach((l,i)=>text(l,(w-wide(l))>>1,i*8,(x,y)=>g.fillRect(x,y,1,1)));e.style.width=w*z+'px';e.style.height=e.height*z+'px';e.setAttribute('aria-hidden','true');return e}
function btn(s,fn,{cls='',c,max,pic,note,off,sel}={}){const b=document.createElement('button');b.className=cls+(sel?' sel':'');b.setAttribute('aria-label',(s+(note?', '+note.replace('*','stars'):'')).toLowerCase());if(sel!=null)b.setAttribute('aria-pressed',!!sel);if(off)b.setAttribute('aria-disabled','true');if(pic)b.append(pic);b.append(pix(s,{c:c||(cls.includes('go')?'#fff5d6':'#3a1636'),max}));if(note)b.append(pix(note,{c:'#85443a',max}));b.addEventListener('click',()=>{Sound.wake();if(off){Sound.soft();return}Sound.tap();fn()});return b}
const T=(s,o)=>{const d=document.createElement('div');d.className='t';d.setAttribute('role','text');d.setAttribute('aria-label',s.toLowerCase());d.append(pix(s,o));return d};
const box=(cls,...kids)=>{const d=document.createElement('div');d.className=cls;d.append(...kids);return d};
const announce=s=>$('live').textContent=s.toLowerCase();

/* ---------- buttons along the bottom: only for choices, never for making the drink ---------- */
function buttons(){keepHalf();nav.className=mode=='step'||mode=='visit'||mode=='done'&&D.art?'making':'';
 if(mode=='home')return nav.replaceChildren(btn('NEW ORDER',newOrder,{cls:'go',max:roomyNav()?999:50}),btn('FREE POUR',freePour,{max:roomyNav()?999:50}),btn('DRINKS',()=>showBook('DRINKS')),btn('MY CAFE',()=>showCafe('CUPS')));
 if(mode=='visit')return nav.replaceChildren(...Visit.navButtons());
 if(mode=='done')return nav.replaceChildren(btn('DONE',leaveDone,{cls:'go'}),...(D.art&&!cur.hung?[btn('HANG IT UP',()=>{cur.hung=1;hangUp(small(D.art));Sound.art(true);react('happy');announce('Hung across the window');buttons()})]:[]),...(cur.o.m&&!onMenu(cur.o.r)?[btn('KEEP RECIPE',()=>showDesign(cur.o.r),{max:roomyNav()?999:44})]:[]),btn('SHARE',()=>{if(!trip)showCard(D,drinkOf(cur.o).name,cur.stars,Date.now())}));
 const started=touched(),list=[];
 const undo=key()=='art'&&cur.g.past?.length&&cur.o.a=='free'?[btn('UNDO',()=>STEPS.art.undo(cur.g))]:[];
 if(cur.free)return nav.replaceChildren(...(started?[btn('HANG IT UP',()=>{hangUp(small(D.art));Sound.art(true);quit()},{cls:'go',max:roomyNav()?999:50}),...undo,btn('CLEAR',()=>{cur.redo=1;redo()}),btn('SHARE',()=>{if(!trip)showCard(D,'FREE POUR',0,Date.now())})]:[]),quitButton());
if(started)list.push(btn('NEXT',nextStep,{cls:'go'}));list.push(...undo);if(started&&cur.redo)list.push(btn('REDO',redo));if(!started){if(key()=='art'){const free=cur.o.a=='free';list.push(btn(free?'POUR A '+artOf(cur.asked).name:'FREE POUR',()=>{if(trip)return;cur.asked=cur.asked||cur.o.a;cur.o.a=free?cur.asked:'free';cur.g=st().start();fresh();buttons();announce(advice())}))}}nav.replaceChildren(...list,quitButton())}

const roomyNav=()=>innerWidth>520,small=t=>{const f=readArt(t);return packArt(shrink(f,f.n/2))}; // half size is plenty for keeping

/* ---------- a half-made drink: kept on this device, so closing the game or answering a call never loses it ---------- */
const HALF='coffee-half',begun=()=>!!(cur.i||touched()||val());
let half=null;try{half=JSON.parse(localStorage.getItem(HALF))}catch{}
// runs whenever the buttons change, so also at the start of each step, and when the page is put away
function keepHalf(){try{if(mode=='step'&&begun())localStorage.setItem(HALF,JSON.stringify({cur,D,clock}));else localStorage.removeItem(HALF)}catch{}}
const fits=h=>h&&h.cur?.g&&h.D&&h.cur.o&&(h.cur.o.r||DRINKS.some(d=>d.id==h.cur.o.id))&&Array.isArray(h.cur.steps)&&h.cur.steps.every(n=>STEPS[n])&&h.cur.i<h.cur.steps.length&&(!h.cur.steps.includes('syrup')||h.cur.kinds.every(k=>SYRUPS[k]));
// back to the same step. If a newer version of the game can't read an old drink, it starts at home instead
function pickUp(h){if(!fits(h))return;try{cur=h.cur;D=newDrink({...h.D,skin:CUPS.find(c=>c.id==h.D.skin?.id)||skin()});clock=Math.max(clock,+h.clock||0);mode='step';refit();cur.touch=clock;cur.shown=touched();buttons();welcome();update(.01);frame()}catch{closeSheet();cur=null;goHome()}}
// the step waits behind this until she is ready
const welcome=()=>openSheet('WELCOME BACK',null,'',[box('stack',T(cur.free?'FREE POUR':drinkOf(cur.o).name,{big:1.5,max:sheetW()-50}),box('row',btn('KEEP GOING',()=>closeSheet(),{cls:'go'})))],true);
function putAway(){if(mode!='step')return;const g=TOUCH.grab;if(auto)autoOff();else if(g){let_go();if(!trip)st().up(cur.g,g)}if(cur.g.run&&!trip&&sheet.hidden){Sound.hush();welcome()}keepHalf()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)putAway()});addEventListener('pagehide',putAway);

/* ---------- playing an order ---------- */
// free pour: a finished coffee, a full jug, and no order
function freePour(){closeSheet();cur={o:{id:'hlat',a:'free'},free:1,steps:['art'],i:0,v:{},redo:1,locked:false,kinds:[],n:[0,0,0],g:{},touch:0,undo:null};const old=D;D=newDrink({hot:1,fill:'MILK',shot:1,milk:.55,art:'',skin:skin()});mode='step';enter('home',old)}
const range=(a)=>a[Math.random()*a.length|0];
const makeOrder=d=>save.own.includes(d)?ownOrder(d):({id:d.id,p:d.pumps?(save.best[d.id]?range(d.pumps):d.pumps[0]):0,ice:d.ice?(save.best[d.id]?range([d.ice[0],d.ice[0]+1,d.ice[1]]):d.ice[0]):0,a:d.art?nextArt():''});
// a picture joins the orders once the one before it went well. A new one is always asked for first
function nextArt(){const ok=ARTS.filter((a,i)=>!i||save.art[ARTS[i-1].id]>=80),fresh=ok.find(a=>!save.art[a.id]);return(fresh||range(ok)).id}
let lastOrder='';
function randomOrder(){if(!save.made.length)return makeOrder(DRINKS[0]);const a=DRINKS.filter(d=>owned({kind:'drink',x:d}));let pool=[];for(const d of a){if(a.length>1&&d.id==lastOrder)continue;if(d.season&&d.season!=env.season)continue;pool.push(d);if(!save.best[d.id]||d.season)pool.push(d,d)}pool.push(...save.own.filter(d=>d.id!=lastOrder)); // customers order the player's own drinks too
 const d=range(pool.length?pool:a);lastOrder=d.id;return makeOrder(d)}
const perfect=o=>{const d=drinkOf(o);return newDrink({hot:d.hot,p:o.p,syr:d.syrup||'MOCHA',shot:1,milk:.84,fill:d.fill,ice:Array(o.ice).fill(9),whip:d.whip?.9:0,dust:d.top?3:0,top:d.top,art:d.art?sampleArt(o.a||d.art):null,skin:skinFor(d)})};
const photo=(d,w=50,h=66)=>d.hot&&d.art?snap(w,h,()=>vessel((w>>1)-Math.round(w*.08),h*.72,w*1.12,d,{tilt:1})):d.hot?snap(w,h,()=>vessel((w>>1)-4,h-5,h*.8,d)):snap(w,h,()=>vessel(w>>1,h-5,h*(d.whip>.02?.64:.7),d));
const shown=(c,z=1)=>{const dpr=devicePixelRatio||1,u=Math.max(1,Math.round((Math.min(innerWidth,innerHeight)>600?2.2:1.6)*z*dpr))/dpr;c.style.width=c.width*u+'px';c.style.height=c.height*u+'px';return c};
function begin(o){const d=drinkOf(o),opts=Object.keys(SYRUPS).filter(s=>s!=d.syrup),kinds=[d.syrup];while(kinds.length<3)kinds.push(opts.splice(Math.random()*opts.length|0,1)[0]);kinds.sort(()=>Math.random()-.5);
 closeSheet();cur={o,steps:stepsFor(d),i:0,v:{},redo:1,locked:false,kinds,n:[0,0,0],g:{},touch:0,undo:null};const old=D;D=newDrink({hot:d.hot,fill:d.fill,top:d.top,art:d.art?'':null,skin:skinFor(d)});mode='step';enter('home',old)}
function enter(from,old,quick){trip_g=STEPS[from]?cur.g:null;cur.shown=false;cur.undo=JSON.stringify({D,n:cur.n});cur.locked=false;cur.ready=0;cur.g=st().start();cur.touch=clock;pop=null;let_go();if(!quick)travel(from,key(),old);buttons();announce(st().how(cur.o,cur.g)+' or hold the space bar')}
function nextStep(){if(trip)return;learn(stepKey());Sound.hush();const was=key();if(cur.i+1>=cur.steps.length)return finish(was);cur.i++;enter(was)}
function redo(){const u=JSON.parse(cur.undo);D=u.D;cur.n=u.n;delete cur.v[key()];if(key()=='steam')cur.foam=0;if(key()=='art')cur.art=null;cur.redo=0;enter(null,null,true)}
// QUIT sits in the top right corner, away from the hands. It leaves at once if nothing has been made yet, and asks first if there is something to lose
const quitButton=()=>btn('QUIT',askQuit,{cls:'quit'});
function askQuit(){if(trip||TOUCH.grab)return; // a second finger or a palm landing on it mid-pour does nothing
 if(!begun())return quit();Sound.hush();
 openSheet(cur.free?'LEAVE THIS PICTURE?':'LEAVE THIS DRINK?',null,'',[box('stack',box('row',btn('KEEP GOING',()=>closeSheet(),{cls:'go'}),btn('QUIT',()=>{closeSheet();quit()})))],true)}
function quit(){if(trip)return;const was=key();trip_g=cur.g;cur=null;goHome(was)}
function finish(was){const p=cur.steps.map(scoreStep);let avg=p.reduce((a,b)=>a+b,0)/p.length;if(cur.o.m){cur.steps.push('mood');p.push(scoreStep('mood'));avg=mix(avg,p[p.length-1],.35)}cur.p=p;cur.stars=Math.min(starsFor(avg),Math.min(...p)<40?4:5);const o=cur.o;cur.tip=cur.steps.map((n,i)=>[p[i],tipFor(n)]).sort((a,b)=>a[0]-b[0])[0][1]||'EVERY STEP WAS SPOT ON.';
 cur.first=!save.best[o.id];if(o.a&&o.a!='free')save.art[o.a]=Math.max(save.art[o.a]||0,p[cur.steps.indexOf('art')]);save.stars+=cur.stars;save.best[o.id]=Math.max(save.best[o.id]||0,cur.stars);cur.sec=pickSecret();cur.secHit=0;creamNose=false;save.made.push({d:o.id,k:cur.sec&&cur.sec!='nose'?1:0,s:cur.stars,c:D.skin.id,...(o.r?{r:o.r}:{}),p:D.p,y:D.syr,m:+D.milk.toFixed(2),i:D.ice.length,w:+D.whip.toFixed(2),u:D.dust,g:D.good?1:0,...(D.art?{a:small(D.art)}:{}),t:Date.now()});save.made=save.made.slice(-60);cur.gifts=claim();cur.stamped=stampSpecial(o);Visit.drink();keep();
 mode='done';doneAt=clock+.55;starsShown=0;let_go();trip_g=cur.g;travel(was,'done');buttons();announce(cur.stars+' stars. '+recapRows().map(r=>r[0]+' '+r[1]+(r[2]?' perfect':'')).join(', ')+'. '+cur.tip)}
function leaveDone(){if(cur.sec&&cur.sec!='nose')found(cur.sec);creamNose=false;const g=cur.gifts||[],s=cur.stamped;cur=null;goHome('done');if(s||g.length)setTimeout(()=>mode=='home'&&(s?showStamped(g):showGift(g)),900)}
const madeOf=m=>drinkOf({id:m.d,r:m.r}); // the recipe behind a saved drink
const fromMade=m=>newDrink({hot:madeOf(m).hot,fill:madeOf(m).fill,top:madeOf(m).top,p:clamp(+m.p||0,0,6),syr:SYRUPS[m.y]?m.y:'MOCHA',shot:1,milk:clamp(+m.m||0),ice:Array(clamp(m.i|0,0,9)).fill(9),whip:clamp(+m.w||0,0,1.3),dust:clamp(m.u|0,0,6),good:m.g,paw:m.k?1:0,art:typeof m.a=='string'&&m.a?m.a:null,skin:CUPS.find(c=>c.id==m.c)||CUPS[0]});
function goHome(from){const old=D;mode='home';let_go();Sound.hush();const m=save.made[save.made.length-1];D=m?fromMade(m):newDrink({skin:skin()});applyLook();if(from)travel(from,'home',from=='done'?null:old);buttons()}

/* ---------- menus ---------- */
let sheetFocus=null,afterSheet=null; // afterSheet runs once when the open sheet is closed
function closeSheet(){if(sheet.hidden)return;sheet.hidden=true;sheet.replaceChildren();nav.style.display='';sheetFocus?.isConnected&&sheetFocus.focus({preventScroll:true});const f=afterSheet;afterSheet=null;f&&f()}
function openSheet(title,tabs,on,body,mini){const again=!sheet.hidden;if(!again)sheetFocus=document.activeElement;const old=sheet.querySelector('#body'),y=again&&old&&sheet.dataset.k==title+on?old.scrollTop:0;sheet.dataset.k=title+on;sheet.hidden=false;sheet.className=mini===true?'mini':mini||'';sheet.setAttribute('aria-label',title.toLowerCase());nav.style.display='none';
 const h=document.createElement('div');h.id='head';if(tabs)h.append(box('tabs',...tabs.map(([n,f])=>btn(n,f,{sel:n==on}))));else{const q=document.createElement('h2');q.append(T(title,{max:sheetW()-90}));h.append(q)}const x=btn('X',()=>closeSheet());x.setAttribute('aria-label','close');h.append(x);
 const b=box('');b.id='body';b.append(...body);sheet.replaceChildren(h,b);b.scrollTop=y;x.focus({preventScroll:true})}
function showOrder(o){if(o.m&&!o.r)return showMood(o);const d=drinkOf(o),own=save.own.find(q=>q.id==o.id),w=Math.min(sheetW()-50,420);openSheet('NEW ORDER',null,'',[box('stack',shown(photo(perfect(o)),1.25),T(d.name,{big:1.5,max:w}),T(d.about||'YOUR OWN RECIPE',{c:'#85443a',max:w}),T(stepsFor(d).filter(n=>!['grind','tamp','shot'].includes(n)).map(n=>STEPS[n].row(o)).join(', '),{max:w}),box('row',btn('MAKE IT',()=>begin(o),{cls:'go'}),...(own?[btn('CHANGE IT',()=>showDesign(own))]:[]),btn('ANOTHER',newOrder),...(save.made.length?[btn('MOOD ORDER',()=>showOrder(moodOrder()))]:[])))],true)}
const sheetW=()=>innerWidth>innerHeight?innerWidth*.54:Math.min(innerWidth,760);
const lockNote=u=>u.x.card?'STAMP CARD '+u.x.card:'AT '+needs(u)+' *';
function showBook(tab){const tabs=['DRINKS','MADE','PICTURES'].map(n=>[n,()=>showBook(n)]);let body;
 if(tab=='DRINKS')body=[box('row',btn("TODAY'S SPECIAL",showSpecial,{cls:'go'})),box('grid',designTile(),...save.own.map(ownTile),...DRINKS.map(d=>{const u={kind:'drink',x:d},ok=owned(u),o={id:d.id,p:d.pumps?d.pumps[0]:0,ice:d.ice?d.ice[0]:0};return btn(d.name,()=>showOrder(makeOrder(d)),{cls:'it',max:92,pic:shown(photo(perfect(o))),off:!ok,note:ok?(save.best[d.id]?'*'.repeat(save.best[d.id]):'NEW'):lockNote(u)})}))];
 else if(tab=='PICTURES')body=save.pics.length?[...(knows('menu:pictures')?[]:[box('stack',T('TAP A PICTURE TO HANG IT OR TAKE IT DOWN. THE STRING HOLDS '+HANG+'.',{c:'#85443a',max:sheetW()-50})),box('gap')]),box('grid',...[...save.pics].reverse().map(p=>btn(p.h?'HUNG UP':'IN THE BOX',()=>{p.h=p.h?0:1;if(p.h){const up=save.pics.filter(q=>q.h&&q!=p);if(up.length>=HANG)up[0].h=0;hungAt=clock}keep();showBook('PICTURES');learn('menu:pictures')},{cls:'it',sel:!!p.h,max:92,pic:shown(photo(newDrink({hot:1,shot:1,milk:.86,art:p.a,skin:skin()})))})))]:[box('stack',T('POUR SOME LATTE ART, THEN TAP HANG IT UP TO KEEP IT HERE.',{max:sheetW()-60}),box('row',btn('FREE POUR',freePour,{cls:'go'})))];
 else body=save.made.length?[...(save.found.length?[box('stack',T('WYBIE SECRETS  '+save.found.length+' OF '+Object.keys(SECRETS).length),...Object.keys(SECRETS).map(k=>T(save.found.includes(k)?SECRETS[k]:'? ? ?',{c:save.found.includes(k)?'#276043':'#85443a',max:sheetW()-50}))),box('gap')]:[]),...(knows('menu:made')?[]:[box('stack',T('TAP A DRINK TO SEND A PICTURE OF IT.',{c:'#85443a',max:sheetW()-50})),box('gap')]),box('grid',...[...save.made].reverse().map(m=>{const n=clamp(m.s|0,1,5),t=+m.t||0,name=drinkOf({id:m.d,r:m.r}).name,e=btn('*'.repeat(n),()=>{learn('menu:made');showCard(fromMade(m),name,n,t,()=>showBook('MADE'))},{cls:'it',c:'#a33c5c',pic:shown(photo(fromMade(m))),note:new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'}).toUpperCase()});e.setAttribute('aria-label','picture of '+name.toLowerCase()+', '+n+' stars');return e}))]:[box('stack',T('EVERY DRINK YOU FINISH IS KEPT HERE.',{max:sheetW()-60}))];
 openSheet('DRINKS',tabs,tab,body)}
function showCafe(tab){const tabs=['CUPS','ROOM','OUTSIDE','MORE'].map(n=>[n,()=>showCafe(n)]);let body=[];const upd=()=>{keep();applyLook();if(mode=='home'&&!save.made.length)D=newDrink({skin:skin()});showCafe(tab)};
 if(tab=='CUPS')body=[box('grid',...CUPS.map(c=>{const u={kind:'cup',x:c},ok=owned(u);return btn(c.name,()=>{save.cup=c.id;upd()},{cls:'it',max:92,sel:save.cup==c.id,off:!ok,note:ok?null:lockNote(u),pic:shown(photo(newDrink({p:2,shot:1,milk:.84,ice:Array(6).fill(9),skin:c})))})}))];
 if(tab=='ROOM')for(const s in SLOTS)body.push(T(SLOTS[s]),box('row',...DECOR.filter(d=>d.slot==s).map(d=>{const u={kind:'decor',x:d},ok=owned(u);return btn(d.name,()=>{save.decor[s]=d.id;upd()},{sel:save.decor[s]==d.id,off:!ok,note:ok?null:lockNote(u)})})));
 if(tab=='OUTSIDE')for(const[f,l,a]of[['season','SEASON',SEASONS],['time','TIME OF DAY',TIMES],['sky','WEATHER',SKIES]])body.push(T(l),box('row',...['AUTO',...a].map(v=>btn(v,()=>{save.out[f]=v;upd()},{sel:save.out[f]==v}))));
 if(tab=='MORE'){body=[T('SOUNDS'),box('row',...[true,false].map(v=>btn(v?'ON':'OFF',()=>{save.snd=v;upd()},{sel:save.snd==v}))),T('MUSIC'),box('row',...[true,false].map(v=>btn(v?'ON':'OFF',()=>{save.mus=v;upd()},{sel:save.mus==v}))),box('note',T('ON AN IPHONE, CHECK THE SILENT SWITCH IF YOU HEAR NOTHING.',{c:'#85443a',max:sheetW()-50}))];body.push(box('gap'),T('INSTRUCTIONS'),box('row',btn('SHOW ME AGAIN',()=>{save.learned=[];upd();announce('Instructions are back')},{off:!save.learned.length})),box('note',T(save.learned.length?'BRINGS BACK THE WRITTEN STEPS, ONE TIME EACH.':'YOU WILL SEE EACH STEP EXPLAINED ONCE.',{c:'#85443a',max:sheetW()-50})));if(window.claude){const sh=document.createElement('claude-share');sh.style.marginTop='18px';body.push(sh)}}
 openSheet('MY CAFE',tabs,tab,body)}
function giftPic(u){if(u.kind=='drink'){const d=u.x;return photo(perfect({id:d.id,p:d.pumps?d.pumps[0]:0,ice:d.ice?d.ice[0]:0}))}if(u.kind=='cup')return photo(newDrink({p:2,shot:1,milk:.84,ice:Array(6).fill(9),skin:u.x}),84,108);
 return snap(70,58,()=>{const d=decor;decor={...d,[u.x.slot]:u.x.id};G={...G,lx:35,ly:40,ax:35,ay:50,art:[8,6,54,44]};try{if(u.x.slot=='wall'){wallArt();if(u.x.id=='clock')clockLife()}if(u.x.slot=='lamp'){lampShade();if(u.x.id!='moon')ell(35,43,3,2.4,ID.glow,.97)}if(u.x.id=='stars')for(let i=0;i<4;i++)paperStar(i*18+8,15+i%2*5,.7);else if(u.x.slot=='lights')for(let i=0;i<4;i++){rect(i*18+8,14,1,3,ID.choc,.4);ell(i*18+8,20,3,u.x.id=='fairy'?3:4,u.x.id=='fairy'?ID.glow:[ID.pink,ID.gold,ID.teal][i%3],.8)}if(u.x.slot=='bed')drawCat(34,54,{bed:u.x.id,pose:'loaf',eyes:'half'});if(u.x.slot=='counter'){counterItem();if(u.x.id=='record')recordLife(G.ax,G.ay)}}finally{decor=d}})}
function showGift(g){const u=g[0],use=()=>{if(u.kind=='cup')save.cup=u.x.id;if(u.kind=='decor')save.decor[u.x.slot]=u.x.id;keep();applyLook()},on=()=>g.length>1?showGift(g.slice(1)):closeSheet();Sound.gift();
 openSheet('A GIFT FOR THE CAFE',null,'',[box('stack',shown(giftPic(u),1.4),T(u.x.name,{big:1.5,max:sheetW()-50}),T(u.kind=='drink'?'A NEW DRINK TO MAKE':u.kind=='cup'?'A NEW CUP':'A NEW DECORATION',{c:'#85443a'}),box('row',u.kind=='drink'?btn('MAKE IT NOW',()=>showOrder(makeOrder(u.x)),{cls:'go'}):btn('USE IT',()=>{use();on()},{cls:'go'}),btn('LATER',on)))],true)}

// 30 frames a second suits pixel art, but pouring follows a finger, so it gets every frame the device can manage
let last=0,minute=0,cost=20;function loop(t){requestAnimationFrame(loop);const quick=mode=='step'&&key()=='art'&&!trip&&cost<11;if(document.hidden||t-last<(quick?12:30))return;const dt=Math.min(.12,(t-last)/1000),t0=performance.now();last=t;update(dt);frame();cost=mix(cost,performance.now()-t0,.1);if((minute+=dt)>60){minute=0;if(mode=='home'){const a=JSON.stringify(env);look();if(a!=JSON.stringify(env)||save.special?.day!=dayKey())applyLook()}}}
// if the page is updated while someone is mid-drink, put them back where they were
const hot=window.claude?.hot;function boot(d){applyLook();goHome();if(d?.cur&&d.mode=='step'&&d.cur.g){cur=d.cur;D=d.D;mode='step';enter(null,null,true)}else pickUp(half);buttons();if(!save.made.length&&mode=='home')showOrder(makeOrder(DRINKS[0]));requestAnimationFrame(loop)}
hot?.snapshot?.(()=>({mode,cur,D}));hot?.ready?hot.ready(boot):boot(hot?.data);
