// What the playground and the fridge share with the book: the way home, the music and its button,
// and a sheet of pencil laid over the page (Side.pig) that they are drawn on.
const Side=(()=>{
const EMB=window.name=='book',RED=matchMedia('(prefers-reduced-motion:reduce)').matches,pig=document.createElement('canvas'),px=pig.getContext('2d');let t0=performance.now();
const S={pig,EMB,RED,small:false,W:0,H:0,dpr:1,maxD:2,night:()=>false,extra:null,wayHidden:false,label:"Mike Jiao's home page",strip:0};
const beat=S.beat=()=>{const h=EMB||typeof Band=='undefined'?null:Band.beat(m.key);if(h!=null){const n=performance.now(),e=n-h*500-t0;t0+=Math.abs(e)>40?e:e*.2}return Math.max(0,(performance.now()-t0)/500)};
const up=m=>parent.postMessage(m,'*');
let box,way,mus;
// ---- the music. On unless it was turned off; browsers hold it back until the first click, tap or key
const B=typeof Band=='undefined'?null:Band,m=S.music={key:'',on:!/quiet/.test(location.hash),want:false,
 init(key){this.key=key;try{if(localStorage.music)this.on=localStorage.music!='off'}catch{}if(/quiet/.test(location.hash))this.on=false;
  // inside the demo the book is already allowed to make sound, so it plays for us and tells us the time
  if(EMB){addEventListener('message',e=>{if(e.source==parent&&e.data?.clock)t0=e.data.clock-performance.timeOrigin});if(this.on)up({band:key,at:0});return}
  B.on=this.on;B.changed=()=>{this.join();place()};B.init();B.load(key).then(()=>this.join());B.load('ping')},
 get playing(){return this.on&&(EMB||!!B?.ready)},
 join(){if(!EMB&&B.ready&&!B.cur){const b=beat();if(b>1e3||!this.want)t0=performance.now()+60,B.play(this.key,0,.06);else B.play(this.key,b+.1,.05);this.want=true}},
 wake(){if(!EMB&&this.on)B.wake()},
 toggle(){const on=!this.playing;this.on=on;try{localStorage.music=on?'on':'off'}catch{}if(EMB){up({music:on});if(on)up({band:this.key,at:beat()+.12})}else{B.on=on;if(on){this.wake();this.join()}else{B.stop();B.speaker(false)}}place()},
 // another piece from the next bar on, such as the fridge after dark
 swap(key){if(key==this.key)return;this.key=key;if(!this.on)return;if(EMB)up({band:key,swap:1});else B.load(key).then(()=>B.cur&&this.key==key&&B.swap(key))},
 // a few notes under the visitor's own hand
 ping(names,v=.4){if(!this.playing)return;EMB?up({ping:names,v}):B.ping(names,v)}};
// ---- buttons: real ones, invisible, over drawn ones
S.button=(label,on,href)=>{const e=document.createElement(href?'a':'button');e.textContent=label;if(href)e.href=href;e.onclick=v=>{v.stopPropagation();on?.(v)};for(const[a,h]of[['pointerenter',1],['pointerleave',0],['focus',1],['blur',0]])e.addEventListener(a,()=>e.hot=h);box.append(e);return{el:e,x:0,y:0,w:0,h:0}};
S.at=(o,x,y,w,h,on=true)=>{Object.assign(o,{x,y,w,h});const c=on?`left:${x}px;top:${y}px;width:${w}px;height:${h}px`:'display:none';if(o.css!=c)o.el.style.cssText=o.css=c};
S.pill=(x,y,w,h)=>cr([[x+9,y+2],[x+w*.5,y],[x+w-9,y+2],[x+w-1,y+h*.5],[x+w-9,y+h-2],[x+w*.5,y+h],[x+9,y+h-2],[x+1,y+h*.5]],5,true);
S.home=e=>{if(EMB){e.preventDefault();S.to?up({home:S.to,music:m.on}):location.href='../play/index.html'+(m.on?'':'#quiet')}};
function place(){if(!mus)return;const{W,H,small}=S,z=clamp(H/800,.8,1.12);if(small)S.at(mus,W-142,10,136,42);else S.at(mus,W-222*z,14*z,210*z,52*z);mus.z=z;mus.el.textContent=m.playing?'Turn music off':'Turn music on'}
S.size=()=>{S.W=innerWidth;S.H=innerHeight;S.small=S.W<700;S.dpr=Math.min(devicePixelRatio||1,S.maxD);const w=Math.round(S.W*S.dpr),h=Math.round((S.strip||S.H)*S.dpr);if(pig.width!=w||pig.height!=h){pig.width=w;pig.height=h}place()};
S.init=(key,to)=>{ctx=px;S.to=to;box=document.createElement('nav');box.id='side';box.setAttribute('aria-label','Mike Jiao');document.body.append(box);way=S.button(S.label,S.home,to?'/#'+to:'/play/');mus=S.button('Turn music on',()=>m.toggle());S.size();addEventListener('resize',S.size);m.init(key);
 for(const e of['touchend','click','keydown'])addEventListener(e,v=>{if(v.target!=mus.el)m.wake()},true);
 addEventListener('keydown',e=>{if(e.key=='m'&&!e.metaKey&&!e.ctrlKey)m.toggle()});
 let hid=0;addEventListener('visibilitychange',()=>{if(document.hidden){hid=performance.now();if(!EMB)B.ac?.suspend()}else{if(!EMB){t0+=performance.now()-hid;if(m.on)B.ac?.resume()}}})};
// ---- Mike walks in from the edge, towing the way home
function drawWay(b){const{small}=S,sz=small?15.5:23,h=small?54:74,fh=small?31:42,t='← '+S.label;ctx.font=`${sz}px ${NOTE}`;const w=ctx.measureText(t).width+sz*1.5,k=RED?1:E.out(seg(b,.6,4.6)),X0=small?5:16,y=small?14:18;S.at(way,X0,y-6,w+h*.55,h+4,!S.wayHidden);if(S.wayHidden)return;
 const x=X0-(1-k)*(w+h),going=k<.995,hot=way.el.hot,mx=x+w+h*.3,my=y+h-2;
 const wv=(u,s)=>Math.sin(u*6.5-b*(going?5:hot?4:1.6))*(going||hot?3.6:1.8)*(1-u)+s;const T=[],B=[];for(let i=0;i<=12;i++){const u=i/12;T.push([x+u*w,y+wv(u,0)]);B.push([x+(1-u)*w,y+fh+wv(1-u,0)])}
 const F=[...T,...B,[x+sz*.55,y+fh*.5+wv(.04,0)]];line([[x+w,y+fh*.35],[mx-h*.1,y+fh*.42]],{c:C.dark,w:2.4,once:1});
 shape(F,C.white,{w:2.8,lc:hot?C.red:C.ink,h:0,a:1});write(t,x+sz*1,y+fh*.5+sz*.33+wv(.4,0),sz,{c:hot?C.red:C.ink});
 const p=(going?cyc(WALK,b*2.2):Q.stand).slice();p[2]=going?-70:-62;p[3]=-86;const q=b%7;if(!going&&(hot||q>5.6)){const a=lp(Q.wave1,Q.wave2,.5+.5*Math.sin(b*7));p[4]=a[4];p[5]=a[5]}
 mike(mx,my,h,p,{turn:going?.75:.15,face:hot?'joy':'smile',shadow:0})}
function drawMusic(){const{small}=S,on=m.playing,{x,y,w,h,z}=mus,s=small?16.5:25*z,R=S.pill(x,y,w,h);trace(R);knock();fill(R,C.white,{a:1,h:0,knock:false});fill(R,on?C.yel:C.white,{a:on?.75:1,h:on?.8:0,knock:false});line(R,{c:mus.el.hot?C.red:C.ink,w:small?2.6:3.4,flat:1});
 const c=C.ink,k=h*.27,X=x+h*.5,Y=y+h*.5;shape([[X-k*.8,Y-k*.35],[X-k*.35,Y-k*.35],[X+k*.2,Y-k*.85],[X+k*.2,Y+k*.85],[X-k*.35,Y+k*.35],[X-k*.8,Y+k*.35]],c,{w:2,lc:c,a:1});if(on)for(const i of[1,2])line(oval(X+k*.2,Y,k*(.3+i*.36),k*(.3+i*.36),-.8,.8,7),{c,w:2.6,a:.55+.45*Math.sin(NOW*6-i),once:1});else line([[X+k*.55,Y-k*.45],[X+k*1.25,Y+k*.45]],{c,w:2.6,once:1}),line([[X+k*1.25,Y-k*.45],[X+k*.55,Y+k*.45]],{c,w:2.6,once:1});
 write(on?'turn music off':'turn music on',x+h*.98,y+h*.5+s*.32,s,{c,bold:!small})}
S.draw=(b,keep)=>{ctx=px;NOW=b/2;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(!keep)ctx.clearRect(0,0,pig.width,pig.height);ctx.setTransform(S.dpr,0,0,S.dpr,0,0);S.extra?.(b);drawWay(b);CALM=1;drawMusic();CALM=0};
// ---- for pages that keep a look of their own (the fridge, the dandelion clocks): only the way back and the
// music button are drawn, on a clear strip along the top, with a little paper grain rubbed into them
S.over=(key,to,label,each)=>{S.label=label;S.strip=112;S.maxD=2;pig.id='sideview';pig.setAttribute('aria-hidden','true');document.body.append(pig);S.init(key,to);let g=null,lt=0;
 const n=document.createElement('canvas');n.width=n.height=160;const x=n.getContext('2d'),q=x.createImageData(160,160);for(let i=0;i<160*160;i++)q.data[i*4+3]=hash(i*1.7)**4*95;x.putImageData(q,0,0);
 const loop=t=>{requestAnimationFrame(loop);if(document.hidden||t-lt<80)return;lt=t;each?.();redraw(RED?0:Math.floor(t/125));S.draw(RED?20:beat());STILL.length=0;px.setTransform(1,0,0,1,0,0);px.globalAlpha=1;px.globalCompositeOperation='destination-out';g||=px.createPattern(n,'repeat');g.setTransform(new DOMMatrix().translate(Math.floor(t/250)*37%160,Math.floor(t/250)*61%160));px.fillStyle=g;px.fillRect(0,0,pig.width,pig.height);px.globalCompositeOperation='source-over'};
 document.fonts.load('24px "Gochi Hand"').finally(()=>requestAnimationFrame(loop))};
if(EMB)up({ready:1});
return S})();
