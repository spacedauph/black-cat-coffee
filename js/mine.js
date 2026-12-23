/* MINE: drinks with no fixed recipe.
   1. Design your own: pick what goes in, name it, and it joins the menu.
   2. Mood orders: the customer describes a feeling, and the player decides which drink fits.
   Both use the same chooser. A recipe is one small object:
   {id, name, cup, hot, syrup, p:pumps, ice:cubes, fill, whip, top, art} */
const OWN=24,NAME=20; // how many designed drinks the menu holds, and letters in a name
const cleanName=s=>[...String(s||'').normalize('NFD').replace(/[\u2018\u2019]/g,"'").toUpperCase()].filter(c=>FONT[c]).join('').replace(/ +/g,' ').slice(0,NAME);
// makes any recipe safe and possible: no ice in hot drinks, no latte art under whipped cream. Also used on saved ones
function cleanDrink(q){if(!q||typeof q!='object')return null;const hot=q.hot?1:0,syrup=SYRUPS[q.syrup]?q.syrup:'',fill=['MILK','CREAM','WATER'].includes(q.fill)?q.fill:'MILK',whip=q.whip?1:0;
 return{id:String(q.id||''),name:cleanName(q.name).trim(),cup:CUPS.some(c=>c.id==q.cup)?q.cup:'',hot,syrup,p:syrup?clamp(Math.round(+q.p)||2,1,4):0,ice:hot?0:clamp(Math.round(+q.ice)||6,1,9),fill,whip,top:['COCOA','CINNAMON'].includes(q.top)?q.top:'',art:hot&&!whip&&fill!='WATER'&&ARTS.some(a=>a.id==q.art)?q.art:''}}
const skinFor=d=>CUPS.find(c=>c.id==d.cup)||skin();
const sameDrink=(a,b)=>['hot','syrup','p','ice','fill','whip','top','art'].every(k=>a[k]==b[k]);
const onMenu=r=>save.own.some(d=>sameDrink(d,r));
const ownOrder=d=>({id:d.id,p:d.p,ice:d.ice,a:d.art,r:cleanDrink(d)});

/* ---------- the chooser: a picture that stays in view, and a row of choices for each part ---------- */
const artOpen=()=>ARTS.filter((a,i)=>!i||save.art[ARTS[i-1].id]>=80); // pictures unlocked so far
// q = the recipe being changed, again = draws the menu again after each choice
function chooser(q,again,{cup}={}){const set=o=>{Object.assign(q,cleanDrink({...q,...o}));again()};
 const row=(title,list)=>[T(title),box('row',...list.map(([name,o,off,note])=>btn(name,()=>set(o),{sel:Object.keys(o).every(k=>q[k]==o[k]),off,note})))];
 return box('chooser',box('pic',shown(photo(perfect(ownOrder(q))),1.25)),box('',
  ...row('HOT OR ICED',[['ICED',{hot:0}],['HOT',{hot:1}]]),
  ...(q.hot?[]:row('ICE',[['FEW',{ice:4}],['SOME',{ice:6}],['LOTS',{ice:8}]])),
  ...row('SYRUP',[['NONE',{syrup:''}],...Object.keys(SYRUPS).map(s=>[s,{syrup:s}])]),
  ...(q.syrup?row('PUMPS',[1,2,3,4].map(n=>[String(n),{p:n}])):[]),
  ...row('FILL IT WITH',['MILK','CREAM','WATER'].map(f=>[f,{fill:f}])),
  ...row('WHIPPED CREAM',[['NO',{whip:0}],['YES',{whip:1}]]),
  ...row('SPRINKLE',[['NONE',{top:''}],['COCOA',{top:'COCOA'}],['CINNAMON',{top:'CINNAMON'}]]),
  ...(q.hot&&!q.whip&&q.fill!='WATER'?row('LATTE ART',[['NONE',{art:''}],...artOpen().map(a=>[a.name,{art:a.id}])]):[]),
  ...(cup?row('CUP',CUPS.map(c=>{const u={kind:'cup',x:c},ok=owned(u);return[c.name,{cup:c.id},!ok,ok?null:lockNote(u)]})):[])))}

/* ---------- 1. design your own ---------- */
const blank=()=>cleanDrink({hot:0,ice:6,syrup:'VANILLA',p:2,fill:'MILK',cup:save.cup});
let draft=null; // kept when the menu is closed, so nothing is lost by accident
const pick=a=>a[Math.random()*a.length|0];
// a name from what is in the cup
function nameIdea(d){const first=[...(d.hot?['COZY','FIRESIDE','SLOW MORNING','WARM']:['FROSTY','COOL','BREEZY','ICY']),'MIDNIGHT','VELVET','LUCKY','WYBIE'],last=[...(d.whip?['CLOUD','SNOWDRIFT']:[]),...(d.fill=='WATER'?['SPLASH','SHADOW']:['DREAM','SWIRL']),...(d.art?['PAINTING']:[]),'CUP','WHISKER'],mid=d.syrup;
 for(let i=0;i<30;i++){const n=[pick(first),mid,pick(last)].filter(Boolean).join(' ');if(n.length<=NAME&&n!=d.name)return n}return cleanName([mid||'BLACK CAT',pick(last)].join(' '))}
function showDesign(from){if(from)draft={...cleanDrink(from),cup:from.cup||save.cup};draft=draft||blank();const d=draft,old=save.own.find(q=>q.id&&q.id==d.id),again=()=>showDesign();
 const name=document.createElement('input');name.type='text';name.id='name';name.maxLength=NAME;name.value=d.name;name.placeholder='TAP TO NAME IT';name.autocomplete='off';name.spellcheck=false;name.setAttribute('autocapitalize','characters');name.setAttribute('enterkeyhint','done');name.setAttribute('aria-label','name of your drink');
 name.addEventListener('input',e=>{d.name=cleanName(name.value);if(!e.isComposing&&name.value!=d.name)name.value=d.name});name.addEventListener('change',()=>{name.value=d.name});name.addEventListener('blur',()=>scrollTo(0,0));name.addEventListener('keydown',e=>{if(e.key=='Enter')name.blur()});
 const full=!old&&save.own.length>=OWN,add=()=>{d.name=d.name.trim()||nameIdea(d);const q=cleanDrink({...d,id:old?old.id:'my'+Date.now().toString(36)});if(old)save.own[save.own.indexOf(old)]=q;else save.own.push(q);draft=null;if(mode=='done'&&cur.o.r)cur.o.r.name=q.name; // the drink just made gets its new name too, also on its picture card
  keep();Sound.gift();announce(q.name+' is on the menu');
  if(mode=='home')showOrder(ownOrder(q));else{closeSheet();buttons()}};
 openSheet(old?'CHANGE YOUR DRINK':'DESIGN YOUR OWN',null,'',[chooser(d,again,{cup:1}),T('NAME'),box('row',name,btn('NAME IDEA',()=>{d.name=nameIdea(d);again()})),
  ...(full?[T('YOUR MENU IS FULL. REMOVE A DRINK TO ADD THIS ONE.',{c:'#85443a',max:sheetW()-50})]:[]),
  box('row',btn(old?'SAVE IT':'ADD TO MENU',add,{cls:'go',off:full}),btn('START OVER',()=>{draft={...blank(),id:old?old.id:''};again()}),...(old?[btn('REMOVE',()=>dropDrink(old))]:[]))],'roomy')}
function dropDrink(d){openSheet('TAKE IT OFF THE MENU?',null,'',[box('stack',shown(photo(perfect(ownOrder(d))),1.25),T(d.name,{big:1.5,max:sheetW()-50}),box('row',btn('KEEP IT',()=>showDesign(d),{cls:'go'}),btn('REMOVE IT',()=>{save.own=save.own.filter(q=>q!=d);delete save.best[d.id];draft=null;keep();showBook('DRINKS')})))],true)}
// tiles for the DRINKS menu
const plus=()=>snap(50,66,()=>{rect(22,24,6,24,ID.pink,.6);rect(13,33,24,6,ID.pink,.6)});
const designTile=()=>btn('DESIGN YOUR OWN',()=>{if(draft&&draft.id)draft=null;showDesign()},{cls:'it',max:92,pic:shown(plus())});
const ownTile=d=>btn(d.name,()=>showOrder(ownOrder(d)),{cls:'it',max:92,pic:shown(photo(perfect(ownOrder(d)))),note:save.best[d.id]?'*'.repeat(save.best[d.id]):'YOURS'});

/* ---------- 2. mood orders ---------- */
const moodOf=o=>MOODS.find(m=>m.id==o.m)||MOODS[0];
// the words a MOODS want can use, worked out from the recipe. Each syrup adds its own (t in SYRUPS)
function feelOf(d){const f=new Set(d.syrup?SYRUPS[d.syrup].t.split(' '):[]),add=(w,on)=>on&&f.add(w);
 add('hot',d.hot);add('iced',!d.hot);add('icy',d.ice>=8);
 add('syrup',d.syrup);add('plain',!d.syrup);add('hint',d.p==1);add('gentle',d.p==1||d.p==2);add('sweet',d.p>=3);
 add('light',d.fill=='WATER');add('milky',d.fill!='WATER');add('cream',d.fill=='CREAM');add('creamy',d.fill=='CREAM'||d.whip);
 add('whip',d.whip);add('nowhip',!d.whip);add('top',d.top);add('art',d.art);add('bare',!d.whip&&!d.top&&!d.art);
 add('choc',d.top=='COCOA');add('spice',d.top=='CINNAMON');return f}
const missed=(m,d)=>{const f=feelOf(d);return m.want.filter(w=>!w[1].split(' ').some(t=>f.has(t))).sort((a,b)=>b[0]-a[0])};
const moodScore=(m,d)=>Math.max(30,100-missed(m,d).reduce((t,w)=>t+w[0],0));
// rated like a step, but only added once the drink is finished
STEPS.mood={row:()=>'FITS THE MOOD',score:()=>moodScore(moodOf(cur.o),cur.o.r),tip:()=>missed(moodOf(cur.o),cur.o.r)[0]?.[2]||''};
let lastMood='';
const moodFits=m=>Object.entries(m.when||{}).every(([k,v])=>v.includes(env[k]));
// moods that match the window right now come up more often
function moodOrder(){const pool=MOODS.filter(m=>moodFits(m)&&m.id!=lastMood).flatMap(m=>m.when?[m,m,m]:[m]);lastMood=pick(pool).id;return{m:lastMood}}
const newOrder=()=>showOrder(save.made.length>2&&Math.random()<.3?moodOrder():randomOrder());
let idea=null,ideaFor=null; // what has been picked so far, and for which order
function showMood(o){const m=moodOf(o);if(ideaFor!=o){ideaFor=o;idea=cleanDrink({hot:0,ice:6,fill:'MILK'})}
 const make=()=>{learn('menu:mood');const r=cleanDrink({...idea,id:'mood',name:m.name,cup:''});begin({...ownOrder(r),id:'mood-'+m.id,m:m.id})};
 openSheet(m.say,null,'',[...(knows('menu:mood')?[]:[T('NO RECIPE THIS TIME. WHAT WOULD YOU MAKE?',{c:'#85443a',max:sheetW()-50}),box('gap')]),chooser(idea,()=>showMood(o)),
  box('row',btn('MAKE IT',make,{cls:'go'}),btn('USE A DRINK I KNOW',()=>pickKnown(o)),btn('ANOTHER MOOD',()=>showOrder(moodOrder())))],'roomy')}
// start from something on the menu, then change it or make it as it is
function pickKnown(o){const known=[...save.own,...DRINKS.filter(d=>owned({kind:'drink',x:d})).map(d=>cleanDrink({...d,p:d.pumps?.[0],ice:d.ice?.[0]}))];
 openSheet(moodOf(o).say,null,'MENU',[box('grid',...known.map(d=>btn(d.name,()=>{idea=cleanDrink({...d,ice:d.ice<5?4:d.ice<7?6:8});showMood(o)},{cls:'it',max:92,pic:shown(photo(perfect(ownOrder(d))))}))),box('gap'),box('row',btn('BACK',()=>showMood(o)))],'roomy')}
