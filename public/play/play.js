// The playground: the navy underside of the page that got peeled back in the book.
// People are cut out of white paper and carry the projects in; the red line is the ground, and a swing.
{const view=document.querySelector('#v'),{pig}=Side,LIVE=/mikejiao\.com$|workers\.dev$|^localhost$/.test(location.hostname)&&!Side.EMB;
for(const n in ART)load(n,ART[n]);
Side.init('ground','play');const press=Paper(view,pig,.72);if(!press){view.replaceWith(pig);pig.id='v'}
const cut1=document.createElement('canvas'),cut2=document.createElement('canvas'),S1=cut1.getContext('2d'),S2=cut2.getContext('2d'),WH='#ffffff';
const sway=(b,p=4,f=0)=>Math.sin((b/p+f)*TAU);
PROJECTS.forEach(p=>{const href=LIVE?p.link:'..'+p.link+'index.html',go=e=>{if(!LIVE){e.preventDefault();location.href=href+'#from-play'+(Side.music.on?'':'-quiet')}};p.b=Side.button(p.name,go,href);p.pic=Side.button('Open '+p.name,go,href);p.pic.el.tabIndex=-1});
function size(){const{W,H,dpr}=Side;M=W<700&&H>W*.9||H>W*1.05;const vw=M?800:1600,vh=M?1500:900,s=Math.min(W/vw,H/vh),b=M?1500:900;V={s:s*dpr,css:s,l:(vw-W/s)/2,r:(vw+W/s)/2,b,t:b-H/s};for(const c of[cut1,cut2]){c.width=pig.width;c.height=pig.height}bg=null}
const page=c=>c.setTransform(V.s,0,0,V.s,-V.l*V.s,-V.t*V.s);
// the ground colored in once: two passes of hatching and a few loose ends at the edges
let bg=null;function ground(){if(bg)return bg;bg=document.createElement('canvas');bg.width=pig.width;bg.height=pig.height;const x=bg.getContext('2d'),old=ctx;ctx=x;page(x);const R=[[V.l-9,V.t-9],[V.r+9,V.t-9],[V.r+9,V.b+9],[V.l-9,V.b+9]];fill(R,C.navy,{a:.9,h:.9});const z=zig([V.l,V.t,V.r,V.b],54);x.lineWidth=z.w*.7;x.lineJoin='round';x.strokeStyle='#3d44a8';x.globalAlpha=.32;trace(z.p,false);x.stroke();x.globalAlpha=1;ctx=old;return bg}
// where things stand
const lay=()=>M?{t:[52,Math.max(V.t+236,200)],spots:[[400,736],[215,1300]],swing:[600,1300,250,200]}:{t:[Math.max(70,V.l*.5+80),Math.max(V.t+250,240)],spots:[[925,690],[1368,690]],swing:[330,690,340,290]};
function red(L){// along the ground, up and over the swing, and on
 const[x,g,h,w]=L.swing,G=[...Array(16)].map((_,i)=>[mix(V.l-40,x-w*.62,i/15),g+Math.sin(i*1.4)*3]),A=[[x-w*.62,g],[x-w*.42,g-h],[x+w*.42,g-h-6],[x+w*.62,g+2]],E2=[...Array(20)].map((_,i)=>[mix(x+w*.62,V.r+40,i/19),g+Math.sin(i*1.1+1)*3]);
 return resample([...G,...resample([A[0],A[1]],10),...resample([A[1],A[2]],8),...resample([A[2],A[3]],10),...E2],170)}
function dande(x,y,r,b,i,k){for(let j=0;j<18;j++){const a=j/18*TAU+i,e=[x+Math.cos(a)*r*k,y+Math.sin(a)*r*k];line([[x,y],e],{c:WH,w:2,a:.75,once:1});dot(e[0],e[1],3.2,WH,.9)}dot(x,y,r*.18,C.yel)}
function seed(x,y,s,a){ctx.save();ctx.translate(x,y);ctx.rotate(a);line([[0,0],[0,s]],{c:WH,w:2.4,once:1});for(let i=-3;i<4;i++)line([[0,0],[i*s*.22,-s*(.62-.05*i*i)]],{c:WH,w:2,once:1});dot(0,s,2.6,C.yel);ctx.restore()}
function pill(o,x,y,z,al,k){ctx.font=`${z}px ${NOTE}`;const w=ctx.measureText(o.name).width+z*2.5,h=z*1.72,hot=o.b.el.hot||o.pic.el.hot;x-=w/2;const R=Side.pill(x,y,w,h);if(k<=0)return;ctx.save();ctx.translate(x+w/2,y+h/2);ctx.scale(k,k);ctx.translate(-x-w/2,-y-h/2);ctx.save();ctx.translate(3,7);fill(R,C.dark,{a:.8,h:.6});ctx.restore();trace(R);knock();CALM=1;fill(R,C.green,{a:1,h:.5,knock:false});CALM=0;line(R,{c:WH,w:hot?5.5:3.6,flat:1});const Y=y+h/2;write(o.name,x+z*.72,Y+z*.33,z,{c:WH});const ax=x+w-z*(hot?1.12:1.28);line([[ax,Y],[ax+z*.72,Y]],{c:WH,w:4,flat:1});line([[ax+z*.42,Y-z*.28],[ax+z*.76,Y],[ax+z*.42,Y+z*.28]],{c:WH,w:4,flat:1});ctx.restore();
 Side.at(o.b,(x-V.l)*V.css,(y-V.t)*V.css,w*V.css,h*V.css)}
function carry(o,i,L,b){const[x0,g]=L.spots[i],w=o.w[+M],im=art[o.art],r=im?.naturalWidth?im.naturalHeight/im.naturalWidth:1,h=P(o.heavy?216:228,o.heavy?160:166),t0=1.4+i*2,u=E.io(seg(b,t0,t0+3.6)),go=u>0&&u<1,x=mix(V.r+w*.7,x0,u),hot=o.b.el.hot||o.pic.el.hot,st=b*2+i;
 if(u<=0){Side.at(o.pic,0,0,0,0,false);return}
 const hop=hot&&!go?Math.abs(Math.sin(b*Math.PI))*18:0,tilt=go?Math.sin(st*Math.PI/2)*(o.heavy?.05:.025):(o.heavy?.022*sway(b,2)+.012*sway(b,.5):.018*sway(b,4,.2))-.012,y=g-h*.985-hop;
 o.crew.forEach(([dx,z,face,who],n)=>{const hh=h*z,pose=(go?cyc(WALK,st+n*2):Q.up).slice();const q=Q.up;for(let j=0;j<6;j++)pose[j]=q[j];if(o.heavy){const s=go?0:5+4*sway(b,1,n*.5);pose[6]-=s;pose[7]+=s*1.4;pose[8]+=s;pose[9]-=s*1.4;pose[0]+=3*sway(b,2,n*.3)}pose[2]+=4;pose[4]-=4;
  mike(x+dx*w,g,hh,pose,{turn:go?.7:.1,flip:go,face:hot?'joy':face,id:n+i*2,lift:hop*.8,shadow:0,...who})});
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt);if(im?.complete&&im.naturalWidth){const H=w*r;if(o.art!='fridge'){trace(rect(-w/2-9,-H-9,w+18,H+18));knock();fill(rect(-w/2-9,-H-9,w+18,H+18),WH,{a:1,h:0,knock:false})}ctx.drawImage(im,-w/2,-H,w,H);if(o.art!='fridge')line([...rect(-w/2,-H,w,H),[-w/2,-H]],{w:3.4,flat:1})}ctx.restore();
 if(o.heavy&&!hot)for(let j=0;j<3;j++){const q=(b*.7+j/3)%1,X=x-o.w[+M]*.27-h*.17-q*22,Y=g-h*.78+q*q*36;ctx.globalAlpha=1-q;fill(oval(X,Y,4,6,0,TAU,10),C.sky,{a:1});ctx.globalAlpha=1}
 const s=V.css;Side.at(o.pic,(x-w/2-V.l)*s,(y-w*r-V.t)*s,w*s,(w*r+h)*s,u>=1)}
Side.extra=B=>{const b=Side.RED?40:B;page(ctx);const L=lay();
 // things on the page itself
 const T=red(L),k=E.io(seg(b,.2,3.4));
 const fl=P([[70,120],[132,190],[560,150],[1090,190],[1130,110],[1545,170],[1500,110]],[[40,130],[765,170],[720,100],[60,90],[450,120],[765,130]]);
 fl.forEach(([x,h],i)=>{const g=M?i<3?L.spots[0][1]:L.spots[1][1]:L.spots[0][1],q=E.back(seg(b,.8+i*.3,2+i*.3));if(q<=0)return;const X=x+sway(b,5,i*.2)*9;line(cr([[x-8,g],[x+sway(b,5,i*.2)*5,g-h*.5*q],[X,g-h*q]],5),{c:C.mint,w:4.6});dande(X,g-h*q,P(34,32),b,i,q)});
 const wind=PROJECTS[0].b.el.hot||PROJECTS[0].pic.el.hot?2.2:1;seedT+=(b-lastB)*.045*wind;lastB=b;for(let i=0;i<P(20,14);i++){if(b<3)break;const t=(seedT+hash(i))%1,x=mix(V.l-40,V.r+40,t),y=mix(P(630,1240),V.t+60,(t*.55+hash(i+9)*.75)%1)+Math.sin(t*14+i)*26;{// the seeds fade out where there are words
  const near=(a,c,d,e)=>Math.hypot(Math.max(a-x,0,x-d),Math.max(c-y,0,y-e)),[tx,ty]=L.t,g=L.spots.map(s=>s[1]);ctx.globalAlpha=clamp(Math.min(near(tx,ty-90,tx+P(600,540),ty+P(92,84)),...g.map(v=>near(V.l,v+P(24,20),V.r,v+P(200,165))))/45-.35)}if(ctx.globalAlpha>.02)seed(x,y,P(17,17),.45+.35*Math.sin(b*.9+i))}
 if(M)line([...Array(20)].map((_,i)=>[mix(V.l-40,V.r+40,i/19),L.spots[0][1]+Math.sin(i*1.3)*3]),{c:'#ff5146',w:8,flat:1,k:E.io(seg(b,.6,3))});
 const[tx,ty]=L.t,z=P(164,162);write('Playground',tx,ty,z,{font:HAND,c:WH,k:E.out(seg(b,.2,2.6))});write('Cool things I built.',tx+P(8,6),ty+P(84,76),P(48,42),{c:WH,k:seg(b,2.2,3.4)});
 // everyone else, cut out of paper
 const old=ctx;for(const c of[S1,S2]){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,pig.width,pig.height)}ctx=S1;page(S1);
 {const[x,g,h,w]=L.swing,q=seg(b,3,4);if(q>0){const a=(b<4?.5*seg(b,3,4):.5)*Math.cos((b-4)/4*TAU),len=h*.72,px=x,py=g-h-3,bh=P(140,118);ctx.save();ctx.translate(px,py);ctx.rotate(a*E.out(q));for(const d of[-1,1])line([[d*w*.13,9],[d*w*.13,len]],{c:C.dark,w:4,flat:1});shape(rect(-w*.19,len-4,w*.38,12),C.yel,{w:3});
   const p=Q.sit.slice(),f=Math.max(0,Math.sin((b-4)/4*TAU+.6))*50;p[2]=-120;p[3]=-172;p[4]=120;p[5]=172;p[6]=70;p[8]=76;p[7]=20-f+40*0;p[9]=26-f*.9;p[7]=mix(-12,78,f/50);p[9]=mix(-6,84,f/50);baby(0,len+bh*.02,bh,p,{seat:1,shadow:0,face:'joy',turn:.35});ctx.restore()}}
 PROJECTS.forEach((o,i)=>carry(o,i,L,b));
 {const R=4.2*V.s;for(let i=0;i<10;i++)S2.drawImage(cut1,Math.cos(i/10*TAU)*R,Math.sin(i/10*TAU)*R);S2.globalCompositeOperation='source-in';S2.fillStyle=WH;S2.fillRect(0,0,pig.width,pig.height)}
 ctx=old;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(cut2,0,0);ctx.drawImage(cut2,0,0);ctx.drawImage(cut1,0,0);ctx.restore();
 line(T,{c:'#ff5146',w:9,flat:1,k});
 // names, under the ground
 PROJECTS.forEach((o,i)=>{const[x,g]=L.spots[i],kk=E.back(seg(b,4.7+i*2,5.4+i*2)),z=P(37,36);pill(o,M&&i?x+8:x,g+P(20,18),z,0,kk);const W=P(i?415:420,740),q=seg(b,5.2+i*2,6.6+i*2),fs=P(32,36);ctx.font=`${fs}px ${NOTE}`;const ls=wrapT(o.what,`${fs}px ${NOTE},cursive`,W);let y=g+P(118,116),left=q*3;if(M&&i){write(o.what,V.l+34,y,fs,{c:WH,w:V.r-V.l-50,k:q,lh:1.05})}else ls.forEach((l,j)=>write(l,x,y+j*fs*1.1,fs,{c:WH,al:'center',k:clamp(q*ls.length-j)}))});
 ctx.setTransform(Side.dpr,0,0,Side.dpr,0,0)};
let seedT=0,lastB=0,lt=0,fr=0,slow=0,frozen=null;
const render=b=>{ctx=pig.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='copy';ctx.drawImage(ground(),0,0);Side.draw(b,true)};
function loop(t){requestAnimationFrame(loop);if(document.hidden||t-lt<39||frozen!==null)return;lt=t;fr++;const s=performance.now();const n=Side.RED?0:Math.floor(fr/3);redraw(n);render(Side.beat());press?.(n,Side.dpr);slow=slow*.95+(performance.now()-s)*.05;if(slow>34&&Side.maxD>1&&fr>40){Side.maxD=1;slow=0;Side.size();size()}}
size();addEventListener('resize',size);
Promise.all(['Reenie Beanie','Gochi Hand'].map(n=>document.fonts.load(`40px "${n}"`))).finally(()=>requestAnimationFrame(loop));
window.__f={at(b){frozen=b;redraw(Math.floor(b*4),1e9);render(b);press?.(Math.floor(b*4),Side.dpr)},get slow(){return slow}}}
