// The people. Poses are absolute angles: 0 down, 90 forward, 180 up.
// [torso, head, armL upper, fore, armR upper, fore, legL thigh, shin, legR thigh, shin]
const Q={stand:[180,180,-16,-4,14,24,-7,-4,7,4],wave1:[180,177,-20,-6,128,168,-7,-4,7,4],wave2:[181,183,-20,-6,132,206,-7,-4,7,4],
w1:[177,178,26,46,-30,-14,-26,-40,24,14],w2:[179,179,6,18,-8,6,16,-46,2,-3],w3:[177,178,-30,-14,26,46,24,14,-26,-40],w4:[179,179,-8,6,6,18,2,-3,16,-46],
r1:[166,172,-62,22,52,128,-34,-90,66,-6],r2:[168,172,-20,62,10,98,10,-66,30,-32],r3:[166,172,52,128,-62,22,66,-6,-34,-90],r4:[168,172,10,98,-20,62,30,-32,10,-66],
tuck:[146,166,58,98,70,104,72,-30,76,-26],fly:[130,150,-150,-165,120,150,-30,-60,30,10],star:[186,190,-128,-150,118,140,-34,-22,30,22],
d1:[190,196,-120,-170,70,110,-32,8,28,-6],d2:[168,164,-70,-110,120,175,-10,-34,52,-22],d3:[184,176,-92,88,95,-85,-38,16,40,-16],d4:[200,206,-60,20,130,150,-58,8,18,2],
sit:[178,164,46,108,54,112,86,6,92,10],sitL:[186,176,-24,6,52,96,84,-6,88,14],read:[176,158,44,112,54,118,88,86,90,92],knees:[168,196,64,92,70,96,128,18,134,24],
push:[164,168,70,96,82,104,-30,-46,34,6],plant:[178,176,-14,8,96,122,-7,-4,7,4],pull1:[204,196,-96,-88,-84,-92,-46,12,30,44],pull2:[198,192,-94,-90,-86,-88,-20,6,44,52],
wide:[180,180,-84,-98,84,98,-14,-6,14,6],wide2:[180,184,-104,-122,104,122,-16,-6,16,6],up:[180,184,-152,-168,152,168,-9,-5,9,5],toast:[178,176,-18,8,112,150,-7,-4,7,4],shrug:[180,188,-46,-130,46,130,-8,-4,8,4],
fall:[92,120,60,40,110,120,70,84,96,92],hug:[170,164,66,112,78,122,-6,-2,8,2],open:[180,180,-112,-140,112,140,-9,-5,9,5]};
const lp=(a,b,k)=>a.map((v,i)=>{let d=b[i]-v;if(d>180)d-=360;if(d<-180)d+=360;return v+d*k});
const cyc=(n,ph,snap)=>{const N=n.length;ph=((ph%N)+N)%N;const i=Math.floor(ph);let k=ph-i;k=snap?E.io(clamp(k*snap)):k;return lp(Q[n[i]],Q[n[(i+1)%N]],k)};
const WALK=['w1','w2','w3','w4'],RUN=['r1','r2','r3','r4'],WAVE=['wave1','wave2'];
const lpt=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
const D2=(a,r)=>[Math.sin(a*Math.PI/180)*r,Math.cos(a*Math.PI/180)*r],add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
function tube(a,b,c,w0,w1,w2,col,o={}){const m=[b[0]+.5*(b[0]-(a[0]+c[0])/2),b[1]+.5*(b[1]-(a[1]+c[1])/2)],L=[],R=[],n=9;for(let i=0;i<=n;i++){const t=i/n,q=1-t,x=q*q*a[0]+2*q*t*m[0]+t*t*c[0],y=q*q*a[1]+2*q*t*m[1]+t*t*c[1];let dx=2*q*(m[0]-a[0])+2*t*(c[0]-m[0]),dy=2*q*(m[1]-a[1])+2*t*(c[1]-m[1]);const l=Math.hypot(dx,dy)||1,h=(t<.5?mix(w0,w1,t*2):mix(w1,w2,t*2-1))/2;dx/=l;dy/=l;L.push([x-dy*h,y+dx*h]);R.push([x+dy*h,y-dx*h])}
 const p=L.concat(R.reverse());if(LOOK==3){trace(p);ctx.save();knock();ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.fill();ctx.restore();if(col!=C.white&&col!='#ffffff'){const q=[],W=(w0+w1)*.5*.66,d=W*.12;for(let i=0;i<=8;i++){const t=.04+.88*i/8,u=1-t;q.push([u*u*a[0]+2*u*t*m[0]+t*t*c[0]+d,u*u*a[1]+2*u*t*m[1]+t*t*c[1]+d])}sweep(q,col,W,col==C.skin?.5:.72,a)}line([...p,p[0]],{c:o.lc||C.dark,w:o.w||3.4,flat:1});return}
 shape(p,col,{w:o.w,at:a,lc:o.lc,rot:Math.atan2(a[0]-c[0],c[1]-a[1])})}
// o: g age 0 toddler .. 1 grown, top, pants, shoe, cap, hair ('short','bob','bun'), turn 0 front .. 1 side, face, blink, lift, flip
function person(x,y,h,q,o={}){const g=o.g??1,top=o.top||C.red,pants=o.pants||C.navy,shoe=o.shoe||'#ffffff',lw=Math.max(1.8,h*.0125),lg=mix(.115,.205,g)*h,ts=mix(.27,.265,g)*h,ar=mix(.115,.152,g)*h,hr=mix(.192,.118,g)*h,wd=mix(1.25,1,g)*h;
 ctx.save();ctx.translate(x,y);if(o.flip)ctx.scale(-1,1);if(o.rot){ctx.translate(0,-h*.5);ctx.rotate(o.rot);ctx.translate(0,h*.5)}if(o.sq)ctx.scale(1+o.sq*.5,1-o.sq);
 const leg=(t,s)=>{const k=D2(t,lg);return[k,add(k,D2(s,lg))]},LL=leg(q[6],q[7]),RL=leg(q[8],q[9]);const seat=o.seat;const drop=seat?0:Math.max(LL[1][1],RL[1][1])+h*.03;
 const hip=[0,-drop-(o.lift||0)],nk=add(hip,D2(q[0],ts)),sh=add(hip,D2(q[0],ts*.87)),hd=add(nk,D2(q[1],hr*.98));const T=o.turn??.75;
 const side=[Math.cos((q[0]-180)*Math.PI/180),-Math.sin((q[0]-180)*Math.PI/180)],sw=wd*mix(.075,.035,T),hw=wd*mix(.042,.018,T);
 const shL=add(sh,[-side[0]*sw,-side[1]*sw]),shR=add(sh,[side[0]*sw,side[1]*sw]),hL=add(hip,[-hw,0]),hR=add(hip,[hw,0]);
 const drawLeg=(H,L,sa)=>{const k=add(H,L[0]),f=add(H,L[1]);tube(H,k,f,wd*.088,wd*.07,wd*.056,pants,{w:lw});const a=(clamp(sa,-80,60)*-.75)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),z=wd*.05;const sp=cr([[-.7,-.55],[.5,-.6],[1.5,-.05],[1.75,.5],[.4,.62],[-.8,.55]].map(([u,v])=>[f[0]+(u*c-v*s)*z*(1.05),f[1]+(u*s+v*c)*z]),4,true);shape(sp,shoe,{w:lw,a:shoe=='#ffffff'?.95:.55,at:f});return f};
 const drawArm=(S,u,f)=>{const e=add(S,D2(u,ar)),w=add(e,D2(f,ar));const hnd=add(w,D2(f,wd*.02));shape(oval(hnd[0],hnd[1],wd*.031,wd*.034,0,TAU,12),C.skin,{w:lw*.85,at:hnd});tube(S,e,w,wd*.074,wd*.062,wd*.052,top,{w:lw});return hnd};
 if(LOOK==3&&!seat&&o.shadow!==0){for(let i=0;i<3;i++)line([[-h*(.13-i*.03),h*(.016+i*.013)],[h*(.15-i*.05),h*(.018+i*.013)]],{w:lw*.8,once:1,a:.8,s:i})}else if(!seat&&o.shadow!==0){const z=Math.max(.35,1-(o.lift||0)/h);ctx.save();ctx.globalAlpha=.3*z;ctx.fillStyle=hatch(C.dark,0,1)||tile(C.dark);ctx.beginPath();ctx.ellipse(0,h*.012,h*.2*z,h*.026*z,0,0,TAU);ctx.fill();ctx.restore()}
 const back=o.armsBack?null:drawArm(shL,q[2],q[3]);const fl=drawLeg(hL,LL,q[7]),fr=drawLeg(hR,RL,q[9]);
 // torso
 {const u=[side[0],side[1]],a=wd*mix(.098,.078,T),b=wd*mix(.078,.07,T),mid=add(hip,D2(q[0],ts*.45));const p=cr([add(sh,[-u[0]*a*.9,-u[1]*a*.9]),add(mid,[-u[0]*b*1.04,-u[1]*b*1.04]),add(hip,[-u[0]*b*1.08,wd*.028]),add(hip,[u[0]*b*1.08,wd*.028]),add(mid,[u[0]*b*1.12,u[1]*b*1.12]),add(sh,[u[0]*a*.95,u[1]*a*.95]),add(nk,[u[0]*a*.36,u[1]*a*.36]),add(nk,[-u[0]*a*.36,-u[1]*a*.36])],4,true);
  tube(add(sh,[0,0]),nk,add(nk,D2(q[1],hr*.35)),wd*.05,wd*.045,wd*.045,C.skin,{w:lw*.8});shape(p,top,{w:lw,at:hip,rot:(180-q[0])*Math.PI/180});ctx.save();trace(p);ctx.clip();if(LOOK==3)for(let i=0;i<8;i++){const k=.34+i*.085,e=lpt(add(sh,[-u[0]*a*.92,-u[1]*a*.92]),add(hip,[-u[0]*b*1.05,0]),k);line(cr([e,[e[0]+b*.34,e[1]-b*.1],[e[0]+b*(.5+.3*hash(i)),e[1]-b*.34]],4),{w:lw*.75,once:1,s:i})}else if(LOOK)scrib([add(sh,[-u[0]*a*1.1,0]),add(sh,[-u[0]*a*.45,0]),add(hip,[-u[0]*b*.35,wd*.02]),add(hip,[-u[0]*b*1.1,wd*.02])],shade(top,.3),{at:hip,under:0,gap:1.9,A:.7});const g=LOOK?null:hatch(shade(top),0,1,hip);ctx.globalAlpha=g?.75:.3;ctx.fillStyle=g||tile(C.dark);trace([add(sh,[-u[0]*a*1.2,0]),add(sh,[-u[0]*a*.35,0]),add(hip,[-u[0]*b*.2,wd*.05]),add(hip,[-u[0]*b*1.3,wd*.05])]);if(!LOOK)ctx.fill();ctx.restore();if(o.pack){const c=add(mid,[-u[0]*b*1.7,-u[1]*b*1.7]);shape(cr([[-.8,-1.4],[.7,-1.5],[.9,1.2],[-.9,1.2]].map(([i,j])=>[c[0]+i*wd*.052,c[1]+j*wd*.06]),4,true),o.pack,{w:lw,at:c})}
  if(o.num)write(o.num,mid[0]-wd*.03,mid[1]+wd*.02,wd*.055,{c:C.white})}
 const front=o.holdUnder?null:drawArm(shR,q[4],q[5]);
 head(hd,hr,(180-q[1])*Math.PI/180,T,o,lw);if(o.over)o.over({back,front,hip,hd,sh,hr});
 if(front&&o.armOver)drawArm(shR,q[4],q[5]);
 ctx.restore();return{hd,back,front,hip,fl,fr}}
function head(c,r,A,T,o,lw){ctx.save();ctx.translate(c[0],c[1]);ctx.rotate(A);ctx.scale(r,r);const w=lw/r,s=T*.3,hair=o.hairc||C.hair,sty=o.hair||'short',L=(p,q={})=>line(p,{w:w*1.05,c:C.dark,once:1,...q}),Sh=(p,cc,q={})=>{ctx.save();ctx.globalAlpha=1;trace(p);knock();if(LOOK){scrib(p,cc,{up:1,under:LOOK==3?0:cc==C.skin?.34:.2,wide:1.1,A:LOOK==3?(cc==C.skin?.46:cc==hair?.95:.74):undefined});ctx.restore();if(q.line!==0)L([...p,p[0]],{flat:1});return}const g=hatch(cc,q.a??.62,1);if(g){ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.fill();ctx.fillStyle=g;ctx.fill()}else{ctx.globalAlpha=q.a??.62;ctx.fillStyle=cc;ctx.fill();ctx.globalAlpha=1;const t=tile(cc);t.setTransform(new DOMMatrix().scale(1/r));ctx.fillStyle=t;ctx.fill();t.setTransform(new DOMMatrix())}ctx.restore();if(q.line!==0)L([...p,p[0]],{flat:1})};
 if(sty=='bob')Sh(cr([[-1.05,-.2],[-.75,-1.05],[.2,-1.2],[1,-.75],[1.08,.2],[.9,.85],[-.98,.9]],5,true),hair);if(sty=='bun'){Sh(oval(-.55,-1.12,.42,.42,0,TAU,16),hair);}
 Sh(oval(-.88+s*1.3,.12,.2,.26,0,TAU,12),C.skin);
 Sh(cr([[-.86,-.4],[-.3,-.95],[.5,-.92],[.95,-.3],[.95,.28],[.6,.82],[.12,.98],[-.45,.86],[-.86,.35]],5,true),C.skin);
 // cheeks
 ctx.globalAlpha=.34;ctx.fillStyle=C.red;for(const u of[-.46,.5])  {ctx.beginPath();ctx.ellipse(u+s*.95,.36,.2,.14,0,0,TAU);ctx.fill()}ctx.globalAlpha=1;
 if(sty!='tuft'){Sh(cr([[-.98,.12],[-1.02,-.5],[-.5,-1.08],[.3,-1.14],[.95,-.72],[1.0,-.34],[.55,-.52],[-.1,-.5],[-.6,-.36],[-.7,.1]],5,true),hair)}else{Sh(cr([[-.92,-.2],[-.7,-.85],[0,-1.08],[.7,-.86],[.86,-.5],[.3,-.72],[-.3,-.66],[-.7,-.2]],5,true),hair);L(cr([[0,-1.05],[.08,-1.3],[.3,-1.36]],5),{c:hair,w:w*1.6})}
 // eyes
 const ex=[-.3+s*1.05,.36+s*.85],f=o.face||'smile',bl=o.blink??(((NOW*.31+(o.id||0)*.37)%1)<.035);ctx.fillStyle=C.dark;
 for(const u of ex){if(bl||f=='sleep')L([[u-.13,.1],[u,.14],[u+.13,.1]]);else if(f=='joy'||f=='bliss')L(cr([[u-.15,.13],[u,-.02],[u+.15,.13]],4),{w:w*1.35});else if(f=='effort')L([[u-.14,.02],[u+.1,.1],[u-.12,.16]]);else{ctx.fillStyle=C.dark;ctx.beginPath();ctx.ellipse(u,.07,f=='wow'?.115:.085,f=='wow'?.15:.12,0,0,TAU);ctx.fill();ctx.globalAlpha=.95;dot(u+.03,.02,.03,'#fff')}}
 const br=f=='sad'?.06:f=='wow'?-.1:0;L([[ex[0]-.16,-.2+br],[ex[0]+.12,-.24+br-(f=='sad'?.1:0)]]);L([[ex[1]-.12,-.24+br-(f=='sad'?.1:0)],[ex[1]+.16,-.2+br]]);
 L(cr([[.06+s,.18],[.14+s*1.2,.32],[.02+s,.35]],4),{a:.7});
 const mx=.04+s*.95;if(f=='joy'||f=='wow'||f=='sing'){const z=f=='wow'?.15:.24,hh=f=='wow'?.2:.26;ctx.fillStyle='#8d2230';ctx.beginPath();if(f=='wow')ctx.ellipse(mx,.62,z,hh,0,0,TAU);else{ctx.moveTo(mx-z,.5);ctx.quadraticCurveTo(mx,.56,mx+z,.5);ctx.quadraticCurveTo(mx+z*.8,.5+hh*1.35,mx,.5+hh*1.3);ctx.quadraticCurveTo(mx-z*.8,.5+hh*1.35,mx-z,.5)}ctx.fill();if(f!='wow'){ctx.fillStyle='#fff';ctx.fillRect(mx-z*.7,.525,z*1.4,.07)}}
 else if(f=='flat'||f=='effort')L([[mx-.15,.58],[mx+.17,.56]]);else if(f=='sad')L(cr([[mx-.15,.64],[mx,.56],[mx+.16,.63]],4));else L(cr([[mx-.2,.52],[mx,.63],[mx+.22,.5]],5),{w:w*1.2});
 if(o.beard);if(o.glasses){L(oval(ex[0],.08,.2,.18,0,TAU,14));L(oval(ex[1],.08,.2,.18,0,TAU,14));L([[ex[0]+.2,.05],[ex[1]-.2,.05]])}
 if(o.cap){const k=o.cap;Sh(cr([[-1.05,-.3],[-1,-.85],[-.42,-1.3],[.4,-1.28],[.95,-.82],[1.02,-.34],[.3,-.5],[-.4,-.46]],5,true),k,{a:.7});
  const b0=-.55+s*1.6,b1=.95+s*2.6;Sh(cr([[b0,-.52],[(b0+b1)/2,-.62],[b1-.1,-.5],[b1,-.3],[b1-.35,-.24],[(b0+b1)/2,-.34+T*.02],[b0+.05,-.3]],5,true),k,{a:.85});L(cr([[-.1+s,-1.27],[.05+s,-.95],[.1+s,-.6]],4),{a:.45})}
 if(o.goggles)Sh(cr([[-.5+s,-.3],[.9+s*.6,-.3],[.95+s*.6,.06],[-.5+s,.08]],4,true),C.sky);
 ctx.restore()}
const ME={top:C.red,pants:C.navy,cap:C.blue,hair:'short'};
const mike=(x,y,h,q,o={})=>person(x,y,h,q,{...ME,...o});
const baby=(x,y,h,q,o={})=>person(x,y,h,q,{g:0,top:C.red,pants:C.red,shoe:C.dark,hair:'tuft',...o});
