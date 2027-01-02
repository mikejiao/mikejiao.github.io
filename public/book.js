// The book: turning pages, the music, the buttons and the clock.
{const $=s=>document.querySelector(s),view=$('#v'),pig=document.createElement('canvas'),RED=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
ctx=pig.getContext('2d');let press=Paper(view,pig);if(!press)view.replaceWith(pig),pig.id='v';
for(const n in ART)load(n,ART[n]).onload=()=>dirty=1;
const LIVE=/mikejiao\.com$|workers\.dev$|^localhost$/.test(location.hostname),FILM=location.hash=='#film';
const LEN=[16,24,32,32,32,32,32,24,32,32,24,28,24,28,24,24,24,32];// how long each page's music is, in beats, before it repeats
let W,H,dpr,cur=0,from=-1,fromB=0,t0=performance.now(),links=[],frozen=null,slow=0,maxD=1.5,wait=0;
// the time. While the band plays, the page is wherever the music is; otherwise it keeps its own count at the same speed
const heard=()=>Band.beat(PAGES[cur].id),beat=()=>{if(frozen!=null)return frozen;const n=performance.now(),h=heard();if(h!=null){const e=n-h*500-t0;t0+=Math.abs(e)>40?e:e*.2}return(n-t0)/500};
function size(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,W<700?2:maxD,2100/W);pig.width=Math.round(W*dpr);pig.height=Math.round(H*dpr);M=W<700&&H>W*.9||H>W*1.05;
 const vw=M?800:1600,vh=M?1420:900,s=Math.min(W/vw,H/vh);const b=M?1500:900;V={s:s*dpr,css:s,l:(vw-W/s)/2,r:(vw+W/s)/2,b,t:b-H/s};if(!M){const ex=0;V.l-=ex;V.r-=ex}placeUI();dirty=1}
// ---------- words for screen readers
const SAY=[['Mike Jiao','A flip book. Press the right arrow key to turn the page.'],['Welcome to my corner of the internet.','Here are a few pages from my life.'],["I make things you've probably used.",'Consumer and AI product manager. '+STEPS.map(s=>`${s[1]}, ${s[0]}: ${s[2]}`).join(' ')],['I was born in Guangzhou.',"That's me in the red."],['I grew up in Toronto.',''],['I live in New York.','Coming up on six years.'],["I've been to 20-something countries so far.","I brought home a few souvenirs. They're all on my fridge. "+LANDS.map(l=>l[0]).join(', ')],['I love a good adventure.','When in doubt, full send.'],['I love to run.','Ran the 2026 Chicago Marathon in under 3 hours. 2:59:57.'],['I love learning to dance.','Mostly hip hop, some contemporary.'],['I love to cook.','Mostly what I ate as a kid, like dumplings...'],['I love to cook.',"...and noodles. Plus new dishes I've discovered since."],['I love to host friends.','Sometimes it turns into a supper club.'],['I love books that make me forget to eat and sleep.','The Name of the Wind. The Legend of Drizzt.'],['I love books that make me question how I want to live.','The Courage to Be Disliked. The Anthropocene Reviewed. This Could Be Our Future.'],["I'm in the middle of reading these two.",'East of Eden. Dune.'],['I love to build things.','Some of them are in my playground.'],['wanna hangout sometime?','Come run, dance or eat with me.']];
const say=()=>{$('#say').innerHTML='';const h=document.createElement(cur?'h2':'h1'),p=document.createElement('p');h.textContent=SAY[cur][0];p.textContent=SAY[cur][1];$('#say').append(h,p)};
// ---------- turning the page
let last=0,held=0,swiped=0;/* a swipe is not permission to play sound on iPhones, so there is nothing to wait for */function go(i,quiet){i=(i+PAGES.length)%PAGES.length;if(i==cur&&!quiet)return;last=performance.now();
 // the very first flip waits a moment for the browser to let the sound through, so the page and its music start together
 if(Band.on&&Band.ac&&!Band.ready&&!held&&!document.hidden&&navigator.userActivation?.isActive!==false&&!swiped){held=1;Band.load(PAGES[i].id);Band.ac.resume().catch(()=>{});const k=performance.now();const t=setInterval(()=>{if((Band.ready&&Band.bufs[PAGES[i].id])||performance.now()-k>450){clearInterval(t);go(i,quiet)}},16);return}
 // turn on the music's next half beat: the eraser starts at once, the new page lands in time
 const b=beat(),h=Band.cur?heard():null,q=h==null?0:(Math.ceil((h+Band.late*2+.07)*2)/2-h);from=RED?-1:cur;fromB=b;cur=i;wait=q;t0=performance.now()+q*500;PULL=0;dirty=1;say();music.start(q/2);for(const b of tabs)b.el.toggleAttribute('aria-current',tabAt()==b.i)}
const next=d=>{if(performance.now()-last<450)return;go(cur+d)};
// ---------- the music. On by default; browsers hold sound back until the first click, tap or key
const music={
 init(){try{Band.on=localStorage.music!='off'}catch{}Band.changed=()=>{if(!away)this.join();dirty=1;placeUI()};Band.init();this.ahead()},
 get on(){return Band.on},
 get playing(){return Band.ready},
 // have this page's piece and its neighbours at hand
 async ahead(){for(const i of[cur,cur+1,cur+2,cur-1]){const p=PAGES[i];if(p)await Band.load(p.id)}Band.load('ping')},
 start(wait=0){if(!Band.play(PAGES[cur].id,0,wait)){Band.stop();this.join()}this.ahead()},
 // come in at the beat the page has already reached
 join(){if(away||frozen!=null||!Band.ready||Band.cur)return;const id=PAGES[cur].id;if(!Band.bufs[id]){Band.load(id);return}const b=(performance.now()-t0)/500;Band.play(id,Math.max(0,b+.1),Math.max(.05,-b*.5))},
 wake(){Band.wake()},
 toggle(){if(this.playing){Band.on=false;Band.stop();Band.speaker(false)}else{Band.on=true;this.wake();this.join()}try{localStorage.music=Band.on?'on':'off'}catch{}dirty=1;placeUI()}};
// ---------- buttons: drawn in pencil on the page, with real buttons on top
const tabs=[];let flipB,musB;const tabAt=()=>{let r=-1;PAGES.forEach((p,i)=>{if(p.tab&&i<=cur)r=i});return r};
const mk=(label,fn)=>{const e=document.createElement('button');e.textContent=label;e.onclick=v=>{v.stopPropagation();fn()};for(const[a,h]of[['pointerenter',1],['pointerleave',0]])e.addEventListener(a,()=>{e.hot=h;dirty=1});$('#ui').append(e);return e};
musB={el:mk('Music',()=>{music.toggle()})};PAGES.forEach((p,i)=>p.tab&&tabs.push({i,t:p.tab,el:mk(p.tab,()=>{music.wake();go(i)})}));flipB={el:mk('Flip to the next page',()=>{music.wake();next(1)})};
const put=(o,x,y,w,h)=>{Object.assign(o,{x,y,w,h});o.el.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`};
function placeUI(){const small=M&&W<700;if(small){/* phone screens have round corners that hide the outer ~20 px at the bottom: words stay clear of them */const g=Math.min(42,(W-136)/6);tabs.forEach((t,k)=>put(t,14+k*g,H-60,g-2,60));const q=clamp(H/760,.8,1);put(musB,W-168*q-8,7,168*q,40*q);put(flipB,W-122,H-122,122,122)}else{const z=clamp(H/800,.75,1.15);tabs.forEach((t,k)=>put(t,W-90*z,H*.15+k*52*z,90*z,46*z));put(musB,W-222*z,14*z,210*z,52*z);put(flipB,W-190*z,H-190*z,190*z,190*z)}
 musB.el.textContent=music.playing?'Turn music off':'Turn music on';musB.el.setAttribute('aria-label',musB.el.textContent)}
const ONGREEN=LOOK==3?C.white:'#06251a';
function ui(b){ctx.setTransform(dpr,0,0,dpr,0,0);const pg=PAGES[cur],cov=!!pg.cover,small=M&&W<700,z=flipB.w/190;
 // the corner
 {const f=flipB,x=f.x,y=f.y,w=f.w,h=cov||f.el.hot?1+.05*Math.sin(NOW*4):1,q=1-h;const e=cr([[x+w+8,y+w*q*2],[x+w*.70,y+w*(.33+q)],[x+w*(.5+q),y+w*(.5+q)],[x+w*(.33+q),y+w*.70],[x+w*q*2,y+w+8]],7);ctx.save();trace([...e,[x+w+9,y+w+9]]);knock();ctx.restore();fill([...e,[x+w+9,y+w+9]],cov?C.white:C.green,{a:cov?1:.7,h:cov?0:1});line(e,{c:cov?'#0c8a40':C.dark,w:3.4});line(e.map(p=>[p[0]+w*.055,p[1]+w*.055]),{c:cov?C.lil:'#0c7a38',w:7*z,a:.6,once:1});
  const t=pg.end?'again':'flip',s=small?(pg.end?20:25):31*z;write(t,x+w-(small?23:14*z),y+w-(small?(pg.end?30:36):20*z),s,{al:'right',c:cov?C.ink:ONGREEN})}
 // tabs
 if(!cov){const at=tabAt();for(const t of tabs){const on=t.i==at,big=on||t.el.hot?1:0;let r;if(small){const y=t.y+(big?0:7);r=cr([[t.x,H+8],[t.x+1,y+6],[t.x+6,y],[t.x+t.w-6,y+1],[t.x+t.w-1,y+6],[t.x+t.w,H+8]],3)}else{const x=t.x-(big?14*z:0)+10*z;r=cr([[W+8,t.y],[x+8,t.y+1],[x,t.y+9],[x+1,t.y+t.h-9],[x+8,t.y+t.h],[W+8,t.y+t.h-1]],3)}shape(r,on?C.green:C.ink,{w:2.4,a:.85,at:[t.x,t.y]});small?write(t.t,t.x+t.w/2,H-27,Math.min(16,t.w*.4),{al:'center',c:on?ONGREEN:C.white}):write(t.t,t.x-(big?14*z:0)+22*z,t.y+t.h*.64,25*z,{c:on?ONGREEN:C.white,bold:1})}}
 // music
 {const m=musB,on=music.playing,x=m.x,y=m.y,w=m.w,h=m.h,c=C.ink,s=small?h*.5:25*z,R=cr([[x+9,y+2],[x+w*.5,y],[x+w-9,y+2],[x+w-1,y+h*.5],[x+w-9,y+h-2],[x+w*.5,y+h],[x+9,y+h-2],[x+1,y+h*.5]],5,true);trace(R);ctx.save();knock();ctx.restore();fill(R,on?C.yel:C.white,{a:on?.7:1,h:on?.8:0,knock:false});line(R,{c:m.el.hot?C.red:c,w:3.6,flat:1});
  const k=h*.3,X=x+h*.52,Y=y+h*.5;shape([[X-k*.8,Y-k*.35],[X-k*.35,Y-k*.35],[X+k*.2,Y-k*.85],[X+k*.2,Y+k*.85],[X-k*.35,Y+k*.35],[X-k*.8,Y+k*.35]],c,{w:2,lc:c,a:1});if(on)for(const i of[1,2])line(oval(X+k*.2,Y,k*(.3+i*.36),k*(.3+i*.36),-.8,.8,7),{c,w:2.8,a:.55+.45*Math.sin(NOW*6-i),once:1});else line([[X+k*.55,Y-k*.45],[X+k*1.25,Y+k*.45]],{c,w:2.8,once:1}),line([[X+k*1.25,Y-k*.45],[X+k*.55,Y+k*.45]],{c,w:2.8,once:1});
  write(on?'turn music off':'turn music on',x+h*1.0,y+h*.65,s,{c,bold:1})}
 if(cov)write(touch?'tap to flip':'click or scroll to flip',small?30:flipB.x-34*z,small?H-38:H-40*z,small?27:40*z,{al:small?'left':'right',c:C.white})}
function placeLinks(L){const box=$('#links');while(box.children.length<L.length){const a=document.createElement('a');a.addEventListener('click',e=>{e.stopPropagation();if(!a.own||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;const to=a.getAttribute('href'),leave=()=>LIVE?location.href=to:visit(to);if(a.play&&!RED){e.preventDefault();const s=performance.now();const go=()=>{PULL=Math.min(1,(performance.now()-s)/520)**1.6;PULL<1?requestAnimationFrame(go):leave()};go()}else if(!LIVE){e.preventDefault();leave()}});for(const[n,h]of[['pointerenter',1],['pointerleave',0],['focus',1],['blur',0]])a.addEventListener(n,()=>{a.hot=h;dirty=1});box.append(a)}
 [...box.children].forEach((a,i)=>{const l=L[i];if(!l){a.style.display='none';return}const own=l.href[0]=='/',href=own&&!LIVE?l.href.slice(1)+'index.html':l.href;if(a.getAttribute('href')!=href){a.href=href;a.textContent=l.label;a.own=own;if(!own)a.target='_blank',a.rel='noopener';else a.removeAttribute('target')}a.play=l.play;a.tabIndex=l.hide?-1:0;l.hot=a.hot;const s=V.css;a.style.cssText=`left:${(l.x-V.l)*s}px;top:${(l.y-V.t)*s}px;width:${l.w*s}px;height:${l.h*s}px${l.shape?`;border-radius:0;clip-path:polygon(${l.shape.map(p=>p[0].toFixed(2)+'% '+p[1].toFixed(2)+'%').join()})`:''}`})}
// ---------- in the private demo the side pages open on top of the book; on the site they are pages of their own
let away=null,cue='',cue2='',lev=0;function visit(to){Band.stop(.3);const f=away=document.createElement('iframe');f.name='book';f.allow='autoplay; fullscreen';f.title='Mike Jiao';f.src=to+(LOOK?'?look='+LOOK:'')+(Band.on?'':'#quiet');f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9;background:'+(/play/.test(to)?'#2a2f78':/fridge/.test(to)?'#fab081':'#1d3f3c');document.body.append(f);f.focus()}
addEventListener('message',e=>{if(!away||e.source!==away.contentWindow||!e.data)return;const d=e.data;
 if('music'in d){Band.on=!!d.music;try{localStorage.music=Band.on?'on':'off'}catch{}if(!Band.on){Band.stop();Band.speaker(false)}else Band.wake()}
 if(d.band){Band.load('ping');Band.load(d.band).then(()=>{if(away&&Band.ready&&(d.swap&&Band.cur?Band.swap(d.band):Band.play(d.band,Math.max(0,+d.at||0),.06)))e.source?.postMessage({clock:performance.timeOrigin+performance.now()+(Band.cur.t0+Band.late-Band.ac.currentTime)*1e3},'*')})}
 if(d.ping)Band.ping(String(d.ping),+d.v||.4);
 if(d.home){Band.stop(.15);away.remove();away=null;PULL=0;focus();const i=PAGES.findIndex(p=>p.tab==d.home);if(i>=0&&i!=cur)go(i);else{music.wake();music.join()}placeUI();dirty=1}});
// ---------- one frame
let dirty=1,frame=0;const red2=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(mix(v,B[i],k)).toString(16).padStart(2,'0')).join('')};
const page=()=>ctx.setTransform(V.s,0,0,V.s,-V.l*V.s,-V.t*V.s);
function render(m){const p=PAGES[cur],b=moment(p.id,m);DB=m-b;NOW=m/2+cur*7;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,pig.width,pig.height);page();const o=from>=0&&m<1.7?PAGES[from]:null,om=fromB+wait+m,ob=o?moment(o.id,om):0,was=f=>{const k=DB;DB=om-ob;const r=f();DB=k;return r};
 if(o){was(()=>{o.draw(ob,()=>{});o.over?.(ob);o.text?.(ob)});page();rub(E.io(seg(m,-wait,1.25)))}
let T=p.th(b),c=p.col||C.red,w=p.w||8;const al=p.thA?p.thA(b):1;if(o){const A=resample(was(()=>o.th(ob)),150),B=resample(T,150),k=seg(m,-wait,2);T=A.map((a,i)=>{const q=E.io(clamp(k*1.5-.5*i/149));return[mix(a[0],B[i][0],q)+Math.sin(q*Math.PI)*Math.sin(i*.09+cur)*26,mix(a[1],B[i][1],q)-Math.sin(q*Math.PI)*Math.sin(i*.06+cur*2)*44]});c=red2(o.col||C.red,c,E.io(k))}
 let drawn=0;const red=()=>{if(!drawn++&&al>0)line(T,{c,w:o?mix(o.w||8,w,E.io(seg(m,-wait,2)))*P(1,1.1):w*P(1,1.1),flat:1,a:al,s:cur,taper:p.taper&&seg(m,-wait,2)>=1?p.taper:null})};p.draw(b,red);red();p.over?.(b);p.text?.(b);links=p.links?.(b)||[];placeLinks(links);for(const l of links)if(!l.hide)l.draw(l,b);CALM=1;ui(b);CALM=0}
let odd=0,lt=0;function loop(t){requestAnimationFrame(loop);if(document.hidden||away)return;if(t-lt<39)return;lt=t-((t-lt)%41.67>20?0:(t-lt)%41.67);if(RED&&!dirty&&!PULL)return;if(LOOK==3&&(odd^=1))return;dirty=0;frame++;const s=performance.now();let b=RED?LEN[cur]-2.5:beat();const n=RED?0:LOOK==3?frame:Math.floor(frame/3);redraw(n);render(b);press?.(n,dpr);
 const d=performance.now()-s;slow=slow*.95+d*.05;if(slow>34&&maxD>1&&frame>40){maxD=1;slow=0;size()}if(FILM&&b>=LEN[cur]-.3&&cur<PAGES.length-1)go(cur+1)}
// ---------- hands
addEventListener('resize',size);addEventListener('click',()=>{music.wake();if(!moved)next(1);moved=0});addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;music.wake();if(e.target.closest?.('a,button')&&['Enter',' '].includes(e.key))return;if(['ArrowRight','ArrowDown',' ','Enter','PageDown'].includes(e.key)){e.preventDefault();e.repeat||next(1)}if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();if(!e.repeat&&cur)next(-1)}if(e.key=='m')music.toggle()});
let wa=0,wt=0,wl=0;addEventListener('wheel',e=>{e.preventDefault();const n=performance.now(),d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(n-wt>160){wa=0;wl=0}wt=n;if(wl){return}wa+=d;if(Math.abs(wa)>30){wl=1;if(wa>0)next(1);else if(cur)next(-1)}},{passive:false});
let sx=0,sy=0,moved=0;addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;moved=0},{passive:true});addEventListener('touchend',e=>{music.wake();const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy,d=Math.abs(dx)>Math.abs(dy)?dx:dy;if(Math.abs(d)>36){moved=1;setTimeout(()=>moved=0,400);swiped=1;if(d<0)next(1);else if(cur)next(-1);swiped=0}},{passive:true});
let hid=0;addEventListener('visibilitychange',()=>{if(document.hidden){hid=performance.now();Band.ac?.suspend()}else{t0+=performance.now()-hid;last=0;if(Band.on)Band.ac?.resume()}});addEventListener('pageshow',e=>{if(e.persisted){PULL=0;dirty=1}});
// ---------- begin
size();say();music.init();{const i=PAGES.findIndex(p=>p.tab&&'#'+p.tab==location.hash);if(i>0){cur=i;t0=performance.now();say();dirty=1;music.ahead();if(LIVE)try{history.replaceState(null,'',location.pathname)}catch{}}}
Promise.all(['Reenie Beanie','Gochi Hand'].map(n=>document.fonts.load(`40px "${n}"`))).finally(()=>{dirty=1;requestAnimationFrame(loop)});
window.__book={go,PAGES,LEN,music,beat,at(i,b,f=-1,fb=0){cur=i;from=f;fromB=fb;frozen=b;redraw(Math.floor(b*(LOOK==3?6:4)),1e9);render(b);press?.(Math.floor(b*4),dpr)},free(){frozen=null},get cur(){return cur},get slow(){return slow}}}
