// The band: plays the recorded score and keeps the time. Every page has its own piece at 120 beats a minute
// (a beat is half a second), written so its accents fall where the drawing needs them. The drawing asks the band
// what beat it is, so the picture follows the sound and not the other way round.
// A piece is an opening and then a part that repeats: n beats long, repeating from beat ls. Files are in music/.
const Band={ac:null,on:true,bufs:{},want:{},cur:null,old:[],base:(document.currentScript?.src||'').replace(/band\.js.*$/,'')+'music/',changed(){},
 init(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{this.ac=new A({latencyHint:'interactive'})}catch{return}this.out=this.ac.createGain();this.out.gain.value=.9;this.out.connect(this.ac.destination);this.ac.onstatechange=()=>this.changed();if(this.on)this.ac.resume().catch(()=>{})},
 // call from a tap or a key. iPhones treat page sound like a ringtone, silent when the phone is on silent, unless
 // the page says it plays music (audioSession, iOS 17 on; before that, a silent <audio> on repeat does the same)
 wake(){const a=this.ac;if(!a||!this.on)return;this.session('playback');if(a.state!='running')a.resume().catch(()=>{});if(!this.blip){this.blip=1;try{const s=a.createBufferSource();s.buffer=a.createBuffer(1,1,22050);s.connect(a.destination);s.start(0)}catch{}}},
 // with the music off, hand the speaker back, so other apps can play
 session(t){const n=navigator;if(n.audioSession){try{if(n.audioSession.type!=t)n.audioSession.type=t}catch{}return}
  if(!/iP(hone|ad|od)/.test(n.userAgent)&&!(/Mac/.test(n.userAgent)&&n.maxTouchPoints>1))return;let e=this.hush;if(t!='playback'){e?.pause();return}
  if(!e){const u=new Uint8Array(44+4000).fill(128),d=new DataView(u.buffer),w=(o,s)=>[...s].forEach((c,i)=>u[o+i]=c.charCodeAt(0));w(0,'RIFF');d.setUint32(4,4036,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,4000,true);
   e=this.hush=document.createElement('audio');e.loop=true;e.setAttribute('playsinline','');e.src=URL.createObjectURL(new Blob([u],{type:'audio/wav'}));document.addEventListener('visibilitychange',()=>{if(document.hidden)e.pause()})}
  if(e.paused)e.play().catch(()=>{})},
 load(id){if(this.want[id]||!this.ac)return this.want[id];return this.want[id]=new Promise(ok=>{this['ok_'+id]=ok;const s=document.createElement('script');s.src=this.base+id+'.js';s.onerror=()=>{delete this.want[id];ok(null)};document.head.append(s)})},
 put(id,n,ls,b64){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  this.ac.decodeAudioData(u.buffer,b=>{// decoders pad files differently, so look for the tick that sits just before the music (it is never played)
   const d=b.getChannelData(0),sr=b.sampleRate;let k=0,m=0;for(let i=0;i<sr*.2;i++)if(Math.abs(d[i])>m){m=Math.abs(d[i]);k=i}
   this.bufs[id]={b,n,ls,o:k/sr-(2205+32)/44100+.25};this['ok_'+id](1);this.changed()},()=>this['ok_'+id](null))},
 get ready(){return this.on&&this.ac?.state=='running'&&!document.hidden},
 get late(){const a=this.ac;return Math.min(.35,a.outputLatency||a.baseLatency||0)},
 // what beat is being heard right now, or null if the band is not playing this piece
 beat(id){const c=this.cur;return c&&this.ready&&c.id==id?(this.ac.currentTime-this.late-c.t0)*2:null},
 // start a piece so that its beat `at` is heard `wait` seconds from now
 play(id,at=0,wait=0,gain=1){const q=this.bufs[id];if(!q||!this.ready)return false;const a=this.ac,t=a.currentTime,w=Math.max(.02,wait-this.late),t0=t+w-at/2;this.fade(t+w);const s=a.createBufferSource(),g=a.createGain();s.buffer=q.b;s.loop=true;s.loopStart=q.o+q.ls/2;s.loopEnd=q.o+q.n/2;let p=at;if(p>=q.n)p=q.ls+(p-q.ls)%(q.n-q.ls);
  g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(0,t+w);g.gain.linearRampToValueAtTime(gain,t+w+(at>.1?.12:.004));s.connect(g);g.connect(this.out);s.start(t+w,q.o+Math.max(0,p)/2);this.cur={id,s,g,t0,gain};return true},
 fade(when,len=.09){const c=this.cur;if(!c)return;const g=c.g.gain,t=this.ac.currentTime;try{g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.setValueAtTime(g.value,Math.max(t,when-len*.4));g.linearRampToValueAtTime(0,when+len);c.s.stop(when+len+.05)}catch{}this.cur=null},
 // change to another piece on the next bar, straight into its repeating part
 swap(id){const c=this.cur,q=this.bufs[id];if(!c||!q)return this.play(id);const h=this.beat(c.id),w=(Math.ceil((h+.4)/4)*4-h)/2;return this.play(id,q.ls,w)},
 stop(len=.08){if(this.cur)this.fade(this.ac.currentTime+.01,len)},
 level(v,t=1.2){const c=this.cur;if(c&&c.gain!=v){c.gain=v;c.g.gain.cancelScheduledValues(this.ac.currentTime);c.g.gain.setTargetAtTime(v,this.ac.currentTime,t/3)}},
 // a few celesta notes under the visitor's hand, on the next sixteenth
 ping(names,v=.4,step=.25){const q=this.bufs.ping;if(!q||!this.ready)return;const a=this.ac,N={C:0,D:2,E:4,F:5,G:7,A:9,B:11};let t=a.currentTime+.01;if(this.cur){const b=(t-this.cur.t0)*2;t=this.cur.t0+Math.ceil(b*4)/8}
  names.split(' ').forEach((n,i)=>{const m=/^([A-G])(#?)(\d)$/.exec(n),k=N[m[1]]+(m[2]?1:0)+(+m[3]+1)*12,s=a.createBufferSource(),g=a.createGain();s.buffer=q.b;s.playbackRate.value=2**((k-81)/12);g.gain.value=v;s.connect(g);g.connect(this.out);s.start(t+i*step/2,q.o)})}};
