/* ENGINE: a tiny pixel painter.
   Nothing is painted in final colors. Each dot stores a material (M) and a brightness (S).
   paint() works out how much light reaches the dot, then picks a color from that material's short ramp.
   One rule lights everything, so new objects match the room automatically. */
const $=i=>document.getElementById(i);
const RAMP={ // dark to light; shadows lean violet, highlights lean warm
 wall:'1d1433 2b1d45 3f2a55 5c3a62 84506a b0706c',wood:'2a1626 45222f 6b3636 94503f bf7750 e6a468',
 teal:'10233a 183c50 215c69 31867f 56b3a0 a4e3c4',cream:'3a2740 6b4a58 a07a72 cfa98a efd6ac fff5d6',
 steel:'1e1a38 3b3a5e 666a8e 98a2bd ccd5de ffffff',choc:'160c1c 2a1420 45202a 6b3530 96543a cf8a55',
 pink:'3a1636 6b2448 a33c5c d95f70 f3928a ffc9ae',gold:'4a2436 85443a bd7338 e8a743 ffd268 fff2ae',
 amber:'3a1a2a 7a3428 b85a2c e58a3c ffb95a ffe0a0',leaf:'10222e 183c36 276043 47874a 82b158 c9dc7c',
 cat:'08070f 141226 211f3c 363760 5d6796 a3b0d4',
 liquid:'1c0d14 34181a 552a20 7d452c a96c42 cf9a66 ebc997 fbebc8',
 sky:'0d1030 151b45 1f2c60 2f437c 4b679c 7d9cc4',city:'0d1030 131840 1b2450 263767',
 glow:'85443a bd7338 e8a743 ffd268 fff2ae fffbe0',ui:'3a1636 6b2448 a33c5c cfa98a efd6ac fff5d6'};
// swapping whole ramps is how old games did time of day; it costs nothing to draw
const HOURS={
 MORNING:{wall:'43315c 654a74 8b6886 b48794 d8ae9f f2d3b8',sky:'6c8fc9 8fb0dc b5cfe8 dfd9e0 f8dcc4 ffeccb',city:'4a5a86 6f82ab 94a8c8 b9c8da',amb:.84,pow:.26,win:.34,lit:.2},
 DAY:{wall:'4a3a66 6f5580 957592 bd979f dfbcaa f7dfc4',sky:'3f8fd6 5fa9e4 86c4ee aedbf4 d2eef8 f4fcff',city:'3f6288 6688a8 8fb0c8 b8d2e0',amb:.92,pow:.16,win:.34,lit:0},
 EVENING:{wall:'2c1a42 4b2a54 733f64 9c586e c87c74 eeae88',sky:'3a2a6a 6b3a80 a84c7c dc6a6a f59a62 ffd07e',city:'2a1a48 4a2a5e 75406f a8607c',amb:.72,pow:.46,win:.26,lit:.55},
 NIGHT:{wall:RAMP.wall,sky:RAMP.sky,city:RAMP.city,amb:.6,pow:.62,win:.05,lit:1}};
const ID={},COL=[];Object.keys(RAMP).forEach((n,i)=>ID[n]=i);
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));
const ramp=(str,grey=0)=>str.split(' ').map(h=>{const c=rgb(h),l=c[0]*.3+c[1]*.55+c[2]*.15,[r,g,b]=c.map((v,i)=>Math.min(255,Math.round(v+([l*.92,l*.96,l*1.06][i]-v)*grey)));return(255<<24|b<<16|g<<8|r)>>>0});
for(const n in RAMP)COL[ID[n]]=ramp(RAMP[n]);
const HOUR={now:HOURS.NIGHT};
function setHour(time,grey){const h=HOUR.now=HOURS[time];COL[ID.wall]=ramp(h.wall);COL[ID.sky]=ramp(h.sky,grey);COL[ID.city]=ramp(h.city,grey*.7)}
const SELF=new Set([ID.sky,ID.city,ID.glow,ID.ui]); // these ignore the lamp
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,sm=v=>(v=clamp(v),v*v*(3-2*v));
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=sm(x-i),b=sm(y-j);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};

let W=0,H=0,M,S,O,L,LW,G=null,obj=0,uid=0,lampOn=true,clock=0;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const alloc=(w,h)=>{W=w;H=h;const n=w*h;M=new Uint8Array(n);S=new Float32Array(n);O=new Uint16Array(n);L=new Float32Array(n);LW=new Float32Array(n)};
const put=(x,y,m,s)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const i=y*W+x;M[i]=m;S[i]=s;O[i]=obj};
const rect=(x,y,w,h,m,s)=>{x=Math.round(x);y=Math.round(y);for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,m,typeof s=='function'?s(i,j):s)};
const face=x=>G&&x<G.lx?.42:-.42; // objects catch light on the side facing the lamp
const cyl=(cx,y,r,h,m,s=.6,r2=r,sag=0)=>{const f=face(cx);for(let j=0;j<h;j++){const R=mix(r,r2,j/Math.max(1,h-1));for(let x=-Math.round(R);x<=Math.round(R);x++){const n=x/(R+.5),d=n-f;put(cx+x,y+j+(sag?Math.round(sag*Math.sqrt(1-n*n)):0),m,s+.24-d*d*.52)}}};
const ell=(cx,cy,rx,ry,m,s)=>{for(let y=-Math.ceil(ry);y<=ry;y++)for(let x=-Math.ceil(rx);x<=rx;x++){const a=x/(rx+.4),b=y/(ry+.4);if(a*a+b*b<=1)put(cx+x,cy+y,m,typeof s=='function'?s(a,b):s)}};
const ball=(cx,cy,rx,ry,m,s=.6)=>{const f=face(cx);ell(cx,cy,rx,ry,m,(a,b)=>s+.2-((a-f)**2+(b+.5)**2)*.24)};
const slab=(x,y,w,h,m,s=.55)=>rect(x,y,w,h,m,(i,j)=>(i==0||i==w-1)&&(j==0||j==h-1)?.12:j<1?s+.3:j>=h-2?s-.2:i==0||i==w-1?s-.1:s+(.5-j/h)*.1);
const line=(x,y,X,Y,m,s,t=1)=>{const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);for(let i=0;i<=n;i++)for(let a=0;a<t;a++)put(mix(x,X,i/n)+a,mix(y,Y,i/n),m,s)};
// draw an object, then edge it with its own darkest color and mirror it in the counter
const thing=(fn,base,x0=0,x1=W)=>{const id=obj=++uid;fn();x0=Math.max(1,x0|0);x1=Math.min(W-1,x1|0);const e=[];
 for(let y=1;y<H-1;y++)for(let x=x0;x<x1;x++){const i=y*W+x;if(O[i]!=id)continue;if(O[i+1]!=id||O[i-1]!=id||O[i+W]!=id)e.push(i);else if(O[i-W]!=id)S[i]=Math.min(1,S[i]+.12)}
 e.forEach(i=>{if(M[i]!=ID.glow)S[i]=Math.min(S[i],.13)});
 if(base)for(let d=1;d<18;d++)for(let x=x0;x<x1;x++){const a=(base-d)*W+x,b=(base+d)*W+x;if(b<W*H&&M[b]==ID.wood&&O[a]==id&&O[b]!=id)S[b]+=(S[a]-.42)*.42*(1-d/18)}
 obj=0};
const shadow=(cx,y,rx,ry)=>{cx=Math.round(cx);y=Math.round(y);const o=Math.round(clamp((cx-G.lx)*.1,-6,6));for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){const d=(i/rx)**2+(j/ry)**2,x=cx+i+o,yy=y+j;if(d<1&&x>=0&&x<W&&yy>=0&&yy<H){const q=yy*W+x;if(M[q]==ID.wood)S[q]-=.3*(1-d*.6)}}};
const lighten=(x,y,d,only)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const q=y*W+x;if(only==null||M[q]==only)S[q]=clamp(S[q]+d)};

/* lettering, 5 dots tall, on the same grid as the art */
const FONT={A:'.##.#..######..##..#',B:'###.#..####.#..####.',C:'.####...#...#....###',D:'###.#..##..##..####.',E:'#####...###.#...####',F:'#####...###.#...#...',G:'.####...#.###..#.###',H:'#..##..######..##..#',I:'###.#..#..#.###',J:'..##...#...##..#.##.',K:'#..##.#.##..#.#.#..#',L:'#...#...#...#...####',M:'#...###.###.#.##...##...#',N:'#...###..##.#.##..###...#',O:'.##.#..##..##..#.##.',P:'###.#..####.#...#...',Q:'.##.#..##..##.#..#.#',R:'###.#..####.#.#.#..#',S:'.####....##....####.',T:'#####..#....#....#....#..',U:'#..##..##..##..#.##.',V:'#...##...##...#.#.#...#..',W:'#...##...##.#.##.#.#.#.#.',X:'#..##..#.##.#..##..#',Y:'#...#.#.#...#....#....#..',Z:'####...#.##.#...####',0:'.##.#..##..##..#.##.',1:'.#.##..#..#.###',2:'###....#.##.#...####',3:'###....#.##....####.',4:'#..##..#####...#...#',5:'#####...###....####.',6:'.##.#...###.#..#.##.',7:'####...#..#..#...#..',8:'.##.#..#.##.#..#.##.',9:'.##.#..#.###...#.##.','!':'###.#','.':'....#',',':'...##',"'":'##...','-':'......###......','+':'....#.###.#....',':':'.#.#.','?':'###....#.##......#..','/':'..#..#.#.#..#..','%':'##..###.#...#...#.###..##','*':'..#..#####.###..###.#...#','=':'....#...#.#.#...#........',' ':'..........'};
const wide=s=>[...s].reduce((a,c)=>a+(FONT[c]||FONT['?']).length/5+1,-1);
const text=(s,x,y,fn)=>{for(const c of s){const g=FONT[c]||FONT['?'],w=g.length/5;for(let i=0;i<g.length;i++)if(g[i]=='#')fn(x+i%w,y+(i/w|0));x+=w+1}};
const say=(s,x,y,m,v)=>text(s,x,y,(a,b)=>put(a,b,m,v));
const wrap=(s,w)=>{const o=[];let l='';for(const q of s.split(' ')){const t=l?l+' '+q:q;if(wide(t)>w&&l){o.push(l);l=q}else l=t}if(l)o.push(l);return o};
const art=(rows,x,y,m,v,z=1)=>rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c=='#')rect(x+i*z,y+j*z,z,z,m,typeof v=='function'?v(i,j):v)}));
const STAR=['...#...','...#...','#######','.#####.','..###..','.##.##.','.#...#.'];
const ART={heart:['.##.##.','#######','#######','.#####.','..###..','...#...'],star:STAR,
 cat:['#.....#','##...##','#######','#.###.#','#######','.#####.'],moon:['..###..','.##....','##.....','##.....','.##...#','..####.'],
 flower:['..##...','.####..','##..##.','##..##.','.####..','..##...'],paw:['..#.#..','#.#.#.#','#.....#','..###..','.#####.','.#####.']};
const stars=(x,y,n,m=ID.ui,v=.42)=>{for(let i=0;i<5;i++)art(STAR,x+i*9,y,i<n?m:ID.ui,i<n?v:m==ID.ui?.55:.42)};
const card=(x,y,w,h)=>{obj=++uid;rect(x+2,y+3,w,h+1,ID.wall,.03);rect(x,y,w,h,ID.ui,(i,j)=>j==0||i==0?.98:.78);for(let i=0;i<w;i+=4)rect(x+i,y+h,2,1,ID.ui,.78);obj=0};

// light pass: material + brightness + light = color
// (this runs for every dot of every frame, so it reads from flat tables)
const PAL=new Uint32Array(256),LEN=new Uint8Array(32),KIND=new Uint8Array(32),GRIT=new Float32Array(32*16); // KIND: 0 lit, 1 glows by itself, 2 drink
function paint(buf,flat){const h=HOUR.now,on=lampOn,amb=flat?.95:on?h.amb:h.amb-.1,pow=flat?0:on?h.pow:.04,win=flat?0:h.win,clear=flat?ID.wall:-1;
 COL.forEach((r,m)=>{LEN[m]=r.length;KIND[m]=SELF.has(m)?1:m==ID.liquid?2:0;const g=KIND[m]==1?(m==ID.sky?.7:0):m==ID.wall||m==ID.wood?.75:m==ID.liquid?.4:.18;for(let b=0;b<16;b++)GRIT[m*16+b]=((BAY[b]+.5)/16-.5)*g;r.forEach((c,q)=>PAL[m*8+q]=c)});
 for(let i=0,y=0;y<H;y++){const row=(y&3)*4;for(let x=0;x<W;x++,i++){const m=M[i],n=LEN[m],t=KIND[m];let s=S[i];
  if(s==0&&m==clear){buf[i]=0;continue}
  if(t!=1){const k=amb+L[i]*pow+LW[i]*win;if(t==2){const q=.62+k*.36;s*=q<0?0:q>1.04?1.04:q}else s*=k}
  const c=Math.floor(s*n+GRIT[m*16+row+(x&3)]);buf[i]=PAL[m*8+(c<0?0:c>=n?n-1:c)]}}}
// draw something small on its own little canvas (used for menu pictures)
function snap(w,h,fn,flat=true){const k=[W,H,M,S,O,L,LW,G,obj,uid];alloc(w,h);G={lx:-20,ly:0};obj=uid=0;const c=document.createElement('canvas');try{fn();c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h);paint(new Uint32Array(im.data.buffer),flat);g.putImageData(im,0,0)}finally{[W,H,M,S,O,L,LW,G,obj,uid]=k}return c}
