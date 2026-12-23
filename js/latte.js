/* LATTE ART: how poured milk moves on top of the coffee.
   The surface is a circle: the middle is 0,0 and the rim is 1 away. A pour is a list of white blobs, each one an outline of points.
   Two rules make every picture:
   - swell(): milk arriving at a spot pushes everything around it outward, so older milk folds into curved layers
   - drag(): a quick stream pulls the surface along with it, which is what puts the point on a heart
   Nothing is stamped on. The heart, the tulip and the leaf all come out of these two rules. */
const newPour=()=>({blobs:[],layer:[],at:1,dust:[],last:null,seed:null,speed:0,sum:0});
const slack=(x,y)=>clamp((.93-Math.sqrt(x*x+y*y))/.22); // milk slows down as it nears the rim, so a brown ring always stays
const eachPoint=(s,fn)=>{for(const b of s.blobs)for(let i=0;i<b.length;i+=2)fn(b,i);for(const d of s.dust)fn(d,0)};
const swell=(s,x,y,q)=>eachPoint(s,(b,i)=>{const dx=b[i]-x,dy=b[i+1]-y,k=Math.sqrt(1+q/Math.max(1e-6,dx*dx+dy*dy))-1,f=slack(b[i],b[i+1]);b[i]+=dx*k*f;b[i+1]+=dy*k*f});
// the pull reaches further behind the stream than ahead of it: that tail is what cuts the notch in a heart
const drag=(s,x,y,mx,my,pull)=>{const m=Math.hypot(mx,my),ux=mx/m,uy=my/m;eachPoint(s,(b,i)=>{const X=b[i]-x,Y=b[i+1]-y,a=X*ux+Y*uy,c=X*uy-Y*ux,d=(a<0?a*a*.12:a*a)+c*c;if(d>.1)return;const f=pull*Math.exp(-d/.012)*slack(b[i],b[i+1]);b[i]+=mx*f;b[i+1]+=my*f})};
function pourAt(s,x,y,dt){const r=Math.hypot(x,y);if(r>.84){x*=.84/r;y*=.84/r}const[lx,ly]=s.last||[x,y],dist=Math.hypot(x-lx,y-ly);s.speed=s.last?mix(s.speed,dist/dt,.5):0;s.last=[x,y];
 const n=Math.max(1,Math.ceil(dist/.03)),fast=s.pull?1:clamp((s.speed-.6)/3),q=.088*dt/n/(1+(s.pull?Math.max(3,s.speed):s.speed)*.9),mx=(x-lx)/n,my=(y-ly)/n;
 for(let i=1;i<=n;i++){const X=lx+mx*i,Y=ly+my*i;if(dist)drag(s,X-mx,Y-my,mx,my,.8*fast);
  if(!s.seed||Math.hypot(X-s.seed[0],Y-s.seed[1])>.045){const R=mix(.052,.03,fast),b=[];swell(s,X,Y,R*R*.6);for(let a=0;a<14;a++)b.push(X+Math.cos(a/14*6.2832)*R,Y+Math.sin(a/14*6.2832)*R);s.blobs.push(b);s.layer.push(s.pull||fast>.4&&my>Math.abs(mx)*1.5?0:s.at);s.seed=[X,Y]}
  swell(s,X,Y,q);s.sum+=q}
 // stretched outlines get extra points so they stay smooth
 const full=s.blobs.reduce((t,b)=>t+b.length,0)>48000;if(!full)s.blobs=s.blobs.map(b=>{if(b.length>1200)return b;let o=null;for(let i=0;i<b.length;i+=2){const j=(i+2)%b.length,long=(b[i]-b[j])**2+(b[i+1]-b[j+1])**2>.0016;if(long&&!o)o=b.slice(0,i);if(o){o.push(b[i],b[i+1]);if(long)o.push((b[i]+b[j])/2,(b[i+1]+b[j+1])/2)}}return o||b})}
// at counts the layers: each new pour, and each turn of a wiggle, is one
const liftJug=s=>{if(s.last)s.at++;s.last=s.seed=null;s.speed=0;s.pull=false};

/* ---------- a picture of the surface: n by n dots, 0 coffee to 1 milk, -1 cocoa ---------- */
const pads={}; // one small canvas per size, kept, because making one mid-pour causes a hitch
function develop(s,n){let g=pads[n];if(!g){const c=document.createElement('canvas');c.width=c.height=n;g=pads[n]=c.getContext('2d',{willReadFrequently:true})}g.clearRect(0,0,n,n);g.fillStyle='#fff';g.lineWidth=n*.026;g.lineJoin='round';
 // coffee squeezed between two layers gets too thin to see, so each layer first cuts a fine line around itself. The last swipe (0) never cuts
 const order=[...new Set(s.layer)].sort((a,b)=>(a||1e9)-(b||1e9));for(const k of order){g.beginPath();s.blobs.forEach((b,q)=>{if(s.layer[q]!=k)return;for(let i=0;i<b.length;i+=2)g[i?'lineTo':'moveTo']((b[i]+1)*n/2,(b[i+1]+1)*n/2);g.closePath()});if(k){g.globalCompositeOperation='destination-out';g.stroke();g.globalCompositeOperation='source-over'}g.fill()}
 const d=g.getImageData(0,0,n,n).data,v=new Float32Array(n*n);for(let i=0;i<v.length;i++)v[i]=d[i*4+3]/255;for(const[x,y]of s.dust){const i=((y+1)*n/2|0)*n+((x+1)*n/2|0);if(v[i]<.6)v[i]=-1}return{n,v}}
const dotAt=(f,x,y)=>{const i=(x+1)*f.n/2|0,j=(y+1)*f.n/2|0;return i<0||j<0||i>=f.n||j>=f.n?0:f.v[j*f.n+i]};
// for saving: two dots per letter, 7 shades and cocoa
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const packArt=f=>{let o='';const q=v=>v<0?7:Math.round(v*6);for(let i=0;i<f.v.length;i+=2)o+=ABC[q(f.v[i])*8+q(f.v[i+1])];return o};
const shrink=(f,n)=>{const k=f.n/n,v=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let t=0,c=0,d=0;for(let b=0;b<k;b++)for(let a=0;a<k;a++){const q=f.v[(j*k+b)*f.n+i*k+a];if(q<0)d++;else{t+=q;c++}}v[j*n+i]=d>=c?-1:t/c}return{n,v}};
const unpacked=new Map();
function readArt(t){let f=unpacked.get(t);if(f)return f;const n=Math.round(Math.sqrt(t.length*2)),v=new Float32Array(n*n);for(let i=0;i<t.length&&i*2<v.length;i++){const c=Math.max(0,ABC.indexOf(t[i])),a=c>>3,b=c&7;v[i*2]=a==7?-1:a/6;v[i*2+1]=b==7?-1:b/6}f={n,v};if(unpacked.size>90)unpacked.clear();unpacked.set(t,f);return f}

/* ---------- the pictures to pour. A plan is a list of moves, and the last one is always the swipe ---------- */
const artOf=id=>ARTS.find(a=>a.id==id)||ARTS[0];
const zigzag=(a,t)=>{const[y0,y1,w,n]=a.wiggle,s=t*n,k=s%2;return[(k<1?k*2-1:3-k*2)*w*(1-.45*t),mix(y0,y1,t)]};
const TURN=.32; // seconds per wiggle when the game pours by itself
const movesOf=a=>(a.wiggle?a.wiggle[3]:a.pours.length)+1;
// the pour done perfectly, t seconds in. Gives [x, y] while milk is flowing (and a 1 for the swipe), 0 between pours, null at the end
function ideal(a,t){const hold=r=>r*r/.088*1.02;if(a.wiggle){const d=a.wiggle[3]*TURN;if(t<d)return zigzag(a,t/d);t-=d;if(t<.12)return 0;t-=.12}
 else for(let i=0;i<a.pours.length;i++){const[x,y,r]=a.pours[i],d=hold(r);if(t<d)return[x,y];t-=d;if(i<a.pours.length-1){if(t<.25)return 0;t-=.25}}
 const y=a.wiggle?a.wiggle[1]:a.pours[a.pours.length-1][1],top=a.wiggle?y:y-a.pours[a.pours.length-1][2]*.95;return t<.36?[0,mix(top,.8,t/.36),1]:null}
const follow=(s,p,dt)=>{if(!p)return liftJug(s);if(p[2]&&!s.pull){liftJug(s);s.pull=true}pourAt(s,p[0],p[1],dt)};
const samples={};
function sampleArt(id){if(samples[id])return samples[id];const a=artOf(id),s=newPour();for(let t=0;;t+=1/30){const p=ideal(a,t);if(p===null)break;if(p&&a.wiggle)s.at=1+Math.floor(t/TURN);follow(s,p,1/30)}return samples[id]=packArt(develop(s,64))}

/* ---------- looking at the result: what is off, worst first, with a tip for each ---------- */
function judgeArt(s,a,pulled){const n=96,{v}=develop({...s,dust:[]},n);let sum=0,sx=0,sy=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=v[j*n+i];sum+=q;sx+=q*i;sy+=q*j}
 const area=sum/(n*n*.785),cx=sum?sx/sum:n/2,cy=sum?sy/sum:n/2;let diff=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const m=Math.round(2*cx-i),o=m>=0&&m<n?v[j*n+m]:0;diff+=Math.abs(v[j*n+i]-o)}
 // layers: walk down the cup either side of the middle and count the white bands
 const bands=x=>{let c=0,on=false;for(let j=0;j<n;j++){const q=v[j*n+Math.round(x)]||0;if(!on&&q>.55){on=true;c++}else if(on&&q<.35)on=false}return c};
 const at=[.12,.2,.28].flatMap(d=>[cx-d*n/2,cx+d*n/2]).map(bands).sort((p,q)=>q-p),layers=at[1],lop=sum?diff/(2*sum):1,off=Math.abs(cx/n*2-1),faults=[];
 const f=(p,t)=>{if(p>0)faults.push([Math.round(p),t])};
 if(area<a.area[0])f(8+(a.area[0]-area)/a.area[0]*70,'POUR A LITTLE LONGER FOR A BIGGER PICTURE.');if(area>a.area[1])f(6+(area-a.area[1])*120,'A SHORTER POUR LEAVES MORE COFFEE SHOWING.');
 if(!pulled)f(24,'END WITH ONE QUICK SWIPE DOWN THROUGH THE MIDDLE.');
 if(layers<a.layers)f((a.layers-layers)*14,a.wiggle?'WIGGLE WIDER, AND KEEP MOVING UP, FOR MORE LEAVES.':'LIFT BETWEEN POURS, AND START EACH ONE HIGHER UP.');
 if(off>.13)f(6+(off-.13)*110,'POUR NEARER THE MIDDLE OF THE CUP.');const lean=a.lean||.27;if(lop>lean)f(5+(lop-lean)*90,'KEEP THE LAST SWIPE STRAIGHT FOR AN EVEN SHAPE.');
 faults.sort((p,q)=>q[0]-p[0]);return{score:Math.max(15,100-faults.reduce((t,[p])=>t+p,0)),tip:faults.length?faults[0][1]:'',area,layers,off,lop}}
