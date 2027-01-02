// Pencil on paper. Everything is drawn into a 2D canvas as pigment, then a small
// shader presses that pigment into paper grain, so soft strokes break up and hard ones fill in.
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const seg=(b,a,z)=>clamp((b-a)/(z-a));// progress of beat b from a to z
const E={io:k=>k*k*(3-2*k),out:k=>1-(1-k)**3,in:k=>k*k*k,back:k=>k<=0?0:k>=1?1:1+2.7*(k-1)**3+1.7*(k-1)**2,bounce:k=>{const n=7.56,d=2.75;return k<1/d?n*k*k:k<2/d?n*(k-=1.5/d)*k+.75:k<2.5/d?n*(k-=2.25/d)*k+.9375:n*(k-=2.625/d)*k+.984}};
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const C={ink:'#2c22b4',red:'#e2342b',green:'#17a955',leaf:'#6aa53b',yel:'#f7b928',org:'#ef7d36',sky:'#69b3ea',blue:'#2f63cf',navy:'#2a2f78',skin:'#f3b78c',pink:'#f0809f',brown:'#90603f',vio:'#7a5cc6',grey:'#8d92a8',dark:'#2d2658',cream:'#f6dca6',white:'#ffffff',mint:'#9ad3b4',lil:'#c3b5ee',hair:'#2b2340'};
let ctx,V={l:0,r:1600,t:0,b:900,s:1},M=false,NOW=0;
const P=(l,p)=>M?p:l;
const PAPER='#fffefa';

// ---- colored pencil fill: a tile of overlapping diagonal strokes, one per color
const tiles={};
function tile(c){if(tiles[c])return tiles[c];const z=320,t=document.createElement('canvas');t.width=t.height=z;const x=t.getContext('2d');x.lineCap='round';let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const n=parseInt(c.slice(1),16),R=n>>16,G=n>>8&255,B=n&255;
 for(let i=0;i<430;i++){const px=r()*z,py=r()*z,l=40+r()*75,a=-1.02+(r()-.5)*.16,d=(r()-.55)*52,al=.2+r()*.42;x.strokeStyle=`rgba(${clamp(R+d+r()*14,0,255)|0},${clamp(G+d,0,255)|0},${clamp(B+d+r()*20,0,255)|0},${al})`;x.lineWidth=1.6+r()*3.4;
  for(const ox of[-z,0,z])for(const oy of[-z,0,z]){if(px+ox<-110||px+ox>z+110||py+oy<-110||py+oy>z+110)continue;x.beginPath();x.moveTo(px+ox,py+oy);x.lineTo(px+ox+Math.cos(a)*l,py+oy+Math.sin(a)*l);x.stroke()}}
 return tiles[c]=ctx.createPattern(t,'repeat')}
// ---- the coloring is redrawn with the figure. Each new drawing (redraw(n), in step with the wobble of the lines) colors
// every shape in afresh, and in between the strokes stay on the thing they color, wherever it moves and turns.
// So the paper's tooth has to be in the strokes themselves, not in the page behind them: hatch() bakes it in.
let CALM=0,BOIL=0,ROOM=1e9,GRITTY=1,turnN={};const redraw=(n,room=1)=>{BOIL=n;ROOM=room;turnN={}};
const HZ=384,baked=new Map();let tooth=null,toothAt='';
function teeth(){const d=V.s/(V.css||V.s),key=d.toFixed(2);if(toothAt==key)return tooth;toothAt=key;baked.clear();const css=HZ/d/300,lay=[[256,.5,1],[128,.34,2],[60,.16,3]].map(([n,w,sd])=>{n=Math.max(4,Math.round(n*css));return{n,w,q:Float32Array.from({length:n*n},(_,i)=>hash(i*1.37+sd))}});tooth=new Float32Array(HZ*HZ);
 for(const{n,w,q}of lay)for(let y=0;y<HZ;y++){const v=y*n/HZ,j=Math.floor(v),fy=E.io(v-j),j1=(j+1)%n;for(let x=0;x<HZ;x++){const u=x*n/HZ,i=Math.floor(u),fx=E.io(u-i),i1=(i+1)%n;tooth[y*HZ+x]+=w*mix(mix(q[j*n+i],q[j*n+i1],fx),mix(q[j1*n+i],q[j1*n+i1],fx),fy)}}
 for(let i=0;i<tooth.length;i++)tooth[i]=clamp((tooth[i]-.5)*1.75+.5);return tooth}
function bake(c,a,h){const T=teeth(),key=c+a+'/'+h+'/'+V.s.toFixed(2);let e=baked.get(key);if(e){baked.delete(key);baked.set(key,e);return e}if(ROOM--<=0)return null;
 const t=document.createElement('canvas');t.width=t.height=HZ;const x=t.getContext('2d',{willReadFrequently:true}),z=HZ/V.s;x.scale(V.s,V.s);x.lineCap='round';let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647,n=parseInt(c.slice(1),16),R=n>>16,G=n>>8&255,B=n&255;
 if(h>0)for(let i=0,N=Math.round(430*(z/320)**2);i<N;i++){const px=(i*.7548777+r()*.04)%1*z,py=(i*.5698403+r()*.04)%1*z,l=40+r()*75,g=-1.02+(r()-.5)*.16,d=(r()-.55)*52,al=.2+r()*.42,ex=Math.cos(g)*l,ey=Math.sin(g)*l;x.strokeStyle=`rgba(${clamp(R+d+r()*14,0,255)|0},${clamp(G+d,0,255)|0},${clamp(B+d+r()*20,0,255)|0},${al})`;x.lineWidth=1.6+r()*3.4;
  for(const ox of px+ex>z-4?[0,-z]:px<4?[0,z]:[0])for(const oy of py+ey<4?[0,z]:py>z-4?[0,-z]:[0]){x.beginPath();x.moveTo(px+ox,py+oy);x.lineTo(px+ox+ex,py+oy+ey);x.stroke()}}
 const I=x.getImageData(0,0,HZ,HZ),D=I.data;for(let i=0,j=0;i<T.length;i++,j+=4){const q=D[j+3]/255*h,u=a*(1-q),A=q+u;if(A<=.004){D[j+3]=0;continue}const g=T[i]*.86*GRITTY,k0=clamp((A-g+.1)/.4),w=1.04-T[i]*.08;D[j]=(D[j]*q+R*u)/A*w;D[j+1]=(D[j+1]*q+G*u)/A*w;D[j+2]=(D[j+2]*q+B*u)/A*w;D[j+3]=255*k0*k0*(3-2*k0)*mix(.72,1,A)}
 const o=document.createElement('canvas');o.width=o.height=HZ;o.getContext('2d').putImageData(I,0,0);e=ctx.createPattern(o,'repeat');baked.set(key,e);if(baked.size>56)baked.delete(baked.keys().next().value);return e}
const darker={},shade=(c,k=.38)=>darker[c+k]||=(()=>{const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),b=p(C.dark);return'#'+p(c).map((v,i)=>Math.round(mix(v,b[i],k)).toString(16).padStart(2,'0')).join('')})();
// strokes of color c, a = flat undertone, h = how strong the strokes are, stuck to the point at and turned by rot
function hatch(c,a,h,at=[0,0],rot=0,slow=0){const p=bake(c,Math.round(clamp(a)*10)/10,Math.round(clamp(h)*10)/10);if(!p)return null;const n=turnN[c]=(turnN[c]||0)+1,m=ctx.getTransform(),s=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))||1,f=(BOIL>>slow)*7.3+n*3.1;
 p.setTransform(new DOMMatrix().translate(at[0],at[1]).rotate(rot*180/Math.PI+(hash(f)-.5)*16).scale(1/s).translate(-hash(f+1)*HZ,-hash(f+2)*HZ));return p}
// ---- LOOK 1: colored in with real strokes, back and forth across the shape, each one wide enough to see. They start and
// stop near the outline, never quite on it, and paper shows between them. LOOK 2 has heavier outlines as well
let LOOK=+(/look=(\d)/.exec(location.hash+location.search)||[0,0])[1];
// LOOK 3, ink and crayon: a thin blue pen line that wobbles, lifts and gets gone over, and wide chalky crayon laid down
// loosely under it, off to one side, with a lot of paper left. New drawings come on twos, 12 a second
const C1={dark:C.dark,ink:C.ink,navy:C.navy,hair:C.hair};
function setLook(n){LOOK=n;Object.assign(C,n==3?{dark:'#26327f',ink:'#27329a',navy:'#33458f',hair:'#26327f'}:C1)}setLook(LOOK);
const plen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L};
// slow noise along a line
const drift=(x,f)=>{const i=Math.floor(x),k=E.io(x-i);return mix(hash(i+f),hash(i+1+f),k)-.5};
function pen(p,c,w,o={}){const L=plen(p);if(L<w*.5)return;const n=clamp(Math.round(L/(w*2.6)),3,110),q=resample(p,n),f=(BOIL%64)*5.3+(o.s||1)*3+Math.round(L/(w*40))*17,cl=Math.hypot(p[0][0]-p[p.length-1][0],p[0][1]-p[p.length-1][1])<w;ctx.fillStyle=c;
 for(let r=0;r<(o.once||L<w*14?1:2);r++){const i0=r?Math.floor(hash(f+3)*n*.6):0,i1=r?Math.min(n,i0+Math.ceil(n*(.22+hash(f+4)*.25))):n-(cl&&n>14?Math.round(hash(f+5)*n*.035):0);if(i1-i0<3)continue;const A=[],B=[],am=r?w*1.5:w*.62,ph=r*50+f,lift=hash(f+6)*n;
  for(let i=i0;i<i1;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const e=Math.min(1,.45+Math.min(i-i0,i1-1-i)*.3),h=w*.5*e*(.78+drift(i*.31,ph+9)*.75)*(r?.62:1)*(n>24&&Math.abs(i-lift)<1.2?.25:1),j=drift(i*.19,ph)*am*2*(n<6?.3:1)+(r?w*.5:0),x=q[i][0]-dy*j,y=q[i][1]+dx*j;A.push([x-dy*h,y+dx*h]);B.push([x+dy*h,y-dx*h])}
  ctx.globalAlpha=(o.a??1)*(r?.5:.97);trace(A.concat(B.reverse()));ctx.fill()}ctx.globalAlpha=1}
// one sweep of the crayon; its ends are a bit narrower, where it lands and lifts
function sweep(q,c,W,A,at,slow=1){const t=hatch(c,A,0,at,0,slow),n=q.length;if(n<2)return;ctx.save();ctx.globalAlpha=t?1:A;ctx.strokeStyle=t||c;ctx.lineCap='butt';ctx.lineJoin='round';ctx.lineWidth=W;trace(q,false);ctx.stroke();
 const out=(a,b)=>{const l=Math.hypot(a[0]-b[0],a[1]-b[1])||1;return[a[0]+(a[0]-b[0])/l*W*.16,a[1]+(a[1]-b[1])/l*W*.16]};ctx.lineWidth=W*.66;trace([out(q[0],q[1]),q[0]],false);ctx.stroke();trace([q[n-1],out(q[n-1],q[n-2])],false);ctx.stroke();ctx.restore()}
function crayon(p,c,o){const m=ctx.getTransform(),s=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))||1,U=V.s/s,b=bbox(p),bw=b[2]-b[0],bh=b[3]-b[1],cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,at=o.at||[cx,cy],n=turnN['s'+c]=(turnN['s'+c]||0)+1,g=n*3.1,f=o.held?g:(BOIL>>(1+(o.slow||0)))*7.3+g,R=i=>hash(f+i*1.618)-.5,K=clamp(o.k??1);
 let ar=0,l=0,xx=0,yy=0,xy=0;for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length],d=Math.hypot(v[0]-u[0],v[1]-u[1]),X=(u[0]+v[0])/2-cx,Y=(u[1]+v[1])/2-cy;ar+=u[0]*v[1]-v[0]*u[1];l+=d;xx+=X*X*d;yy+=Y*Y*d;xy+=X*Y*d}ar=Math.abs(ar)/2;const th=ar*2/(l||1),sz=Math.sqrt(ar),dark=c==C.dark||c==C.hair,A=o.A??.66;
 if(o.up){ctx.globalAlpha=1;ctx.fillStyle='#fff';trace(p);ctx.fill()}if(o.under){ctx.globalAlpha=o.under;ctx.fillStyle=c;trace(p);ctx.fill();ctx.globalAlpha=1}if(c==C.white||c=='#ffffff')return;
 if(dark&&sz/U<13||c==C.ink&&sz/U<30){ctx.globalAlpha=.95*Math.min(1,A+.3);ctx.fillStyle=c;trace(p);ctx.fill();ctx.globalAlpha=1;return}
 const round=p.length>10&&bw/bh>.75&&bw/bh<1.33&&ar/(bw*bh)>.74&&ar/(bw*bh)<.82;
 // the color never sits quite where the line says
 const off=o.held||o.snug?0:sz*.06,ox=(hash(g+1)-.35)*off,oy=(hash(g+2)-.3)*off;
 if(round&&sz/U>24&&!o.held){const r=Math.min(bw,bh)/2,W=Math.max(r*.24,5*U),q=[],N=90,tn=Math.max(2,(r*.88)/(W*.86)),a0=hash(g+3)*6+R(3)*.3;for(let i=0;i<=N*K;i++){const k=i/N,rr=(r*.9-W*.4)*Math.sqrt(k)*(1+drift(i*.11,g)*.1),a=a0+k**.62*tn*TAU;q.push([cx+ox+Math.cos(a)*rr,cy+oy+Math.sin(a)*rr])}if(q.length>2)sweep(q,c,W,A,at);return}
 let an=.5*Math.atan2(2*xy,xx-yy);const D=Math.hypot(xx-yy,2*xy)/(xx+yy||1);if(D<.3)an=-.62+(o.rot||0);if(o.held)an=-.34;an+=(hash(g+1)-.5)*.14+R(1)*.04;
 const C0=Math.cos(an),S0=Math.sin(an),q=p.map(([x,y])=>[x*C0+y*S0,y*C0-x*S0]),N=q.length;let v0=1e9,v1=-1e9;for(const e of q){if(e[1]<v0)v0=e[1];if(e[1]>v1)v1=e[1]}
 const T=v1-v0,W=o.held?clamp(sz*.07,16*U,54*U):Math.max(Math.min(sz*.24,th*.62,44*U),3.4*U),lo=v0+T*(o.held||o.snug||dark?.02:.13),hi=v1-T*.03,cnt=Math.max(1,Math.round((hi-lo)/(W*(o.held?.8:dark?.82:1.02)))),st=(hi-lo)/cnt,last=Math.ceil(cnt*K);
 // where each stroke goes stays put from drawing to drawing, give or take the hand; neighbours are joined, back and forth
 const S=i=>hash(g+i*1.618),J=i=>R(i)*.3;let run=[];const flush=()=>{if(run.length>1)sweep(run,c,W*(.94+R(90)*.1),A,at,o.slow?2:1);run=[]};
 for(let i=0;i<last;i++){const v=lo+st*(i+.5)+(S(i*3+7)-.5+J(i+20))*st*.26,X=[];for(let j=0;j<N;j++){const a=q[j],e=q[(j+1)%N];if((a[1]>v)!=(e[1]>v))X.push(a[0]+(v-a[1])/(e[1]-a[1])*(e[0]-a[0]))}X.sort((a,e)=>a-e);if(X.length!=2)flush();
  for(let j=0;j+1<X.length;j+=2){const ln=X[j+1]-X[j],z=o.held?-.25:.22;let a=X[j]+Math.min(ln*.3,W*(z+(S(i*5+j)+J(i+30))*.7)),e=X[j+1]-Math.min(ln*.3,W*(z+(S(i*5+j+2)+J(i+40))*.7));if(e-a<W*.25)continue;const L=[],M=Math.max(3,Math.round((e-a)/(W*.8)));for(let u=0;u<=M;u++){const k=u/M,x=mix(a,e,k),y=v+(drift(k*2.2,g+i*9)+drift(k*3,f+i*9)*.3)*st*.5+(o.held?0:Math.sin(k*Math.PI)*W*.26);L.push([x*C0-y*S0+ox,x*S0+y*C0+oy])}if(i%2)L.reverse();run.push(...L);if(X.length!=2||o.held||S(i+70)>.8)flush()}}flush()}
const deeper={},deep=c=>deeper[c]||=(()=>'#'+[1,3,5].map(i=>{const v=parseInt(c.substr(i,2),16);return Math.round(mix(v,v*v/255,.42)*.97).toString(16).padStart(2,'0')}).join(''))();
function scrib(p,c,o={}){if(LOOK==3)return crayon(p,c,o);const k=o.k??1,m=ctx.getTransform(),s=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))||1,U=V.s/s,b=bbox(p),thick=(()=>{let a=0,l=0;for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length];a+=u[0]*v[1]-v[0]*u[1];l+=Math.hypot(v[0]-u[0],v[1]-u[1])}return Math.abs(a)/(l||1)})()/U,W=Math.min(Math.max(4,thick*.46),clamp(Math.sqrt((b[2]-b[0])*(b[3]-b[1]))/U*.14,6.5,21)*(o.wide||1))*U,n=turnN['s'+c]=(turnN['s'+c]||0)+1,f=o.held?n*3.1:(BOIL>>(o.slow||0))*7.3+n*3.1,R=i=>hash(f+i*1.618)-.5,
  an=-1.02+(o.rot||0)+R(1)*.2,C0=Math.cos(an),S0=Math.sin(an),q=p.map(([x,y])=>[x*C0+y*S0,y*C0-x*S0]),N=q.length,A=o.A??.9;let v0=1e9,v1=-1e9;for(const e of q){if(e[1]<v0)v0=e[1];if(e[1]>v1)v1=e[1]}
 if(o.up){ctx.globalAlpha=1;ctx.fillStyle='#fff';trace(p);ctx.fill()}if(o.under!==0&&k>=.98){ctx.globalAlpha=o.under??.2;ctx.fillStyle=c;trace(p);ctx.fill()}
 const cnt=Math.max(1,Math.round((v1-v0)/(W*(o.gap||(thick<15?.95:1.2))))),st=(v1-v0)/cnt,L=[];for(let i=0;i<cnt;i++){const v=v0+st*(i+.5),X=[];for(let j=0;j<N;j++){const a=q[j],e=q[(j+1)%N];if((a[1]>v)!=(e[1]>v))X.push(a[0]+(v-a[1])/(e[1]-a[1])*(e[0]-a[0]))}X.sort((a,e)=>a-e);
  for(let j=0;j+1<X.length;j+=2){let a=X[j]+W*(.5+R(i*5+j)*.55),e=X[j+1]-W*(.5+R(i*5+j+2)*.55);if(e<a)a=e=(a+e)/2;const d=st*.5;L.push([a,v+R(i*3+7)*d,e,v+R(i*3+8)*d,X.length==2])}}
 const xy=(u,v)=>[u*C0-v*S0,u*S0+v*C0],last=Math.ceil(L.length*clamp(k)),go=(i,fl,pen)=>{const[a,va,e,ve]=L[i],P0=fl?xy(e,ve):xy(a,va),P1=fl?xy(a,va):xy(e,ve),B=xy((a+e)/2,(va+ve)/2+R(i+40)*Math.min(W*.5,(e-a)*.06));pen?ctx.lineTo(...P0):ctx.moveTo(...P0);ctx.quadraticCurveTo(...B,P1[0]+.01,P1[1])};
 ctx.globalAlpha=1;ctx.lineCap=ctx.lineJoin='round';const at=o.at||[(b[0]+b[2])/2,(b[1]+b[3])/2],ink=(col,a)=>{const t=hatch(col,a,0,at,o.rot);if(!t)ctx.globalAlpha=a;ctx.strokeStyle=t||col};
 ctx.lineWidth=W;ink(c,A);ctx.beginPath();for(let i=0;i<last;i++)go(i,i%2,i>0&&L[i][4]&&L[i-1][4]);ctx.stroke();
 // some strokes pressed harder, some gone over again
 ctx.globalAlpha=1;ctx.lineWidth=W*.5;ink(deep(c),A*.85);ctx.beginPath();for(let i=0;i<last;i++)if(R(i+70)>.12)go(i,i%2,0);ctx.stroke();ctx.globalAlpha=1}
function trace(p,close=true){ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);close&&ctx.closePath()}
const knock=()=>{ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fill();ctx.globalCompositeOperation='source-over'};
function zig(b,n,ang=-1.02){const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,dx=Math.cos(ang),dy=Math.sin(ang),hw=(b[2]-b[0])/2,hh=(b[3]-b[1])/2,T=Math.abs(-dy*hw)+Math.abs(dx*hh),R=Math.abs(dx*hw)+Math.abs(dy*hh),o=[];
 for(let i=0;i<=n;i++){const t=-T+2*T*i/n,e=i%2?1:-1,r=R*(1+hash(i)*.06);o.push([cx-dy*t+dx*r*e,cy+dx*t+dy*r*e])}return{p:o,w:2*T/n}}
const cut=(p,k)=>{if(k>=1)return p;let L=0;const d=[0];for(let i=1;i<p.length;i++)d.push(L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const t=L*k,o=[p[0]];for(let i=1;i<p.length;i++){if(d[i]<=t)o.push(p[i]);else{const q=(t-d[i-1])/(d[i]-d[i-1]||1);o.push([mix(p[i-1][0],p[i][0],q),mix(p[i-1][1],p[i][1],q)]);break}}return o};
const bbox=p=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of p){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}return[a,b,c,d]};
// color a shape in. k is how much of the scribble is done; o.a the flat undertone
function fill(p,c,o={}){const k=o.k??1;if(k<=0)return;ctx.save();trace(p);const up=o.knock!==false&&k>=.98;if(up)knock();
 if(LOOK&&(o.h??1)>.04){const b=bbox(p),m=ctx.getTransform(),big=(b[2]-b[0])*(b[3]-b[1])*Math.abs(m.a*m.d-m.b*m.c)/(ctx.canvas.width*ctx.canvas.height),h=o.h??1;
  scrib(p,c,{k,up,at:o.at,rot:o.rot,held:CALM||big>.22,slow:big>.05?1:0,A:LOOK==3?(CALM?.9:big>.22?.76:h>=.95&&(o.a??.5)>=.4?.7:.16+.3*h+.3*(o.a??.5)):h>=.95&&(o.a??.5)>=.4?.9:.2+.45*h+.3*(o.a??.5),snug:CALM,under:LOOK==3?(CALM?.62:!up?0:big>.22?(c==C.navy?.7:.3):0):CALM?.72:!up?0:big>.22?.62:.2,gap:big>.22?1.04:0});ctx.restore();return}
 if((o.h??1)>0){const b=bbox(p),m=ctx.getTransform(),big=(b[2]-b[0])*(b[3]-b[1])*Math.abs(m.a*m.d-m.b*m.c)/(ctx.canvas.width*ctx.canvas.height);
  // a whole wall or sky is the background drawing: it holds still, as it would in a hand-drawn film
  // and so does anything with words on it, so they stay easy to read
  const t=big>.22||CALM?null:hatch(c,o.a??.5,o.h??1,o.at||[(b[0]+b[2])/2,(b[1]+b[3])/2],o.rot,big>.05?1:0);
  if(t){if(k<1){ctx.clip();const z=zig(b,o.n||Math.max(6,Math.round(((b[2]-b[0])+(b[3]-b[1]))/(o.gap||34))));ctx.lineJoin='round';ctx.lineWidth=z.w*1.5;ctx.strokeStyle=t;ctx.globalAlpha=1;trace(cut(z.p,k),false);ctx.stroke()}
   else{ctx.globalAlpha=1;if(up){ctx.fillStyle='#fff';ctx.fill()}ctx.fillStyle=t;ctx.fill()}ctx.restore();return}}
 if(k<1){ctx.clip();const b=bbox(p),n=o.n||Math.max(6,Math.round(((b[2]-b[0])+(b[3]-b[1]))/(o.gap||34))),z=zig(b,n),q=cut(z.p,k);ctx.lineJoin='round';ctx.lineWidth=z.w*1.5;trace(q,false);ctx.globalAlpha=o.a??.5;ctx.strokeStyle=c;ctx.stroke();ctx.globalAlpha=o.h??1;ctx.strokeStyle=tile(c);ctx.stroke()}
 else{ctx.globalAlpha=o.a??.5;ctx.fillStyle=c;ctx.fill();ctx.globalAlpha=o.h??1;const t=tile(c);if(o.at)t.setTransform(new DOMMatrix().translate(o.at[0],o.at[1]));ctx.fillStyle=t;ctx.fill();if(o.at)t.setTransform(new DOMMatrix())}
 ctx.restore()}
// a pencil line: a ribbon that swells and thins, gone over once more, lighter
function line(p,o={}){if(!p||p.length<2)return;const c=o.c||C.dark,w=(o.w||4)*(LOOK==2&&c==C.dark&&(!o.once||o.flat)?1.5:1),q0=o.k!=null&&o.k<1?(o.k<=0?null:cut(p,o.k)):p;if(!q0||q0.length<2)return;if(LOOK==3&&(c==C.dark||c==C.ink))return pen(q0,c,w*.66,o);const n=q0.length,s=o.s||1;ctx.fillStyle=c;
 for(let r=0;r<(o.once?1:2);r++){const L=[],R=[],ja=r?w*.42:0;for(let i=0;i<n;i++){const a=q0[Math.max(0,i-1)],b=q0[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const e=n<4?1:Math.min(1,.35+Math.min(i,n-1-i)/Math.max(2,n*.12)*.65);const h=w*.5*(o.taper?o.taper(i/(n-1)):o.flat?1:e)*(.8+.4*hash(i*.7+s+r*9))*(r?.6:1),ox=q0[i][0]+(r?(hash(i*.31+s)-.5)*ja*2+ja*.5:0),oy=q0[i][1]+(r?(hash(i*.37+s+3)-.5)*ja*2:0);L.push([ox-dy*h,oy+dx*h]);R.push([ox+dy*h,oy-dx*h])}
  ctx.globalAlpha=(o.a??.95)*(r?.5:1);trace(L.concat(R.reverse()));ctx.fill()}ctx.globalAlpha=1}
// smooth curve through points
function cr(p,n=8,closed){const o=[],N=p.length,g=i=>closed?p[(i+N)%N]:p[clamp(i,0,N-1)];for(let i=0;i<(closed?N:N-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)))}}o.push(closed?o[0]:p[N-1]);return o}
const oval=(x,y,rx,ry=rx,a0=0,a1=TAU,n=26,rot=0)=>[...Array(n+1)].map((_,i)=>{const a=a0+(a1-a0)*i/n,u=Math.cos(a)*rx,v=Math.sin(a)*ry;return[x+u*Math.cos(rot)-v*Math.sin(rot),y+u*Math.sin(rot)+v*Math.cos(rot)]});
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
function resample(p,n){let L=0;const d=[0];for(let i=1;i<p.length;i++)d.push(L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const o=[];let j=1;for(let i=0;i<n;i++){const t=L*i/(n-1);while(j<p.length-1&&d[j]<t)j++;const q=clamp((t-d[j-1])/(d[j]-d[j-1]||1));o.push([mix(p[j-1][0],p[j][0],q),mix(p[j-1][1],p[j][1],q)])}return o}
// shape = fill + outline
function shape(p,c,o={}){fill(p,c,o);if(o.line!==0)line([...p,p[0]],{c:o.lc||C.dark,w:o.w||3.4,k:o.lk??(o.k!=null?Math.min(1,o.k*1.6):1),flat:1,s:o.s,a:o.la})}
const dot=(x,y,r,c,a=1)=>{ctx.globalAlpha=a;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,TAU);ctx.fill();ctx.globalAlpha=1};
// ---- a photo of Mike's, already redrawn in pencil strokes, scribbled onto the page
const art={};function load(n,src){const i=new Image;i.src=src;art[n]=i;return i}
function photo(n,x,y,w,k){const i=art[n];if(!i?.complete||!i.naturalWidth||k<=0)return;const h=w*i.naturalHeight/i.naturalWidth;ctx.save();
 if(k>=1){ctx.globalCompositeOperation='destination-out';for(let j=0;j<3;j++)ctx.drawImage(i,x,y,w,h);ctx.globalCompositeOperation='source-over';ctx.drawImage(i,x,y,w,h)}
 else{const t=ctx.createPattern(i,'no-repeat'),s=w/i.naturalWidth;t.setTransform(new DOMMatrix().translate(x,y).scale(s));const z=zig([x,y,x+w,y+h],Math.round(15+w/60)),q=cut(z.p,k);ctx.lineWidth=z.w*1.55;ctx.lineJoin='round';ctx.strokeStyle=t;trace(q,false);ctx.globalCompositeOperation='destination-out';for(let j=0;j<3;j++)ctx.stroke();ctx.globalCompositeOperation='source-over';ctx.stroke()}ctx.restore()}
// ---- an eraser rubbed over what is already on the page
function rub(k){if(k<=0)return;ctx.save();ctx.globalCompositeOperation='destination-out';if(k>=1){ctx.clearRect(V.l-50,V.t-50,V.r-V.l+100,V.b-V.t+100)}else{const z=zig([V.l-60,V.t-60,V.r+60,V.b+60],13,-.9);ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=z.w*1.7;ctx.strokeStyle='#000';trace(cut(z.p,k),false);ctx.globalAlpha=.75;ctx.stroke();trace(cut(z.p,Math.max(.001,k-.05)),false);ctx.globalAlpha=1;ctx.stroke()}ctx.restore()}
// ---- handwriting
const HAND='"Reenie Beanie"',NOTE='"Gochi Hand"';
function wrapT(t,font,w){ctx.font=font;const o=[];let l='';for(const q of t.split(' ')){if(l&&ctx.measureText(l+' '+q).width>w){o.push(l);l=q}else l=l?l+' '+q:q}o.push(l);return o}
// small writing holds still: its place on the page is noted here, and the paper pass stops wobbling there
const STILL=[],still=(x,y,w,h)=>{const m=ctx.getTransform(),X=x*m.a+m.e,Y=y*m.d+m.f;STILL.push([X,Y,X+w*m.a,Y+h*m.d])};
function write(t,x,y,sz,o={}){const f=`${sz}px ${o.font||NOTE},cursive`,c=o.c||C.ink,big=o.font==HAND,ls=o.w?wrapT(t,f,o.w):[t],lh=o.lh||(big?.76:1.12),k=o.k??1;ctx.font=f;ctx.fillStyle=ctx.strokeStyle=c;ctx.textBaseline='alphabetic';ctx.textAlign='left';
 const W=ls.map(l=>ctx.measureText(l).width),T=W.reduce((a,b)=>a+b,0);if(!big&&k>0){const w=Math.max(...W);still((o.al=='center'?x-w/2:o.al=='right'?x-w:x)-6,y-sz,w+12,sz*(1.35+lh*(ls.length-1)))}let done=k*T,yy=y,n=0;ls.forEach((l,i)=>{let xx=o.al=='center'?x-W[i]/2:o.al=='right'?x-W[i]:x;if(done>0){ctx.save();if(done<W[i]){ctx.beginPath();const e=xx+done;ctx.moveTo(xx-40,yy-sz*1.2);ctx.lineTo(e+sz*.12,yy-sz*1.2);ctx.lineTo(e-sz*.1,yy+sz*.6);ctx.lineTo(xx-40,yy+sz*.6);ctx.clip()}
   for(const w of l.split(' ')){const r=big?(hash(n*3.3+t.length)-.5)*.05:0,dy=big?(hash(n*5.1+t.length)-.5)*sz*.05:0;ctx.save();ctx.translate(xx,yy+dy);ctx.rotate(r);if(big){ctx.globalAlpha*=.98;ctx.lineWidth=sz*.02;ctx.lineJoin='round';ctx.strokeText(w,0,0)}else if(o.bold){ctx.lineWidth=sz*.05;ctx.lineJoin='round';ctx.strokeText(w,0,0)}ctx.fillText(w,0,0);ctx.restore();xx+=ctx.measureText(w+' ').width;n++}ctx.restore()}
  done-=W[i];yy+=sz*lh});return{y:yy,w:Math.max(...W),n:ls.length}}

// ---- the paper: WebGL pass
// grain: R paper tooth, G and B slow noise for the wobble of a redrawn line
function grain(){const N=512,D=new Uint8Array(N*N*4);const layer=(n,sd)=>{const q=[...Array(n*n)].map((_,i)=>hash(i*1.37+sd));return(x,y)=>{x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y),fx=E.io(x-i),fy=E.io(y-j),h=(a,b)=>q[((b%n+n)%n)*n+(a%n+n)%n];return mix(mix(h(i,j),h(i+1,j),fx),mix(h(i,j+1),h(i+1,j+1),fx),fy)}};
 const a1=layer(256,1),a2=layer(128,2),a3=layer(60,3),w1=layer(22,4),w2=layer(22,5);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,w=y/N,i=(y*N+x)*4;let t=a1(u,w)*.5+a2(u,w)*.34+a3(u,w)*.16;t=clamp((t-.5)*1.75+.5);D[i]=t*255;D[i+1]=w1(u,w)*255;D[i+2]=w2(u,w)*255;D[i+3]=255}return D}
function Paper(cv,src,grit=1){GRITTY=grit;const gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!gl)return null;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(o));return o},p=gl.createProgram();
 gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
 gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#define GRIT ${grit.toFixed(2)}
precision highp float;varying vec2 v;uniform sampler2D t,g;uniform vec2 r;uniform float s,d;uniform vec4 q[32];
 void main(){vec2 px=v*r/d;vec4 n=texture2D(g,px/620.+vec2(fract(s*.37),fract(s*.71)));float st=0.;vec2 P=v*r;for(int i=0;i<32;i++){vec4 b=q[i];vec2 m=min(P-b.xy,b.zw-P);st=max(st,smoothstep(-3.*d,3.*d,min(m.x,m.y)));}vec2 w=(n.yz-.5)*3.4*(1.-st*.92)*d/r;
 vec4 c=texture2D(t,v+w);float tooth=texture2D(g,px/300.).x;float a=c.a;vec3 col=a>.002?c.rgb/a:vec3(1.);
 float k=smoothstep(tooth*.86*GRIT-.1,tooth*.86*GRIT+.3,a)*mix(.72,1.,a);k=mix(min(k,1.),smoothstep(.08,.6,a),st*.7);k=mix(k,1.,smoothstep(.985,1.,a));
 vec3 pap=${LOOK==3?'vec3(.962,.938,.886)':'vec3(1.,.997,.984)'}-(tooth-.5)*.022;
 gl_FragColor=vec4(pap*mix(vec3(1.),col*${LOOK==3?'(1.-tooth*.05)':'(1.04-tooth*.08)'},k),1.);}`));
 gl.linkProgram(p);gl.useProgram(p);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 const tx=u=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);return t};tx(1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,grain());for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);
 tx(0);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);
 const u=n=>gl.getUniformLocation(p,n);gl.uniform1i(u('t'),0);gl.uniform1i(u('g'),1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const ur=u('r'),us=u('s'),ud=u('d'),uq=u('q'),Q4=new Float32Array(128);
 return(seed,dpr)=>{if(cv.width!=src.width||cv.height!=src.height){cv.width=src.width;cv.height=src.height}gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(ur,cv.width,cv.height);gl.uniform1f(us,seed);gl.uniform1f(ud,dpr);Q4.fill(-9);STILL.slice(-32).forEach((b,i)=>Q4.set(b,i*4));STILL.length=0;gl.uniform4fv(uq,Q4);gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.drawArrays(gl.TRIANGLES,0,3)}}
