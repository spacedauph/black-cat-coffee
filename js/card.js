/* PICTURE CARD: turns a finished drink into a photo to send to someone.
   The scene is the real cafe, drawn on its own little canvas: same decorations, season, time and weather.
   Then it gets a paper frame with the drink's name, and is enlarged so every dot stays sharp. */
const SHOT=[144,142],PAPER=[160,200],BLOW=7; // sizes in dots, and how many pixels each dot becomes
const dayOf=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}).toUpperCase();
// drinks without latte art stand on the counter, with Wybie on the windowsill
function cardCafe(d,stars){const keep=bM;Object.assign(G,{tall:false,big:false,C:104,edge:136,base:128,lx:42,ly:22,mx:-300,bx:-300,ax:122,ay:112,cup:42,win:[70,14,64,66],art:[0,0,0,0],sill:[102,83]});
 try{room(false);bM=M.slice();weather();decorLife();drawString();glows()}finally{bM=keep}
 drawCat(...G.sill,{bed:decor.bed,pose:'sit',eyes:stars>=5?'shut':'half',love:stars>=5?.6:0});
 shadow(44,130,27,5);vessel(d.hot?40:42,128,d.hot?92:d.whip>.02?84:98,d,{straw:1.24})}
// latte art is seen from above, with Wybie peeking over the far side of the counter
function cardArt(d,stars){Object.assign(G,{tall:true,lx:40,ly:0,win:[0,0,0,0]});room(true);const f=floorY(),m=M.slice(f*W),s=S.slice(f*W);
 catShape(()=>{ball(112,f+4,10,9,ID.cat,.26);catHead(102,f-18,stars>=5?'shut':'open',{gaze:[-1,1]})},96,128);M.set(m,f*W);S.set(s,f*W);O.fill(0);
 for(const a of[-7,7])thing(()=>ell(112+a,f,3,2.4,ID.cat,.36),0,107+a,117+a);
 shadow(68,121,37,7);vessel(65,116,110,d,{tilt:1})}
function cardFrame(name,stars,t){const I=ID.ui,[w,h]=PAPER,[sw,sh]=SHOT;rect(0,0,w,h,I,(x,y)=>x==0||y==0||x==w-1||y==h-1?.75:.98);rect(7,7,sw+2,sh+2,I,.05);
 let z=2,ls=wrap(name,sw/2);if(ls.length>2||ls.some(l=>wide(l)>sw/2)){z=1;ls=wrap(name,sw).slice(0,3)}
 ls.forEach((l,i)=>text(l,0,0,(a,b)=>rect(((w-wide(l)*z)>>1)+a*z,(ls.length*z>2?155:161)+i*(z>1?13:8)+b*z,z,z,I,.05)));
 const day=dayOf(t),y=184;if(stars)for(let i=0;i<5;i++)art(STAR,8+i*9,y,I,i<stars?.42:.7);else say('BLACK CAT COFFEE',8,y+1,I,.42);say(day,w-8-wide(day),y+1,I,.22)}
function drinkCard(d,name,stars,t){d={...d,ice:d.ice.map(()=>9)};const scene=snap(...SHOT,()=>(d.hot&&d.art?cardArt:cardCafe)(d,stars),false),paper=snap(...PAPER,()=>cardFrame(name,stars,t)),c=document.createElement('canvas'),g=c.getContext('2d');
 c.width=PAPER[0]*BLOW;c.height=PAPER[1]*BLOW;g.imageSmoothingEnabled=false;g.drawImage(paper,0,0,c.width,c.height);g.drawImage(scene,8*BLOW,8*BLOW,SHOT[0]*BLOW,SHOT[1]*BLOW);return c.toDataURL('image/png')}

// phones only open their share menu straight from a tap, so the file is ready before the button appears
function showCard(d,name,stars,t,back){const url=drinkCard(d,name,stars,t),raw=atob(url.split(',')[1]),file=new File([Uint8Array.from(raw,c=>c.charCodeAt(0))],'coffee-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.png',{type:'image/png'});
 const pic=new Image(),dpr=devicePixelRatio||1,side=innerWidth>innerHeight,beside=side&&innerHeight<500,room=side?innerHeight-(beside?104:190):innerHeight*.72-200;pic.src=url;pic.className='print';pic.alt='Picture of '+name.toLowerCase();
 pic.style.width=PAPER[0]*Math.max(1,Math.floor(Math.min(room/PAPER[1],(sheetW()-(beside?190:50))/PAPER[0],3)*dpr))/dpr+'px';
 const download=()=>{const a=document.createElement('a');a.href=url;a.download=file.name;a.click();announce('Picture saved')};let can=false;try{can=!!navigator.canShare?.({files:[file]})}catch{}
 const draw=()=>openSheet('YOUR PICTURE',null,'',[box(beside?'stack beside':'stack',pic,box('row',can?btn('SEND IT',send,{cls:'go'}):btn('SAVE IT',download,{cls:'go'}),...(back?[btn('BACK',back)]:[])))],true);
 // closing the share menu is not an error. Anything else means this browser can't share after all, so offer saving
 const send=()=>navigator.share({files:[file]}).catch(e=>{if(e.name=='AbortError'||e.name=='InvalidStateError'||!pic.isConnected)return;can=false;draw()});draw()}
