/* CAT: drawn from photos. Black coat with a blue sheen, amber eyes under heavy lids,
   big wide ears with silver tufts, a few white hairs on the chest, long pale whiskers. */
const HEAD=['.22........','2332.......','23w32......','23w32......','23ww32.....','.23ww322222','.2233222333','.2212222234','..222222223','..21eeee122','..22eepe122','..221eee113','..222211113','..222222134','...22221133','...2222211n','....2222221','.....222222','.......2222'];
const TONE={1:.08,2:.24,3:.42,4:.6,n:.5};
// gaze = [-1..1, -1..1] moves the pupils, wide = big round pupils, flat = ears pressed down, flip = upside down, back = seen from behind
function catHead(x,y,eyes,{gaze,wide,flat,flip,back}={}){const I=ID;y--;const row=j=>flip?y+18-j:y+j;for(let j=0;j<19;j++)for(let i=0;i<21;i++){let c=HEAD[j][i<11?i:20-i];if(c=='.'||flat&&j<3)continue;
  if(back&&'wepn'.includes(c))c='2';if(gaze&&(c=='e'||c=='p')){const a=i<11?i-4:i-13,b=j-9,X=clamp(Math.round(1.5+gaze[0]*1.5),0,3),Y=clamp(Math.round(1+gaze[1]),0,2);c=a==X&&(b==Y||wide)||wide&&b==1&&a==X+(X>1?-1:1)?'p':'e'}
  if(c=='e'||c=='p'){if(eyes=='shut')c=j==10?'1':j==11?'3':'2';else if(eyes=='half'&&j==9)c='1'}
  if(c=='w')put(x+i,row(j),I.steel,.62);else if(c=='e')put(x+i,row(j),I.glow,j==11?.42:.56);else if(c=='p')put(x+i,row(j),I.cat,.02);else put(x+i,row(j),I.cat,TONE[c])}
 if(back)return;
 if(creamNose&&!flat&&!flip)for(const[a,b]of[[9,14],[10,14],[11,14],[9,13],[10,13],[10,12]])put(x+a,y+b,I.cream,b==14?.82:.98);
 for(const s of[-1,1])for(const[a,b]of[[7,14],[9,13],[11,13],[8,16],[10,17]])put(x+10+s*a,row(b),I.steel,.5)}
// a black cat on a dark window needs a thin line of light along its back
const catShape=(fn,x0,x1)=>{const id=obj=++uid;fn();for(let y=1;y<H;y++)for(let x=Math.max(1,x0|0);x<Math.min(W-1,x1);x++){const i=y*W+x;if(O[i]==id&&M[i]==ID.cat){if(O[i-W]!=id)S[i]=.7;else if(O[i-1]!=id||O[i+1]!=id)S[i]=Math.max(S[i],.46)}}obj=0};
const deepBed=b=>b=='basket'||b=='box'; // he sits down inside these, so they are drawn in front of him
function catBed(x,y,kind,front){const I=ID;if(kind=='box'){thing(()=>{for(const s of[-1,1])for(let i=0;i<7;i++)rect(x+s*(20+i)-(s<0?0:1),y-11+(i*.7|0),2,3,I.gold,.5);rect(x-20,y-11,40,12,I.gold,(i,j)=>(j<1?.62:.46)-(i>33?.1:0)-(j>9?.08:0));rect(x-3,y-11,6,12,I.cream,.7);art(ART.heart,x+7,y-8,I.pink,.45)},0,x-30,x+30);return}
 if(kind=='basket'){thing(()=>{for(let j=0;j<11;j++){const r=21-j*.35;for(let a=-r;a<=r;a++)put(x+a,y-10+j,I.cream,.74-(a/r+.3)**2*.3-(j%3==2?.16:0)-((a+j)%4==0?.05:0))}rect(x+14,y-11,5,6,I.wood,(i,j)=>.8-j*.06)},0,x-24,x+24);return}
 if(front)return;const m=kind=='gold'?I.gold:I.leaf;thing(()=>{ell(x,y-2,23,4,m,(a,b)=>.62-b*.18+(hash(a*20|0,b*6|0)-.5)*.16);if(kind=='gold')for(let i=-20;i<21;i+=6)line(x+i,y-4,x+i+3,y,m,.4)},0,x-26,x+26)}
let creamNose=false;
function drawCat(x,y,{pose='loaf',eyes='shut',bed='sage',love=0,look={},lean=0,paw=0,dir=1}={}){
 const I=ID.cat,br=still?0:Math.sin(clock*1.5)*.7,up=bed=='none'?0:deepBed(bed)?(pose=='loaf'?9:5):2;x=Math.round(x);if(!deepBed(bed)&&bed!='none')catBed(x,y,bed);
 if(pose=='loaf')catShape(()=>{ball(x+6,y-up-7,15,8+br,I,.3);line(x+20,y-up-2,x+4,y-up-1,I,.34,2);catHead(x-21,y-up-17,eyes,look)},x-26,x+28);
 else{const sw=still?0:Math.sin(clock*1.7)*3;catShape(()=>{for(let i=0;i<13;i++)rect(x+7+i,y-up-3-Math.max(0,i-7)*.9-Math.sin(i/12*1.6)*sw*.5,2,3,I,.3);
   ball(x+1,y-up-9,11,10,I,.28);ball(x,y-up-15,8,10,I,.3);rect(x-6,y-up-9,5,9,I,(i)=>i==1?.4:.26);rect(x+1,y-up-9,5,9,I,(i)=>i==1?.4:.26);rect(x-1,y-up-8,2,8,I,.06);if(paw)for(let i=0;i<4;i++)line(x+dir*4,y-up-10+i,x+dir*(6+paw*11),y-up-5-Math.sin(paw*3.14)*7+i,I,.34);catHead(x-10+Math.round(lean),y-up-34+Math.round(Math.abs(lean)*.5),eyes,look)},x-20,x+26);
  for(const[a,b]of[[-2,0],[-2,1],[1,2],[1,3],[-1,5]])put(x+a,y-up-15+b,ID.steel,.5)}
 if(deepBed(bed))catBed(x,y,bed,1);
 if(pose=='loaf'&&eyes=='shut'&&!still&&!love){const z=clock%4;if(z<3)say('Z',Math.round(x-2+z*2),Math.round(y-24-z*4),ID.sky,.95)}
 if(love)for(let i=0;i<3;i++){const t=(1-love)*1.2-i*.15;if(t>0&&t<1)art(ART.heart,x-6+i*7+Math.sin(t*6+i)*2,y-30-t*22-(pose=='sit'?14:0),ID.pink,.62)}}

/* WYBIE'S REACTIONS. In the cafe he watches from the sill and hops down to bat away dropped ice.
   In close-ups he peeks up from behind the counter when something interesting happens. */
const wyb={m:'',t:0,up:0,till:-9,mood:'',cheer:0,ice:null,x:0,d:1};
const HOPS=[['hop',.5],['stare',.55],['bat',.28],['proud',.6],['back',.5]];
const ZOOM=[['leap',.4],['zoom',2.7],['home',.45]];
const react=(mood,s=2)=>{wyb.mood=mood;wyb.till=clock+s;if(mood=='happy')wyb.cheer=1};
function wybIce(f){if(wyb.m||still||f.x<10||f.x>W-10)return false;const d=f.x<G.cup?-1:1;Object.assign(wyb,{m:'hop',t:0,ice:{x:f.x,y:G.base+3,r:f.r},d:-d,x:clamp(f.x+d*19,15,W-15)});if(Math.abs(wyb.x-f.x)<14){wyb.d=d;wyb.x=f.x-d*19}Sound.meow();return true}
function wybTick(dt){Visit.roomTick(dt);wyb.cheer=Math.max(0,wyb.cheer-dt*.5);if(wyb.m){const seq=ZOOM.some(h=>h[0]==wyb.m)?ZOOM:HOPS,i=seq.findIndex(h=>h[0]==wyb.m);wyb.t+=dt/seq[i][1];if(wyb.m=='bat'&&wyb.t>.5&&!wyb.ice.hit){wyb.ice.hit=clock;Sound.tap();Sound.clink()}if(wyb.t>=1){wyb.t=0;wyb.m=seq[i+1]?.[0]||'';if(wyb.m=='proud'||wyb.m=='')Sound.tap();if(!wyb.m)wyb.ice=null}}
 const want=mode!='home'&&mode!='visit'&&viewOf(mode=='done'?'done':key())=='near'&&!trip&&(clock<wyb.till||love>.05||wybCares());wyb.up=still?+want:clamp(wyb.up+(want?dt*3.5:-dt*4))}
// what is worth getting up for, step by step
function wybCares(){if(mode=='done')return clock-doneAt>1;const n=key(),g=cur.g,v=val();return n=='grind'?g.lock&&v>7&&g.busy>0:n=='shot'?g.run&&v>3:n=='steam'?g.d>0:n=='whip'?D.whip>.15:n=='top'?v>0:n=='art'?g.f>0||cur.locked:false}
function wybEyes(hx,hy){let t=null;if(wyb.ice)t=wyb.m=='hop'||wyb.m=='back'?null:[wyb.ice.x,wyb.ice.y+(wyb.ice.hit?20:0)];else if(mode=='step'){const g=cur.g,n=key();t=g.fly&&g.fly[0]?[g.fly[0].x,g.fly[0].y]:g.held||(n=='fill'&&(TOUCH.grab||auto)?[g.x,g.y]:n=='shot'?[spotShot().cx,spotShot().hb+10]:n=='steam'?[spotSteam().cx,spotSteam().top-g.l]:n=='grind'?[spotBench().cx,spotBench().y-20]:n=='art'?[g.x,g.y]:n=='whip'||n=='top'?[g.x,spotMug().top-20]:TOUCH.grab?[TOUCH.x,TOUCH.y]:null)}else if(mode=='done')t=[donePose().x,donePose().b-donePose().h*.6];return t&&[clamp((t[0]-hx)/38,-1,1),clamp((t[1]-hy)/45,-1,1)]}
const over=()=>mode=='step'&&adviceKind()=='over';
// on the sill
function wybRoom(){const sit=mode!='home'||Visit.awake(),blink=clock%4.3<.16,[x,y]=G.sill,cheer=Math.max(love,wyb.cheer);if(wyb.m){catBed(x,y,decor.bed);return}
 if(Visit.room(cheer))return;
 const gaze=sit&&wybEyes(x,y-26),pour=mode=='step'&&key()=='fill'&&cur.g.f>.02,bad=over();
 drawCat(x,y,{bed:decor.bed,pose:sit?'sit':'loaf',eyes:cheer>.05||blink?'shut':sit?(gaze||bad?'open':clock%9<5?'half':'open'):'shut',love:cheer,look:{gaze,wide:pour||bad||gaze&&key&&mode=='step'&&key()=='ice',flat:bad},lean:gaze?gaze[0]*2+(pour&&!still?Math.sin(clock*5)*.6:0):0});if(love>.1)nameTag(x,y+3)}
function nameTag(x,y,t='WYBIE'){const w=wide(t)+8;x-=w>>1;obj=++uid;rect(x,y,w,11,ID.ui,(i,j)=>i==0||j==0||i==w-1||j==10?.05:.9);say(t,x+4,y+3,ID.ui,.42);obj=0}
// down on the counter with the dropped cube
function wybCounter(){if(!wyb.m)return;if(ZOOM.some(h=>h[0]==wyb.m))return wybZoom();const t=wyb.t,m=wyb.m,f=wyb.ice,Y=G.base+4,e=m=='hop'?t:m=='back'?1-t:1,[sx,sy]=G.sill,x=mix(sx,wyb.x,e),y=mix(sy,Y,e)-Math.sin(e*3.14)*22;if(e==1)shadow(x+2,Y+1,17,4);
 if(f.hit){const a=clock-f.hit;if(a<.9){f.x+=wyb.d*1.6;iceCube(f.x,f.y-30*a+190*a*a,f.r+a*9*wyb.d)}}else{shadow(f.x+1,f.y+4,7,2);iceCube(f.x,f.y,f.r)}
 drawCat(x+(m=='stare'&&!still?Math.round(Math.sin(clock*26)*.8):0),y,{bed:'none',pose:'sit',eyes:m=='proud'&&t>.35?'half':'open',look:{gaze:wybEyes(x,y-26),wide:m=='stare'||m=='bat',flat:false},lean:m=='stare'?wyb.d*2:0,paw:m=='bat'?t:0,dir:wyb.d})}
// peeking over the counter in a close-up
const peekX=()=>G.tall?(mode=='step'&&key()=='art'||mode=='done'&&D.art?W-22:mode=='step'&&(key()=='whip'||key()=='top')?16:22):W-(W>300?52:15);
function wybPeek(slide=0,up=wyb.up){if(up<=.02)return;const f=peekY(),x=Math.round(peekX()+slide),h=Math.round(sm(up)*18),y=f-h,save=[];if(x<-16||x>W+16)return;for(let j=0;j<32;j++)for(let i=-14;i<=14;i++){const q=(f+j)*W+x+i;if(x+i>=0&&x+i<W&&f+j<H)save.push([q,M[q],S[q]])}
 const n=mode=='step'?key():'',bad=over()||clock<wyb.till&&wyb.mood=='wow',cheer=Math.max(love,wyb.cheer,mode=='done'&&cur&&cur.stars>=4&&clock-doneAt<4?.3+(clock*.45%1)*.7:0),shy=n=='steam'&&cur.g.d>4.8||bad,duck=n=='top'&&clock-cur.g.sh<.18;
 catShape(()=>{ball(x,y+20,10,9,ID.cat,.26);catHead(x-10,y,cheer>.05||duck||clock%4.1<.14?'shut':'open',{gaze:wybEyes(x,y+10),wide:bad||n=='whip',flat:shy})},x-16,x+16);for(const[q,m,s]of save){M[q]=m;S[q]=s;O[q]=0}
 if(up>.7)for(const s of[-1,1])thing(()=>{ell(x+s*7,f,3,2.4,ID.cat,.36);put(x+s*7-1,f+1,ID.cat,.15);put(x+s*7+1,f+1,ID.cat,.15)},0,x+s*7-5,x+s*7+5);
 if(cheer>.05&&!still)for(let i=0;i<2;i++){const t=(1-cheer)*1.2-i*.2;if(t>0&&t<1)art(ART.heart,x-6+i*8,y-6-t*18,ID.pink,.62)}if(love>.1)nameTag(clamp(x,20,W-20),y-15)}

/* SECRETS. Nothing in the game says how to find these. The first of each kind always happens, later ones only sometimes. */
const SECRETS={foam:'A MILKY PAW PRINT BY THE CUP',glass:'A PAW PRINT ON THE GLASS',nose:'CREAM ON HIS NOSE',zoom:'THE ZOOMIES'};
const found=k=>{if(save.found.includes(k))return;save.found.push(k);keep()};
const pickSecret=()=>{if(cur.stars<5)return'';const k=!D.hot?'glass':D.whip>.02?'nose':'foam';return!save.found.includes(k)||Math.random()<.35?k:''};
// after five stars: a long black arm sneaks in from where he is peeking, and leaves its mark
function wybSneak(){const k=cur&&cur.sec;if(!k)return;const a=clock-doneAt-3,p=donePose();if(a<0)return;const DUR=1.7,t=still?1:clamp(a/DUR),hit=t>=.55;
 if(hit&&!cur.secHit){cur.secHit=clock;if(k=='nose')creamNose=true;else D.paw=1;Sound.squish();found(k);announce('Secret: '+SECRETS[k])}
 if(t<1){const to=k=='glass'?glassPaw(p.x,p.b,p.h):k=='foam'?milkPaw(mugShape(p.x,p.b,p.h*.62,.9,p.o.tilt)):[p.x+(G.tall?-1:1)*p.h*.07,p.b-p.h*.62-D.whip*p.h*.3],x0=peekX(),y0=peekY()-3,e=t<.55?sm(t/.55):1-sm((t-.62)/.38),lift=Math.sin(Math.min(e,1)*3.14)*10+(t<.55?(1-e)*8:0),tx=mix(x0,to[0],e),ty=mix(y0,to[1],e)-lift;
  catShape(()=>{for(let i=0;i<=60;i++){const u=i/60,x=mix(x0,tx,u),y=mix(y0,ty,u)-Math.sin(u*3.14)*14*e;ell(x,y,3.4,3.4,ID.cat,.28)}ell(tx,ty,5,4.4,ID.cat,.34);for(const i of[-3,0,3])put(tx+i,ty+3,ID.cat,.1)},0,W);if(k=='nose'&&hit)ell(tx,ty-1,3,2.4,ID.cream,.96)}
 if(cur.secHit&&clock-cur.secHit>.75&&clock-cur.secHit<4.2){const s=k=='nose'?'WYBIE!':'WYBIE WAS HERE';nameTag(G.tall||p.R0?p.x:Math.round(Math.min(peekX(),W-wide(s)/2-9)),G.tall?Math.min(H-48,p.b+(p.R0?p.R0*.62:12)):p.R0?Math.min(H-14,p.b+p.R0*.62):peekY()-36,s)}}
// pet him five times in a row
let pets=[];function petCount(){pets=pets.filter(t=>clock-t<5).concat(clock);if(pets.length<5||mode!='home'||wyb.m||still)return;pets=[];love=0;Object.assign(wyb,{m:'leap',t:0,ice:null});found('zoom');Sound.meow()}
// side on and stretched out. d = which way, g = where the legs are in their stride
function catRun(x,y,d,g,flat){catShape(()=>{ball(x,y-10,14,6.5,ID.cat,.3);for(let i=0;i<4;i++){const q=Math.sin(g+(i%2)*1.2)*7*(i<2?1:-1),X=x+(i<2?9:-9)*d;for(let w=0;w<3;w++)line(X+w,y-7,X+w+q,y-1,ID.cat,.28)}for(let i=0;i<14;i++)rect(x-d*(12+i),y-12-i*.5-Math.sin(i*.4+g*.4)*2,2,3,ID.cat,.3);catHead(x+d*13-10,y-24,'open',{gaze:[d,0],wide:true,flat})},x-34,x+34)}
function wybZoom(){const t=wyb.t,m=wyb.m,Y=G.base+5,[sx,sy]=wybSpot();if(m!='zoom'){const e=m=='leap'?t:1-t;drawCat(sx,mix(sy,Y,e)-Math.sin(e*3.14)*16,{bed:'none',pose:'sit',eyes:'open',look:{wide:true}});return}
 const legs=[[0,.2,sx,-34],[.2,.62,-34,W+34],[.62,1,W+34,sx]].find(l=>t<=l[1]),x=mix(legs[2],legs[3],(t-legs[0])/(legs[1]-legs[0])),d=Math.sign(legs[3]-legs[2]),g=clock*24,y=Y-Math.abs(Math.sin(g*.5))*5;if((tick%7)==0)Sound.tap();shadow(x,Y+1,18,3);
 catRun(x,y,d,g,true);
 for(let i=0;i<5;i++)if(hash(i,tick)>.4)rect(x-d*(24+i*5),Y-2-hash(i,tick+1)*7,2,1,ID.steel,.6)}
