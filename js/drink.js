/* DRINK: draws a drink from what has been put in it.
   d = {hot, art:poured picture as text ('' = plain so far), p:pumps, syr, shot:0-1, milk:0-1, fill, ice:[seconds since each cube fell], whip:0-1, dust, top, skin, good} */
const LINE=.88;
const newDrink=(q={})=>({hot:0,p:0,syr:'MOCHA',shot:0,milk:0,fill:'CREAM',ice:[],whip:0,dust:0,top:'COCOA',skin:CUPS[0],good:1,paw:0,art:null,...q});
const coffeeLevel=d=>.04+d.p*.022+d.shot*.25,level=d=>mix(coffeeLevel(d),.985,d.milk);
const PILE=[[-.42,.3],[.36,-.35],[-.02,.75],[.52,.2],[-.5,-.3],[.14,.4],[-.34,.15],[.46,-.5],[0,.6]];
function vessel(cx,base,h,d,o={}){return d.hot?mugUp(cx,base,h*.62,d,o):glassUp(cx,base,h,d,o)}
// is this spot inside a cat's paw print? One big pad and four toes, about 1 unit wide
const pawAt=(x,y)=>(x/.5)**2+((y-.32)/.4)**2<1||[[-.62,-.12],[-.23,-.5],[.23,-.5],[.62,-.12]].some(([a,b])=>((x-a)/.19)**2+((y-b)/.25)**2<1);
const glassPaw=(cx,base,h)=>[cx+h*.105,base-h*.235,h*.062];
function glassUp(cx,base,h,d,{line:mark,straw=0,sink=0}={}){
 cx=Math.round(cx);base=Math.round(base);h=Math.round(h);
 const I=ID,k=d.skin,rim=I[k.rim||'steel'],hw=u=>h*(.195+.085*u),lv=level(d),f=face(cx),big=h>125,flow=(still?0:clock*.02)+d.milk*1.6,sy=SYRUPS[d.syr]||SYRUPS.MOCHA;
 obj=++uid;const me=obj;
 if(straw&&d.milk>.02&&sink<1){const len=h*straw,sw=Math.max(3,Math.round(h*.05));for(let i=0;i<len;i++){const x=cx+h*.03+i*.13,y=base-6-i-Math.round(sink*h*1.6);for(let a=0;a<sw;a++)put(x+a,y,I[k.straw[((i+a*.8)/(h*.07)|0)%2]],a==0||a==sw-1?.3:.74-a/sw*.25)}}
 const top=base-h,RT=hw(1),zone=.045+d.p*.03;
 for(let y=Math.floor(top-RT*.16);y<=base+hw(0)*.16;y++)for(let x=-Math.ceil(RT);x<=RT;x++){
  const X=cx+x;if(X<0||X>=W||y<0||y>=H)continue;let u=clamp((base-y)/h),R=hw(u),n=x/(R+.4);if(Math.abs(n)>1)continue;
  const c=Math.sqrt(1-n*n),q=y*W+X;u=(base-y+R*.14*c)/h;if(u<0)continue;
  if(u<.04){put(X,y,I.steel,u>.028?.3:.66+(Math.abs(n-f)<.25?.3:0)-Math.abs(n)*.2);continue}
  const Rl=hw(lv),s=(y-(base-lv*h))/(Rl*.14),nx=x/Rl,surf=lv>.045&&nx*nx+s*s<1&&u>=lv-.004;
  if(u>1){const b=(y-top)/(RT*.14);if((x/RT)**2+b*b<=1)S[q]=clamp(S[q]+.1);continue}
  if(surf){const v=d.milk<.02?(d.shot>.02?.58+.1*noise(x/3,s*3):.2):d.fill=='WATER'?.24:.88+(noise(x/h*22+4,s*2+flow*3)-.5)*.2-(s<-.5?.12:0);if(d.shot<.02&&d.p)put(X,y,I[sy.m],.5);else put(X,y,I.liquid,v);continue}
  if(u<lv){
   const a=Math.asin(clamp(n,-1,1))*1.5,w1=noise(a*2.2+7,u*3.2+flow),w2=noise(a*4.6+w1*2.6,u*5.5+flow*1.5+w1*2),w3=noise(a*9+w2*3,u*10+w1*3);
   if(d.p&&d.syr!='MOCHA'&&u<zone+(w2-.5)*.07){put(X,y,I[sy.m],.62-Math.abs(n)**3*.3-(u/zone)*.12);continue}
   // cream sinks in stretched, folding fingers; milk mixes in more evenly; water only thins the coffee
   const z=(u-.15)/(lv-.15),amt=clamp((lv-.36)/.34);let v=z+(w1-.5)*.62+(w2-.5)*.5+(big?(w3-.5)*.2:0);v=.09+.86*sm(v*1.05-.06)*amt*clamp(u*7-.7);
   if(d.milk<.02)v=u>lv-.05?.5:.1+.05*w2;else if(d.fill=='WATER')v=.1+v*.2;else{if(d.fill=='MILK')v=mix(v,.6+(w2-.5)*.2,.38*amt*clamp(u*6-.6));if(u>lv-.03)v=Math.max(v,.86)}
   put(X,y,I.liquid,v-Math.abs(n)**4*.16+(Math.abs(n-f)<.3?.03:0));continue}
  S[q]=clamp(S[q]*.92+.09+.12*Math.abs(n)**5)}
 // ice: each cube brightens what is behind it, with crisp lit edges
 const gl=(X,Y,v)=>{X=Math.round(X);Y=Math.round(Y);if(X<0||Y<0||X>=W||Y>=H)return;const q=Y*W+X;if(M[q]!=I.liquid&&O[q]!=me){M[q]=I.steel;S[q]=clamp(.42+v)}else S[q]=clamp(S[q]+v*(M[q]==I.liquid?.8:1))};
 const N=d.ice.length,lift=N?Math.max(0,lv+.03-(.115+(N-1)*.088)):0;
 d.ice.forEach((age,i)=>{const[ix,r]=PILE[i%9],iu=.115+i*.088+lift*(lv>.4?1:0),fall=Math.max(0,.3-age)*h*3.4,bob=still||lv<.4?0:Math.sin(clock*1.1+i)*.4,z=h*.062*(1-(i%3)*.05),X=cx+ix*hw(iu)*.74,Y=base-iu*h+bob-fall,co=Math.cos(r),si=Math.sin(r);
  for(let y=-z*1.5;y<=z*1.5;y++)for(let x=-z*1.5;x<=z*1.5;x++){const a=x*co+y*si,b=-x*si+y*co,e=z-Math.max(Math.abs(a),Math.abs(b));if(e<0||(Math.abs(a)>z-1.2&&Math.abs(b)>z-1.2))continue;gl(X+x,Y+y,e<1.1?(b<-z+1.2||a<-z+1.2?.42:-.1):a+b<-z*.7&&a+b>-z*1.05?.34:.13)}});
 // glass: sides, streaks of light, rim, foot
 for(let y=0;y<=h;y++){const u=1-y/h,R=Math.round(hw(u));put(cx-R,top+y,rim,f<0?.86:.6);put(cx+R,top+y,rim,f<0?.5:.86);
  if(u>.08&&u<.93){const g=Math.round(R*(f<0?-.8:.8));for(let a=0;a<Math.max(1,h*.022);a++)gl(cx+g+(f<0?a:-a),top+y,u>.62||u<.5?.42:.12);gl(cx-g*1.08,top+y,.16)}}
 for(let i=0;i<220;i++){const a=i/220*6.283,X=cx+Math.cos(a)*RT*1.03,Y=top+Math.sin(a)*RT*.15,fr=Math.sin(a)>0;put(X,Y,rim,fr?.95:.62);if(fr&&h>50){put(X,Y+1,rim,.7);if(big)put(X,Y+2,rim,.45)}}
 for(let i=0;i<120;i++){const a=i/120*3.1416;put(cx+Math.cos(a)*hw(0),base+Math.sin(a)*hw(0)*.14,I.steel,.72)}
 if(N&&h>60)for(let i=0;i<(big?34:12);i++){const u=.1+hash(i,21)*.75,sl=!still&&i%5==0?(clock*.02+hash(i,3))%1*.3:0,X=cx+(hash(i,22)*1.7-.85)*hw(u),Y=base-(u-sl*.4)*h;gl(X,Y,.34);if(big){gl(X+1,Y,.2);gl(X,Y+1,-.12)}}
 if(d.paw&&h>45){const[X,Y,z]=glassPaw(cx,base,h);for(let y=-z;y<=z;y++)for(let x=-z;x<=z;x++)if(pawAt(x/z,y/z))put(X+x,Y+y,I.steel,.86)}
 sticker(cx,base-h*.43,h,k);if(d.whip>.02||d.dust)topping(cx,d.whip>.02?top:base-lv*h,RT,d,d.whip>.02?1:.58);
 if(mark&&lv<LINE-.03&&(still||clock%1<.7)){const R=hw(LINE)+4,Y=base-LINE*h;for(let i=0;i<4;i++){rect(cx-R-3+i-1,Y-3+i,1,7-i*2,I.glow,.7);rect(cx+R+3-i+1,Y-3+i,1,7-i*2,I.glow,.7)}}
 obj=0;return{top,sy:base-Math.max(.05,lv)*h,R:RT}}
// whipped cream, and cocoa or cinnamon over it. R = how wide the cup is, flat = how round the drink's top looks when there is no cream
function topping(cx,top,R,d,flat=1){if(d.whip>.02){const n=Math.ceil(Math.min(1.15,d.whip)*14);thing(()=>{for(let i=0;i<n;i++){const t=i/14,r=R*.8*(1-t*.82),a=i*2.1;ball(cx+Math.cos(a)*r*.32,top-t*R*1.05,r*.74,Math.max(2,R*.17),ID.cream,.78-(i%2)*.06)}},0,cx-R-6,cx+R+6)}
 if(d.dust&&d.art==null){const c=d.top=='CINNAMON'?ID.amber:ID.choc,hgt=d.whip>.02?R*1.05*Math.min(1.15,d.whip):0;for(let i=0;i<d.dust*16;i++){const t=hgt?hash(i,4)*.9:0,a=hash(i,5)*6.28,r=Math.sqrt(hash(i,6))*R*(hgt?.62*(1-t*.8):.72);rect(cx+Math.cos(a)*r,top-t*hgt+Math.sin(a)*r*.24*flat-(hgt?2:0),R>28&&i%3?2:1,1,c,!hgt&&d.fill=='WATER'?.8:.45)}}}
function sticker(cx,sy,h,k){sy=Math.round(sy);const sr=Math.max(h<60?5:8,Math.round(h*.078)),z=h>125?2:1,a=ART[k.art],w=a[0].length*z;
 ell(cx,sy,sr,sr,k.body=='cream'||k.body=='pink'?ID.cream:ID[k.body],(a,b)=>a*a+b*b>.78?.42:.88);if(h<50){rect(cx-1,sy-1,3,3,ID[k.ink||'pink'],k.ink=='cat'?.1:.6);return}
 art(a,cx-(w>>1),sy-(a.length*z>>1),ID[k.ink||'pink'],k.ink=='cat'||k.ink=='choc'?.1:(i,j)=>j<2&&i<3?.72:.56,z);if(k.art=='flower')rect(cx-z,sy-z,z*2,z*2,ID.gold,.75)}
// tilt = 0 is the mug seen from the side, 1 is seen from above. Works out the rim and the round top of the coffee
function mugShape(cx,base,h,lv,tilt=0){cx=Math.round(cx);base=Math.round(base);h=Math.round(h);const R=h*.56,ry=R*mix(.24,.9,tilt),tall=h*mix(1,.46,tilt),top=base-tall,ri=ry*mix(.8,.9,tilt);return{cx,base,h,R,ry,tall,top,ri,y0:top+(1-clamp(lv/.9))*tall*.42,rx:R*.88,rs:ri*.95}}
function mugUp(cx,base,h,d,{handle=true,tilt=0,field=null,ripple=null,gloss=-1,part=0}={}){ // part 1 = only the mug, 2 = only what is in it
 const I=ID,m=I[d.skin.body],lv=level(d),q0=mugShape(cx,base,h,lv,tilt),{R,ry,tall,top,ri,y0,rx,rs}=q0;({cx,base,h}=q0);
 if(part!=2){thing(()=>{ // handle, body, opening
  const hr=h*.31,sq=mix(1,.62,tilt),hx=cx+R*.84,hy=top+tall*.45,th=Math.max(3,h*.11);if(handle)for(let y=-hr;y<=hr;y++)for(let x=0;x<=hr;x++){const q=Math.hypot(x,y);if(q<=hr&&q>=hr-th)put(hx+x,hy+y*sq,m,.74-(hr-q)/th*.25-(y>0?.1:0))}
  const f=face(cx);for(let y=0;y<=tall-ry*.5*(1-tilt);y++){const t=y/tall,r=R*(t<.5?1:.6+.4*Math.sqrt(1-((t-.5)/.5)**2*.96));for(let x=-Math.round(r);x<=r;x++){const n=x/(r+.5);put(cx+x,top+y+Math.round(ry*mix(.8,1,tilt)*Math.sqrt(1-n*n)*(1-t*.35)),m,.88-(n-f)**2*.46-t*mix(.08,.3,tilt))}}
  ell(cx,top,R,ry,m,.95)},base,cx-R-4,cx+R+h*.4);
 ell(cx,top,R*.9,ri,m,(a,b)=>.34-b*.12)}if(part==1){mugSticker(q0,d,tilt);return}
 const heart=(x,y)=>{y=-y*1.15+.12;x*=1.25;const q=x*x+y*y-.42;return q*q*q-x*x*y*y*y*1.1<0},pic=field||(d.art?readArt(d.art):null);
 for(let y=-ry;y<=ry;y++)for(let x=-R;x<=R;x++){const a=x/(R*.9),b=y/ri;if(a*a+b*b>1)continue;const yy=(top+y-y0)/rs;if(lv<.05||(x/rx)**2+yy*yy>1||yy<-1)continue;
  let v=.16+.1*noise(x/4,y),mat=I.liquid;if(d.shot>.05)v=.5+.1*noise(x/3,y);
  if(d.art!=null&&d.milk>.05){ // coffee with room for art, or with art on it
   const u=x/rx,e=Math.sqrt(u*u+yy*yy),w=pic?dotAt(pic,u,yy):0;v=crema((u+1)*80|0,(yy+1)*80|0)-(e>.93?.12:0);if(w<0){mat=I[d.top=='CINNAMON'?'amber':'choc'];v=.34}else{v=mix(v,(d.good?.97:.86+noise(u*14,yy*14)*.14)-(e>.9?.06:0),w)}
   if(ripple&&w>=0){const r2=(u-ripple[0])**2+(yy-ripple[1])**2,r=r2<.16?Math.sqrt(r2):1;if(r<.4)v+=Math.sin(r*34-clock*13)*.07*(1-r/.4)*ripple[2]}
   if(gloss>=0){const g=(u+yy*.6)-mix(-1.7,1.7,gloss);if(Math.abs(g)<.16&&w>=0)v+=.2*(1-Math.abs(g)/.16)}}
  else if(d.fill=='WATER'&&d.milk>.05)v=.3+.1*noise(x/3,y);
  else if(d.milk>.05){const e=a*a+b*b;v=.62+.12*noise(x/5,y)-(e>.8?.14:0);if(d.milk>.6&&d.good&&heart(a*1.05,yy*1.05))v=.99;else if(d.milk>.6&&!d.good)v=.72+noise(x/3,y/1.5)*.25;if(d.paw&&pawAt(a*2.1,yy*1.9))v=.36}
  put(cx+x,top+y,d.shot<.02&&d.p?I[(SYRUPS[d.syr]||SYRUPS.MOCHA).m]:mat,d.shot<.02?.4:v)}
 if(d.whip>.02||d.dust&&d.art==null)topping(cx,top,R,d);
 if(d.dust&&d.art!=null){if(!pic)for(const[u,v]of dustSpots(d.dust))if((u*rx/R/.9)**2+((y0+v*rs-top)/ri)**2<.96)put(cx+u*rx,y0+v*rs,d.top=='CINNAMON'?I.amber:I.choc,.34)}
 if(d.paw&&d.art!=null){const[X,Y,z]=milkPaw(q0);for(let y=-z;y<=z;y++)for(let x=-z;x<=z;x++)if(pawAt(x/z,y/z/.8))put(X+x,Y+y,I.cream,.92)}
 if(!part)mugSticker(q0,d,tilt);
 if(d.milk>.4&&!still)for(let i=0;i<30;i++){const a=(i/30+clock*.14)%1,x=cx+Math.sin(a*6+clock+(i&1)*2.4)*R*(.16+a*.2)+(i%3-1),y=top-(d.whip?R*1.1:2)-a*h*.8;if(hash(i,2)>a*.85)lighten(x,y,.24*(1-a),I.wall)}
 obj=0;return{top,sy:Math.min(y0,top+ry*.4),R}}
const mugSticker=(q,d,tilt)=>{obj=++uid;sticker(q.cx,mix(q.top+q.h*.58,q.top+q.ry+q.tall*.36,tilt),q.h*mix(1.5,1.15,tilt),d.skin);obj=0};
// the mottled top of the coffee, worked out once
let cremaMap=null;const crema=(i,j)=>{if(!cremaMap){cremaMap=new Float32Array(162*162);for(let b=0;b<162;b++)for(let a=0;a<162;a++)cremaMap[b*162+a]=.42+.1*noise((a/80-1)*9+3,(b/80-1)*9)}return cremaMap[j*162+i]};
const dustSpots=n=>Array.from({length:n*16},(_,i)=>{const a=hash(i,5)*6.28,r=Math.sqrt(hash(i,6))*.84;return[Math.cos(a)*r,Math.sin(a)*r]});
const milkPaw=q=>[q.cx+q.R*1.04,q.base+q.R*mix(.12,.42,q.ry/q.R>.5?1:0),Math.max(3,q.R*.15)]; // beside the cup, never on the art
// one jug for resting, tipping and steaming: the shape is worked out per dot, so it never blurs when it turns
function jug(sx,sy,ang,z=1){const co=Math.cos(ang),si=Math.sin(ang),I=ID;thing(()=>{for(let dy=-34*z;dy<=34*z;dy++)for(let dx=-12*z;dx<=42*z;dx++){const a=(dx*co-dy*si)/z,b=(dx*si+dy*co)/z;let s=null;const w=mix(9,11,clamp(b/26)),n=(a-14)/w;
   if(b>=0&&b<=26&&Math.abs(n)<=1)s=.86-(n+.4)**2*.36-(b>24?.2:0)+(b<2?.2:0);else if(b>=0&&b<6&&a>=b*.8&&a<6)s=.9-b*.05;else{const e=((a-25)/7)**2+((b-12)/8)**2;if(e<1.15&&e>.38&&a>24)s=.6}
   if(s!=null&&n>-.62&&n<-.4&&b>5&&b<20)s=1;if(s!=null)put(sx+dx,sy+dy,I.steel,s)}},ang<.05?Math.round(sy+26*z):0,sx-14*z,sx+44*z)}
function bottle(x,b,kind,z=1,press=0,dir=-1){const I=ID,s=SYRUPS[kind],R=v=>Math.round(v*z),dn=R(press*5);x=Math.round(x);b=Math.round(b);
 thing(()=>{cyl(x,b-R(42),R(11),R(40),I.choc,.55,R(11),R(2));cyl(x,b-R(49),R(5),R(8),I.choc,.6,R(10));cyl(x,b-R(54),R(5),R(5),I.cream,.75);rect(x-R(1),b-R(60)+dn,R(3),R(6)-dn,I.steel,.8);rect(dir<0?x-R(13):x-R(4),b-R(63)+dn,R(17),R(4),I.cream,(i,j)=>.95-j*.17/z);rect(dir<0?x-R(13):x+R(10),b-R(60)+dn,R(3),R(4),I.cream,.65)},b,x-R(18),x+R(18));
 const r=R(11)-1;for(let a=-r;a<=r;a++){const n=a/(r+1);for(let j=0;j<R(21);j++)put(x+a,b-R(34)+j+Math.round(R(2)*Math.sqrt(1-n*n)),I[s.l],(j==1||j==R(21)-2)?.4:.74-(n-face(x))**2*.3)}
 if(z>1.2){const ls=(s.n||kind).split(' '),y=b-R(34)+R(2)+((R(21)-ls.length*7+2)>>1);ls.forEach((l,i)=>say(l,x-(wide(l)>>1),y+i*7,I.choc,.1))}else ell(x,b-22,4,5,I.choc,(a,c)=>Math.abs(a-c*.3)<.22?.2:.58);
 rect(x-R(8),b-R(40),R(2),R(5),I.choc,.98)}
