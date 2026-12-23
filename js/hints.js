/* HINTS: how much the game explains.
   Written instructions show only until something has been done once. After that, a small hand shows the motion,
   and only when nothing has been touched for a while.
   save.learned = the names of everything done so far, such as 'grind', 'art:heart' or 'wyb:fish'. */
const knows=k=>save.learned.includes(k);
function learn(k){if(knows(k))return;save.learned.push(k);keep()}
// a save from before this list existed: whoever has made drinks already knows those steps
function tidyLearned(s,o){if(Array.isArray(s.learned))return[...new Set(s.learned.filter(k=>typeof k=='string'))];const l=new Set();
 for(const m of o.made){const d=m.r||DRINKS.find(d=>d.id==m.d);for(const n of stepsFor(d))if(n!='art')l.add(howKey(n,d))}
 for(const a in o.art)l.add('art:'+a);if(o.pics.length)l.add('art:free').add('menu:pictures');return[...l]}
// pouring to the line and leaving room for a picture are different things to learn. So is each picture
const howKey=(n,d,a,tool)=>n=='art'?'art:'+(a=='free'&&tool=='pen'?'pen':a):n=='fill'&&d.art?'fill:art':n;

/* the hand: when it shows, and how far through its motion it is (0 to 1).
   The first time it comes quickly and stays. Later it waits, shows the motion twice, and rests again */
const MOTION=1.9,SOON=1,LATER=4;
function handTime(idle,known){const t=idle-(known?LATER:SOON);if(t<0||known&&t%(MOTION*2+LATER)>MOTION*2)return null;return(known?t%(MOTION*2+LATER):t)/MOTION%1}
const showHand=(p,t)=>{if(p&&t<.92)hand(p[0],p[1],t>.08&&t<.86)};
