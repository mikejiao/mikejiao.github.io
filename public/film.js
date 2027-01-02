// The film. Each page: th = where the red line goes, draw = everything else. b counts beats since
// the page began (it keeps counting while the page rests, so nothing ever quite stops moving).
// P(landscape, portrait) picks a value for the shape of the screen. Landscape is 1600x900, portrait 800x1500.
const G=()=>P(800,1290);// ground
let DB=0;// how far the music's beat is ahead of the drawing's (see TIME below)
const sway=(b,per=4,ph=0)=>Math.sin(((b+DB)/per+ph)*TAU);
const pop=(b,a,d=.7)=>E.back(seg(b,a,a+d));
const beatHop=(b,h)=>Math.abs(Math.sin((b+DB)*Math.PI))*h;
const flat=(y,a=2)=>[...Array(24)].map((_,i)=>[V.l-60+(V.r-V.l+120)*i/23,y+Math.sin(i*1.3)*a*2+Math.sin(i*.5)*a]);
const flower=(x,y,h,c,k,b=0)=>{if(k<=0)return;const t=[x+sway(b,6,x*.01)*h*.08,y-h*k];line(cr([[x,y],[x+h*.06,y-h*.5*k],t],5),{c:C.leaf,w:4,once:1});if(k>.5){const r=h*.16*E.back(seg(k,.5,1));for(let i=0;i<5;i++){const a=i*TAU/5+.3;fill(oval(t[0]+Math.cos(a)*r,t[1]+Math.sin(a)*r,r*.72,r*.72,0,TAU,9),c,{a:.7})}dot(t[0],t[1],r*.55,C.yel)}};
const grass=(x,y,n,k,s=1)=>{for(let i=0;i<n;i++)line([[x+i*9*s,y],[x+i*9*s+(hash(i+x)-.5)*16*s,y-(10+hash(i*3+x)*22)*k*s]],{c:C.leaf,w:3.2,once:1})};
const steam=(x,y,h,t,k=1,c=C.lil)=>{for(let j=0;j<3;j++){const p=(t*.28+j/3)%1,X=x+(j-1)*h*.22;line(cr([...Array(6)].map((_,i)=>[X+Math.sin(i*1.2+t*2+j*2)*h*.07,y-h*(p*.6+i*.09)]),4),{c,w:6*(1-p)+1,a:.75*k*Math.sin(p*Math.PI),once:1})}};
const puff=(x,y,r,c=C.white,o={})=>shape(cr([...Array(9)].map((_,i)=>{const a=i/9*TAU;return[x+Math.cos(a)*r*(1+.16*(i%2)),y+Math.sin(a)*r*.62*(1+.2*(i%2))]}),4,true),c,{w:3,...o});
const star=(x,y,r,c=C.yel,rot=0)=>fill([...Array(10)].map((_,i)=>{const a=i/10*TAU-1.57+rot,q=i%2?r*.45:r;return[x+Math.cos(a)*q,y+Math.sin(a)*q]}),c,{a:.9});
// the red line as a loose frame around a picture
const frame=(x,y,w,h,b=0)=>{const j=i=>Math.sin(i*2.3+b*.35)*5;return cr([[x-6+j(1),y+h*.5],[x-4+j(2),y+8],[x+14,y-6+j(3)],[x+w*.5,y-2+j(4)],[x+w-12,y-8+j(5)],[x+w+6+j(6),y+12],[x+w+2+j(7),y+h*.5],[x+w+8+j(8),y+h-10],[x+w-10,y+h+8+j(9)],[x+w*.5,y+h+2+j(10)],[x+12,y+h+8+j(11)],[x-8+j(12),y+h-14],[x-12+j(13),y+h*.44]],7)};
const toFrame=(A,B,k)=>{if(k<=0)return A;if(k>=1)return B;const p=resample(A,110),q=resample(B,110);return p.map((a,i)=>[mix(a[0],q[i][0],k),mix(a[1],q[i][1],k)])};
const maple=(x,y,r,c,rot)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(r,r);trace([[0,1],[.12,.45],[.62,.5],[.5,.25],[1,-.15],[.78,-.25],[.85,-.6],[.45,-.45],[.3,-.95],[0,-1.25],[-.3,-.95],[-.45,-.45],[-.85,-.6],[-.78,-.25],[-1,-.15],[-.5,.25],[-.62,.5],[-.12,.45]]);ctx.globalAlpha=.95;ctx.fillStyle=c;ctx.fill();ctx.restore();ctx.globalAlpha=1};
const heart=(x,y,r)=>[...Array(40)].map((_,i)=>{const t=i/39*TAU+Math.PI;return[x+r*Math.sin(t)**3,y-r*(.82*Math.cos(t)-.32*Math.cos(2*t)-.13*Math.cos(3*t)-.05*Math.cos(4*t))]});
const bigPencil=(x,y,len,a,c=C.red)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);const w=len*.075;shape([[0,0],[w*.62,-w*1.9],[-w*.62,-w*1.9]],C.cream,{w:3});fill([[0,0],[w*.24,-w*.75],[-w*.24,-w*.75]],c,{a:1});shape([[w*.62,-w*1.9],[w*.62,-len*.9],[-w*.62,-len*.9],[-w*.62,-w*1.9]],c,{w:3.4,a:.7});line([[w*.15,-w*2.1],[w*.15,-len*.88]],{c:C.dark,w:2,a:.4});shape(rect(-w*.66,-len*.94,w*1.32,len*.05),C.grey,{w:2.6});shape(rect(-w*.58,-len,w*1.16,len*.065),C.pink,{w:2.6});ctx.restore()};
const title=(t,k,o={})=>{const sz=o.sz||P(126,136),y=V.t+(o.y??P(148,204)),x=P(Math.max(90,V.l*.6+90),V.l>-60?52:V.l+52);const r=write(t,x,y,sz,{font:HAND,w:o.w||P(900,700),k:E.io(clamp(k/.8)),c:o.c});return{x,y:r.y-sz*.76}};
const sub=(t,k,at,o={})=>{const sz=o.sz||P(48,51);return write(t,at.x+4,at.y+(o.dy??P(76,84)),sz,{w:o.w||P(700,680),k:E.out(clamp((k-.5)/.7)),c:o.c})};

// ---------- the words
const STEPS=[['2017','Voicebox','Let you talk to your Toyota. And your Samsung.'],['2020','Reddit','Used AI to help people find what they love on Reddit. Millions more daily users.'],['2023','Juniper','First PM. Helped doctors get paid.'],['now','StubHub','Using AI to make sure people get into their events. $10M+ more profit a year.']];
const LANDS=[['Canada',-97,55],['the US',-98,39],['Mexico',-102,23],['the Bahamas',-77,25],['Chile',-71,-38],['Iceland',-19,65],['the UK',-2,53],['the Netherlands',5,52],['Germany',10,51],['Switzerland',8,47],['France',2,47],['Portugal',-8,39],['Spain',-4,40],['Morocco',-6,32],['Italy',12,43],['Czechia',15,50],['Austria',14,47],['Greece',22,39],['Turkey',33,39],['South Korea',128,36],['Japan',138,36],['China',108,33],['Taiwan',121,24],['Singapore',104,1]];

// ---------- little pictures for the work page
const ICON=[
 (x,y,s,b)=>{const j=beatHop(b*2,3);y-=j;// a car that listens
  shape(cr([[-1.1,-.2],[-1.05,-.52],[-.62,-.6],[-.36,-1],[.34,-1],[.62,-.58],[1.05,-.5],[1.12,-.2]].map(q=>[x+q[0]*s,y+q[1]*s]),4).concat([[x+1.12*s,y-.2*s],[x-1.1*s,y-.2*s]]),C.org,{w:3.4});shape([[x-.28*s,y-.9*s],[x+.02*s,y-.9*s],[x+.02*s,y-.62*s],[x-.45*s,y-.62*s]],C.sky,{w:2.6});shape([[x+.1*s,y-.9*s],[x+.3*s,y-.9*s],[x+.5*s,y-.62*s],[x+.1*s,y-.62*s]],C.sky,{w:2.6});
  for(const q of[-.62,.62])shape(oval(x+q*s,y-.18*s+j,.2*s,.2*s,0,TAU,14),C.dark,{w:3});for(let i=0;i<3;i++){const r=(.28+i*.2)*s,k=(Math.sin(b*3-i*1.1)+1)/2;line(oval(x+.1*s,y-1.02*s,r,r,-2.25,-.9,8),{c:C.red,w:4.4,a:.35+.6*k,once:1})}},
 (x,y,s,b)=>{for(let i=0;i<5;i++){const X=x+(i-2)*s*.46,h=s*(.62+.08*(i%2)),j=beatHop(b+i*.2,s*.1);shape(cr([[X-.17*s,y],[X-.19*s,y-h*.62-j],[X+.19*s,y-h*.62-j],[X+.17*s,y]],4),[C.org,C.sky,C.vio,C.leaf,C.pink][i],{w:3});shape(oval(X,y-h*.86-j,.17*s,.17*s,0,TAU,12),[C.skin,C.brown,C.cream,C.skin,C.brown][i],{w:3})}const u=(b*.4)%1;for(let i=0;i<2;i++){const p=(b*.35+i*.5)%1;fill(heart(x+(i?.5:-.42)*s,y-s*(1.0+p*.45),s*.15).map(q=>q),C.red,{a:1-p,h:1-p,knock:false})}},
 (x,y,s,b)=>{person(x-.35*s,y,s*1.3,cyc(['stand','toast'],Math.min(1,seg(b%8,1,2)-seg(b%8,6,7))),{top:C.white,pants:C.sky,hair:'bob',face:'joy',id:5});for(let i=0;i<3;i++){const y0=y-s*(.12+i*.17);shape(oval(x+.55*s,y0,.26*s,.1*s,0,TAU,14),C.yel,{w:3})}const f=(b%2)/2;if(f<.8)shape(oval(x+.55*s,y-s*(1.25-E.bounce(f/.8)*.62),.24*s,.1*s,0,TAU,14),C.yel,{w:3})},
 (x,y,s,b)=>{shape(cr([[-1,0],[-1,-.95],[0,-1.4],[1,-.95],[1,0]].map(q=>[x+q[0]*s,y+q[1]*s]),4),C.vio,{w:3.4});shape(rect(x-.32*s,y-.72*s,.64*s,.72*s),C.yel,{w:3,a:.9});for(let i=0;i<3;i++){const a=-1.57+(i-1)*.42+sway(b,4,i*.2)*.12;fill([[x,y-1.15*s],[x+Math.cos(a-.09)*s*1.1,y-1.15*s+Math.sin(a-.09)*s*1.1],[x+Math.cos(a+.09)*s*1.1,y-1.15*s+Math.sin(a+.09)*s*1.1]],[C.yel,C.pink,C.sky][i],{a:.35,h:.7,knock:false})}for(let i=0;i<3;i++){const p=(b*.25+i/3)%1,X=x+mix(-1.55,-.05,p)*s;ctx.save();ctx.translate(X,y-beatHop(b*2+i,s*.06));if(p<.9)person(0,0,s*.62,cyc(WALK,(b+DB)*2+i),{cap:0,hair:i%2?'bob':'short',top:[C.sky,C.org,C.leaf][i],id:i});ctx.restore()}}];

let GB=0;// beat on the trips page; from 12 the globe makes room for the fridge
const globe=()=>{const k=E.io(seg(GB,12,13.8)),a=P([1150,480,300],[400,985,270]),z=P([690,628,95],[640,940,118]);return{x:mix(a[0],z[0],k),y:mix(a[1],z[1],k),r:mix(a[2],z[2],k)}};
const fridgeAt=()=>P({x:1085,y:372,w:430},{x:262,y:890,w:420});
function proj(lo,la,c,g){const r=Math.PI/180,x=(lo-c[0])*r,y=la*r,y0=c[1]*r,X=Math.cos(y)*Math.sin(x),Y=Math.cos(y0)*Math.sin(y)-Math.sin(y0)*Math.cos(y)*Math.cos(x),Z=Math.sin(y0)*Math.sin(y)+Math.cos(y0)*Math.cos(y)*Math.cos(x);if(Z<0){const l=Math.hypot(X,Y)||1;return[g.x+X/l*g.r,g.y-Y/l*g.r,0]}return[g.x+X*g.r,g.y-Y*g.r,1]}
// land clipped at the horizon: keep each visible run and close it along the edge
function lands(c,g,fn){for(const L of LAND){const n=L.length/2,q=[];let v=0;for(let i=0;i<n;i++){const p=proj(L[i*2],L[i*2+1],c,g);v+=p[2];q.push(p)}if(!v)continue;if(v==n){fn(q);continue}let s=0;while(q[s][2])s++;let R=null;for(let i=0;i<=n;i++){const p=q[(s+i)%n];if(p[2]){R=R||[q[(s+i-1+n)%n]];R.push(p)}else if(R){R.push(p);const a=Math.atan2(p[1]-g.y,p[0]-g.x);let z=Math.atan2(R[0][1]-g.y,R[0][0]-g.x)-a;while(z>Math.PI)z-=TAU;while(z<-Math.PI)z+=TAU;for(let j=1;j<8;j++)R.push([g.x+Math.cos(a+z*j/8)*g.r,g.y+Math.sin(a+z*j/8)*g.r]);if(R.length>11)fn(R);R=null}}}}
const orbit=t=>{const g=globe();return[g.x+Math.cos(t)*g.r*1.2,g.y+Math.sin(t)*g.r*.42-20]};
const trail=(b,g)=>{const c=globeC(b),k=clamp(b,0,11.5),n=Math.max(12,Math.ceil(k*10)),A=[];let R=null;for(let i=0;i<=n;i++){const q=tripPos(k*i/n),p=proj(q[0],q[1],c,{...g,r:g.r*1.01});if(p[2]){if(!R)A.push(R=[]);R.push(p)}else R=null}return A};
const tripPos=b=>{const k=clamp(b*2,0,23),i=Math.min(22,Math.floor(k)),q=E.io(k-i),A=LANDS[i],B=LANDS[i+1];let d=B[1]-A[1];if(d>180)d-=360;if(d<-180)d+=360;return[A[1]+d*q,mix(A[2],B[2],q)]};
const globeC=b=>{let x=0,y=0;for(let i=0;i<5;i++){const q=tripPos(b-.5+i*.28);x+=q[0]/5;y+=q[1]/5}return[x+Math.max(0,b-13)*5,clamp(y*.7,-30,45)]};

const SKY={// skylines as [x, top] outlines, in a 860x620 box, baseline 0
 tor:[[0,0],[0,-90],[60,-90],[60,-150],[120,-150],[120,-110],[160,-110],[160,-215],[225,-215],[225,-160],[262,-160],[262,-265],[318,-275],[318,-190],[352,-190],[352,-60],[392,-60],[400,-250],[404,-392],[378,-400],[372,-425],[392,-440],[404,-446],[409,-545],[413,-625],[417,-545],[422,-446],[434,-440],[454,-425],[448,-400],[422,-392],[426,-250],[434,-60],[462,-60],[478,-95],[520,-112],[562,-95],[578,-60],[578,-200],[640,-200],[640,-135],[676,-135],[676,-240],[728,-240],[728,-120],[790,-120],[790,-70],[860,-70],[860,0]],
 ny:[[0,0],[62,0],[172,0],[172,-120],[196,-120],[196,-60],[206,-60],[222,-480],[236,-486],[240,-650],[244,-486],[258,-480],[270,-215],[290,-215],[290,-250],[330,-250],[330,-205],[340,-205],[340,-235],[352,-235],[352,-370],[362,-370],[362,-425],[374,-425],[374,-455],[386,-455],[386,-482],[394,-482],[396,-555],[400,-655],[404,-555],[406,-482],[414,-482],[414,-455],[426,-455],[426,-425],[438,-425],[438,-370],[448,-370],[448,-235],[460,-235],[460,-190],[506,-190],[506,-165],[516,-165],[516,-330],[519,-368],[527,-402],[538,-432],[546,-452],[550,-570],[554,-452],[562,-432],[573,-402],[581,-368],[584,-330],[584,-215],[632,-215],[632,-124],[668,-124],[668,-92],[716,-92],[716,-112],[752,-112],[752,-78],[860,-70],[860,0]]};
const placeSky=(k,x,y,s)=>SKY[k].map(q=>[x+q[0]*s,y+q[1]*s]);
// New York, one landmark a beat: the low city and the bridge, One World Trade, the Chrysler, the Empire State, then Liberty
const NYT=[[0,[[172,0],[172,120],[196,120],[196,0]]],[0,[[262,0],[262,215],[290,215],[290,250],[330,250],[330,205],[342,205],[342,0]]],[0,[[448,0],[448,190],[506,190],[506,0]]],[0,[[584,0],[584,215],[632,215],[632,0]]],[0,[[632,0],[632,124],[668,124],[668,0]]],[0,[[668,0],[668,92],[716,92],[716,0]]],[0,[[716,0],[716,112],[752,112],[752,0]]],[0,[[752,0],[752,78],[860,70],[860,0]]],
 [1,[[196,0],[196,60],[206,60],[222,480],[236,486],[240,650],[244,486],[258,480],[274,60],[284,60],[284,0]]],
 [2,[[506,0],[506,165],[516,165],[516,330],[519,368],[527,402],[538,432],[546,452],[550,570],[554,452],[562,432],[573,402],[581,368],[584,330],[584,165],[594,165],[594,0]]],
 [3,[[340,0],[340,235],[352,235],[352,370],[362,370],[362,425],[374,425],[374,455],[386,455],[386,482],[394,482],[396,555],[400,655],[404,555],[406,482],[414,482],[414,455],[426,455],[426,425],[438,425],[438,370],[448,370],[448,235],[460,235],[460,0]]]];
// where the lit windows go: [from, to, height]
const NYB=[[218,262,440],[354,446,360],[342,458,230],[518,582,318],[354,446,360],[290,330,240],[450,504,184],[586,630,206],[634,668,122],[586,630,200],[364,436,416],[218,262,300]];
function liberty(x,y,S,b,k,lit){if(k<=0)return;const p=a=>a.map(q=>[x+q[0]*S,y+q[1]*S*k]),g='#5fae93',o={w:3,lc:'#24564d',a:.75};
 shape(p([[-.24,0],[-.2,-.07],[.2,-.07],[.24,0]]),C.cream,{w:3});shape(p([[-.11,-.07],[-.08,-.31],[-.1,-.31],[-.1,-.345],[.1,-.345],[.1,-.31],[.08,-.31],[.11,-.07]]),C.cream,{w:3,a:.8});
 // the arm with the torch, the robe, the tablet, the crown
 shape(p([[-.052,-.655],[-.112,-.775],[-.098,-.885],[-.064,-.885],[-.068,-.785],[-.01,-.68]]),g,o);
 shape(cr(p([[-.092,-.345],[-.082,-.45],[-.086,-.56],[-.066,-.66],[0,-.695],[.062,-.66],[.09,-.57],[.084,-.45],[.1,-.345]]),4),g,o);
 for(const f of[[[-.045,-.36],[-.03,-.5],[.03,-.62]],[[.0,-.36],[.02,-.46],[.055,-.54]],[[.05,-.36],[.055,-.44],[.07,-.5]]])line(cr(p(f),4),{c:'#24564d',w:2.4,once:1});
 shape(p([[.045,-.6],[.1,-.63],[.128,-.51],[.074,-.485]]),C.mint,o);
 for(let i=0;i<7;i++){const a=-Math.PI*(.1+.8*i/6);line(p([[Math.cos(a)*.04,-.765+Math.sin(a)*.035],[Math.cos(a)*.092,-.765+Math.sin(a)*.088]]),{c:'#24564d',w:3.6,once:1})}
 shape(oval(x,y-.745*S*k,.037*S,.046*S,0,TAU,14),g,o);
 shape(p([[-.112,-.885],[-.05,-.885],[-.062,-.92],[-.1,-.92]]),C.yel,{w:2.6});
 const X=x-.081*S,Y=y-.92*S*k,z=S*(.05+.008*Math.sin(b*7));if(lit>0){ctx.globalCompositeOperation='source-over';for(let i=0;i<9;i++){const a=i/9*TAU+b*.15,r=S*(.075+.012*Math.sin(b*3+i));line([[X+Math.cos(a)*r,Y-z*.7+Math.sin(a)*r],[X+Math.cos(a)*r*1.45,Y-z*.7+Math.sin(a)*r*1.45]],{c:C.yel,w:4,a:lit,once:1})}}
 shape(cr([[X,Y],[X-z*.55,Y-z*.6],[X+z*.1,Y-z*1.9],[X+z*.55,Y-z*.6]],4,true),lit>0?C.yel:C.org,{w:2.6,lc:C.red,a:.95})}
function brooklyn(X,Y,k){if(k<=0)return;const T=M?[806]:[712,962],top=214,dk=66,to=(V.r+60-X(0))/(X(1)-X(0)),from=M?560:596,y=v=>Y(v*k);
 // cables sag from tower to tower, with ropes down to the road
 const H=u=>{const t=T[0],n=T[1]||T[0]+250;if(u<t){const q=(t-u)/(t-from);return mix(top-8,dk+4,1-(1-q)**1.7)}const m=(t+n)/2,q=(u-m)/(n-t)*2;return dk+16+(top-24-dk)*q*q};
 const L=[];for(let u=from;u<=Math.min(to,(T[1]||T[0]+250));u+=6)L.push([X(u),y(H(u))]);
 for(let u=from+14;u<Math.min(to,T[1]||9e3);u+=14)line([[X(u),y(H(u))],[X(u),y(dk)]],{c:C.dark,w:1.8,a:.75,once:1});for(const t of T)for(const d of[-1,1])for(let i=1;i<5;i++)line([[X(t+d*20),y(top-10)],[X(t+d*(20+i*20)),y(dk)]],{c:C.dark,w:1.6,a:.55,once:1});
 line(L,{c:C.dark,w:5,flat:1});
 shape([[X(from-30),y(dk-10)],[X(from-30),y(dk+2)],[X(to),y(dk+2)],[X(to),y(dk-12)]],C.brown,{w:3,a:.8});
 for(const t of T){const c='#c98f5f';shape([[t-33,-26],[t-29,top-12],[t-34,top-12],[t-34,top],[t+34,top],[t+34,top-12],[t+29,top-12],[t+33,-26]].map(q=>[X(q[0]),y(q[1])]),c,{w:3.6,a:.8});
  for(const d of[-13,13]){const a=[[d-8,dk+3],[d-8,142],[d-5,160],[d,172],[d+5,160],[d+8,142],[d+8,dk+3]].map(q=>[X(t+q[0]),y(q[1])]);shape(a,'#d9c8f2',{w:3,a:.9})}}}

const table=()=>P({x:660,y:80,w:860},{x:20,y:592,w:760});
// Mike's books, top of the pile first: title, color, Goodreads page. A pile holds two or three
const GR='https://www.goodreads.com/book/show/',BOOKS={
 lost:[['The Name of the Wind',C.green,GR+'186074.The_Name_of_the_Wind'],['The Legend of Drizzt',C.vio,GR+'50027.Homeland']],
 live:[['The Courage to Be Disliked',C.blue,GR+'43306206-the-courage-to-be-disliked'],['The Anthropocene Reviewed',C.green,GR+'55145261-the-anthropocene-reviewed'],['This Could Be Our Future',C.org,GR+'44525559-this-could-be-our-future']],
 now:[['East of Eden',C.leaf,GR+'4406.East_of_Eden'],['Dune',C.org,GR+'234225.Dune']]};
// the title is underlined, like every link in here, and the book slides out a little under a visitor's hand
const book=(x,y,w,h,c,t,k,hot)=>{if(k<=0)return;ctx.save();if(hot)x-=24;const d=(1-E.bounce(k))*-600;ctx.translate(0,d);CALM=1;shape(cr([[x,y],[x-h*.16,y-h*.5],[x,y-h]],5).concat([[x+w,y-h],[x+w,y]]),c,{w:4,a:.6});CALM=0;shape([[x+w*.9,y-h*.88],[x+w+6,y-h*.88],[x+w+6,y-h*.12],[x+w*.9,y-h*.12]],C.cream,{w:3,a:.3,h:.5});for(let i=1;i<4;i++)line([[x+w*.91,y-h*(.12+i*.19)],[x+w+3,y-h*(.12+i*.19)]],{c:C.brown,w:2,once:1});for(const q of[.035,.06])line([[x+w*q,y-h*.98],[x+w*q,y-h*.02]],{c:C.white,w:4,once:1});let z=h*.56;ctx.font=`${z}px ${NOTE}`;const m=ctx.measureText(t).width;if(m>w*.76)z*=w*.76/m;write(t,x+w*.48,y-h*.5+z*.27,z,{al:'center',c:C.white,bold:1});{const u=Math.min(m,w*.76)/2,X=x+w*.48,Y=y-h*.5+z*.52;line(cr([[X-u,Y],[X,Y+3],[X+u,Y-1]],6),{c:hot?C.yel:C.white,w:hot?7:4.6,flat:1,once:1})}ctx.restore()};
function stack(pg,B){const L=BOOKS[pg.id],n=L.length,x=P(800,70),w=P(640,640),h=n>2?P(94,97):P(118,122),g=G(),links=[];for(let i=n-1;i>=0;i--){const[t,c,href]=L[i],d=i==n-1?[-10,0]:i?[16,-40]:n>2?[2,-64]:[24,-50],y=g-h*(n-1-i),X=x+d[0],W=w+d[1],s=i?.64:1.14;book(X,y,W,h,c,t,seg(B,s,s+1),pg.L?.[i]?.hot);links[i]={href,label:t+' on Goodreads',x:X-16,y:y-h,w:W+22,h,draw(){}}}
 pg.L=links;return{x:x+w*.44,y:g-h*n,w,h}}
const bookLinks=(pg,b)=>b>2.2&&pg.L||[];

// ---------- the pages
const PAGES=[
{id:'cover',cover:1,th:()=>cr(P([[96,384],[330,364],[600,378],[860,356],[1290,372]],[[60,V.t+745],[250,V.t+725],[480,V.t+741],[720,V.t+721]]).map(q=>M?q:[q[0],q[1]+V.t]),8),col:C.white,
 draw(b){ctx.drawImage(field(),V.l,V.t,V.r-V.l,V.b-V.t);
  const o={c:C.white,font:HAND};if(M){write('Mike',V.l>-40?48:V.l+48,V.t+400,400,o);write('Jiao',V.l>-40?230:V.l+230,V.t+660,400,o)}else write('Mike Jiao',86,V.t+330,420,o);
  const x=P(800,400),h=P(486,Math.min(600,(1370-V.t-778)/1.03));/* on short phones he stands below the underline */mike(x,P(872,1370),h*(1+.004*sway(b,2)),cyc(WAVE,b+DB*1.0),{turn:.35,face:'joy',shadow:0})}},
{id:'welcome',th(b){const x=P(mix(-80,1230,seg(b,.4,6)),mix(-80,610,seg(b,.4,6)));const n=24,g=G();return[...Array(n)].map((_,i)=>{const u=V.l-60+(x-V.l+60)*i/(n-1);return[u,g+Math.sin(u*.009)*7+Math.sin(u*.023)*3]})},
 text(b){const a=title('Welcome to my corner of the internet.',b/2,{w:P(980,680)});sub('Here are a few pages from my life.',b/2-.6,a)},
 draw(b){const p=this.th(b),t=p[p.length-1],k=seg(b,.4,6),h=P(400,470);const cs=[C.pink,C.yel,C.vio,C.sky,C.org,C.pink,C.yel,C.sky];
  for(let i=0;i<8;i++){const x=P(130,30)+i*P(118,64);if(t[0]>x+20){grass(x-24,G()+4,6,seg(b,1.2+i*.5,1.7+i*.5));flower(x,G()+2,P(70,84)+hash(i)*52,cs[i],E.back(seg(b,1.3+i*.5,1.95+i*.5)),b)}}
  const W=k<1?lp(cyc(WALK,(b+DB)*2),Q.push,0):null;if(k<1){const q=W.slice();q[2]=64;q[3]=92;q[4]=74;q[5]=100;bigPencil(t[0]+4,t[1]-2,h*1.12,.42);mike(t[0]-h*.36,t[1]+3,h,q,{})}
  else{const q=E.out(seg(b,6,6.7));bigPencil(t[0]+h*.02,t[1]+2,h*1.12,mix(.42,.06,q));const w=cyc(WAVE,b+DB),m=lp(Q.push,w,q);m[2]=mix(64,-20,q);mike(t[0]-h*.36,t[1]+3,h,m,{face:b>6?'joy':'smile',turn:mix(.75,.3,q)})}}},
{id:'work',tab:'work',th(b){const g=P(null,1);if(!g){const x0=70,sw=352,y0=705,sh=92,o=[[V.l-60,y0]];for(let s=0;s<4;s++){o.push([x0+s*sw,y0-s*sh],[x0+s*sw,y0-(s+1)*sh],[x0+(s+1)*sw-(s==3?6:0),y0-(s+1)*sh])}return o}
   // on phones each company has a shelf: its words, and its picture standing on the shelf's floor
   const o=[[V.l-60,1375],[760,1375]];for(let s=0;s<4;s++){const y=1185-s*190;o.push([s%2?40:760,y+190],[s%2?40:760,y],[s%2?760:40,y])}return o},
 at(s){return M?{x:40,y:1185-s*190,w:720}:{x:70+s*352,y:705-(s+1)*92,w:352}},
 text(b){const a=title("I make things you've probably used.",b/2,{w:P(900,700),sz:P(118,126)});sub('Consumer and AI product manager',b/2-.6,a,{w:P(700,740),sz:P(48,43)});
  STEPS.forEach((t,s)=>{const q=this.at(s),k=seg(b,s*4+.4,s*4+1.8);if(k<=0)return;if(M){const r=write(t[1],q.x+16,q.y+54,52,{k});write(t[0],q.x+r.w+34,q.y+52,40,{k});write(t[2],q.x+16,q.y+97,40,{k,w:592,lh:1})}
   else{const r=write(t[1],q.x+18,q.y+54,52,{k});write(t[0],q.x+r.w+34,q.y+53,36,{k});write(t[2],q.x+18,q.y+100,38,{k,w:q.w-26,lh:1.06})}})},
 draw(b){const h=P(232,140);for(let s=0;s<4;s++){const q=this.at(s),k=pop(b,s*4+.85);if(k>0){const ix=M?[590,694,684,694][s]:q.x+q.w*(s==3?.36:.52),z=P([74,64,84,78],[38,40,44,52])[s];ctx.save();ctx.translate(ix,q.y-3+P(0,190));ctx.scale(k,k);ICON[s](0,0,z,b);ctx.restore()}}
  // one step a bar: walk across, then hop
  const s=Math.min(3,Math.floor(b/4)),f=b-s*4,q=this.at(s);let x,y,pose,o={};const dir=M&&!(s%2)?-1:1;const a=dir>0?q.x+30:q.x+q.w-30,e=dir>0?q.x+q.w-34:q.x+34,rest=M?730:q.x+q.w*.83;
  if(s==3&&f>2.6){x=rest;y=q.y;pose=cyc(WAVE,b+DB);o={face:'joy',turn:.3}}else if(f<.5&&s){const p=this.at(s-1),px=M?(dir>0?34:766):p.x+p.w-34,k=f/.5;x=mix(px,a,k);y=mix(p.y,q.y,k)-Math.sin(k*Math.PI)*62;pose=Q.r1}else{const k=seg(f,s?.5:-1,s==3?2.6:4);x=mix(s?a:M?V.r+60:V.l-60,s==3?rest:e,k);y=q.y+(s?0:0);pose=cyc(RUN,(b+DB)*4)}
  mike(x,y+2,h,pose,{...o,flip:dir<0&&!(s==3&&f>2.6)})}},
{id:'guangzhou',tab:'home',box:()=>P({x:920,y:44,w:566},{x:116,y:624,w:520}),
 th(b){const q=this.box(),h=q.w*1.408;const T=(u,v)=>[q.x+u*q.w,q.y+v*h];return toFrame(cr([[V.l-60,q.y+h*.915],[q.x-120,q.y+h*.91],T(.2,.905),T(.52,.9),T(.62,.80),T(.60,.6),T(.565,.42),T(.53,.2),T(.50,-.12)],8),frame(q.x+8,q.y+8,q.w-16,h-16,b),E.io(seg(b,9.4,11.6)))},
 text(b){const a=title('I was born in Guangzhou.',b/2,{w:P(720,700)});sub("That's me in the red.",b/2-.6,a)},
 draw(b){const q=this.box(),H=q.w*1.408,k=E.io(seg(b,8.2,10.8)),g=q.y+H*.905,x1=q.x+q.w*.335;
  if(k<1){// the palm grows from the line
   const n=seg(b,.8,3),top=[q.x+q.w*.42,q.y+18],tr=[[.33,0],[.37,.2],[.42,.42],[.455,.62],[.47,.8],[.62,.8],[.575,.62],[.54,.42],[.5,.2],[.47,0]].map(p=>[q.x+p[0]*q.w,q.y+p[1]*H]);fill(tr,C.brown,{k:n});const fr=E.back(seg(b,2.2,3.4));for(let i=0;i<7;i++){const a=-2.95+i*.46,L=(230+hash(i)*60)*fr,x=q.x+q.w*.42,y=q.y+34,s=sway(b,5,i*.13)*12;const tip=[x+Math.cos(a)*L,y+Math.sin(a)*L*.35+L*.42+s],m=[x+Math.cos(a)*L*.55,y+Math.sin(a)*L*.42-14];if(fr>0){fill(cr([[x,y],[m[0],m[1]-16],tip,[m[0]+6,m[1]+30]],5,true),i%2?C.leaf:C.green,{a:.35});line(cr([[x,y],m,tip],6),{c:'#2f6b2c',w:3.4,once:1})}}for(let i=0;i<9;i++)if(n>i/9)line([[q.x+q.w*(.35+i*.013),q.y+H*(.06+i*.08)],[q.x+q.w*(.49+i*.012),q.y+H*(.075+i*.08)]],{c:C.dark,w:3,once:1});
   grass(q.x-20,g+16,40,seg(b,2,4),1.5)}
  if(b<10.8){// toddle, trip, up again, hug
   const h=H*.43;let x,y=g,p,o={};if(b<3.8){const u=seg(b,.4,3.8);x=mix(P(V.l-80,-80),x1-h*P(1.15,.5),u);p=cyc(WALK,(b+DB)*2);p[2]=-70;p[3]=-110;p[4]=80;p[5]=120;o={rot:Math.sin(b*2.6*Math.PI/2)*.11,face:'joy'}}
   else if(b<5.6){x=x1-h*P(1.02,.42);const u=E.out(seg(b,3.8,4.15));p=lp(Q.w1,Q.fall,u);o={face:b<4.9?'wow':'flat',blink:b>4.5&&b<4.7}}
   else if(b<6.4){x=x1-h*P(1.02,.42);p=lp(Q.fall,Q.stand,E.io(seg(b,5.6,6.2)));o={face:'smile'}}else{const u=E.io(seg(b,6.4,7.9));x=mix(x1-h*P(1.02,.42),x1-h*.02,u);p=u<1?cyc(WALK,(b+DB)*2):Q.hug;if(u<1){p[2]=70;p[3]=110;p[4]=90;p[5]=125}else p=Q.hug;o={face:u<1?'joy':'bliss',turn:1}}
   ctx.save();ctx.globalAlpha=1;baby(x,y,h,p,o);ctx.restore();if(b>3.9&&b<4.8)for(let i=0;i<3;i++)star(x+h*(.1+i*.22),y-h*(.55+.1*Math.sin(b*8+i)),13,C.yel,b)}
  if(k>0){photo('baby',q.x,q.y,q.w,k);const i=art.babyreal,z=E.io(seg(b,11,13.5));if(z>0&&i?.naturalWidth){ctx.save();ctx.beginPath();ctx.rect(q.x+9,q.y+9,q.w-18,H-18);ctx.clip();ctx.globalAlpha=z;ctx.drawImage(i,q.x,q.y,q.w,H);ctx.restore();if(z>.5)still(q.x+16,q.y+16,q.w-32,H-32)}}
  // a red butterfly wanders the empty half of the page
  if(b>9){const t=b-9,x=P(V.l+190,570)+P(520,190)*(.5-.5*Math.cos(t*.22)),y=P(620,486)+Math.sin(t*.9)*P(70,24)-Math.min(0,0),w=Math.abs(Math.sin(t*5));for(const s of[-1,1])shape(cr([[x,y],[x+s*34*w,y-30],[x+s*40*w,y+2],[x+s*20*w,y+24]],4,true),C.red,{w:2.6});line([[x,y-12],[x,y+18]],{w:4,once:1})}
  if(b>1&&!M){for(let i=0;i<9;i++){const X=60+i*92;if(b>.6+i*.32)fill(oval(X,g+22+(i%2)*18,11,5,0,TAU,8),C.lil,{a:.5})}}}},
{id:'toronto',th(){const z=P(1,.86),x=P(610,20),y=P(700,1130);const s=placeSky('tor',x,y,z);return[[V.l-60,y+6],[x-30,y+2],...s,[x+890*z,y+2],[V.r+60,y+4]]},
 text(b){title('I grew up in Toronto.',b/2,{w:P(800,700)})},
 draw(b){const z=P(1,.86),x0=P(610,20),y0=P(700,1130),sx=x0+640*z,sy=y0-230*z,k=E.io(seg(b,1,3.5));
  // evening: sun, sky, lake
  const sun=oval(sx,sy,150*z);fill(sun,C.yel,{k:E.io(seg(b,.8,2.4)),a:.8});for(let i=0;i<7;i++){const y=sy-190*z+i*52*z,w=(300+hash(i)*220)*z,x=sx-w*.62+sway(b,30,i*.2)*22;fill(cr([[x,y],[x+w*.3,y-15],[x+w*.7,y-11],[x+w,y+4],[x+w*.6,y+15],[x+w*.2,y+13]],4,true),[C.org,C.pink,C.lil,C.pink,C.org,C.yel,C.org][i],{k:seg(b,1.4+i*.2,2.6+i*.2),a:.3,h:.8,knock:false,gap:20})}
  fill([[x0,y0],...placeSky('tor',x0,y0,z),[x0+860*z,y0]],C.navy,{k:E.io(seg(b,1.6,4)),a:.55});
  for(const[a,z2,h]of[[60,120,150],[225,262,160],[352,392,60],[640,676,135],[728,790,120]])fill([[x0+a*z,y0],[x0+a*z,y0-h*z+3],[x0+z2*z,y0-h*z+3],[x0+z2*z,y0]],C.vio,{k:E.io(seg(b,2.4,4.2)),a:.4,h:.9,gap:18});
  // rail lights on the tower and in the windows
  for(let i=0;i<34;i++){const B=[[8,52,90],[66,114,150],[166,220,215],[268,312,265],[584,634,200],[682,722,240],[736,784,120]][i%7],X=x0+(B[0]+hash(i*2.2)*(B[1]-B[0]-8))*z,Y=y0-(12+hash(i*5.7)*(B[2]-30))*z;if(b>4+hash(i)*9)fill(rect(X,Y,8*z,11*z),C.yel,{a:1,knock:true})}
  if(b>3)dot(x0+413*z,y0-625*z,5+2.5*Math.max(0,sway(b,2)),C.red);
  for(let i=0;i<9;i++){const w=60+hash(i)*150,X=x0-40+((hash(i*3)*900+b*7)%940)*z,Y=y0+18+i*7;line([[X,Y],[X+w*.5,Y-3],[X+w,Y]],{c:i%3?C.sky:C.org,w:5,a:.8*k,once:1})}
  // seasons: snow, blossom, leaves
  const sn=(a,z)=>seg(b,a,a+1)*(1-seg(b,z,z+1.4)),N=P(46,40);for(let i=0;i<N;i++){const X=V.l+((hash(i)*1700+b*(12+hash(i*2)*20))%(V.r-V.l)),q=((hash(i*7)+b*(.05+.04*hash(i*3)))%1),Y=P(330,560)+q*(G()-P(330,560)),w=Math.sin(b*2+i)*12;const a=sn(1,4.6),c=sn(5,8.8),m=seg(b,9.4,11);if(a>hash(i*9))dot(X+w,Y,5.5,'#a8c9ee',.95);if(c>hash(i*9))fill(oval(X+w,Y,8,5,0,TAU,7,b+i),C.pink,{a:.9});if(m>hash(i*9)&&i<P(26,20))maple(X+w*2,Y,14,[C.red,C.org,C.yel][i%3],b*.6+i)}
  // the family walks in; two of them stop, one keeps going and grows up on the way
  const g=G()+P(24,10),hs=P(250,250),px=u=>mix(V.l-150,P(330,170),u),w=E.io(seg(b,.6,5.8)),stop=w>=1,bye=b>10.5,Pq=o=>stop?(bye?cyc(WAVE,b+DB*.9+o):Q.stand):cyc(WALK,(b+DB)*2+o);
  line(flat(g+4,2),{c:C.leaf,w:6});
  person(px(w)-P(70,64),g,hs*1.02,Pq(0),{glasses:1,top:C.leaf,pants:C.brown,id:2,face:bye?'sad':'smile'});person(px(w)+P(30,20),g,hs*.93,Pq(1.2),{hair:'bob',top:C.vio,pants:C.dark,id:3,face:'smile'});
  const u=E.io(seg(b,5.8,13)),x=stop?mix(px(1)+P(130,110),P(1240,630),u):px(w)+P(130,110),age=stop?mix(.18,1,seg(b,6,11.8)):.18,h=mix(.5,1.12,seg(b,6,12))*hs,far=b>13.2;
  mike(x,g,h,far?cyc(WAVE,b+DB):b>5.7&&b<6.2?Q.stand:cyc(WALK,(b+DB)*2),{g:age,cap:age>.36?C.blue:0,hair:age>.36?'short':'tuft',pack:b<13&&age<.98?C.org:0,flip:far,face:far?'joy':'smile'})}},
{id:'nyc',box:()=>P({x:640,y:770,s:.98},{x:0,y:1240,s:.93}),th(){const q=this.box();return[[V.l-60,q.y+4],[q.x-40,q.y],...placeSky('ny',q.x,q.y,q.s),[q.x+900*q.s,q.y],[V.r+60,q.y+4]]},
 text(b){const a=title('I live in New York.',b/2,{w:P(520,520)});sub('Coming up on six years.',b/2-.6,a)},
 draw(b,T){const q=this.box(),s=q.s,X=u=>q.x+u*s,Y=v=>q.y-v*s;
  // dusk behind the buildings
  const dk=E.io(seg(b,3.6,6.4));for(let i=0;i<8;i++){const y=q.y-(60+i*78)*s,w=(900-i*46)*s,x=q.x+i*20*s;fill(cr([[x,y+34*s],[x+w*.2,y-34*s],[x+w*.6,y-40*s],[x+w,y-20*s],[x+w*.96,y+44*s],[x+w*.4,y+46*s]],5,true),[C.org,C.pink,C.pink,C.lil,C.lil,C.vio,C.vio,C.vio][i],{k:clamp(dk*1.9-i*.11),a:.18,h:i>4?.5:.7,knock:false,gap:26})}
  const mo=seg(b,5,7);if(mo>0){const m=[X(488),Y(mix(420,600,E.out(mo)))];shape(oval(m[0],m[1],40*s),'#fbe9a6',{w:3,a:.9})}
  // towers land one beat at a time, each with its own landmark
  const col=[C.navy,'#3b3f94','#31357f'];NYT.forEach((B,i)=>{const r=E.back(seg(b,.8+B[0],1.35+B[0]));if(r>0)fill(B[1].map(v=>[X(v[0]),Y(v[1]*r)]),col[(i+(B[0]>1))%3],{a:.72,at:[X(B[1][0][0]),0]})});
  const lt=k=>seg(b,k,k+.7);
  if(b>1.8){const r=E.back(seg(b,1.8,2.35));fill([[206,60],[240,478],[274,60]].map(v=>[X(v[0]),Y(v[1]*r)]),'#6f86d6',{a:.45,h:.7,knock:false});line([[206,60],[240,478],[274,60]].map(v=>[X(v[0]),Y(v[1]*r)]),{c:C.lil,w:2.6,once:1})}
  if(b>3){// the Chrysler's crown: arches inside arches, with their pointed windows
   for(let i=0;i<4;i++){const w=30-i*6.5,y0=332+i*27,h=60-i*8,A=[...Array(13)].map((_,j)=>{const u=j/12*2-1;return[X(550+u*w),Y(y0+h*(1-u*u))]});line(A,{c:'#dfe3f6',w:3.6,k:lt(3+i*.12),once:1});if(b>6.4+i*.25)for(let j=-2+(i>1);j<=2-(i>1);j++){const u=j/3.1,p=[550+u*w,y0+h*(1-u*u)-13];fill([[p[0]-3.4,p[1]-5],[p[0],p[1]+6],[p[0]+3.4,p[1]-5]].map(v=>[X(v[0]),Y(v[1])]),C.yel,{a:1})}}}
  if(b>4){// the Empire State's long ribs, and its top lit up at night
   for(const d of[-26,-13,0,13,26])line([[X(400+d),Y(244)],[X(400+d),Y(Math.abs(d)>20?362:416)]],{c:'#8d97dc',w:2.4,a:.8*lt(4),once:1});const g=seg(b,6.8,7.6);if(g>0){for(const[w,l,h]of[[37,427,440],[25,456,468],[13,483,496]])fill([[400-w,l],[400-w,h],[400+w,h],[400+w,l]].map(v=>[X(v[0]),Y(v[1]-13)]),[C.red,C.white,C.sky][l<430?0:l<460?1:2],{a:g,h:0});dot(X(400),Y(657),4+2.5*Math.max(0,sway(b,2)),C.red,g)}}
  if(b>2&&b>6)dot(X(240),Y(652),3.5+2*Math.max(0,sway(b,2,.5)),C.red);
  // the river, with the lights in it
  const wk=E.io(seg(b,1,3));for(let i=0;i<16;i++){const u=-20+hash(i*2.3)*900+sway(b,8,i*.13)*10,y=14+(i%6)*P(17,15)+hash(i)*8,w=44+hash(i*5)*90;line([[X(u),q.y+y],[X(u+w*.5),q.y+y-3],[X(u+w),q.y+y]],{c:b>7&&i%3==0?C.yel:i%2?C.sky:C.blue,w:4.4,a:.7*wk,once:1})}
  // first one window. then the rest of the city
  const lit=b-6;for(let i=0;i<150;i++){const B=NYB[i%NYB.length],t=.6+hash(i*1.9)*5.2;if(lit<t)continue;const c=Math.max(1,Math.floor((B[1]-B[0]-6)/16)),r=Math.floor((B[2]-34)/24),x=B[0]+6+Math.floor(hash(i*3.1)*c)*16,y=24+Math.floor(hash(i*7.7)*r)*24,tw=hash(i+Math.floor(b*.5+hash(i)*9))>.12;if(tw&&!(y<96&&x>590))fill(rect(X(x),Y(y),9*s,13*s),i%6==0?C.org:C.yel,{a:1})}
  T();brooklyn(X,Y,E.back(seg(b,.8,1.4)));liberty(X(104),q.y+10*s,P(330,330)*s,b,E.back(seg(b,4.8,5.4)),seg(b,5.55,5.8));
  // the bridge, and Mike on a rooftop
  const g=P(V.b-52,V.b-120),bl=P(V.l-60,V.l-60);const rx=P(500,560),ry=P(742,1190),rr=E.back(seg(b,1,2));
  ctx.save();ctx.translate(0,(1-rr)*400);const W=P(300,300);shape([[rx-W/2,ry],[rx+W/2,ry],[rx+W/2,V.b+40],[rx-W/2,V.b+40]],'#b5563f',{w:4,at:[rx,ry]});shape([[rx-W/2-12,ry-16],[rx+W/2+12,ry-16],[rx+W/2+12,ry+8],[rx-W/2-12,ry+8]],C.cream,{w:3.6});for(let i=0;i<6;i++)shape(rect(rx-W/2+34+(i%3)*88,ry+36+Math.floor(i/3)*96,46,60),i==4||i==0?C.yel:C.navy,{w:3,a:.8});
  // water tower
  const tx=rx-W*.3,ty=ry-16;for(const d of[-34,34,-12,12])line([[tx+d,ty],[tx+d*.8,ty-62]],{w:4});shape([[tx-44,ty-60],[tx+44,ty-60],[tx+40,ty-136],[tx-40,ty-136]],C.brown,{w:3.6});shape([[tx-50,ty-134],[tx,ty-176],[tx+50,ty-134]],C.org,{w:3.6});
  const sit=lp(Q.sit,Q.sit,0);sit[7]=8+14*sway(b,2);sit[9]=6-14*sway(b,2);sit[2]=-26;sit[3]=-8;sit[4]=20;sit[5]=26;sit[1]=mix(180,192,seg(b,5,7));if(b>1.4)mike(rx+W*.24,ry-12,P(250,280),sit,{seat:1,face:b>9?'joy':'smile',shadow:0});ctx.restore()}},
{id:'trips',tab:'trips',th(b){GB=b;const A=trail(Math.min(b,12),globe()),a=A[A.length-1];const o=a&&a.length>1?a:[[globe().x,globe().y],[globe().x+2,globe().y]];if(b<11.6)return o;const t=(b-11.6)*.42+1,O=[...Array(60)].map((_,i)=>orbit(t-3.6*(1-i/59)*seg(b,11.6,16)));return toFrame(o,O,E.io(seg(b,11.6,13)))},
 text(b){const a=title("I've been to 20-something countries so far.",b/2,{w:P(720,714),sz:P(126,120)});this.a=a;const i=Math.floor(b*2);if(b>=.0&&i<24)write(LANDS[i][0],a.x+4,a.y+P(116,110),P(92,100),{c:C.red});if(b>=12){write('I brought home a few souvenirs.',a.x+4,a.y+P(80,80),P(48,51),{k:seg(b,12,13)});write("They're all on my fridge.",a.x+4,a.y+P(140,140),P(48,51),{k:seg(b,14.6,15.6)})}},
 links(b){if(b<12.4||!this.a)return[];const f=fridgeAt(),k=pop(b,16.3),L=[],h=f.w*1.146;ctx.font=`${P(46,46)}px ${NOTE}`;const w=ctx.measureText('Open my fridge').width+P(120,120);L.push({href:'/fridge/',label:'Open my fridge',x:f.x-w/2,y:f.y+h/2+P(26,24),w,h:P(92,92),k,draw:openButton},{href:'/fridge/',label:'My fridge',x:f.x-f.w/2,y:f.y-h/2,w:f.w,h,hide:1});this.L=L;return L},
 draw(b){GB=b;const g=globe(),c=globeC(b),k=E.back(seg(b,0,1));const G2={...g,r:g.r*k};if(k<=0)return;
  shape(oval(g.x,g.y,G2.r,G2.r,0,TAU,54),C.sky,{w:5,a:.42,h:.75});
  ctx.save();trace(oval(g.x,g.y,G2.r-2,G2.r-2,0,TAU,54));ctx.clip();lands(c,G2,p=>{trace(p);knock();if(LOOK){ctx.save();scrib(p,C.leaf,{up:1,slow:1,at:[g.x,g.y]});ctx.restore();trace(p)}const t=LOOK?0:hatch(C.leaf,.55,1,[g.x,g.y],0,1);if(!LOOK)if(t){ctx.fillStyle='#fff';ctx.fill();ctx.fillStyle=t;ctx.fill()}else{ctx.globalAlpha=.55;ctx.fillStyle=C.leaf;ctx.fill();ctx.globalAlpha=1;ctx.fillStyle=tile(C.leaf);ctx.fill()}ctx.strokeStyle=C.dark;ctx.lineWidth=2.6;ctx.lineJoin='round';ctx.stroke()});
  for(let a=-60;a<=60;a+=30){const p=[];for(let l=-90;l<=90;l+=9)p.push(proj(c[0]+l,a,c,G2));line(p,{c:C.white,w:2.4,a:.5,once:1})}ctx.globalAlpha=.22;ctx.fillStyle=hatch(C.navy,0,1,[g.x,g.y],0,1)||tile(C.navy);trace([...oval(g.x,g.y,G2.r*1.02,G2.r*1.02,-1.1,2.4,30),...oval(g.x-G2.r*.26,g.y-G2.r*.2,G2.r*1.02,G2.r*1.02,2.2,-.9,30)]);ctx.fill();ctx.restore();
  if(k>=1){const A=trail(b,g);(b>11.6?A:A.slice(0,-1)).forEach(p=>p.length>1&&line(p,{c:C.red,w:4.5,flat:1,once:1,a:.8}))}
  const n=clamp(Math.floor(b*2)+1,0,24);for(let i=0;i<n;i++){const q=proj(LANDS[i][1],LANDS[i][2],c,G2);if(q[2]){const z=E.back(seg(b,i/2,i/2+.4))*P(1,1)*g.r/P(300,270);dot(q[0],q[1],9*z,C.white);dot(q[0],q[1],6.5*z,C.red)}}
  if(b>12.1){// the fridge drops in, and every place lands on it as a magnet
   const f=fridgeAt(),H=f.w*1.146,hot=this.L?.some(l=>l.hot),u=E.bounce(seg(b,12.1,13.39)),y=mix(V.t-H,f.y,u),a=b<13.6?0:hot?Math.sin(b*TAU)*.018:Math.max(0,sway(b,8,.25)-.8)*Math.sin(b*9)*.09,s=hot?1.03:1;ctx.save();ctx.translate(f.x,y+H/2);ctx.rotate(a);ctx.scale(s,s);for(const d of[-1,1])shape(rect(d*f.w*.36-16,-4,32,16),C.dark,{w:3});photo('fridge',-f.w/2,-H,f.w,1);ctx.restore();
   for(let i=0;i<24;i++){const t=12.57+i*.125,v=E.io(seg(b,t,t+1));if(v<=0||b>17.4)continue;const p=proj(LANDS[i][1],LANDS[i][2],c,g),X=mix(p[0],f.x+(hash(i)-.5)*f.w*.8,v),Y=mix(p[1],f.y+(hash(i+40)-.35)*H*.72,v)-Math.sin(v*Math.PI)*P(170,120),z=v<1?1:Math.max(0,1.5*(1-seg(b,t+1,t+1.5)));dot(X,Y,12*z,C.white);dot(X,Y,9*z,C.red)}}
  // tallies
  const tx=this.a?this.a.x:60,ty=P(750,V.b-200),w=P(24,21),h=P(78,66);for(let i=0;i<n;i++){const f=Math.floor(i/5),r=i%5,X=tx+8+f*w*P(6.4,6.6),z=seg(b,i/2,i/2+.4);r<4?line([[X+r*w,ty],[X+r*w+3,ty+h*z]],{c:C.ink,w:7,once:1,s:i}):line([[X-w*.7,ty+h*.86],[X-w*.7+w*4.5*z,ty+h*(.86-.74*z)]],{c:C.ink,w:7,once:1})}},
 over(b){// the plane sits on the end of the line, then keeps circling
  const g=globe();let x,y,a;if(b<11.6){const p=this.th(b),t=p[p.length-1],c=globeC(b),q=tripPos(b+.12),u=proj(q[0],q[1],c,{...g,r:g.r*1.02});x=t[0];y=t[1]-14;a=Math.atan2(u[1]-t[1],u[0]-t[0]);if(Math.hypot(u[0]-t[0],u[1]-t[1])<1)a=0}else{const p=this.th(b),t=p[p.length-1],u=p[p.length-3];x=t[0];y=t[1];a=Math.atan2(t[1]-u[1],t[0]-u[0])}
  const s=P(30,32),f=Math.cos(a)<0;ctx.save();ctx.translate(x,y);ctx.rotate(a);if(f)ctx.scale(1,-1);shape(cr([[-1.3,-.18],[.7,-.24],[1.35,.02],[.7,.24],[-1.2,.16]].map(q=>[q[0]*s,q[1]*s]),4,true),C.white,{w:3,a:.9});shape([[-.1,.05],[-.72,.95],[-.42,.95],[.42,.05]].map(q=>[q[0]*s,q[1]*s]),C.red,{w:3});shape([[-1.15,-.1],[-1.5,-.72],[-1.2,-.72],[-.75,-.12]].map(q=>[q[0]*s,q[1]*s]),C.red,{w:3});ctx.restore()}},
{id:'ski',th(){return M?cr([[-60,690],[180,900],[360,1010],[455,985],[470,1100],[600,1230],[860,1330]],8):cr([[V.l-60,360],[240,520],[520,690],[690,745],[800,700],[820,820],[1020,880],[V.r+60,930]],8)},
 path(u){const p=M?[[-60,690],[180,900],[360,1010],[455,985]]:[[V.l-60,360],[240,520],[520,690],[690,745],[800,700]];const q=resample(cr(p,8),40),i=clamp(u)*38,j=Math.floor(i),f=i-j;return[mix(q[j][0],q[j+1][0],f),mix(q[j][1],q[j+1][1],f),Math.atan2(q[j+1][1]-q[j][1],q[j+1][0]-q[j][0])]},
 text(b){const a=title('I love a good adventure.',b/2,{w:P(640,700)});sub('When in doubt, full send.',b/2-.6,a)},
 draw(b,T){// the alps
  const mt=(p,c,k)=>{if(k<=0)return;const y0=P(V.b+60,V.b+60);fill([...p,[p[p.length-1][0],y0],[p[0][0],y0]],c,{k,a:.22,h:.62});line(p,{c:C.navy,w:4.5,k:k*1.4})};
  const k=E.io(seg(b,.2,2.4));mt(P([[560,900],[760,520],[850,600],[1010,250],[1090,380],[1160,300],[1320,560],[1420,430],[1700,820]],[[-40,1100],[90,860],[190,960],[380,640],[470,770],[560,690],[700,930],[860,800]]),C.lil,k);
  if(k>.35)for(const p of P([[[1010,250],[960,375],[1000,350],[1030,400],[1062,356],[1090,380]],[[1160,300],[1130,376],[1170,360],[1205,400],[1222,380]],[[1420,430],[1385,490],[1424,480],[1462,520]]],[[[380,640],[336,720],[376,706],[404,744],[440,722]],[[560,690],[532,752],[566,744],[600,775]]])){fill([...p,p[0]],C.white,{k:1,a:k,h:k});line(p.slice(0,2),{c:C.navy,w:4.5,a:k});line([p[0],p[p.length-1]],{c:C.navy,w:4.5,a:k})}
  if(b>1)for(let i=0;i<7;i++){const x=P(60+i*96,20+i*50),y=P(560+i*46,890+i*34)+30,s=P(1,.8)*(36+hash(i)*22),z=E.back(seg(b,1+i*.12,1.7+i*.12))*s;if(z>0&&(i<6))shape([[x,y-z*1.9],[x-z*.6,y],[x+z*.6,y]],C.green,{w:3})}
  for(let i=0;i<34;i++){const q=(hash(i*7)+b*.05)%1;dot(V.l+(hash(i)*(V.r-V.l)+b*18)%(V.r-V.l),V.t+P(120,430)+q*(V.b-V.t-P(120,430)),4.5,'#a8c9ee',.9*k)}
  T();const X=P(1150,440),Y=P(470,930),kp=E.io(seg(b,7,9)),h=P(190,190);
  if(b<5){const u=E.in(seg(b,-.4,5))*.55+seg(b,0,5)*.45,p=this.path(u);const q=Q.tuck.slice();ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(p[2]);ski(h);person(0,-6,h,q,{...ME,goggles:1,shadow:0});ctx.restore();for(let i=0;i<6;i++)puff(p[0]-30-i*22-hash(i)*10,p[1]-Math.sin(i+b*9)*12-10-(i*5),(7+i*3.4),C.white,{lc:C.sky,w:2.6})}
  else if(kp<1){// off the lip; the page holds its breath
   const u=seg(b,5,7.4),p=this.path(1),z=mix(1,2.7,E.out(u)),x=mix(p[0],X,E.out(u)),y=mix(p[1],Y+190,E.out(u))-Math.sin(u*Math.PI)*60;ctx.save();ctx.globalAlpha=1;ctx.translate(x,y-h*z*.5);ctx.rotate(mix(-.4,-TAU+.12,E.io(seg(b,5,7))));ctx.translate(0,h*z*.5);const st=lp(Q.tuck,Q.star,E.io(seg(b,5,6)));ski(h*z);person(0,0,h*z,st,{...ME,goggles:1,shadow:0,face:'joy',turn:.3});ctx.restore()}
  if(kp>0){const w=P(610,690),x=X-w/2,y=Y-w*.62+sway(b,8)*7;photo('ski',x,y,w,kp);if(kp>=1)still(x+w*.53,y+w*.2,w*.18,w*.19)}
  if(b>7&&b<9.4)for(let i=0;i<16;i++){const a=hash(i)*TAU,r=E.out(seg(b,7,9))*P(420,380)*(0.6+.5*hash(i*3));star(X+Math.cos(a)*r,Y+Math.sin(a)*r*.8,15*(1-seg(b,8,9.4)),[C.yel,C.sky,C.red][i%3],b+i)}}},
{id:'run',tab:'fun',th(b){const g=G(),br=E.out(seg(b,12,14)),x=P(1010,470),y=g-P(230,240);if(b<9)return flat(g+6,2);const k=seg(b,9,10.5),tx=mix(V.r+300,x+90,seg(b,9,12));// the ground line lifts and becomes the finish tape
   if(b<12)return[...Array(24)].map((_,i)=>{const u=i/23;const a=[V.l-60+(V.r-V.l+120)*u,g+6],c=[tx-26+52*u*(1),y+30*Math.sin(u*Math.PI)-u*70+30];return[mix(a[0],c[0],E.io(k)),mix(a[1],c[1],E.io(k))]});
   const r=P([[640,560],[560,470],[660,410],[760,500],[640,640],[860,690],[1100,640],[1420,730],[V.r+60,610]],[[60,820],[180,740],[330,810],[250,900],[120,960],[400,1010],[620,900],[860,980]]);const c=cr(r,6);return c.map((q,i)=>{const a=[x-26+52*i/c.length,y];return[mix(a[0],q[0]+Math.sin(b*.8+i*.3)*8,br),mix(a[1],q[1]+Math.sin(b+i*.35)*11,br)]})},
 text(b){const a=title('I love to run.',b/2,{w:P(700,700)});const c=sub('Ran the 2026 Chicago Marathon in under 3 hours.',b/2-.6,a,{w:P(560,680)});
  const s=Math.floor(Math.min(1,b/12)*10797),t=`${s/3600|0}:${String((s/60|0)%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;const z=b>12?1+.08*(1-seg(b,12,12.8)):1;write(t,P(a.x,a.x),P(690,V.t+590),P(250,260)*z,{font:HAND,c:b>=12?C.red:C.ink})},
 draw(b,T){const g=G(),sp=b*P(230,210),out=E.io(seg(b,12.2,14.4)),x=P(1010,470),W=V.r-V.l+400;
  if(out<1){ctx.save();
   // chicago goes by
   for(let i=0;i<13;i++){let h;const X=V.l-200+(((i*190-sp*.28)%W)+W)%W;h=P(170,250)+hash(i)*P(210,260),w=88+hash(i*3)*50,y=g-P(8,8);if(!M){const z=E.io(seg(X,650,800));if(z<=.02)continue;h*=z}fill(rect(X,y-h,w,h),[C.lil,C.sky,C.mint,C.cream][i%4],{a:.25,h:.7,at:[X,0]});line([[X,y],[X,y-h],[X+w,y-h],[X+w,y]],{c:C.navy,w:3,a:.6,once:1});if(i%4==1){line([[X+w*.3,y-h],[X+w*.3,y-h-60]],{c:C.navy,w:4,once:1});line([[X+w*.7,y-h],[X+w*.7,y-h-60]],{c:C.navy,w:4,once:1})}}
   // people cheering
   for(let i=0;i<17;i++){const X=V.l-200+(((i*122-sp*.62)%W)+W)%W,j=beatHop(b+hash(i),16),s=P(E.back(seg(X,680,790)),1.05);if(s<.05)continue;shape(cr([[X-24*s,g+4],[X-26*s,g-52*s-j],[X+26*s,g-52*s-j],[X+24*s,g+4]],4),[C.org,C.vio,C.yel,C.green,C.pink,C.sky][i%6],{w:3});shape(oval(X,g-76*s-j,21*s,22*s,0,TAU,14),[C.skin,C.brown,C.cream][i%3],{w:3});line([[X-22*s,g-50*s-j],[X-36*s,g-96*s-j*1.6]],{w:7,c:[C.skin,C.brown,C.cream][i%3]});line([[X+22*s,g-50*s-j],[X+38*s,g-100*s-j*1.6]],{w:7,c:[C.skin,C.brown,C.cream][i%3]})}
   for(let i=0;i<9;i++){const X=V.l-200+(((i*230-sp)%W)+W)%W;line([[X,g+44],[X+90,g+44]],{c:C.grey,w:5,once:1})}
   if(b>9){for(const d of[0]){const tx=mix(V.r+300,x+90,seg(b,9,12))-Math.max(0,b-12)*220;line([[tx-30,g+30],[tx-30,g-P(520,520)]],{w:9,c:C.dark});line([[tx+40,g],[tx+40,g-P(560,560)]],{w:9,c:C.dark});shape([[tx-46,g-P(530,530)],[tx+58,g-P(575,575)],[tx+58,g-P(490,490)],[tx-46,g-P(440,440)]],C.yel,{w:4})}}
   if(out<.7){const h=P(430,470),f=b*3.2;const rp=cyc(RUN,f),v=E.out(seg(b,11.6,12.1));if(b>9)T();rp[2]=mix(rp[2],-148,v);rp[3]=mix(rp[3],-164,v);rp[4]=mix(rp[4],146,v);rp[5]=mix(rp[5],166,v);if(b<=9)T();mike(x,g+14,h,rp,{lift:Math.abs(Math.sin(f*Math.PI/2))*h*.045,face:b<4?'smile':b<9?'effort':'joy',top:'#2b46b8',pants:C.navy,shoe:C.org});for(let i=0;i<3;i++)line([[x-h*.42-i*16,g-h*(.25+i*.2)],[x-h*.75-i*20,g-h*(.25+i*.2)]],{c:C.grey,w:4,a:.6,once:1})}
   ctx.restore()}
  if(out>0){const c=P([700,150,1700,960],[0,560,900,1600]);ctx.save();ctx.globalCompositeOperation='destination-out';const z=zig(c,11);ctx.lineWidth=z.w*1.7;ctx.lineJoin='round';trace(cut(z.p,clamp(out*1.3)),false);ctx.stroke();ctx.beginPath();if(out>=1){ctx.fillRect(V.l-60,V.t+P(1200,1200)*0+P(720,640),V.r-V.l+120,900)}ctx.restore()}
  if(out>=.7)T();if(out>0){const w=P(800,860);photo('race',P(720,-20),P(V.b-w*.822+4,V.b-w*.822-P(0,60)),w,out);for(let i=0;i<P(38,34);i++){const q=(hash(i*3)+b*(.05+.03*hash(i)))%1,X=V.l+hash(i*7)*(V.r-V.l)+Math.sin(b+i)*22,Y=V.t+P(0,330)+q*(V.b-V.t);if(!M&&X<700&&Y<P(720,0))continue;ctx.save();ctx.translate(X,Y);ctx.rotate(b*1.4+i);fill(rect(-10,-5,20,10),[C.red,C.yel,C.sky,C.green,C.pink][i%5],{a:.95});ctx.restore()}}}},
{id:'dance',th(b){const y=P(818,1310),a=P(20,18);return[...Array(60)].map((_,i)=>{const u=i/59,x=V.l-60+(V.r-V.l+120)*u;return[x,y+Math.sin(u*14-b*Math.PI*.5)*a*(1+.5*sway(b,1))]})},
 text(b){const a=title('I love learning to dance.',b/2,{w:P(720,700)});sub('Mostly hip hop, some contemporary.',b/2-.6,a)},
 draw(b,T){const g=P(792,1280),c=['d1','d2','d3','d4'],k=E.io(seg(b,15.8,18.4)),h=P(390,360),sn=4;
  const beat=b+DB-1,mv=q=>cyc(c,q,3);const late=b<12;const X=k>0?P([170,520,480],[90,300,300]):P([500,850,1210],[140,400,665]);
  // notes drift up from the floor
  for(let i=0;i<9;i++){const p=(b*.14+i/9)%1,x=P(V.l+90+i*185,30+i*92),y=g-20-p*P(330,420);if(!M&&x<760&&y<420)continue;const s=P(15,17),cc=[C.pink,C.vio,C.yel,C.sky,C.org][i%5];ctx.save();ctx.translate(x+Math.sin(b*2+i)*14,y);ctx.globalAlpha=1;fill(oval(0,0,s,s*.74,0,TAU,12,-.35),cc,{a:Math.min(1,2-2*p),h:Math.min(1,2-2*p)});line([[s*.86,0],[s*.86,-s*3.2],[s*1.9,-s*2.5]],{c:cc,w:4.5,a:Math.min(1,2-2*p),once:1});ctx.restore()}
  const fr=(x,q,o)=>person(x,g,h*(k>0?mix(1,.8,k):1),q,{lift:beatHop(b,9),shoe:'#ffffff',face:'joy',turn:.35,...o});
  const Xa=P(mix(500,190,k),mix(140,110,k)),Xb=P(mix(1210,500,k),mix(665,300,k));fr(Xa,mv(beat),{hair:'bun',top:C.vio,pants:C.dark,id:7});if(!M||k<.6)fr(Xb,mv(beat),{top:C.yel,pants:C.brown,hair:'bob',id:8});
  if(k<.75){const lost=late&&(beat%4)>3.2,q=late?(lost?Q.shrug:mv(beat-.75)):mv(beat),x=P(850,400);const pk=1+.12*E.back(seg(b,12,12.5));mike(x,g+6,h*1.08*pk,q,{lift:beatHop(b-(late?.4:0),late?4:18),turn:.35,face:late?(lost?'wow':'flat'):'joy'});if(late&&beat>2)for(let i=0;i<2;i++)line(cr([[x+h*.25+i*18,g-h*(1.0)],[x+h*.29+i*18,g-h*.93],[x+h*.25+i*18,g-h*.89]],4),{c:C.sky,w:5,a:.5+.5*sway(b,1,i*.3),once:1});if(b>=12&&b<14)for(let i=0;i<12;i++){const a=i/12*TAU,r=h*(.35+.6*E.out(seg(b,12,13.4)));line([[x+Math.cos(a)*r,g-h*.6+Math.sin(a)*r],[x+Math.cos(a)*(r+34),g-h*.6+Math.sin(a)*(r+34)]],{c:C.yel,w:8,a:1-seg(b,12.8,14),once:1})}}
  T();if(k>0){const w=P(620,640),s=1+.006*sway(b,1);ctx.save();ctx.translate(P(1180,460),V.b);ctx.rotate(.012*sway(b,2));ctx.scale(1,s);photo('dance',-w/2,-P(840,860)+P(0,-60),w,k);ctx.restore()}}},
{id:'cook1',box:()=>P({x:690,y:176,w:800},{x:-20,y:600,w:840}),th(b){const q=this.box();return toFrame(oval(q.x+q.w*.5,q.y+q.w*.52,q.w*.545,q.w*.375,Math.PI,-Math.PI,48),frame(q.x+10,q.y+q.w*.02+10,q.w-20,Math.min(q.w-20,V.b-q.y+40),b),E.io(seg(b,5.6,7.6)))},
 text(b){const a=title('I love to cook.',b/2,{w:P(700,700)});sub('Mostly what I ate as a kid, like dumplings...',b/2-.6,a,{w:P(520,660)})},
 draw(b){const q=this.box(),w=q.w,k=E.io(seg(b,4.4,7)),g=q.y+w*.2;
  // Mike pops up behind the tray
  const up=E.back(seg(b,.6,1.4)),mx=q.x+w*P(.3,.62),mh=P(400,430),pk=Q.wide2.slice();pk[2]=-96+10*sway(b,2);pk[3]=-150+24*sway(b,1);pk[4]=96-10*sway(b,2);pk[5]=150+24*sway(b,1);
  if(up>0){ctx.save();ctx.beginPath();ctx.rect(q.x-300,q.y-600,w+700,w*.2+620);ctx.clip();mike(mx,g+mh*.62-(w*.18)*E.io(seg(b,4.4,6))+(1-up)*mh*.6+(b>1.4?sway(b,2)*4:0),mh,pk,{turn:.2,face:'joy',shadow:0});ctx.restore()}
  if(k<1){fill(oval(q.x+w*.5,q.y+w*.52,w*.53,w*.36,0,TAU,40),C.grey,{k:seg(b,.8,2),a:.2,h:.6});fill(oval(q.x+w*.5,q.y+w*.52,w*.45,w*.29,0,TAU,40),C.white,{k:seg(b,1,2.2),a:.9})}
  if(k<1)[[.12,.42],[.36,.33],[.56,.45],[.8,.39],[.33,.55],[.7,.55],[.46,.73],[.74,.74]].forEach((p,i)=>{const t=1+i*.5,u=seg(b,t,t+.5);if(u<=0)return;const x=q.x+p[0]*w,y=q.y+p[1]*w-(1-E.in(u))*600,s=u>=1?Math.max(0,.34*(1-seg(b,t+.5,t+.95))*Math.cos((b-t-.5)*12)):-.12;bun(x,y,w*.112,s,b,i)});
  if(k>0)photo('buns',q.x,q.y+w*.02,w,k);steam(q.x+w*.52,q.y+w*.42,P(230,250),b*.5,seg(b,2,4))}},
{id:'cook2',same:1,box:()=>P({x:640,y:300,w:900},{x:-40,y:760,w:880}),th(b){const q=this.box();if(b<9)return strand(b,0,1,this);const c=[q.x+q.w*.42,q.y+q.w*.36],k=E.io(seg(b,9.4,11));const A=strand(Math.min(b,10),0,1,this),B=[...Array(80)].map((_,i)=>{const t=i/79;return[c[0]+Math.cos(t*TAU*4.2)*q.w*(.05+.17*t),c[1]+Math.sin(t*TAU*4.2)*q.w*(.03+.11*t)]});if(b>11)return B;return resample(A,80).map((p,i)=>[mix(p[0],B[i][0],k),mix(p[1],B[i][1],k)-Math.sin(k*Math.PI)*190])},thA(b){return 1-seg(b,10.6,11.6)},
 text(b){const a=title('I love to cook.',9,{w:P(700,700)});sub("...and noodles. Plus new dishes I've discovered since.",b/2-.4,a,{w:P(520,660)})},
 // the arms open and close every bar; the noodles hang from wherever that puts the hands
 man:()=>({x:P(1080,400),h:P(640,680),y:P(930,1390)}),
 pose(b){const st=E.io(b%2<1?b%2:2-b%2),o=E.out(Math.abs(Math.sin(Math.min(b,9)*Math.PI/2))),p=Q.wide.slice();const u=mix(48,86,o),f=mix(96,98,o);p[2]=-u;p[3]=-f;p[4]=u;p[5]=f;return b<9?p:lp(p,Q.up,E.out(seg(b,9,10)))},
 hands(b){const{x,h,y}=this.man(),p=this.pose(b),T=.12,ar=.152*h,lg=.205*h,ts=.265*h,sw=h*mix(.075,.035,T),leg=(a,c)=>D2(a,lg)[1]+D2(c,lg)[1],hy=y-Math.max(leg(p[6],p[7]),leg(p[8],p[9]))-h*.03,sh=add([x,hy],D2(p[0],ts*.87)),f=(d,a,c)=>add(add(add(sh,[d*sw,0]),D2(a,ar)),D2(c,ar+h*.02));const l=f(-1,p[2],p[3]),r=f(1,p[4],p[5]);return{x,y:(l[1]+r[1])/2,l,r,st:E.out(Math.abs(Math.sin(Math.min(b,9)*Math.PI/2)))}},
 draw(b){const q=this.box(),k=E.io(seg(b,9.8,11.8)),H=this.hands(b),{h,y:gy}=this.man();
  const p=b<10?this.pose(b):lp(Q.up,Q.up,0);if(b>11){p[2]=-26;p[3]=20;p[4]=mix(100,112,.5+.5*sway(b,2));p[5]=150+16*sway(b,1)}
  const r=mike(H.x,gy+(b>10?P(-250,-260)*E.io(seg(b,10,11)):0),h,p,{turn:.12,face:b<9?(H.st>.8?'effort':'smile'):'joy',shadow:0});
  for(let i=0;i<7;i++){const t=b*.7+i;if(b<9)dot(H.x+Math.sin(i*2.1)*P(330,300),H.y+P(160,170)+((t*60)%240),3.4,C.cream,.9)}
  if(k>0){photo('noodles',q.x,q.y,q.w,k);steam(q.x+q.w*.42,q.y+q.w*.22,P(230,250),b*.5,seg(b,11,12.5))}
  const n=2**clamp(Math.floor(b/2),0,4);if(b<10)for(let i=1;i<n;i++)line(strand(b,i,n,this),{c:i%3?C.yel:C.cream,w:n>8?6:8,once:1,flat:1,s:i})},
 // fists close over the ends
 over(b){if(b>=10)return;const H=this.hands(b),{h}=this.man(),n=2**clamp(Math.floor(b/2),0,4);for(const[p,d]of[[H.l,-1],[H.r,1]]){for(let i=0;i<Math.min(5,n+1);i++)line(cr([[p[0],p[1]],[p[0]+d*(10+i*5),p[1]+22],[p[0]+d*(4+i*7),p[1]+50+i*7+Math.sin(b*4+i)*5]],5),{c:i%3?C.yel:C.cream,w:6,once:1});shape(oval(p[0],p[1],h*.038,h*.036,0,TAU,14),C.skin,{w:h*.0115,at:p});for(const q of[-.35,.05,.45])line([[p[0]+q*h*.034,p[1]-h*.03],[p[0]+q*h*.034,p[1]-h*.004]],{w:h*.007,once:1})}}},
{id:'supper',box:table,th(){const q=table(),h=q.w*.896;return cr([...oval(q.x+q.w*.5,q.y+h*.5,q.w*.53,h*.535,-1.2,5.1,26)],3)},
 text(b){const a=title('I love to host friends.',b/2,{w:P(560,700)});sub('Sometimes it turns into a supper club.',b/2-.6,a,{w:P(480,660)})},
 draw(b){const q=table(),h=q.w*.896,k=E.io(seg(b,1.6,4.6));if(k<1){fill(oval(q.x+q.w*.5,q.y+h*.5,q.w*.52,h*.525,0,TAU,40),C.org,{k:seg(b,.5,2),a:.2,h:.55});[[.66,.18,.17],[.36,.34,.12],[.3,.55,.13],[.9,.23,.13],[.87,.48,.15],[.33,.86,.13],[.75,.83,.15],[.52,.88,.17]].forEach((p,i)=>{const z=E.back(seg(b,.75+i*.25,1.2+i*.25))*p[2]*q.w;if(z>0){shape(oval(q.x+p[0]*q.w,q.y+p[1]*h,z,z*.95),C.white,{w:4});line(oval(q.x+p[0]*q.w,q.y+p[1]*h,z*.72,z*.68),{c:C.sky,w:3,once:1})}})}
  if(k>0)photo('supper',q.x,q.y,q.w,k);
  // hands come in from every side
  const c=[q.x+q.w*.55,q.y+h*.5];[[-.06,.30,C.vio,.36,.36],[1.05,.10,C.yel,.80,.22],[1.06,.72,C.leaf,.82,.60],[.16,1.08,C.sky,.34,.80],[.78,1.08,C.pink,.70,.78]].forEach((p,i)=>{if(M&&i==3)return;const t=E.back(seg(b,2.7+i*.5,3.4+i*.5)),r=t*(.84+.16*Math.max(0,sway(b,4,i*.23)));if(t<=0)return;const A=[q.x+p[0]*q.w,q.y+p[1]*h],B=[q.x+p[3]*q.w,q.y+p[4]*h],e=[mix(A[0],B[0],r*.62),mix(A[1],B[1],r*.62)],f=[mix(A[0],B[0],r),mix(A[1],B[1],r)],an=Math.atan2(B[1]-A[1],B[0]-A[0]);for(const d of[-6,7])line([[e[0]-Math.sin(an)*d,e[1]+Math.cos(an)*d],[f[0]-Math.sin(an)*d*(.4+.5*Math.abs(sway(b,2,i*.2))),f[1]+Math.cos(an)*d*(.4+.5*Math.abs(sway(b,2,i*.2)))]],{c:C.brown,w:7});const s=[mix(A[0],e[0],.8),mix(A[1],e[1],.8)];tube(A,[(A[0]+s[0])/2,(A[1]+s[1])/2],s,66,58,46,p[2],{w:4});shape(oval(e[0],e[1],30,25,0,TAU,16,an),[C.skin,C.brown,C.cream][i%3],{w:4})});
  // and at the side, a toast
  if(!M){const g=G()+6,cl=E.io(seg(b,5.2,6)),tp=(o,x)=>{const p=lp(Q.stand,Q.toast,cl);p[5]+=6*sway(b,2,o);return p};const x=300;const h2=person(x+150,g,330,tp(.2),{flip:1,hair:'bob',top:C.leaf,pants:C.dark,face:b>6?'joy':'smile',id:4});const h1=mike(x-110,g,340,tp(0),{face:b>6?'joy':'smile'});if(cl>.6){for(const[X,Y0,cc]of[[x-110+h1.front[0],g+h1.front[1],C.red],[x+150-h2.front[0],g+h2.front[1],C.yel]]){const Y=Y0-16;shape([[X-14,Y-34],[X+14,Y-34],[X+9,Y],[X-9,Y]],cc,{w:3.4,a:.4});line([[X,Y],[X,Y+20]],{w:4})}if(b>6&&b<8)for(let i=0;i<7;i++){const a=-Math.PI*(i/6),r=30+60*E.out(seg(b,6,7));line([[x+18+Math.cos(a)*r,g-400+Math.sin(a)*r],[x+18+Math.cos(a)*(r+22),g-400+Math.sin(a)*(r+22)]],{c:C.yel,w:7,a:1-seg(b,6.8,8),once:1})}}}}},
{id:'lost',links(b){return bookLinks(this,b)},th(b){// the line flies out of the book as something with wings
   const s=P(1,.92),o=[],t=b*.42,cx=P(1150,420),cy=P(235,690),k=E.out(seg(b,2.4,5)),st=[P(1120,390),P(480,960)];for(let i=0;i<70;i++){const u=t-i*.024,x=cx+Math.cos(u*1.3)*P(300,270)+Math.sin(u*2.9)*30,y=cy+Math.sin(u*2.1)*P(105,100)+Math.cos(u*3.1)*16;o.push([mix(st[0]+i*.8,x,clamp(k*1.6-i*.008)),mix(st[1]-i*.6,y,clamp(k*1.6-i*.008))])}return o},w:30,taper:t=>(1-t)*(.55+.9*Math.sin(Math.min(1,t*2.2)*Math.PI*.5))+.06,
 text(b){title('I love books that make me forget to eat and sleep.',b/2,{w:P(690,700),sz:P(112,122)})},
 draw(b){const g=G();line(flat(g+4),{c:C.dark,w:5});const day=b*.5;// sun, moon, sun, moon
  const cx=P(1130,400),cy=P(640,1010),R=P(480,360);if(b>2){for(const m of[0,1]){const a=Math.PI+((day*.5+m)%2)*Math.PI*.98;if(a>TAU)continue;const x=cx+Math.cos(a)*R*P(1,.95),y=cy+Math.sin(a)*R*P(1.06,1.15);if(!M&&x<760&&y<430)continue;if(m){shape(oval(x,y,42),'#fbe9a6',{w:3.4,a:.9});fill(oval(x+20,y-8,32),PAPER,{a:1,h:0});}else{shape(oval(x,y,44),C.yel,{w:3.4,a:.9});for(let i=0;i<9;i++){const q=i/9*TAU+b*.2;line([[x+Math.cos(q)*56,y+Math.sin(q)*56],[x+Math.cos(q)*76,y+Math.sin(q)*76]],{c:C.org,w:6,once:1})}}}}
  for(let i=0;i<14;i++)if(b>3+i*.2&&hash(i+Math.floor(b*.7))>.25){const x=P(860+hash(i)*620,40+hash(i)*720),y=P(70+hash(i*3)*330,520+hash(i*3)*300);star(x,y,7+hash(i*5)*6,C.yel,i)}
  const s=stack(this,b);
  if(b>1.6)reader(s.x+P(-30,-20),s.y-(1-E.bounce(seg(b,1.71,2.51)))*300,P(330,330),b,{face:b>6?'wow':'smile'});
  // dinner, going cold
  const bx=P(1390,664),by=s.y;if(b>2){const z=E.back(seg(b,2,2.6));ctx.save();ctx.translate(bx,by);ctx.scale(z,z);shape(cr([[-58,-52],[-40,-10],[-16,0],[16,0],[40,-10],[58,-52]],4),C.blue,{w:4});for(let i=0;i<4;i++)line(cr([[-46+i*22,-52],[-36+i*22,-70],[-22+i*20,-52]],4),{c:C.yel,w:7,once:1});line([[14,-56],[70,-120]],{c:C.brown,w:6});line([[24,-56],[84,-112]],{c:C.brown,w:6});ctx.restore();steam(bx-10,by-70,100,b*.5,1-seg(b,5,8))}},
 over(b){const p=this.th(b),k=seg(b,2.6,4);if(k<=0)return;const h=p[0],n=p[5],a=Math.atan2(h[1]-n[1],h[0]-n[0]),f=Math.sin((b+DB)*Math.PI),s=P(60,56)*k;for(let i=8;i<58;i+=4){const q=p[i],r=p[i+1],dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1,z=16*(1-i/70)*k*(dx>0?-1:1);line([q,[q[0]-dy/l*-z*1.5-dx/l*6,q[1]+dx/l*z*1.5]],{c:C.org,w:7,once:1})}// spikes, wings, head
  const w=p[20],wa=Math.atan2(p[14][1]-p[26][1],p[14][0]-p[26][0]);for(const d of[1,.7]){ctx.save();ctx.translate(w[0]+(d<1?14:0),w[1]);ctx.rotate(wa);if(Math.cos(wa)<0)ctx.scale(1,-1);const L=-(1.2+f*1.3)*s*1.5*d;shape(cr([[s*.5,0],[s*.1,L*.8],[-s*1.1,L*1.25]],5).concat(cr([[-s*1.1,L*1.25],[-s*.9,L*.7],[-s*1.7,L*.62],[-s*1.15,L*.3],[-s*1.3,0]],4)),d<1?C.org:C.red,{w:4,a:.45});ctx.restore()}
  ctx.save();ctx.translate(h[0],h[1]);ctx.rotate(a);if(Math.cos(a)<0)ctx.scale(1,-1);shape(cr([[-.5,-.35],[.1,-.55],[.7,-.3],[1.4,-.12],[1.35,.18],[.6,.3],[-.4,.35]].map(q=>[q[0]*s,q[1]*s]),4,true),C.red,{w:4,a:.7});line(cr([[-.1*s,-.45*s],[-.6*s,-.95*s],[-1.1*s,-.95*s]],4),{w:7,c:C.dark});dot(.38*s,-.2*s,5,C.white);dot(.42*s,-.2*s,3,C.dark);ctx.restore()}},
{id:'live',links(b){return bookLinks(this,b)},th(b){const x=P(1270,400),y=P(262,735),s=P(1,.8),k=1+.01*sway(b,4);return cr([[-92,-92],[-70,-160],[0,-196],[84,-160],[96,-78],[44,-12],[4,40],[0,104]].map(p=>[x+p[0]*s*k,y+p[1]*s*k]),8)},
 text(b){title('I love books that make me question how I want to live.',b/2,{w:P(800,700),sz:P(112,122)})},
 draw(b){const g=G();line(flat(g+4),{c:C.dark,w:5});const x=P(1270,400),y=P(262,735),s=P(1,.8);
  // a quiet sky, drawn as a constellation
  const p=this.th(b);[0,10,20,30,40,49,56].forEach((i,n)=>{const z=E.back(seg(b,2.4+n*.5,2.9+n*.5));if(z>0&&p[i])star(p[i][0],p[i][1],(15+4*Math.max(0,sway(b,3,n*.17)))*z,C.yel,n)});
  const d=seg(b,5.64,6.64);if(d>0){const Y=mix(V.t-60,y+168*s,E.bounce(d));shape(oval(x,Y,20*s),C.yel,{w:4,a:.9})}
  for(let i=0;i<20;i++){const X=P(780+hash(i)*720,30+hash(i)*740),Y=P(60+hash(i*3)*400,540+hash(i*3)*380);if(b>1+i*.12)dot(X,Y,3+1.6*Math.max(0,sway(b,3,hash(i))),C.vio,.8)}
  const q=stack(this,b);if(b>1.6){const h=P(330,330),pz=lp(Q.read,Q.knees,E.io(seg(b,3.4,4.6)));mike(q.x+P(-80,-78),q.y-(1-E.bounce(seg(b,1.71,2.51)))*300+2,h,pz,{seat:1,shadow:0,face:'smile',blink:undefined});if(0){const X=q.x+P(170,190),Y=q.y;ctx.save();ctx.translate(X,Y);shape([[-52,0],[0,-34],[52,0],[0,-8]],C.blue,{w:3.4});ctx.restore()}}}},
{id:'now',links(b){return bookLinks(this,b)},th(b){// dunes, with something moving under them
   const y=P(560,800),w=((b-3.31)%8)/2.6;return[...Array(90)].map((_,i)=>{const u=i/89,x=mix(P(690,V.l-60),V.r+60,u);const bump=w>-.2&&w<1.3?Math.exp(-(((u-w)*11)**2))*P(62,54):0;return[x,y+Math.sin(u*5.2+.6)*P(46,34)+Math.sin(u*11)*P(14,10)-bump]})},
 text(b){title("I'm in the middle of reading these two.",b/2,{w:P(800,700),sz:P(112,122)})},
 draw(b,T){const g=G(),p=this.th(b),k=E.io(seg(b,.6,2.6));const sy=P(300,640),sx=P(1240,560);shape(oval(sx,sy,P(92,84)),C.yel,{k:seg(b,.6,2),a:.8});
  fill([...p,[V.r+60,g],[P(690,V.l-60),g]],C.yel,{k,a:.22,h:.6,gap:44});for(let i=0;i<4;i++)line(p.map(q=>[q[0],q[1]+34+i*40+Math.sin(q[0]*.012+i)*9]).slice(4+i*3,86-i*6),{c:C.org,w:3.4,a:.7*k,once:1});
  // a green valley on the near side: East of Eden
  if(!M){fill(cr([[560,g],[700,g-86],[860,g-120],[1000,g-60],[1130,g]],6),C.leaf,{k:seg(b,1.2,2.8),a:.3,h:.8});}
  T();line(flat(g+4),{c:C.dark,w:5});
  const w=((b-3.31)%8)/2.6,hit=b>4&&w>.3&&w<1?Math.sin((w-.3)/.7*Math.PI):0;ctx.save();ctx.translate(0,-hit*26);const s=stack(this,b);if(b>1.6)reader(s.x-20,s.y-(1-E.bounce(seg(b,1.71,2.51)))*300-hit*46,P(330,330),b,{face:hit>.3?'wow':'smile'});
  // bookmark halfway through
  const bx=s.x+s.w*.40;line(cr([[bx,s.y+8],[bx+4,s.y+46],[bx-3+4*sway(b,3),s.y+84]],5),{c:C.red,w:13,flat:1});ctx.restore()}},
{id:'play',tab:'play',k(b){return E.io(seg(b,3,6))},geo(b){const u=this.k(b)*(1+(b>6?.02*sway(b,3):0))+PULL*1.8;return{A:[V.l,V.b-(V.b-V.t)*P(.56,.47)*u],B:[V.l+(V.r-V.l)*P(.47,.66)*u,V.b],P:[P(150,90)+P(700,520)*u,G()-P(150,170)-PULL*400]}},
 th(b){const q=this.geo(b);if(this.k(b)<=0)return flat(G()+4);const mid=[(q.A[0]+q.B[0])/2+20,(q.A[1]+q.B[1])/2-14];return[...cr([[V.l-20,q.A[1]-2],mid,q.B],10),...cr([q.B,[(q.B[0]+V.r)/2,G()+40],[V.r+60,G()+6]],6)]},
 text(b){const a=title('I love to build things.',b/2,{w:P(900,700)});this.a=a;sub('Some of them are in my playground.',b/2-.6,a,{w:P(960,680)})},
 links(b){if(!this.a||b<1.5)return[];const a=this.a,z=P(48,51);ctx.font=`${z}px ${NOTE}`;const w1=ctx.measureText('Some of them are in my ').width,w2=ctx.measureText('playground').width;const y=a.y+P(76,84);const L=[];if(M){const f=ctx.measureText('Some of them are in my playground.').width>680;L.push({href:'/play/',label:'playground',x:f?a.x:a.x+w1,y:y+(f?z*1.12:0)-z,w:w2+8,h:z*1.5,draw:underline,play:1})}else L.push({href:'/play/',label:'playground',x:a.x+w1,y:y-z,w:w2+8,h:z*1.5,draw:underline,play:1});
  // the page underneath and the page being pulled up both open the playground: the link has the shape of the drawing
  const q=this.geo(b);if(this.k(b)>.08){const e=[...cr([[V.l-20,q.A[1]],[(q.A[0]+q.P[0])/2,(q.A[1]+q.P[1])/2+42],q.P],7),...cr([q.P,[(q.B[0]+q.P[0])/2-26,(q.B[1]+q.P[1])/2],q.B],7),[V.l,V.b]].map(p=>[Math.max(V.l,p[0]),Math.min(V.b,p[1])]),x=V.l,y=Math.min(...e.map(p=>p[1])),w=Math.max(...e.map(p=>p[0]))-x,h=V.b-y;L.push({href:'/play/',label:'Open the playground',x,y,w,h,shape:e.map(p=>[(p[0]-x)/w*100,(p[1]-y)/h*100]),play:1,hide:1})}return L},
 draw(b){const q=this.geo(b),k=this.k(b),h=P(380,410);if(k>0){const mid=[(q.A[0]+q.B[0])/2+20,(q.A[1]+q.B[1])/2-14],e=cr([[V.l-20,q.A[1]],mid,q.B],10);
   ctx.save();trace([...e,[V.l-20,V.b+20]]);ctx.clip();fill([...e,[V.l-20,V.b+20]],C.navy,{a:.85});
   for(let i=0;i<6;i++){const x=V.l+P(70,40)+i*P(100,82),y=V.b-P(150,250)-hash(i*3)*P(130,120);line(cr([[x-14,V.b],[x+sway(b,5,i*.2)*10,(y+V.b)/2],[x+sway(b,5,i*.2)*14,y]],5),{c:C.mint,w:5});dande(x+sway(b,5,i*.2)*14,y,P(44,40),b,i)}
   ctx.restore();
   // seeds get out over the edge
   for(let i=0;i<P(15,12);i++){const t=(b*.06+hash(i))%1;if(b<4.5+hash(i))continue;const x=mix(V.l+100,P(1250,780),t)+Math.sin(t*9+i)*30,y=mix(V.b-170,P(330,V.t+520),t)-Math.sin(t*3+i)*50;const inside=x<q.B[0]&&y>mix(q.A[1],q.B[1],(x-V.l)/(q.B[0]-V.l));ctx.save();ctx.translate(x,y);ctx.rotate(.4*Math.sin(b+i));seed(P(24,24),inside?C.white:C.vio);ctx.restore()}
   // the back of the page, folded over
   const F=[...e,...cr([q.B,[(q.B[0]+q.P[0])/2-26,(q.B[1]+q.P[1])/2],q.P],7),...cr([q.P,[(q.A[0]+q.P[0])/2,(q.A[1]+q.P[1])/2+42],[V.l-20,q.A[1]]],7)];fill(F,'#dcd6f6',{a:.75,h:.7});line(cr([q.B,[(q.B[0]+q.P[0])/2-26,(q.B[1]+q.P[1])/2],q.P],7),{w:4.5});line(cr([q.P,[(q.A[0]+q.P[0])/2,(q.A[1]+q.P[1])/2+42],[V.l-20,q.A[1]]],7),{w:4.5})}
  const g=G()+8;if(b<3){const x=mix(V.r+100,q.P[0]+h*.36,E.io(seg(b,.2,2.8)));mike(x,g,h,cyc(WALK,(b+DB)*2),{flip:1})}else{const p=lp(Q.pull1,Q.pull2,b<6?(b*2)%1:.5+.5*sway(b,3)).map((v,i)=>v);p[0]=360-p[0];p[1]=360-p[1];const m=[p[0],p[1],-p[4],-p[5],-p[2],-p[3],-p[8],-p[9],-p[6],-p[7]];m[2]=94;m[3]=90;m[4]=88;m[5]=92;mike(q.P[0]+h*.36,g,h,m,{flip:1,face:b<6?'effort':'joy'})}}},
{id:'hi',tab:'hi',end:1,th(b){const g=P(850,1392),k=E.io(seg(b,12,14)),x=P(815,132),y=P(560,890),s=P(46,46)*(1+.05*Math.max(0,sway(b,1)));const f=[...Array(60)].map((_,i)=>[V.l-60+(V.r-V.l+120)*i/59,g+Math.sin(i*.4)*3]);if(k<=0)return f;const H=resample(heart(x,y,s),60);return f.map((p,i)=>[mix(p[0],H[i][0],k),mix(p[1],H[i][1],k)])},
 text(b){const a=title('wanna hangout sometime?',b/2,{w:P(640,700)});this.a=a;sub('Come run, dance or eat with me.',b/2-.6,a,{w:P(700,745),sz:P(48,47)})},
 links(b){if(!this.a||b<2.5)return[];const a=this.a,z=P(42,56),y=a.y+P(136,166);ctx.font=`${z}px ${NOTE}`;const w1=ctx.measureText('Instagram').width,w2=ctx.measureText('LinkedIn').width,k=seg(b,2.5,3.5);return[{href:'https://www.instagram.com/mikejiao_/',label:'Instagram',x:a.x+4,y:y-z,w:w1,h:z*1.5,draw:textLink,k,z},{href:'https://www.linkedin.com/in/mikejiao/',label:'LinkedIn',x:a.x+w1+44,y:y-z,w:w2,h:z*1.5,draw:textLink,k,z}]},
 draw(b,T){if(b<12)T();const w=P(480,560),X=P(1160,470),ph=w*1.744,k=E.io(seg(b,4,7.2)),g=P(852,1394),top=V.b-ph*P(.985,.94);
  if(k<.8){const u=E.io(seg(b,.2,2.4)),q=b<2.4?cyc(RUN,(b+DB)*4):lp(Q.stand,Q.open,E.back(seg(b,2.4,3.1)));mike(mix(V.l-120,X,u),g,P(520,560),q,{turn:b<2.4?.75:.1,face:'joy'})}
  if(k>0){if(k>.55){}photo('duck',X-w/2,top,w,k)}
  // the baby from page four comes back
  if(b>7.8){const h=P(270,270),x1=X-w*P(.52,.47)-h*.2,u=E.io(seg(b,7.8,11.95));let p,o;if(u<1){p=cyc(WALK,(b+DB)*2);p[2]=-60;p[3]=-100;p[4]=86;p[5]=122;o={face:'joy',rot:Math.sin(b*2.6*Math.PI/2)*.1}}else{p=Q.hug.slice();p[1]=164+3*sway(b,4);o={face:'bliss',turn:1}}baby(mix(V.l-120,x1,u),g+P(0,-4),h,p,o)}}}
];
const PULLs=0;let PULL=0;
// ---------- the timing. The music was written first; these pairs say [beat of the music, moment of the drawing],
// so that a landing, a trip or a light falls exactly on the accent written for it. No pair: the two are the same.
const TIME={work:[[0,0],[3.5,4]],guangzhou:[[0,0],[4,3.85],[6,5.6],[8,7.9],[12,11.5]],toronto:[[0,0],[8,6],[12,10.5],[16,13.2]],nyc:[[0,0],[5,5],[6,5.6],[8,6.6],[16,13]],trips:[[0,0],[11.5,11.5],[12,12.57]],ski:[[0,0],[6,5],[8,7]],cook2:[[0,0],[9,9],[12,11.6]]};
const moment=(id,m)=>{const t=TIME[id];if(!t||m<=0)return Math.max(0,m);for(let i=1;i<t.length;i++)if(m<t[i][0])return mix(t[i-1][1],t[i][1],seg(m,t[i-1][0],t[i][0]));const z=t[t.length-1];return m-z[0]+z[1]};
// ---------- small things used above
function ski(h){for(const d of[-1,1])line(cr([[-h*.5,d*3+2],[0,d*3+4],[h*.42,d*3+2],[h*.58,-h*.09]],5),{c:C.red,w:h*.026})}
function bun(x,y,r,s,b,i){ctx.save();ctx.translate(x,y+r*.6);ctx.scale(1+s*.5,1-s);ctx.translate(0,-r*.6);shape(cr([[-1,.25],[-.86,-.35],[-.3,-.78],[0,-.92],[.3,-.78],[.86,-.35],[1,.25],[.6,.66],[-.6,.66]].map(p=>[p[0]*r,p[1]*r]),4,true),C.cream,{w:4,a:.45});for(let j=-2;j<3;j++)line(cr([[0,-r*.86],[j*r*.16,-r*.6],[j*r*.3,-r*.3]],4),{c:C.brown,w:3,once:1});const e=((b*.31+i*.13)%1)<.05;for(const u of[-.26,.26])e?line([[u*r-5,r*.12],[u*r+5,r*.12]],{w:3}):dot(u*r,r*.1,r*.065,C.dark);line(cr([[-r*.12,r*.26],[0,r*.35],[r*.12,r*.26]],4),{w:3.4,once:1});dot(-r*.46,r*.26,r*.1,C.pink,.6);dot(r*.46,r*.26,r*.1,C.pink,.6);ctx.restore()}
function strand(b,i,n,o){const H=o.hands(b),u=n>1?i/(n-1)-.5:0,sag=P(210,220)*(1.15-.85*H.st)+u*P(110,110)*(1.2-.7*H.st)+Math.sin(b*5+i)*7;return[...Array(18)].map((_,j)=>{const t=j/17;return[mix(H.l[0],H.r[0],t),mix(H.l[1],H.r[1],t)+Math.sin(t*Math.PI)*sag+u*20*Math.sin(t*Math.PI)]})}
function reader(x,y,h,b,o={}){const p=Q.read.slice();p[3]+=3*sway(b,4);p[5]+=3*sway(b,4);mike(x,y+2,h,p,{seat:1,shadow:0,...o,over(r){const c=[(r.front[0]+r.back[0])/2+h*.02,(r.front[1]+r.back[1])/2],s=h*.13,f=(b%4)<.5?(b%4)*2:0;ctx.save();ctx.translate(c[0],c[1]);ctx.rotate(.25);shape([[0,0],[-s*.5,-s*1.0],[s*.45,-s*1.2],[s*.95,-s*.22]],C.red,{w:3.4});shape([[0,0],[s*.95,-s*.22],[s*1.55,-s*1.0],[s*.6,-s*.92]].map(q=>[q[0]-s*.1,q[1]]),C.cream,{w:3,a:.2,h:.4});if(f)line(cr([[s*.4,-s*.1],[s*.5-s*f*.3,-s*1.3],[s*.2-s*f*.6,-s*1.1]],4),{w:3});ctx.restore()}})}
function seed(s,c){line([[0,0],[0,s]],{c,w:2.6,once:1});for(let i=-3;i<4;i++)line([[0,0],[i*s*.22,-s*(.62-.05*i*i)]],{c,w:2.2,once:1});dot(0,s,2.6,C.brown)}
function dande(x,y,r,b,i){for(let j=0;j<20;j++){const a=j/20*TAU+i;const e=[x+Math.cos(a)*r,y+Math.sin(a)*r];line([[x,y],e],{c:C.white,w:2.2,a:.8,once:1});dot(e[0],e[1],3.6,C.white,.95)}dot(x,y,r*.18,C.yel)}
// ---------- links, drawn in pencil (a real link sits on top of each)
function underline(l,b){line(cr([[l.x,l.y+l.h*.76],[l.x+l.w*.5,l.y+l.h*.79],[l.x+l.w,l.y+l.h*.74]],6),{c:l.hot?C.red:C.ink,w:l.hot?8:5})}
function textLink(l,b){write(l.label,l.x,l.y+l.z,l.z,{k:l.k,c:l.hot?C.red:C.ink});underline(l)}
// green, raised, with an arrow: the way things you can press look in this book
function openButton(l,b){const s=l.h,k=l.k;if(k<=0)return;ctx.save();ctx.translate(l.x+l.w/2,l.y+s/2);ctx.scale(k,k);ctx.translate(-l.w/2,-s/2);const w=l.w,h=s-12,y=l.hot?6:3*Math.max(0,sway(b,2)),R=q=>cr([[12,q],[w*.5,q-3],[w-12,q+2],[w,q+h*.5],[w-12,q+h],[w*.5,q+h+3],[12,q+h-1],[0,q+h*.5]],5,true);CALM=1;fill(R(12),C.dark,{a:.85});shape(R(y),C.green,{w:5,a:.9});CALM=0;const Y=y+h/2,x=w-74+(l.hot?8:0);write(l.label,30,Y+16,46,{c:'#ffffff',w:9999,bold:1});line([[x,Y],[x+42,Y]],{c:C.white,w:7,flat:1});line([[x+24,Y-17],[x+44,Y],[x+24,Y+17]],{c:C.white,w:7,flat:1});ctx.restore()}
// ---------- the green cover, colored in once
let _f=null,_fk='';function field(){const w=Math.round((V.r-V.l)*V.s),h=Math.round((V.b-V.t)*V.s),key=w+'x'+h+LOOK;if(_f&&_fk==key)return _f;_fk=key;_f=document.createElement('canvas');_f.width=w;_f.height=h;const old=ctx,x=_f.getContext('2d');x.scale(V.s,V.s);x.translate(-V.l,-V.t);const t=tile(C.green);ctx=x;const m=P(16,16),R=[];for(let i=0;i<=40;i++)R.push([mix(V.l+m,V.r-m,i/40),V.t+m+hash(i)*14]);for(let i=0;i<=26;i++)R.push([V.r-m-hash(i*2)*14,mix(V.t+m,V.b-m,i/26)]);for(let i=0;i<=40;i++)R.push([mix(V.r-m,V.l+m,i/40),V.b-m-hash(i*3)*14]);for(let i=0;i<=26;i++)R.push([V.l+m+hash(i*5)*14,mix(V.b-m,V.t+m,i/26)]);
 if(LOOK){scrib(R,C.green,{held:1,up:1,under:LOOK==3?.35:.66,wide:1.5,gap:1.05,A:.92});ctx=old;return _f}
 trace(R);x.globalAlpha=.62;x.fillStyle=C.green;x.fill();x.globalAlpha=1;x.fillStyle=t;x.fill();const z=zig([V.l,V.t,V.r,V.b],46);x.save();trace(R);x.clip();x.lineWidth=z.w*.8;x.lineJoin='round';x.strokeStyle='#0f9a49';x.globalAlpha=.3;trace(z.p,false);x.stroke();x.restore();x.globalAlpha=1;ctx=old;return _f}
