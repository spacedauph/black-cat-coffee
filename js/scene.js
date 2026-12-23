/* SCENE: where everything stands, the cafe itself, and the world outside the window */
const env={season:'WINTER',time:'NIGHT',sky:'RAIN'};
let bM,bS,BG={},decor={wall:'print',lamp:'rose',lights:'none',bed:'sage',counter:'none'};
// works out positions from the screen shape, so upright and sideways both get a proper composition
function plan(cssH){
 const tall=H>W*1.05,C=tall?Math.min(Math.round(H*.62),H-92):H-(cssH<500?66:58),cup=tall?Math.round(W*.44):Math.round(clamp(W*.5,142,W-122));
 const big=tall&&C>235;
 G={tall,C,cup,big,base:C+(tall?36:29),edge:C+(tall?52:44),lx:tall?cup+9:cup-20,ly:tall?C-128:20,ch:tall?104:98,mx:tall?5:Math.max(8,cup-136),
  win:tall?[W-84,Math.max(10,C-196),72,88]:[Math.min(cup+44,W-84),10,72,Math.min(70,C-54)],bx:tall?W-46:cup+50,jug:tall?[W-47,C+43]:[cup+72,C+26],
  ax:tall?W-15:Math.min(W-14,cup+92),ay:C+(tall?4:3)};
 G.art=tall?(big?[10,C-196,66,44]:[8,50,66,40]):[G.mx+2,6,Math.min(44,cup-G.mx-60),Math.max(30,C-96)];if(!tall&&G.mx<70&&C>=140){G.art[1]=31;G.art[3]=C-112} // hang below the star card, not behind it
 G.sill=[G.win[0]+30,G.win[1]+G.win[3]+3]}
const isDim=()=>env.time=='NIGHT'||env.time=='EVENING';
function drawWindow(){
 const [wx,wy,ww,wh]=G.win,I=ID,h=HOUR.now,grey=env.sky!='CLEAR',snow=env.season=='WINTER';
 thing(()=>{slab(wx-5,wy-5,ww+10,wh+10,I.wood,.62)},0,wx-9,wx+ww+9);
 rect(wx,wy,ww,wh,I.sky,(i,j)=>.12+j/wh*.72);
 // sun or moon
 const sun=env.time!='NIGHT',mx=wx+ww-17,my=wy+(env.time=='EVENING'?wh*.5:env.time=='MORNING'?wh*.36:15)|0,seen=env.sky=='CLEAR'||env.sky=='CLOUDY';
 if(seen){for(let j=0;j<wh;j++)for(let i=0;i<ww;i++){const q=(wy+j)*W+wx+i,d=Math.hypot(wx+i-mx,wy+j-my);if(d<24)S[q]+=(1-d/24)*.32}
  if(sun)ell(mx,my,7,7,I.glow,env.time=='EVENING'?.62:.97);else{ell(mx,my,6,6,I.glow,(a,b)=>.92-(hash((a*4)|0,(b*4)|0)>.75?.2:0));ell(mx+4,my-2,5,5,I.sky,.34);for(let i=0;i<16;i++)put(wx+hash(i,41)*ww,wy+hash(i,42)*wh*.45,I.sky,.95)}}
 // city, three depths. far buildings are paler
 for(const [z,s] of [[0,.8],[1,.5],[2,.1]])for(let x=0,i=0;x<ww;i++){const bw=Math.min(6+(hash(i,z)*7|0),ww-x),b=Math.round(wh*(.5-z*.13)+hash(i,z+9)*wh*.18),lit=(z?.62:.5)+(1-h.lit)*.38;rect(wx+x,wy+wh-b,bw,b,I.city,s);if(z&&hash(i,z+4)>.6)rect(wx+x+2,wy+wh-b-4,1,4,I.city,s);
   if(snow)rect(wx+x,wy+wh-b-1,bw,2,I.steel,z==2?.8:.62);
   for(let q=4;q<b-1;q+=4)for(let a=1;a<bw-1;a+=3)if(hash(i*9+a,q+z*31)>lit)rect(wx+x+a,wy+wh-b+q,z==2?2:1,2,z?I.glow:I.city,z?z*.35-.05+hash(a,q+i)*.2:.95);else if(h.lit<.5&&hash(a,q+i)>.5)rect(wx+x+a,wy+wh-b+q,1,2,I.city,s+.22);x+=bw}
 if(env.sky=='FOG')for(let j=0;j<wh;j++)for(let i=0;i<ww;i++){const q=(wy+j)*W+wx+i,f=noise(i/14,j/7+3)*.5+j/wh*.55;if(f>.42+BAY[(j&3)*4+(i&3)]/42){M[q]=I.sky;S[q]=.62+f*.12}}
 // a branch that changes with the season
 const leaf={WINTER:[I.steel,.85],SPRING:[I.pink,.78],SUMMER:[I.leaf,.55],AUTUMN:[I.amber,.55]}[env.season],pts=[[0,.12],[.14,.17],[.28,.15],[.42,.22],[.5,.2]];
 for(let i=1;i<pts.length;i++)line(wx+pts[i-1][0]*ww,wy+pts[i-1][1]*wh,wx+pts[i][0]*ww,wy+pts[i][1]*wh,I.choc,.42,i<3?2:1);line(wx+.14*ww,wy+.17*wh,wx+.24*ww,wy+.3*wh,I.choc,.42);line(wx+.28*ww,wy+.15*wh,wx+.38*ww,wy+.06*wh,I.choc,.42);
 for(let i=0;i<(snow?0:46);i++){const t=hash(i,51),x=wx+t*ww*.54,y=wy+(.16+(hash(i,52)-.5)*.24)*wh+(hash(i,54)>.7?wh*.08:0);if(x>wx&&y>wy)ell(x,y,1.5,1,leaf[0],leaf[1]+(hash(i,53)-.5)*.45)}
 if(snow)for(let i=0;i<ww*.5;i++)put(wx+i,wy+(.125+.1*sm(i/ww*2)*(i/ww<.3?.5:1))*wh-1,I.steel,.95);
 rect(wx+(ww>>1)-1,wy,3,wh,I.wood,i=>i==0?.8:.5);rect(wx,wy+(wh*.42|0),ww,3,I.wood,(i,j)=>j==0?.85:.45);rect(wx,wy,ww,1,I.wood,.1);
 thing(()=>{rect(wx-9,wy+wh+4,ww+18,3,I.wood,.86);rect(wx-9,wy+wh+7,ww+18,3,I.wood,.5)},0,wx-12,wx+ww+12);
 for(let x=wx-8;x<wx+ww+8;x++)for(let d=0;d<4;d++){const q=(wy+wh+10+d)*W+x;if(M[q]==I.wall)S[q]-=.18-d*.04}
 // something seasonal on the sill
 const x=wx+ww-7,y=wy+wh+3;thing(()=>{if(env.season=='WINTER'){rect(x-1,y-3,3,4,I.choc,.6);for(let j=0;j<16;j++){const r=1+(j%5)*.9+j*.18;for(let a=-r;a<=r;a++)put(x+a,y-19+j,I.leaf,.7-(a/r+.3)**2*.3-(j%5==4?.2:0))}for(const[a,b,m]of[[0,-20,I.glow],[-2,-12,I.pink],[2,-9,I.gold],[-3,-6,I.gold],[1,-5,I.pink]])put(x+a,y+b,m,.7)}
  if(env.season=='SPRING'){cyl(x,y-8,4,9,I.teal,.7,3);for(const[a,b]of[[-4,-17],[0,-20],[4,-16]]){line(x,y-8,x+a,y+b,I.leaf,.55);ball(x+a,y+b,2.4,2.8,a?I.pink:I.gold,.7)}}
  if(env.season=='SUMMER'){cyl(x,y-7,5,8,I.amber,.65,4);line(x,y-7,x-1,y-20,I.leaf,.6);ell(x-2,y-12,3,1,I.leaf,.6);for(let i=0;i<9;i++)ell(x-1+Math.cos(i*.7)*4,y-21+Math.sin(i*.7)*4,1.3,1.3,I.gold,.75);ell(x-1,y-21,2,2,I.choc,.6)}
  if(env.season=='AUTUMN'){for(const a of[-4,4,0])ball(x+a,y-5,4,5,I.amber,a?.5:.66);rect(x,y-12,2,3,I.leaf,.5)}},0,x-10,x+10)}
function wallArt(){const [x,y,w,h]=G.art,I=ID,k=decor.wall;if(w<30)return;
 if(k=='quilt')thing(()=>{ // the cat tapestry
  rect(x,y,w,h,I.pink,(i,j)=>.22+(hash(i>>1,j>>1)>.86?.3:0));const n=2,pw=Math.floor((w-6-(n-1)*4)/n);for(let p=0;p<n;p++){const X=x+3+p*(pw+4);rect(X-1,y+4,pw+2,h-9,I.cat,.35);rect(X,y+5,pw,h-11,I.cream,.86);rect(X,y+5,pw,4,I.amber,(i,j)=>(i+j)%2?.75:.6);
   const s=[['#...#.....','####......','####......','.########.','..########','..##...##.'],['#.#.....#.','###......#','###......#','.#########','..#######.','..#.#.#.#.'],['..#.#.','..###.','..###.','.####.','######','######','.####.','....##']][p%3];const z=pw>=20?2:1;art(s,X+(pw-s[0].length*z>>1),Math.round(y+h/2-s.length*z/2+3),p==1?I.pink:I.cat,p==1?.36:.14,z)}
  for(let i=0;i<w;i+=2)rect(x+i,y+h,1,2,I.pink,.3)},0,x-2,x+w+2);
 else if(k=='clock')clockStill();
 else if(k=='neon'){const cx=x+w/2,cy=y+h/2;for(let j=-20;j<=20;j++)for(let i=-24;i<=24;i++){const d=Math.hypot(i,j);if(d<24&&cy+j>0&&cx+i>0)lighten(cx+i,cy+j,(1-d/24)*.4,I.wall)}const z=h>34?3:2,a=ART.heart,X=cx-z*3.5,Y=cy-z*3;for(let j=0;j<6;j++)for(let i=0;i<7;i++){const f=(b,c)=>a[c]&&a[c][b]=='#';if(f(i,j)&&(!f(i-1,j)||!f(i+1,j)||!f(i,j-1)||!f(i,j+1)))rect(X+i*z,Y+j*z,z,z,I.pink,.97)}rect(cx,0,1,Math.max(0,Y+z),I.wall,.08)}
 else{const fw=Math.min(34,w),X=x+((w-fw)>>1);thing(()=>{rect(X,y,fw,h,I.gold,(i,j)=>i==0||j==0?.8:i==fw-1||j==h-1?.25:.5);rect(X+3,y+3,fw-6,h-6,I.cream,.88)},0,X-2,X+fw+2);line(X+fw/2,y+h-7,X+fw/2-1,y+8,I.leaf,.35);for(let i=0;i<5;i++)for(const s of[-1,1])ell(X+fw/2+s*(4+i%2),y+h-12-i*(h-22)/5-(s>0?2:0),3,1.4,I.leaf,.42+i*.04)}}
function lampShade(){const {lx,ly}=G,I=ID,k=decor.lamp;thing(()=>{rect(lx,0,1,ly-11,I.wall,.05);if(k=='moon'){ball(lx,ly-6,11,10,I.cream,.86);for(let i=-9;i<8;i+=4)rect(lx-10,ly-6+i,21,1,I.cream,.62)}
  else{rect(lx-1,ly-13,3,3,I.gold,.8);for(let j=0;j<11;j++){const r=2+Math.round(Math.sqrt(j/10)*13);for(let x=-r;x<=r;x++)put(lx+x,ly-10+j,k=='glass'?[I.teal,I.gold,I.pink,I.leaf,I.amber][Math.floor((x/r+1)*2.49)]:k=='teal'?I.teal:I.pink,k=='glass'&&(j==4||[-.6,-.2,.2,.6].some(e=>Math.abs(x-e*r)<.5))?.2:.72-(x/r+.3)**2*.3+(j<1?.1:0))}rect(lx-14,ly+1,29,1,I.gold,.75)}},0,lx-20,lx+20)}
const lightSpots=()=>{const n=Math.ceil(W/15),o=[];for(let i=0;i<=n;i++){const x=i*15+3,span=(x%60)/60;o.push([x,Math.round(1+Math.sin(span*3.14)*6)])}return o};
function counterItem(){const x=G.ax,b=G.ay,I=ID,k=decor.counter;if(k=='none')return;shadow(x+1,b,11,3);
 if(k=='candle')thing(()=>{cyl(x,b-15,7,15,I.pink,.6,7,1);ell(x,b-15,6,1.6,I.cream,.8);rect(x,b-19,1,4,I.choc,.4)},b,x-10,x+10);
 if(k=='radio')thing(()=>{slab(x-12,b-17,25,17,I.wood,.7);ell(x-4,b-8,5,5,I.choc,(a,c)=>((a*5|0)+(c*5|0))%2?.3:.5);ell(x+7,b-10,2,2,I.gold,.8);rect(x+4,b-5,7,2,I.cream,.7);line(x+8,b-17,x+12,b-27,I.steel,.8)},b,x-15,x+15);
 if(k=='cake')thing(()=>{cyl(x,b-6,3,6,I.steel,.7,6);ell(x,b-7,13,2,I.steel,.9);cyl(x,b-17,9,10,I.pink,.66,9,1);ell(x,b-17,9,2,I.cream,.92);for(let i=-8;i<9;i+=4)rect(x+i,b-16,2,3+(i&4?1:0),I.cream,.9);rect(x-9,b-11,19,1,I.cream,.8);ball(x,b-20,2,2,I.pink,.45)},b,x-15,x+15);
 if(k=='record')thing(()=>{slab(x-13,b-10,27,10,I.wood,.66);rect(x-10,b-5,3,2,I.gold,.8);rect(x+8,b-5,3,2,I.gold,.8);ell(x,b-12,13,4,I.wood,.85);ell(x-3,b-14,9.5,3.2,I.cat,.22);ell(x-3,b-14,3,1.2,I.pink,.6);line(x+10,b-18,x+4,b-14,I.steel,.9);rect(x+9,b-19,3,4,I.steel,.7)},b,x-16,x+16);
 if(k=='jar')thing(()=>{cyl(x,b-17,9,17,I.steel,.62,9,1);for(let i=0;i<10;i++)ell(x-5+(i%3)*5,b-3-(i/3|0)*4,2.6,1.8,I.amber,.5+hash(i,3)*.2);cyl(x,b-20,8,3,I.pink,.65);ball(x,b-22,2,2,I.pink,.7)},b,x-12,x+12)}
/* everything that stands still, drawn once and copied every frame */
let GRAIN=null; // wood grain for the whole screen, for when the camera looks down and the counter fills the view
function buildRooms(){GRAIN=new Float32Array(W*H);for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)GRAIN[i]=.46+.12*noise(x/40,y/2.2);shell=null;for(const n of['near','room']){L=new Float32Array(W*H);LW=new Float32Array(W*H);room(n=='near');BG[n]={M:M.slice(),S:S.slice(),L,LW}}bM=BG.room.M;bS=BG.room.S}
const floorY=()=>Math.round(G.tall?Math.min(H*.72,H-104):H*.74);
function room(nearView){
 const {C,edge,lx,ly,mx,win:[wx,wy,ww,wh],tall}=G,I=ID;M.fill(0);S.fill(0);O.fill(0);LW.fill(0);obj=uid=0;
 setHour(env.time,{CLEAR:0,CLOUDY:.4,RAIN:.62,SNOW:.5,FOG:.7}[env.sky]*(env.time=='NIGHT'?.3:1));
 if(nearView){const f=floorY();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-W/2)/(W*.62),(y-H*.36)/(H*.5));L[y*W+x]=clamp(1.05-d*.75);y<f?put(x,y,I.wall,.44+.1*noise(x/30,y/30)):put(x,y,I.wood,.46+.12*noise(x/40,y/2.2)+(y==f?.3:0))}
  for(let i=0;i<13;i++){const x=hash(i,3)*W,y=hash(i,8)*f*.9,r=4+hash(i,5)*(tall?10:8);for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(a*a+b*b<r*r&&y+b<f-1&&x+a>=0&&x+a<W&&y+b>=0)S[Math.round(y+b)*W+Math.round(x+a)]+=.12+hash(i,6)*.09}
  return}
 const sunny=env.sky=='CLEAR'&&env.time!='NIGHT';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-lx)*.92,(y-ly-24)*.8),i=y*W+x;L[i]=Math.exp(-((d/88)**2));
  LW[i]=.45*Math.exp(-((Math.hypot(x-wx-ww/2,y-wy-wh/2)/70)**2)); // daylight spilling round the window
  if(sunny){const t=(y-wy)*.75,a=x-(wx-t+8);if(y>wy+18&&a>0&&a<ww&&Math.abs(a-ww/2)>2&&y<edge)LW[i]+=.5}} // a sunbeam across the room
 for(let y=0;y<C;y++)for(let x=0;x<W;x++){const r=y/9|0,o=x+(r&1)*9,b=o/18|0,e=y%9==8||o%18==17;put(x,y,I.wall,e?.27:.41+hash(b,r)*.12+(y%9==0?.08:0)-(hash(x,y)>.965?.1:0))}
 for(let y=C-10;y<edge;y++){const v=(y-C+10)/(edge-C+10),pl=Math.floor(Math.sqrt(v)*5.2),j=Math.floor(Math.sqrt((y+1-C+10)/(edge-C+10))*5.2)!=pl;for(let x=0;x<W;x++){const seam=(x+pl*71)%113==0;put(x,y,I.wood,j||seam?.36:.55+v*.1+hash(pl,(x+pl*71)/113|0)*.09+(noise(x/17,y*1.3+pl*9)-.5)*.2)}}
 rect(0,C-12,W,2,I.wall,.14);rect(0,C-10,W,1,I.wood,.86);rect(0,edge,W,2,I.wood,.92);rect(0,edge+2,W,4,I.wood,.45);rect(0,edge+6,W,3,I.wood,.1);
 for(let y=edge+9;y<H;y++)for(let x=0;x<W;x++){const a=(x+20)%62,b=y-edge-9,p=a>5&&a<57&&b>7,rim=p&&(a==6||b==8),rm=p&&a==56;put(x,y,I.teal,a<1?.1:rim?.12:rm?.55:p?.3:.38)}
 for(let x=42;x<W+20;x+=62)if(edge+30<H)thing(()=>ball(x-2,edge+27,2,2,I.gold,.7),0,x-8,x+6);
 drawWindow();
 const shelf=(sx,sy,n)=>{thing(()=>{for(let i=0;i<n;i++){const x=sx+9+i*17,m=[I.choc,I.cream,I.gold,I.pink][i%4];if(i==n-1){cyl(x,sy-9,6,9,I.pink,.55,4);continue}cyl(x,sy-16,6,16,I.steel,.5);cyl(x,sy-11+i%3*2,5,10-i%3*2,m,.55);rect(x-6,sy-19,13,3,I.wood,(a,b)=>.8-b*.2)}},0,sx,sx+n*17+6);
  thing(()=>{for(let i=0;i<26;i++){const a=hash(i,1)*6.3,r=2+hash(i,2)*9,x=sx+9+(n-1)*17;ell(x+Math.cos(a)*r,sy-14-Math.abs(Math.sin(a))*r*.8,2,1.6,I.leaf,.4+hash(i,6)*.4)}for(let j=0;j<20;j+=3)ell(sx+16+(n-1)*17+(j/3&1?1:-1),sy-7+j,1.7,1.4,I.leaf,.5+j%2*.2)},0,sx,W);
  thing(()=>slab(sx,sy,n*17+3,4,I.wood,.65),0,sx-2,sx+n*17+6);for(let x=sx;x<sx+n*17+3;x++)for(let d=4;d<9;d++){const q=(sy+d)*W+x;if(M[q]==I.wall)S[q]-=.17}};
 if(G.big)shelf(7,C-122,4);if(!tall&&W-(wx+ww)>66)shelf(wx+ww+16,46,Math.min(4,(W-wx-ww-24)/17|0));
 wallArt();lampShade();
 if(decor.lights!='none'){const p=lightSpots();for(let i=1;i<p.length;i++)line(...p[i-1],...p[i],I.wall,.03)}
 {const x=mx,y=C-78,b=C+7;shadow(x+42,b,48,5);thing(()=>{ // espresso machine
  rect(x+3,y+24,28,52,I.teal,(i,j)=>.5-(i/28-.7)**2*.4-(j<4?.2:0));rect(x+31,y+24,44,50,I.teal,(i,j)=>.12+(j<8?0:.06)+(i>41?.1:0));
  slab(x,y,80,27,I.teal,.64);rect(x+1,y,78,3,I.teal,(i,j)=>j?.8:.98);rect(x+4,y+22,72,1,I.steel,.75);rect(x+4,y+5,1,14,I.teal,.95);slab(x-1,b-11,82,11,I.teal,.42);rect(x+31,b-13,44,3,I.steel,(i,j)=>j==0?.95:i%4<2?.7:.2);
  for(const f of [4,68])rect(x+f,b-1,8,2,I.choc,.2);rect(x+47,y-13,26,13,I.steel,(i,j)=>i==1?.95:i==0||i==25?.7:j<3?.45:.3);rect(x+49,y-9,22,9,I.choc,(i,j)=>.35+hash(i>>1,j>>1)*.5);rect(x+45,y-15,30,3,I.steel,(i,j)=>.85-j*.25)},b,x-4,x+84);
 thing(()=>{cyl(x+53,y+27,10,5,I.steel,.7);cyl(x+53,y+32,8,4,I.steel,.45);rect(x+22,y+33,24,3,I.choc,(i,j)=>.62-j*.2);rect(x+49,y+36,2,4,I.steel,.7);rect(x+55,y+36,2,4,I.steel,.5)},0,x+18,x+68);
 thing(()=>{line(x+77,y+26,x+77,y+44,I.steel,.8,2);line(x+77,y+44,x+73,y+57,I.steel,.7,2)},0,x+66,x+84);
 thing(()=>ell(x+15,y+13,7,7,I.steel,.75),0,x+5,x+26);ell(x+15,y+13,5,5,I.cream,.9);for(const [a,c] of [[-3,-2],[0,-4],[3,-2],[4,1],[-4,1]])put(x+15+a,y+13+c,I.choc,.3);line(x+15,y+13,x+17,y+10,I.pink,.55);
 for(const [i,m] of [[0,I.gold],[1,I.pink],[2,I.cream]]){ell(x+37+i*10,y+13,3,3,I.teal,.2);ell(x+37+i*10,y+12,2,2,m,(a,c)=>.7-c*.2)}rect(x+66,y+11,2,2,I.glow,.7);
 thing(()=>{cyl(x+53,b-26,6,13,I.cream,.68,5);line(x+60,b-23,x+62,b-20,I.cream,.7);line(x+62,b-20,x+59,b-17,I.cream,.6)},0,x+44,x+66);G.steam=[x+53,b-28]}
 {const b=C+(tall?8:15);shadow(G.bx+2,b,18,4);bottle(G.bx,b,'MOCHA')}
 counterItem()}

/* ---------- things that move, drawn over the still room every frame ---------- */
function weather(){const [wx,wy,ww,wh]=G.win,I=ID,open=(m)=>m==I.sky||m==I.city||m==I.glow,on=(x,y,a,m=I.sky)=>{x|=0;y|=0;if(x<wx||x>=wx+ww||y<wy||y>=wy+wh)return;const i=y*W+x;if(open(bM[i])){M[i]=m;S[i]=a}};
 const t=still?0:clock,k=env.sky;
 if(k!='CLEAR'&&k!='FOG')for(let c=0;c<4;c++){const cx=wx+(hash(c,61)*(ww+50)+t*(1.2+c*.5))%(ww+50)-25,cy=wy+6+hash(c,62)*wh*.24;for(let j=-5;j<=5;j++)for(let i=-19;i<=19;i++){const e=(i/19)**2+(j/5)**2+noise(i/5+c*9,j/3)*.5;if(e<.85&&bM[Math.round(cy+j)*W+Math.round(cx+i)]==I.sky)on(cx+i,cy+j,env.time=='NIGHT'?.42-j*.02:.78-j*.035)}}
 if(k=='RAIN'){for(let i=0;i<30;i++){const v=48+hash(i,1)*46,y=(hash(i,2)*wh+t*v)%(wh+8)-6,x=hash(i,3)*(ww+10)-y*.12;for(let j=0;j<4;j++)on(wx+x-(j>2),wy+y+j,.6+hash(i,4)*.25)}
  for(let i=0;i<9;i++){const q=hash(i,7)*20+(still?5:t*(.5+hash(i,8))),y=(Math.floor(q)+sm((q%1)*3))*5%wh,x=wx+3+hash(i,9)*(ww-6);for(let j=1;j<7;j++)on(x,wy+y-j,.66-j*.03);on(x,wy+y,1);on(x+1,wy+y,.8);on(x,wy+y+1,.92)}}
 if(k=='SNOW')for(let i=0;i<46;i++){const v=6+hash(i,1)*9,y=(hash(i,2)*wh+t*v)%wh,x=hash(i,3)*ww+Math.sin(t*.8+i)*3;on(wx+x,wy+y,.95,I.steel);if(i%4==0)on(wx+x+1,wy+y,.85,I.steel)}
 if(k!='RAIN'&&k!='SNOW'&&(env.season=='SPRING'||env.season=='AUTUMN'))for(let i=0;i<9;i++){const y=(hash(i,2)*wh+t*(5+hash(i,1)*5))%wh,x=(hash(i,3)*ww+y*.35+Math.sin(t*1.2+i*2)*4)%ww,m=env.season=='SPRING'?I.pink:I.amber;on(wx+x,wy+y,.75,m);on(wx+x+1,wy+y+(Math.sin(t*3+i)>0),.6,m)}
 if(env.season=='SUMMER'&&isDim()&&k!='RAIN')for(let i=0;i<7;i++)if(Math.sin(t*1.4+i*2.1)>.1)on(wx+ww*(.1+hash(i,71)*.8)+Math.sin(t*.5+i)*5,wy+wh*(.5+hash(i,72)*.4)+Math.cos(t*.4+i*3)*4,.8,I.glow);
 if(k=='CLEAR'&&(env.time=='MORNING'||env.time=='DAY'))for(let i=0;i<2;i++){const x=(t*(5+i)+i*50)%(ww+60)-20,y=wh*.24+i*7+Math.sin(t+i)*2,f=Math.sin(t*7+i)>0?1:0;on(wx+x-1,wy+y-f,.25,I.city);on(wx+x,wy+y,.25,I.city);on(wx+x+1,wy+y-f,.25,I.city)}}
function machineSteam(){if(still)return;const [x,y]=G.steam;for(let i=0;i<34;i++){const a=(i/34+clock*.16)%1,p=a*30,sx=x+Math.sin(a*7+clock*1.3+(i&1)*2.4)*(1+a*4)+(i%3-1),q=Math.round(y-p)*W+Math.round(sx);if(hash(i,2)>a*.85&&q>0)S[q]=Math.min(.95,S[q]+.3*(1-a))}}
// a folded paper star on its thread
const paperStar=(x,y,tw)=>{rect(x,y,1,3,ID.choc,.4);art(STAR,x-3,y+3,ID.gold,(i,j)=>i<3?.72+tw*.25:.6+tw*.2)};
function glows(){const I=ID;decorLife();
 if(decor.lights!='none')lightSpots().forEach(([x,y],i)=>{const tw=still?.7:.62+.3*Math.sin(clock*1.3+i*2.4);if(decor.lights=='fairy'){put(x,y+1,I.glow,tw);put(x,y+2,I.glow,tw-.15);for(const[a,b]of[[-1,2],[1,2],[0,4],[-1,1],[1,1],[0,3]])lighten(x+a,y+b,.2,I.wall)}else if(decor.lights=='stars'){if(i%2)paperStar(x,y,tw)}else{const m=[I.pink,I.gold,I.teal][i%3];ell(x,y+4,3,3.4,m,(a,b)=>.72+tw*.2-a*a*.25);rect(x-1,y,3,1,I.choc,.4)}});
 if(decor.counter=='candle'){const x=G.ax,y=G.ay-20,f=still?0:Math.round(Math.sin(clock*9)*.6);rect(x,y-3,1,4,I.glow,.95);put(x+f,y-4,I.glow,.7);put(x-1,y-1,I.glow,.5);put(x+1,y-1,I.glow,.5);for(let j=-9;j<10;j++)for(let i=-9;i<10;i++){const d=Math.hypot(i,j);if(d<9)lighten(x+i,y+j,(1-d/9)*.14,I.wall)}}
 if(!still&&lampOn&&isDim())for(let i=0;i<14;i++){const x=G.lx+(hash(i,1)-.5)*76+Math.sin(clock*.3+i)*5,y=G.ly+12+(hash(i,2)*70+clock*(1+hash(i,5)))%70;lighten(x,y,.22,I.wall)}
 if(decor.lamp!='moon')ell(G.lx,G.ly+3,3,2.4,lampOn?I.glow:I.steel,lampOn?.97:.45)}
function sparkle(cx,cy,r){for(let i=0;i<9;i++){const p=still?.5:(clock*.6+hash(i,1))%1,a=i/9*6.28+.3,x=cx+Math.cos(a)*r*(1+hash(i,2)*.35),y=cy+Math.sin(a)*r*1.05;if(p>.6)continue;put(x,y,ID.glow,.98);if(p>.15&&p<.45)for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])put(x+u,y+v,ID.glow,.7)}}

/* ---------- close-up props ---------- */
function basket(cx,y,z,dose,press){const I=ID,r=30*z,ry=r*.2,h=20*z,full=clamp(dose/18,0,1.4),flat=clamp(press/22);
 shadow(cx+8*z,y+h+8*z,Math.round(r*1.4),Math.round(5*z));
 thing(()=>{for(let i=0;i<54*z;i++){const t=i/(54*z);for(let j=0;j<10*z;j++)put(cx+r*.8+i,y+h*.35+i*.2+j,t<.12?I.steel:I.choc,.74-Math.abs(j/(10*z)-.35)*.7+(t>.9?-.12:0))}
  cyl(cx,y,r,h,I.steel,.62,r*.92,ry);cyl(cx,y+h,r*.5,5*z,I.steel,.5,r*.36,ry*.4);ell(cx,y,r,ry,I.steel,.95)},0,cx-r-4,cx+r+60*z);
 ell(cx,y,r*.88,ry*.8,I.steel,(a,b)=>.3-b*.1);
 if(dose>.3){const R=r*.86,mound=mix(R*.55*full,0,flat),lvl=(1-clamp(full*1.4))*ry*.5;for(let x=-R;x<=R;x++){const n=x/R,c=Math.sqrt(1-n*n)*ry*.76*Math.min(1,.4+full),t=lvl-c-mound*(1-n*n)*(1-n*n*.3),b=lvl+c;for(let j=t;j<=b;j++)put(cx+x,y+j,I.choc,.52+(hash(x+90,(j|0)+50)-.5)*(flat>.6?.12:.4)-(n-face(cx)*.6)**2*.16+(j<t+2?.14:0))}}}
function tamper(cx,y,z){const I=ID;thing(()=>{cyl(cx,y-7*z,26*z,7*z,I.steel,.66,26*z,4*z);cyl(cx,y-14*z,7*z,8*z,I.steel,.6,12*z);cyl(cx,y-38*z,9*z,25*z,I.wood,.66,6*z);ball(cx,y-41*z,11*z,8*z,I.wood,.68)},0,cx-28*z,cx+28*z)}
// the grinder's back post and foot, and the machine's back panel and drip tray, so both stand on the counter
function grinderStand(cx,b,z,f){shadow(cx+4,f,Math.round(40*z),5);thing(()=>{slab(cx-17*z,b-20*z,Math.round(34*z),Math.round(f-b+12*z),ID.teal,.32);rect(cx-15*z,b-20*z,2*z,f-b+10*z,ID.teal,.55);slab(cx-36*z,f-10*z,Math.round(72*z),Math.round(12*z),ID.teal,.5);rect(cx-34*z,f-10*z,68*z,2,ID.teal,.85)},f+2,cx-38*z,cx+38*z)}
function machineBack(cx,hb,z,b){const I=ID;shadow(cx+5,b+10,Math.round(60*z),6);thing(()=>{const t=hb-40*z,h=b+3-t;slab(cx-46*z,t,Math.round(92*z),Math.round(h),I.teal,.27);rect(cx-43*z,t,2*z,h-6,I.teal,.45);rect(cx+40*z,t,2*z,h-6,I.teal,.18);slab(cx-54*z,b-3,Math.round(108*z),13,I.teal,.52);rect(cx-50*z,b-2,100*z,6,I.steel,(a,c)=>(a%4<2?.62:.2)+(c<1?.2:0))},b+10,cx-56*z,cx+56*z)}
function grinder(cx,b,z,ang,busy){const I=ID,j=busy&&!still?(tick&1):0;thing(()=>{const t=b-92*z; // hopper of beans, then the body
  for(let y=0;y<62*z;y++){const r=(34-Math.max(0,y/z-34)*.5)*z;for(let x=-r;x<=r;x++){const e=Math.abs(x)>r-2,bean=y>18*z;put(cx+j+x,t-62*z+y,bean&&!e?I.choc:I.steel,e?.7:bean?.35+hash((x/3|0)+99+(ang*1.5|0),(y/2|0))*.45:.34+(x/r<-.6?.3:0))}}
  rect(cx-37*z+j,t-66*z,74*z,5*z,I.steel,(a,c)=>.85-c*.08);slab(cx-26*z+j,t,Math.round(52*z),Math.round(72*z),I.teal,.62);rect(cx-22*z+j,t+4*z,3*z,60*z,I.teal,.9);rect(cx-26*z+j,b-24*z,52*z,3*z,I.steel,.7);cyl(cx+j,b-21*z,18*z,11*z,I.teal,.5,10*z);cyl(cx+j,b-10*z,7*z,10*z,I.steel,.62,5*z);
  },0,cx-40*z,cx+40*z);
 const y=b-58*z,kx=cx+Math.cos(ang)*23*z,ky=y+Math.sin(ang)*23*z;ell(cx,y,18*z,18*z,I.teal,(a,c)=>.3+(a+c)*.06);
 thing(()=>{line(cx-2*z,y,kx-2*z,ky,I.steel,.8,Math.round(5*z));for(let i=0;i<4*z;i++)line(cx,y+i-2*z,kx,ky+i-2*z,I.steel,.72);ball(cx,y,6*z,6*z,I.steel,.7);ball(kx,ky,8*z,8*z,I.wood,.72)},0,cx-36*z,cx+36*z)}
function groupHead(cx,b,z,lev,needle){const I=ID,t=b-98*z;thing(()=>{slab(cx-54*z,t,Math.round(108*z),Math.round(72*z),I.teal,.6);rect(cx-52*z,t,104*z,4*z,I.teal,(a,c)=>c<2?.98:.8);rect(cx-49*z,t+8*z,3*z,48*z,I.teal,.9);
  ell(cx-24*z,t+32*z,16*z,16*z,I.steel,.8);ell(cx-24*z,t+32*z,13*z,13*z,I.cream,.92);const a=2.4+needle*4.2;line(cx-24*z,t+32*z,cx-24*z+Math.cos(a)*10*z,t+32*z+Math.sin(a)*10*z,I.pink,.55,2);
  ell(cx+8*z,t+18*z,4*z,4*z,I.teal,.2);ell(cx+8*z,t+18*z,2.6*z,2.6*z,lev>.5?I.glow:I.pink,lev>.5?.9:.3);for(let i=0;i<3;i++)cyl(cx+(-32+i*32)*z,t-17*z,10*z,17*z,[I.cream,I.pink,I.gold][i],.62,7*z);
  rect(cx-48*z,b-31*z,96*z,2,I.steel,.75);cyl(cx,b-28*z,24*z,8*z,I.steel,.7);cyl(cx,b-20*z,19*z,3*z,I.steel,.3)},0,cx-58*z,cx+58*z);
 const[px,py,kx,ky]=leverAt(cx,b,z,lev);thing(()=>{ell(px,py,7*z,7*z,I.steel,.45);for(let i=0;i<5*z;i++)line(px,py+i-2*z,kx,ky+i-2*z,I.steel,.78);ball(px,py,4*z,4*z,I.steel,.8);ball(kx,ky,7*z,7*z,I.wood,.75)},0,px-10*z,kx+14*z)}
const leverAt=(cx,b,z,lev)=>{const a=mix(-.95,.85,lev),x=cx+36*z,y=b-60*z;return[x,y,x+Math.cos(a)*30*z,y+Math.sin(a)*30*z]};
// the portafilter seen from the front: phi swings its handle from the side to the front
function filterUp(cx,y,z,phi){const I=ID,r=19*z,hx=cx+Math.sin(phi)*46*z,hy=y+8*z+Math.cos(phi)*13*z,w=7+Math.cos(phi)*3;thing(()=>{for(let i=0;i<w*z;i++)line(cx+Math.sin(phi)*r*.8,y+5*z+i,hx,hy+i,I.choc,.74-Math.abs(i/(w*z)-.35)*.6);ball(hx,hy+w*z/2,5*z,5*z,I.choc,.72)},0,Math.min(cx,hx)-8*z,Math.max(cx,hx)+8*z);
 thing(()=>{cyl(cx,y,r,11*z,I.steel,.64,r*.9,3*z);rect(cx-9*z,y+12*z,18*z,4*z,I.steel,.6);rect(cx-9*z,y+15*z,4*z,5*z,I.steel,.72);rect(cx+5*z,y+15*z,4*z,5*z,I.steel,.5)},0,cx-r-3,cx+r+3);return[hx,hy+w*z/2]}
function bucket(x,b){const I=ID;shadow(x+2,b,20,5);thing(()=>{for(let i=0;i<9;i++)slab(x-14+(i%5)*6-(i>4?-3:0),b-25-(i>4?5:0)+hash(i,3)*2,7,7,I.steel,.78);cyl(x,b-20,17,19,I.steel,.6,13,2);rect(x-17,b-20,35,2,I.steel,.92)},b,x-20,x+20)}
const iceCube=(x,y,r=0)=>thing(()=>{const c=Math.cos(r),s=Math.sin(r);for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){const a=i*c+j*s,b=-i*s+j*c;if(Math.max(Math.abs(a),Math.abs(b))<=5)put(x+i,y+j,ID.steel,.82-(b+a)*.025+(Math.abs(a+b+3)<1.3?.2:0))}},0,x-10,x+10);
const HAND=['..#......','..##.....','..##.....','..##.#...','..#####..','#.######.','########.','.#######.','.#######.','..#####..','..#####..'];
const hand=(x,y,down)=>thing(()=>{const X=Math.round(x)-5,Y=Math.round(y)+(down?0:4);HAND.forEach((l,j)=>[...l].forEach((c,i)=>{if(c=='#')rect(X+i*2,Y+j*2,2,2,ID.cream,down?.99:.84)}))},0,x-10,x+18);
