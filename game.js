{
const $=i=>document.getElementById(i),cv=$('c'),X=cv.getContext('2d'),{P,O,L,INK,SKINS,THEMES,WW,WH,M}=Art;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const {PI,sin,cos,hypot,atan2,max,min,random,abs,floor,sqrt}=Math,TAU=PI*2;
const rnd=(a,b)=>a+random()*(b-a),clamp=(v,a,b)=>max(a,min(b,v)),angd=(a,b)=>atan2(sin(a-b),cos(a-b)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const UPS={
 range:['歩','Long stride','Dash 25% farther.',3],charge:['息','Deep breath','Hold one more dash.',2],wide:['刃','Longer blade','Slashes and dashes reach wider.',3],swift:['風','Swift feet','Run 12% faster.',3],
 whirl:['旋','Whirlwind','Every second slash spins all the way round.',1],echo:['影','Shadow twin','A shadow repeats every dash.',1],fire:['火','Burning path','Dashes leave a trail of fire.',2],
 bolt:['雷','Thunder','Every fourth kill calls lightning on another demon.',2],parry:['返','Return to sender','Arrows and fire you cut fly back.',1],crane:['鶴','Paper crane','A razor crane circles you.',3],
 calm:['静','Still mind','Focus lasts longer and marks two more demons.',3],kunai:['投','Full pouch','Carry three more kunai, and throw them faster.',2],drumm:['鼓','War drum','Starting focus blasts everything near you.',2],wavee:['波','Hard landing','Dashes end with a stunning shockwave.',2],lucky:['福','Lucky cat','Demons drop more coins.',2],
 hp:['心','Iron heart','20 more health, and heal 20.',4],dawn:['暁','Second dawn','Once, rise again instead of dying.',1],rice:['飯','Rice ball','Heal 50 health.',99]};
const LS={get(k){try{return JSON.parse(localStorage.getItem('ronin-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('ronin-'+k,JSON.stringify(v))}catch{}}};
let best=LS.get('best')||{score:0,wave:0},muted=!!LS.get('mute'),saved=LS.get('run'),seen=LS.get('seen2')||{},bank=LS.get('bank')||0,own=LS.get('own')||['ronin'],skin=max(0,SKINS.findIndex(s=>s.id===LS.get('skin'))),look=skin,tut=LS.get('tut2')||0;
let w=390,h=760,S=1,VW=430,VH=880,dpr=1,U=1,G=null,map=null,mapI=-1,mode='menu',last=0,T=0,cam={x:WW/2,y:WH/2,z:1},vig;
let bits=[],corpses=[],fx=[],ghosts=[],coins=[],shake=0,stopT=0,slow=0,flash=0,tipT=0,fall=[];
let joy=null,atk=null,keys={},mouse={x:0,y:0};
const sk=()=>SKINS[skin],up=k=>G.ups[k]||0;

/* ---------- sound ---------- */
let ac,out,lp,nz,nextBeat=0,beat=0;const SC=[0,1,5,7,8],note=n=>146.83*2**((SC[((n%5)+5)%5]+12*floor(n/5))/12);
function wake(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=muted?0:.75;out.connect(ac.destination);lp=ac.createBiquadFilter();lp.frequency.value=9000;lp.connect(out);nz=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1}if(ac.state!=='running')ac.resume().catch(()=>{})}catch{}}
const on=()=>ac&&ac.state==='running'&&!muted,limit={};
function osc(f,to,d,v,type='sine',t=0,dst=out){if(!on())return;t=max(t,ac.currentTime);const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(dst);o.start(t);o.stop(t+d)}
function hiss(f,to,d,v,q=1,t=0,dst=out){if(!on())return;t=max(t,ac.currentTime);const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=nz;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(a);a.connect(dst);s.start(t,random()*.5,d)}
const pluck=(n,v=.16,t=0,dst=out)=>{osc(note(n),0,.6,v,'triangle',t,dst);osc(note(n)*2.01,0,.22,v*.4,'sine',t,dst)},drum=(v,f=105,t=0)=>{osc(f,42,.3,v,'sine',t,lp);hiss(700,200,.06,v*.5,1,t,lp)};
const SF={dash(){hiss(900,4400,.16,.35,.8)},swing(){hiss(1500,3600,.1,.2,1.2)},cut(n){hiss(6500,2200,.13,.38,3);pluck(5+min(n%15,13),.17)},clang(){osc(1900,1750,.25,.1,'square');hiss(5000,3000,.1,.3,2)},hurt(){osc(160,40,.4,.5,'sawtooth');hiss(500,120,.3,.5)},boom(){osc(120,28,.6,.8);hiss(900,80,.5,.9,.5)},shot(){hiss(2400,900,.12,.2,2)},warn(){osc(880,0,.07,.045,'triangle')},coin(){osc(1320,1760,.09,.06,'square')},pot(){hiss(3000,900,.15,.4,2);osc(420,180,.1,.15,'square')},focus(){osc(90,300,.5,.4,'sawtooth',0,lp);hiss(300,3000,.5,.3)},pick(){[5,8,10,12].forEach((n,i)=>pluck(n,.16,ac?ac.currentTime+i*.09:0))}};
const sfx=(k,a)=>{if((limit[k]||0)>T)return;limit[k]=T+.035;SF[k](a)};
function music(){
 if(!on()||mode!=='play')return;if(nextBeat<ac.currentTime-.3)nextBeat=ac.currentTime+.05;const hot=G.boss?2:G.en.length>4?1:0;
 while(nextBeat<ac.currentTime+.12){const b=beat++%16;if([0,6,8].includes(b)||hot&&[3,11,14].includes(b)||hot>1&&b%2)drum(b%8?.26:.46,b%8?130:95,nextBeat);if(b%4===2||b%8===0||hot>1&&b%2===0){if(random()<.65)pluck([0,2,3,5,4,7,5,3][floor(beat/4)%8]+(random()<.3?1:0),.065,nextBeat,lp)}nextBeat+=hot>1?.118:hot?.132:.15}
 lp.frequency.setTargetAtTime(G.focusOn||aiming()?480:9000,ac.currentTime,.04);
}

/* ---------- run ---------- */
const maxK=()=>6+3*up('kunai'),maxMarks=()=>4+2*up('calm'),maxCh=()=>3+up('charge'),range=()=>185*(1+.25*up('range')),reach=()=>66+up('wide')*13,aiming=()=>atk?.len&&G&&G.aimB>0;
function chapter(){const i=G?floor((G.wave-1)/5)%3:0;if(i!==mapI){mapI=i;map=Art.world(i);document.body.style.background=map.t.g;const v=Art.canvas(256,256),c=v.getContext('2d'),g=c.createRadialGradient(128,128,70,128,128,182);g.addColorStop(0,map.t.vig+'0)');g.addColorStop(1,map.t.vig+'.62)');c.fillStyle=g;c.fillRect(0,0,256,256);vig=v;fall=Array.from({length:calm?0:34},()=>({x:random(),y:random(),s:rnd(.5,1.2),p:random()*6}))}}
function newRun(s){
 const ups={};for(const k in s?.ups||{})if(UPS[k])ups[k]=min(s.ups[k],UPS[k][3]);if(s?.ups?.used)ups.used=1;
 G={wave:s?.wave||1,score:s?.score||0,hp:s?.maxhp>=100?max(s.hp,40):100,maxhp:s?.maxhp>=100?s.maxhp:100,lag:100,safe:0,heads:s?.heads||0,kn:[],marks:[],exec:null,ammo:6,kt:0,kcd:0,ups,kills:s?.kills||0,top:s?.top||0,got:s?.got||0,en:[],pr:[],q:[],fires:[],echo:[],pots:[],items:[],chain:0,chainT:0,bolt:0,focus:.5,focusOn:false,aimB:1.3,
  p:{x:WW/2,y:WH/2+60,vx:0,vy:0,ch:3,rt:0,inv:0,face:1,a:0,dash:null,cd:0,combo:0,sw:0,swa:0,walk:0,scarf:Array.from({length:9},()=>({x:WW/2,y:WH/2}))}};
 bits=[];corpses=[];fx=[];ghosts=[];coins=[];atk=joy=null;mapI=-1;chapter();cam.x=G.p.x;cam.y=G.p.y;show(null);mode='play';startWave();
}
const DMG={grunt:14,archer:10,bomb:24,shield:18,ninja:17,wolf:11,sumo:26,tengu:10,oni:26,kitsune:20,dragon:24,arrow:11,feather:9,ember:12,fox:11};
// where each head sits above the feet, and how big a target it is
const HEADS={grunt:[1,-35,12],archer:[2,-38,12],bomb:[0,-26,15],shield:[0,-44,12],ninja:[0,-41,12],wolf:[27,-29,13],sumo:[0,-66,16],tengu:[1,-68,13],oni:[0,-112,25],kitsune:[48,-66,20],dragon:[14,-12,24]};
const headOf=e=>{const q=HEADS[e.k];return e.k==='dragon'?{x:e.x+cos(e.f)*q[0],y:e.y-12+sin(e.f)*q[0],r:q[2]}:{x:e.x+q[0]*e.face,y:e.y+q[1],r:q[2]}};
const COST={grunt:1,archer:1.5,wolf:1.3,bomb:1.5,shield:2,ninja:2,tengu:2.4,sumo:4},FROM={archer:2,bomb:3,wolf:3,shield:4,ninja:6,sumo:7,tengu:8};
const STAT={grunt:[17,1],archer:[16,1],bomb:[19,1],shield:[21,1],ninja:[16,1],wolf:[20,1],sumo:[34,6],tengu:[19,2],oni:[50,45],kitsune:[46,85],dragon:[36,130]};
const TIPS={archer:'Archers! Cut the arrows too',bomb:'Lanterns explode. Use that',wolf:'Wolves hunt in packs',shield:'Shields: a kunai to the head goes over',ninja:'Ninja: sidestep the line, then strike',sumo:'Sumo: leave the circle when he jumps',tengu:'Tengu: dash up to it',oni:'The oni is weak when winded',kitsune:'She strikes three times, then tires',dragon:'Cut the dragon anywhere'};
function startWave(){
 const n=G.wave,q=[];G.boss=null;G.clear=0;
 if(n%5===0)q.push(['oni','kitsune','dragon'][(n/5-1)%3]);
 else{let b=4+n*2.8+max(0,n-4)**2*.4;for(const k in FROM)if(FROM[k]===n)for(let i=0;i<(k==='wolf'?3:k==='sumo'?1:2);i++){q.push(k);b-=COST[k]}
  const pool=['grunt','grunt',...Object.keys(FROM).filter(k=>FROM[k]<=n)];while(b>0){const k=pool[floor(random()*pool.length)];if(k==='sumo'&&b<4)continue;for(let i=k==='wolf'?2:1;i--;){q.push(k);b-=COST[k]}}}
 G.q=q;G.sp=.7;while(G.pots.length<9){const o={x:rnd(M+30,WW-M-30),y:rnd(M+70,WH-M-20)};if(map.props.every(p=>hypot(p.x-o.x,p.y-o.y)>p.r+26)&&dist(o,G.p)>80)G.pots.push(o)}
 saved={wave:n,score:G.score,hp:G.hp,maxhp:G.maxhp,ups:G.ups,kills:G.kills,top:G.top,got:G.got,heads:G.heads};LS.set('run',saved);LS.set('bank',bank);G.ammo=maxK();G.marks=[];G.exec=null;G.kn=[];
 if(tut>=5||n>1)tip(n%5?`Wave ${n}`:'Something big is coming',1.6);else teach();drum(.7,90);
}
const TUT=()=>fine?['Move with W A S D','Click to slash','Hold, drag and let go to dash','Right click throws a kunai. Aim for the head','Shift to focus and mark heads, then click to strike']:['Left thumb: move','Right thumb: tap to slash','Right thumb: drag, let go to dash','Drag the kunai and line up a head','Tap the eye to mark heads, then tap the sword'];
function teach(){if(tut<5)tip(TUT()[tut],1e9)}
function learned(i){if(tut===i){tut++;LS.set('tut2',tut);if(tut<5)teach();else tip('Now go',1.2)}}
function spawn(k,x,y){
 const p=G.p,big=['oni','kitsune','dragon'].includes(k);if(x===undefined)for(let i=0;i<30;i++){const a=rnd(0,TAU),d=rnd(190,330);x=p.x+cos(a)*d;y=p.y+sin(a)*d*.85;if(x>M&&x<WW-M&&y>M+40&&y<WH-M&&map.props.every(o=>hypot(o.x-x,o.y-y)>o.r+20))break}
 const lv=ceilv(),e={k,x:clamp(x,M,WW-M),y:clamp(y,M+40,WH-M),r:STAT[k][0],hp:STAT[k][1]+(big?0:floor(G.wave/6)*(k==='sumo'?4:1)),st:'in',t:big?1.1:.5,f:0,a:0,ph:random()*6,cd:rnd(.3,1),face:1,big,guard:2};
 e.mhp=e.hp;if(big){e.hp=e.mhp=STAT[k][1]*(1+.7*floor((G.wave-1)/15));e.x=WW/2;e.y=dist(p,{x:WW/2,y:WH/2-130})<130?WH/2+150:WH/2-130;G.boss=e;e.n=0;if(k==='dragon'){e.x=M;e.y=M+60;e.f=.7;e.seg=Array.from({length:15},(_,i)=>({x:e.x-i*30,y:e.y-i*20}));e.next=3}}
 G.en.push(e);if(TIPS[k]&&!seen[k]&&tut>=5){seen[k]=1;LS.set('seen2',seen);tip(TIPS[k],2.6)}
}
const ceilv=()=>Math.ceil(G.wave/5);

/* ---------- effects ---------- */
const word=(x,y,s,z=18,c='#fff')=>bits.push({x,y,vx:0,vy:-60,t:.75,s,z,c});
function splat(x,y,a,n=1){
 const c=map.c;c.fillStyle='#1d1230';c.globalAlpha=.3;for(let i=0;i<9*n;i++){const d=random()**2*70*sqrt(n),b=a+rnd(-.6,.6),r=rnd(2,11)*(1-d/160);c.beginPath();c.ellipse(x+cos(b)*d,y+sin(b)*d*.8,max(1,r*1.4),max(1,r*.8),b,0,TAU);c.fill()}c.globalAlpha=1;
 if(bits.length<170)for(let i=0;i<(calm?4:9*n);i++){const b=a+rnd(-.8,.8),s=rnd(80,430);bits.push({x,y:y-20,vx:cos(b)*s,vy:sin(b)*s-40,r:rnd(2,5.5),t:rnd(.25,.6),c:i%3?'#1d1230':'#7b3fb0'})}
}
function sparks(x,y,n,c){for(let i=0;i<n&&bits.length<190;i++){const b=rnd(0,TAU),s=rnd(60,300);bits.push({x,y,vx:cos(b)*s,vy:sin(b)*s-60,r:rnd(1.5,4),t:rnd(.3,.7),c,g:1})}}
function drop(x,y,n){for(let i=0;i<n;i++)coins.push({x,y:y-10,z:0,vx:rnd(-130,130),vy:rnd(-130,130),t:12})}

/* ---------- combat ---------- */
const segd=(px,py,ax,ay,bx,by)=>{const vx=bx-ax,vy=by-ay,t=clamp(((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy||1),0,1);return hypot(px-ax-vx*t,py-ay-vy*t)};
const parts=e=>e.seg?[e,...e.seg]:[e],nearSeg=(e,ax,ay,bx,by,r)=>parts(e).some(o=>segd(o.x,o.y,ax,ay,bx,by)<e.r*(o===e?1:.75)+r),nearPt=(e,x,y,r)=>nearSeg(e,x,y,x,y,r);
const open=e=>!e.dead&&e.st!=='in'&&!e.air&&!e.gone;
const facing=(e,a)=>e.k==='shield'&&e.guard>0&&abs(angd(a+PI,e.f))<1.3&&e.st!=='stun';
function gain(v){if(G.exec)return;G.focus=min(1,G.focus+v*(1+.25*up('calm')))}
function strike(e,a,dmg=1,src=''){
 if(!open(e))return 0;
 if(facing(e,a)&&src!=='boom'&&src!=='bolt'&&src!=='head'){e.guard--;sfx('clang');shake=max(shake,.18);sparks(e.x+cos(e.f)*20,e.y-20,8,'#ffe28a');if(e.guard<=0){e.st='stun';e.t=1.4;word(e.x,e.y-70,'Guard broken',18,'#ffe28a')}else{e.st='stun2';e.t=.35;word(e.x,e.y-70,'Block',16)}e.x+=cos(a)*16;e.y+=sin(a)*16;return -1}
 if(e.k==='bomb'&&src!=='boom'){if(e.lit)return 0;e.lit=1;e.st='fuse';e.t=.32;e.kx=cos(a)*420;e.ky=sin(a)*420;sfx('warn');chain();return 1}
 const weak=e.big&&(e.st==='rest');if(weak)dmg*=2;e.hp-=dmg;e.hit=.1;chain();gain(e.big?.035:.05);
 if(e.hp>0){sfx('cut',G.chain);sparks(e.x,e.y-30,7,sk().glow);splat(e.x,e.y,a,.4);if(e.big){word(e.x+rnd(-30,30),e.y-(e.seg?40:150),weak?'Double!':'-'+dmg,weak?26:20,weak?'#ffe28a':'#fff');G.score+=20*dmg}else{e.x+=cos(a)*14;e.y+=sin(a)*14;if(e.k!=='sumo'&&e.st!=='hit'){e.st='stun';e.t=.22}}
  if(e.big&&e.hp<e.mhp/2&&!e.half){e.half=1;for(let i=0;i<3+ceilv();i++)spawn(i%2?'wolf':'grunt')}stopT=max(stopT,.03);return 1}
 die(e,a);return 1;
}
function headshot(e,a,dmg=5){
 if(!open(e))return 0;const q=headOf(e);G.heads++;G.score+=25;if(!G.exec)gain(.12);word(q.x,q.y-26,'Headshot',26,'#ffd93b');if(on()&&(limit.head||0)<T){limit.head=T+.05;osc(1760,2640,.22,.13,'triangle');osc(3520,0,.3,.06)}
 fx.push({star:1,x:q.x,y:q.y,t:.22,m:.22,R:q.r*3.4});sparks(q.x,q.y,10,'#ffd93b');if(!e.big&&e.k!=='bomb')bits.push({x:q.x,y:q.y,vx:cos(a)*150+rnd(-40,40),vy:-330,t:.8,mask:1,r:9,g:1,c:'#fff7ea'});
 slow=max(slow,G.exec?0:.14);shake=max(shake,.22);return strike(e,a,e.big?dmg:99,'head')}
function throwK(a){
 const p=G.p;if(G.kcd>0||G.exec||p.dash)return;if(G.ammo<1){word(p.x,p.y-72,'No kunai',16);return}G.ammo--;G.kcd=up('kunai')?.13:.2;if(abs(cos(a))>.1)p.face=cos(a)<0?-1:1;p.a=a;G.kn.push({x:p.x+cos(a)*14,y:p.y-24+sin(a)*14,vx:cos(a)*1250,vy:sin(a)*1250,t:.5,h:new Set});hiss(3000,6500,.09,.25,2);learned(3)}
const body=e=>({x:e.x,y:e.y+HEADS[e.k][1]*.42});
function autoK(){const p=G.p,e=G.en.filter(open).filter(e=>dist(e,p)<520).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(!e)return throwK(p.a);const b=body(e);throwK(atan2(b.y-p.y+24,b.x-p.x))}
// a line of fire: which demon it reaches first, and whether it crosses the head
function lineHits(x,y,a,len){const c=cos(a),s=sin(a),out=[];for(const e of G.en){if(!open(e))continue;const q=headOf(e),t=(q.x-x)*c+(q.y-y)*s,off=abs(-(q.x-x)*s+(q.y-y)*c);if(t>0&&t<len&&off<q.r){out.push({e,t,head:1});continue}for(const o of(e.seg?e.seg.map(o=>({x:o.x,y:o.y-10})):[body(e)])){const t2=(o.x-x)*c+(o.y-y)*s,o2=abs(-(o.x-x)*s+(o.y-y)*c);if(t2>0&&t2<len&&o2<e.r*(e.big&&!e.seg?1.3:.9)){out.push({e,t:t2,head:0});break}}}return out.sort((a,b)=>a.t-b.t)}
function snapK(a){const p=G.p;let best=a,bd=.075;for(const e of G.en)if(open(e)){const q=headOf(e),d=hypot(q.x-p.x,q.y-p.y+24);if(d>560)continue;const b=atan2(q.y-p.y+24,q.x-p.x),o=abs(angd(b,a));if(o<bd){bd=o;best=b}}return best}
function stepK(dt){for(const k of G.kn){const v=1250*dt,a=atan2(k.vy,k.vx),q=lineHits(k.x,k.y,a,v+4).filter(o=>!k.h.has(o.e))[0];if(q){k.h.add(q.e);
   // a body in the way still counts as a head hit when the throw is lined up with that head
   const g=headOf(q.e),head=q.head||abs(-(g.x-k.x)*sin(a)+(g.y-k.y)*cos(a))<g.r&&(g.x-k.x)*cos(a)+(g.y-k.y)*sin(a)>0;const res=head?headshot(q.e,a):strike(q.e,a,1,'kunai');if(!head||q.e.big||res<=0)k.dead=1}
  k.x+=k.vx*dt;k.y+=k.vy*dt;k.t-=dt;for(const o of G.pots)if(hypot(o.x-k.x,o.y-14-k.y)<20)smash(o);if(k.t<0)k.dead=1}G.kn=G.kn.filter(k=>!k.dead)}

/* ---------- focus: mark heads, then strike them all ---------- */
const markable=e=>open(e)&&!e.lit&&G.marks.filter(m=>m===e).length<(e.big?3:1);
function mark(e){if(!markable(e)||G.marks.length>=maxMarks())return false;G.marks.push(e);G.markT=.17;osc(note(6+G.marks.length*2),0,.18,.16,'triangle');hiss(5000,7000,.04,.15,3);return true}
function stepFocus(rt){const p=G.p;G.focus-=rt/(3.8*(1+.3*up('calm')));G.marks=G.marks.filter(e=>!e.dead&&!e.gone);G.markT-=rt;
 if(G.markT<=0&&G.marks.length<maxMarks()){const o=G.marks.at(-1)||p,e=G.en.filter(e=>markable(e)&&dist(e,p)<430).sort((a,b)=>(G.marks.includes(a)-G.marks.includes(b))||dist(a,o)-dist(b,o))[0];if(e)mark(e)}
 if(G.focus<=0){G.focus=0;execute()}}
function execute(){G.focusOn=false;atk=null;const list=G.marks.filter(e=>!e.dead);G.marks=[];if(!list.length)return;G.focus=max(0,G.focus-list.length*.07);G.exec={list,i:0,t:.05,n:0};G.p.dash=null;SF.dash()}
function stepExec(rt){const x=G.exec,p=G.p;p.inv=.5;x.t-=rt;if(x.t>0)return;
 while(x.i<x.list.length&&!open(x.list[x.i]))x.i++;
 if(x.i>=x.list.length){G.exec=null;collide(p,14);p.inv=.7;if(x.n>1){word(p.x,p.y-92,x.n+' headshots',34,'#ffd93b');slow=max(slow,.35);shake=.4;drum(.9,70)}learned(4);return}
 const e=x.list[x.i++],ox=p.x,oy=p.y;let a=atan2(e.y-p.y,e.x-p.x);if(hypot(e.x-p.x,e.y-p.y)<8)a=rnd(0,TAU);p.x=e.x+cos(a)*(e.r+34);p.y=e.y+sin(a)*(e.r+34);bound(p);p.a=p.swa=a;p.sw=p.swM=.14;p.swd=x.i%2?1:-1;p.spin=false;p.face=cos(a)<0?-1:1;
 const n=5;for(let i=0;i<n;i++)ghosts.push({x:ox+(p.x-ox)*i/n,y:oy+(p.y-oy)*i/n,f:p.face,t:.2+.05*i});fx.push({l:1,x:ox,y:oy,x2:p.x,y2:p.y,t:.42,m:.42,w:26});for(const o of G.pots)if(segd(o.x,o.y,ox,oy,p.x,p.y)<26)smash(o);sfx('dash');
 if(headshot(e,a,6))x.n++;x.t=.125}
function chain(){G.chain++;G.chainT=2.6;G.top=max(G.top,G.chain)}
function die(e,a){
 if(e.dead)return;e.dead=1;G.kills++;if(random()<.55)G.ammo=min(maxK(),G.ammo+1);const pts=(e.big?1500:e.k==='sumo'?60:10)*min(1+floor(G.chain/3),12);G.score+=pts;gain(.05);
 const c=(e.big?40:e.k==='sumo'?6:random()<.6?1:2)+(up('lucky')&&random()<.5*up('lucky')?2:0);drop(e.x,e.y,c);
 if(e.seg)for(const s of e.seg){splat(s.x,s.y,rnd(0,TAU),1);sparks(s.x,s.y,8,'#5fe0bf')}else corpses.push({...e,cut:a+rnd(-.2,.2),t:0,vx:cos(a)*170,vy:sin(a)*170});
 splat(e.x,e.y,a,e.big?3:1);sparks(e.x,e.y-25,e.big?40:5,sk().glow);word(e.x,e.y-50,'+'+pts,min(16+G.chain*.4,30));sfx('cut',G.chain);slow=max(slow,e.big?1.1:.07);shake=max(shake,e.big?.6:.14);
 if(e.big){sfx('boom');flash=.25;G.pr=[];G.q=[];G.boss=null;for(const o of G.en)if(!o.dead&&o!==e)die(o,rnd(0,TAU))}
 if(up('bolt')&&++G.bolt>=(up('bolt')>1?3:4)){const o=G.en.filter(o=>open(o)&&!o.lit&&dist(o,e)<420).sort((p,q)=>dist(p,e)-dist(q,e))[0];if(o){G.bolt=0;fx.push({z:1,x:o.x,y:o.y,t:.3,m:.3,s:random()});drum(.6,200);strike(o,PI/2,2,'bolt')}}
}
function boom(e){
 e.dead=1;sfx('boom');shake=max(shake,.5);flash=max(flash,.1);fx.push({o:1,x:e.x,y:e.y,t:.4,m:.4,R:92,c:'#ffb02e'});splat(e.x,e.y,rnd(0,TAU),1.3);sparks(e.x,e.y-20,22,'#ff8a2e');G.kills++;if(e.lit){G.score+=20;drop(e.x,e.y,1)}
 for(const o of G.en)if(o!==e&&nearPt(o,e.x,e.y,86))strike(o,atan2(o.y-e.y,o.x-e.x),3,o.k==='bomb'?'':'boom');for(const o of G.pots)if(dist(o,e)<90)smash(o);if(dist(G.p,e)<74)hurt(e.x,e.y,DMG[e.k]);
}
function hurt(x,y,dmg=15){
 const p=G.p;if(p.inv>0||p.dash||G.exec||mode!=='play'||G.clear)return;dmg=Math.round(dmg*(1+min(G.wave,20)*.015));G.hp-=dmg;G.safe=0;word(p.x,p.y-72,'-'+dmg,22,'#ff6a78');p.inv=.85;shake=.5;stopT=.09;flash=.16;G.chain=0;sfx('hurt');sparks(p.x,p.y-25,14,'#ff3b50');const a=atan2(p.y-y,p.x-x);p.vx=cos(a)*520;p.vy=sin(a)*520;gain(.12);
 for(const e of G.en)if(!e.big&&open(e)&&e.st!=='fuse'){const d=dist(e,p);if(d<95){const b=atan2(e.y-p.y,e.x-p.x);e.x+=cos(b)*40;e.y+=sin(b)*40;e.st='stun';e.t=.45}}
 if(G.hp<=0){if(up('dawn')&&!G.ups.used){G.ups.used=1;G.hp=G.maxhp*.5;p.inv=2.5;tip('Second dawn',1.8);G.pr=[];sfx('pick');sparks(p.x,p.y,40,'#ffe28a');fx.push({o:1,x:p.x,y:p.y,t:.5,m:.5,R:200,c:'#ffe28a'});for(const e of G.en)if(!e.big&&dist(e,p)<200)die(e,atan2(e.y-p.y,e.x-p.x))}else{G.hp=0;finish()}}
}
function smash(o){if(o.dead)return;o.dead=1;sfx('pot');for(let i=0;i<9;i++)bits.push({x:o.x,y:o.y-14,vx:rnd(-190,190),vy:rnd(-240,20),r:rnd(3,6),t:rnd(.4,.7),c:i%3?'#c96f3c':'#fff1d0',g:1});const q=random();if(q<.16)G.items.push({k:'rice',x:o.x,y:o.y,t:0});else if(q<.34)G.items.push({k:'orb',x:o.x,y:o.y,t:0});else drop(o.x,o.y,floor(rnd(2,5)))}
function cutShot(b){if(b.back||b.dead)return;G.score+=5;gain(.02);sfx('clang');sparks(b.x,b.y,5,'#ffe28a');const o=up('parry')&&G.en.filter(open).sort((p,q)=>dist(p,b)-dist(q,b))[0];if(o){const a=atan2(o.y-b.y,o.x-b.x);b.back=1;b.t=3;b.vx=cos(a)*620;b.vy=sin(a)*620}else b.dead=1}
function perfect(){const p=G.p;if(G.en.some(e=>open(e)&&(e.st==='hit'||e.st==='charge'||e.st==='wind'&&e.t<.16)&&dist(e,p)<(e.big?150:105))||G.pr.some(b=>!b.back&&hypot(b.x+b.vx*.08-p.x,b.y+b.vy*.08-p.y)<48)){word(p.x,p.y-78,'Perfect dodge',24,'#8ff4ff');slow=max(slow,.45);gain(.15);G.score+=50}}
function dash(a,len){
 const p=G.p;if(p.dash||G.exec)return;if(p.ch<1&&!G.focusOn){word(p.x,p.y-72,'Catch your breath',16);return}perfect();if(!G.focusOn)p.ch--;p.dash={x0:p.x,y0:p.y,dx:cos(a),dy:sin(a),len,go:0,hit:new Set,n:0};p.a=a;if(abs(cos(a))>.1)p.face=cos(a)<0?-1:1;sfx('dash');learned(2);
}
function doDash(dt){
 const p=G.p,d=p.dash,ox=p.x,oy=p.y,st=min(2200*dt,d.len-d.go),a=atan2(d.dy,d.dx),bl=20+up('wide')*7;d.go+=st;p.x+=d.dx*st;p.y+=d.dy*st;let end=d.go>=d.len-.01;ghosts.push({x:ox,y:oy,f:p.face,t:.28});bound(p);
 for(const b of G.pr)if(segd(b.x,b.y,ox,oy,p.x,p.y)<bl+8)cutShot(b);for(const o of G.pots)if(segd(o.x,o.y,ox,oy,p.x,p.y)<bl+6)smash(o);
 for(const e of G.en){if(!open(e)||d.hit.has(e)||!nearSeg(e,ox,oy,p.x,p.y,bl))continue;d.hit.add(e);const r=strike(e,a,2);if(r<0){p.x=e.x-d.dx*(e.r+30);p.y=e.y-d.dy*(e.r+30);end=true;break}if(r){d.n++;if(d.n===1||!e.big)p.ch=min(maxCh(),p.ch+1);stopT=max(stopT,.03)}}
 if(end){p.dash=null;collide(p,14);p.vx=d.dx*160;p.vy=d.dy*160;p.inv=max(p.inv,.16);fx.push({l:1,x:d.x0,y:d.y0,x2:p.x,y2:p.y,t:.26,m:.26,w:bl});
  if(d.n>=3){word(p.x,p.y-84,d.n+' in one cut',28,'#ffe28a');G.score+=d.n*40;slow=max(slow,.28)}
  if(up('echo'))G.echo.push({x:d.x0,y:d.y0,x2:p.x,y2:p.y,t:.35});if(up('fire'))G.fires.push({x:d.x0,y:d.y0,x2:p.x,y2:p.y,t:1.2+up('fire')*.7,o:new Map});if(up('wavee'))blast(60+up('wavee')*24,0)}
}
function blast(R,dmg){const p=G.p;fx.push({o:1,x:p.x,y:p.y,t:.3,m:.3,R,c:sk().glow});for(const e of G.en)if(open(e)&&!e.lit&&nearPt(e,p.x,p.y,R)){const b=atan2(e.y-p.y,e.x-p.x);if(dmg)strike(e,b,dmg,'boom');if(!e.dead&&!e.big){e.x+=cos(b)*44;e.y+=sin(b)*44;if(e.k!=='bomb'){e.st='stun';e.t=.9}}}}
function slash(dir){
 const p=G.p;if(G.focusOn&&G.marks.length){execute();return}if(p.cd>0||p.dash||G.exec)return;p.combo=T-p.lastS<.6?(p.combo+1)%3:0;p.lastS=T;const spin=p.combo===2||up('whirl')&&p.combo===1,R=reach()+(spin?16:0);
 let t=null,bd=165;for(const e of G.en)if(open(e))for(const o of parts(e)){const d=dist(o,p)-e.r;if(d<bd){bd=d;t=o}}
 const a=t?atan2(t.y-p.y,t.x-p.x):dir??p.a;p.a=a;if(abs(cos(a))>.1)p.face=cos(a)<0?-1:1;p.cd=spin?.32:.2;p.sw=p.swM=spin?.26:.17;p.swa=a;p.swd=p.combo%2?-1:1;p.spin=spin;sfx('swing');
 const go=t?clamp(bd-26,0,60):18;p.vx+=cos(a)*go*9;p.vy+=sin(a)*go*9;const sp=spin?PI:1.25,ax=p.x+cos(a)*go*.7,ay=p.y+sin(a)*go*.7;fx.push({a,sp,R:R+8,t:p.sw,m:p.sw,d:p.swd,arc:1});let hit=0;
 const inArc=(o,r)=>{const d=hypot(o.x-ax,o.y-ay);return d<R+r&&(spin||d<r+14||abs(angd(atan2(o.y-ay,o.x-ax),a))<sp)};
 for(const e of G.en)if(open(e)&&parts(e).some(o=>inArc(o,e.r*.8))){const r=strike(e,atan2(e.y-p.y,e.x-p.x),1);if(r)hit++}
 for(const b of G.pr)if(inArc(b,12))cutShot(b);for(const o of G.pots)if(inArc(o,12))smash(o);
 if(hit){stopT=max(stopT,.035);p.sc=(p.sc||0)+hit*.4;while(p.sc>=1){p.sc--;p.ch=min(maxCh(),p.ch+1)}}learned(1);
}
function toggleFocus(){if(G.exec)return;if(G.focusOn){execute();return}if(G.focus<.25){word(G.p.x,G.p.y-72,'Focus not ready',16);return}G.focusOn=true;G.marks=[];G.markT=.12;sfx('focus');flash=.08;fx.push({o:1,x:G.p.x,y:G.p.y,t:.4,m:.4,R:180,c:'#8ff4ff'});if(up('drumm')){blast(110+up('drumm')*45,1);drum(.9,70)}}
function bound(o){o.x=clamp(o.x,M,WW-M);o.y=clamp(o.y,M+44,WH-M)}
function collide(o,r){for(const p of map.props)if(p.r){const dx=o.x-p.x,dy=o.y-p.y,d=hypot(dx,dy),q=p.r+r*.6;if(d<q){const s=q/(d||1);o.x=p.x+(d?dx:1)*s;o.y=p.y+dy*s}}bound(o)}
const shoot=(x,y,a,v,k)=>G.pr.push({x,y,vx:cos(a)*v,vy:sin(a)*v,k,t:4});

/* ---------- demons think ---------- */
function think(e,dt){
 const p=G.p,dx=p.x-e.x,dy=p.y-e.y,d=hypot(dx,dy)||1,a=atan2(dy,dx),sp=1.18+min(G.wave,25)*.03,q=max(.5,.95-G.wave*.03);e.t-=dt;if(e.hit)e.hit=max(0,e.hit-dt);
 const go=(v,b=a)=>{e.x+=cos(b)*v*dt;e.y+=sin(b)*v*dt;e.ph+=abs(v)*dt*.055},to=(s,t)=>{e.st=s;e.t=t};
 if(e.st==='in'){if(e.t<=0){to('walk',e.cd);if(e.big){shake=.6;sfx('boom')}}return}
 if(e.st==='stun'||e.st==='stun2'){if(e.t<=0)to('walk',.25);return}
 if(e.st==='fuse'){if(e.kx){e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=1-5*dt;e.ky*=1-5*dt}if(e.t<=0)boom(e);return}
 if(e.k!=='shield'&&e.k!=='dragon')e.f=a;if(!['hit','charge','wind','rest'].includes(e.st)&&abs(dx)>6)e.face=dx<0?-1:1;
 if(e.k==='grunt'){if(e.st==='walk'){if(d<88&&e.t<=0)to('wind',.4*q);else if(d>40)go(135*sp,a+sin(e.ph*.3)*.3)}else if(e.st==='wind'){e.a=a;if(e.t<=0)to('hit',.17)}else if(e.st==='hit'){go(520,e.a);if(d<34)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)to('rest',.5)}else if(e.t<=0)to('walk',.1)}
 else if(e.k==='archer'){if(e.st==='walk'){go(d<200?-105:d>300?115:0);if(d<300&&d>150)go(60,a+(e.cd>.6?1.57:-1.57));if(e.t<=0&&d<430){to('wind',.7*q);sfx('warn')}}else{if(e.t>.2)e.a=atan2(dy+p.vy*.18,dx+p.vx*.18);if(e.t<=0){shoot(e.x+cos(e.a)*18,e.y-6,e.a,520*sp,'arrow');sfx('shot');to('walk',rnd(1,1.7))}}}
 else if(e.k==='bomb'){go(165*sp);if(d<52){e.st='fuse';e.t=.5;sfx('warn')}}
 else if(e.k==='shield'){if(e.st==='walk'){e.f+=clamp(angd(a,e.f),-2.6*dt,2.6*dt);if(d<95&&abs(angd(a,e.f))<.5)to('wind',.42*q);else if(d>50)go(100*sp)}else if(e.st==='wind'){e.a=e.f;if(e.t<=0)to('hit',.22)}else if(e.st==='hit'){go(540,e.a);if(d<42)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)to('rest',.75)}else if(e.t<=0)to('walk',0)}
 else if(e.k==='ninja'){if(e.st==='walk'){go(d>240?230:130,a+(e.cd>.6?1.1:-1.1));if(e.t<=0&&d<330){to('wind',.46*q);sfx('warn')}}else if(e.st==='wind'){if(e.t>.18)e.a=a;if(e.t<=0){to('hit',.24);sfx('dash')}}else if(e.st==='hit'){go(1350,e.a);if(d<30)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)to('rest',.6)}else if(e.t<=0)to('walk',rnd(.4,.9))}
 else if(e.k==='wolf'){if(e.st==='walk'){go(255*sp,a+(d<190?(e.cd>.6?1.2:-1.2):.2));if(e.t<=0&&d<210)to('wind',.3*q)}else if(e.st==='wind'){if(e.t>.12)e.a=a;if(e.t<=0)to('hit',.3)}else if(e.st==='hit'){go(700,e.a);if(d<32)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)to('rest',.4)}else if(e.t<=0)to('walk',rnd(.4,1))}
 else if(e.k==='sumo'){if(e.st==='walk'){go(d>60?95*sp:0);if(e.t<=0&&d<300){to('wind',.45);sfx('warn')}}else if(e.st==='wind'){if(e.t<=0){leap(e,.65);e.j='rest'}}else if(e.st==='jump')jump(e,dt,82,.8);else if(e.t<=0)to('walk',rnd(.6,1.2))}
 else if(e.k==='tengu'){e.ph+=dt*9;if(e.st==='walk'){go(d<190?-150:d>280?190:0);go(120,a+1.57*(e.cd>.6?1:-1));if(e.t<=0){to('wind',.45*q);sfx('warn')}}else if(e.st==='wind'){e.a=a;if(e.t<=0){for(const i of[-1,0,1])shoot(e.x,e.y-12,a+i*.24,380,'feather');sfx('shot');to('walk',rnd(1.1,1.8))}}}
 else if(e.k==='oni')oni(e,dt,d,a,go,to);else if(e.k==='kitsune')fox(e,dt,d,a,go,to);else dragon(e,dt,d,a,to);
 if(!e.air&&!e.gone&&e.k!=='dragon'){if(e.k==='tengu')bound(e);else collide(e,e.r)}
}
function leap(e,t){e.st='jump';e.t=e.tm=t;e.air=1;e.sx=e.x;e.sy=e.y;e.tx=G.p.x;e.ty=G.p.y}
function jump(e,dt,R,rest){const p=G.p;if(e.t>.3){const k=min(1,dt*6);e.tx+=(p.x-e.tx)*k;e.ty+=(p.y-e.ty)*k}e.R=R;e.x+=(e.tx-e.x)*min(1,dt*8);e.y+=(e.ty-e.y)*min(1,dt*8);if(e.t<=0){e.air=0;e.x=e.tx;e.y=e.ty;sfx('boom');shake=max(shake,.5);fx.push({o:1,x:e.x,y:e.y,t:.4,m:.4,R,c:'#e8d2a8'});splat(e.x,e.y,0,.6);if(dist(p,e)<R)hurt(e.x,e.y,DMG[e.k]);for(const o of G.pots)if(dist(o,e)<R)smash(o);e.st='rest';e.t=rest;return true}}
function oni(e,dt,d,a,go,to){
 const lv=ceilv(),p=G.p;if(e.st==='walk'){go(d>110?130:0);if(e.t<=0){const o=['slam','fan','charge'].filter(k=>k!==e.last);e.last=o[floor(random()*2)];e.n=0;sfx('warn');if(e.last==='slam')leap(e,.85);else to(e.last==='fan'?'fan':'wind',.55)}}
 else if(e.st==='jump'){if(jump(e,dt,100,1.3)){const n=10;for(let i=0;i<n;i++)shoot(e.x,e.y,i/n*TAU,250,'ember');if(++e.n<2)leap(e,.75)}}
 else if(e.st==='fan'){if(e.t<=0){for(let i=0;i<7;i++)shoot(e.x,e.y-20,a+(i-3)*.24+(e.n%2?.12:0),300,'ember');sfx('shot');shake=max(shake,.15);if(++e.n>2+lv*.3)to('rest',1.3);else to('fan',.38)}}
 else if(e.st==='wind'){if(e.t>.17)e.a=a;if(e.t<=0){to('charge',.5);sfx('dash')}}
 else if(e.st==='charge'){go(920,e.a);if(d<62)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0||e.x<=M||e.x>=WW-M)if(++e.n<2)to('wind',.4);else to('rest',1.4)}else if(e.t<=0)to('walk',.5);
}
function fox(e,dt,d,a,go,to){
 const p=G.p;if(e.st==='walk'){go(d<220?-170:150);go(200,a+1.57);if(e.t<=0){sfx('warn');e.n=0;const o=['spiral','wind','blink'].filter(k=>k!==e.last);e.last=o[floor(random()*2)];if(e.last==='blink'){to('blink',.4);e.gone=1;sparks(e.x,e.y-40,24,'#8f9cff')}else to(e.last,e.last==='wind'?.4:.5)}}
 else if(e.st==='blink'){if(e.t<=0){const b=rnd(0,TAU);e.x=clamp(p.x+cos(b)*170,M+20,WW-M-20);e.y=clamp(p.y+sin(b)*140,M+70,WH-M-20);e.gone=0;sparks(e.x,e.y-40,24,'#8f9cff');to('wind',.38)}}
 else if(e.st==='spiral'){e.n+=dt*13;while(e.n>1){e.n--;e.m=(e.m||0)+.42;for(const o of[0,TAU/3,TAU/1.5])shoot(e.x,e.y-20,e.m+o,235,'fox')}if(e.t<-1.5){e.n=0;to('rest',1.3)}}
 else if(e.st==='wind'){if(e.t>.14)e.a=a;if(e.t<=0){to('charge',.28);sfx('dash');for(let i=-1;i<2;i+=2)shoot(e.x,e.y-20,a+i*.5,300,'fox')}}
 else if(e.st==='charge'){go(1300,e.a);if(d<54)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)if(++e.n<3)to('wind',.3);else to('rest',1.5)}else if(e.t<=0)to('walk',.7);
}
function dragon(e,dt,d,a,to){
 const slowt=e.st==='rest';e.f+=clamp(angd(a+(e.st==='walk'?sin(T*2)*.5:0),e.f),-1,1)*(slowt?.6:e.st==='breath'?1.5:2.5)*dt;const v=slowt?60:e.st==='breath'?130:e.st==='charge'?640:330;e.x+=cos(e.f)*v*dt;e.y+=sin(e.f)*v*dt;e.x=clamp(e.x,20,WW-20);e.y=clamp(e.y,40,WH-20);
 let o=e;for(const s of e.seg){const b=atan2(s.y-o.y,s.x-o.x),q=hypot(s.x-o.x,s.y-o.y);if(q>30){s.x=o.x+cos(b)*30;s.y=o.y+sin(b)*30}o=s}
 if(!slowt&&d<44)hurt(e.x,e.y,DMG[e.k]);
 if(e.st==='walk'&&e.t<=0){e.last=e.last==='breath'?'charge':'breath';sfx('warn');e.n=0;to(e.last==='breath'?'breath':'wind',e.last==='breath'?1.7:.5)}
 else if(e.st==='breath'){e.n+=dt*22;while(e.n>1){e.n--;shoot(e.x+cos(e.f)*50,e.y+sin(e.f)*50,e.f+rnd(-.28,.28),rnd(330,460),'ember')}if(e.t<=0)to('rest',1.7)}
 else if(e.st==='wind'){e.a=e.f;if(e.t<=0){to('charge',1);sfx('dash')}}else if(e.st==='charge'){if(e.t<=0)to('rest',1.5)}else if(e.st==='rest'&&e.t<=0)to('walk',1.8);
}

/* ---------- step ---------- */
function input(){
 let x=0,y=0;if(joy){x=joy.dx;y=joy.dy}x+=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);y+=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);const l=hypot(x,y);return l>1?[x/l,y/l]:[x,y];
}
function step(rt){
 const p=G.p;if(stopT>0){stopT-=rt;return}
 if(slow>0)slow-=rt;const aim=aiming();if(aim)G.aimB-=rt;else if(!atk?.len)G.aimB=min(1.3,G.aimB+rt*.9);
 if(G.focusOn)stepFocus(rt);if(G.exec)stepExec(rt);
 const dt=rt*(G.exec?.04:G.focusOn?.1:aim?.2:slow>0?.3:1),pt=rt*(G.exec?0:G.focusOn?.6:aim?.35:slow>0?.6:1);
 stepK(dt);G.kcd-=pt;if(G.ammo<maxK()&&(G.kt+=dt)>1.5){G.kt=0;G.ammo++}G.safe+=dt;if(G.safe>4&&G.hp<G.maxhp*.4&&!G.clear)G.hp=min(G.maxhp*.4,G.hp+5*dt);
 if(p.dash)doDash(rt);else if(!G.exec){
  const[ix,iy]=input(),v=212*(1+.12*up('swift')),k=min(1,pt*13);p.vx+=(ix*v-p.vx)*k;p.vy+=(iy*v-p.vy)*k;p.x+=p.vx*pt;p.y+=p.vy*pt;collide(p,14);const m=hypot(ix,iy);p.run=m>.15;if(p.run){p.walk+=pt*11*m;p.a=atan2(iy,ix);if(abs(ix)>.12&&p.sw<=0)p.face=ix<0?-1:1;p.moved=(p.moved||0)+pt;if(p.moved>.6)learned(0);if(random()<pt*7)bits.push({x:p.x,y:p.y,vx:-ix*30,vy:-10,r:rnd(2,4),t:.35,c:'#fff8',g:0})}}
 p.cd-=pt;p.sw=max(0,p.sw-pt);p.inv=max(0,p.inv-dt);if(p.ch<maxCh()){p.rt+=pt;if(p.rt>.8){p.rt=0;p.ch++}}
 if(atk&&!atk.len&&T-atk.t>.2&&!G.focusOn){if(atk.k)autoK();else slash()};
 if(G.chain&&(G.chainT-=dt)<=0)G.chain=0;
 for(const e of [...G.en])if(!e.dead)think(e,dt);
 for(let i=0;i<G.en.length;i++)for(let j=i+1;j<G.en.length;j++){const a=G.en[i],b=G.en[j];if(a.dead||b.dead||a.air||b.air||a.seg||b.seg)continue;const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||1,o=a.r+b.r+2-d;if(o>0){const wa=a.big?0:b.big?1:.5;a.x-=dx/d*o*wa;a.y-=dy/d*o*wa;b.x+=dx/d*o*(1-wa);b.y+=dy/d*o*(1-wa)}}
 for(const b of G.pr){if(b.dead)continue;if(b.k==='fox'&&!b.back&&b.t>2.6){const s=hypot(b.vx,b.vy),a=atan2(b.vy,b.vx),n=a+clamp(angd(atan2(p.y-b.y,p.x-b.x),a),-.8*dt,.8*dt);b.vx=cos(n)*s;b.vy=sin(n)*s}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;if(b.t<0||b.x<0||b.x>WW||b.y<0||b.y>WH)b.dead=1;else if(b.back){for(const e of G.en)if(!b.dead&&open(e)&&nearPt(e,b.x,b.y,8)&&strike(e,atan2(b.vy,b.vx),2,'bolt'))b.dead=1}else if(!p.dash&&p.inv<=0&&hypot(b.x-p.x,b.y-p.y+8)<17){b.dead=1;hurt(b.x-b.vx,b.y-b.vy,DMG[b.k])}else if(b.k==='arrow'&&map.props.some(o=>o.r&&o.k&&hypot(o.x-b.x,o.y-b.y)<o.r*.7))b.dead=1}
 for(const f of G.echo)if((f.t-=dt)<=0){f.dead=1;fx.push({l:1,g:1,x:f.x,y:f.y,x2:f.x2,y2:f.y2,t:.28,m:.28,w:18});sfx('dash');const a=atan2(f.y2-f.y,f.x2-f.x);for(const e of G.en)if(open(e)&&nearSeg(e,f.x,f.y,f.x2,f.y2,18))strike(e,a,1)}
 for(const f of G.fires){f.t-=dt;if(f.t<=0)f.dead=1;for(const e of G.en)if(open(e)&&!e.lit&&(f.o.get(e)||-9)<T-.8&&nearSeg(e,f.x,f.y,f.x2,f.y2,2)){f.o.set(e,T);strike(e,rnd(0,TAU),1,'boom')}}
 for(let i=0,n=up('crane');i<n;i++){const a=T*3+i/n*TAU,c={x:p.x+cos(a)*74,y:p.y+sin(a)*60};for(const b of G.pr)if(hypot(b.x-c.x,b.y-c.y)<20)cutShot(b);for(const e of G.en)if(open(e)&&(e.cr||0)<T&&nearPt(e,c.x,c.y,10)){e.cr=T+1.8;strike(e,a+1.57,1)}}
 for(const c of coins){c.t-=dt;c.x+=c.vx*pt;c.y+=c.vy*pt;c.vx*=1-4*pt;c.vy*=1-4*pt;const d=dist(c,p);if(d<120||G.clear&&c.t<11.6){const k=min(1,pt*(G.clear?9:7));c.x+=(p.x-c.x)*k;c.y+=(p.y-c.y)*k}if(d<24){c.dead=1;bank++;G.got++;sfx('coin')}if(c.t<=0)c.dead=1}coins=coins.filter(c=>!c.dead);
 for(const o of G.items){o.t+=dt;if(o.t>.3&&dist(o,p)<34){if(o.k==='rice'){if(G.hp>=G.maxhp)G.score+=100;else G.hp=min(G.maxhp,G.hp+30);word(p.x,p.y-72,'+30 health',20,'#b8ff9a')}else{G.focus=1;word(p.x,p.y-72,'Full focus',20,'#8ff4ff')}sfx('pick');o.dead=1}}
 for(const k of['en','pr','echo','fires','pots','items'])G[k]=G[k].filter(o=>!o.dead);
 if(G.q.length){G.sp-=dt;const n=G.en.length;if(tut<2&&n>=1)return;if(G.sp<=0&&n<5+G.wave*1.05||!n&&G.sp<.35){spawn(G.q.shift());G.sp=max(.12,.6-G.wave*.03)}}
 else if(!G.en.length&&!G.clear){G.clear=1.5;slow=.5;G.pr=[];G.focusOn=false;G.marks=[];const heal=G.wave%5===0?50:G.wave<5?20:8;if(heal&&G.hp<G.maxhp){G.hp=min(G.maxhp,G.hp+heal);word(p.x,p.y-80,'+'+heal,24,'#b8ff9a')}}
 if(G.clear&&!G.exec&&(G.clear-=rt)<=0){G.clear=0;atk=joy=null;LS.set('bank',bank);if(G.wave===15)finish(true);else offer()}
}

/* ---------- drawing ---------- */
const wx=x=>(x-cam.x)*cam.z*S+w/2,wy=y=>(y-cam.y)*cam.z*S+h/2;
function crescent(f,u){const p=G.p,x=p.x,y=p.y-20,a=f.a,R=f.R,s=f.sp,e=clamp((1-u)*1.9,0,1),a0=a-s*f.d,a1=a0+2*s*f.d*e;X.globalAlpha=min(1,u*2.4);for(const[c,k,i]of[[sk().glow,1.1,.5],[sk().steel,1,.66]]){X.fillStyle=c;X.beginPath();const n=14;for(let j=0;j<=n;j++){const b=a0+(a1-a0)*j/n;X[j?'lineTo':'moveTo'](x+cos(b)*R*k,y+sin(b)*R*k*.82)}for(let j=n;j>=0;j--){const b=a0+(a1-a0)*j/n,q=R*(1-(1-i)*(j/n));X.lineTo(x+cos(b)*q,y+sin(b)*q*.82)}X.fill()}X.globalAlpha=1}
function brush(x,y,x2,y2,W,f){const l=hypot(x2-x,y2-y);X.save();X.translate(x,y);X.rotate(atan2(y2-y,x2-x));P(X,f,0,0,'q',l*.5,-W,l,-W*.2,l+W*1.5,0,l,W*.3,'q',l*.5,W*.7,0,0);X.restore()}
function scarf(s,x,y,face,k,rt,col){s[0].x=x-face*4*k;s[0].y=y-33*k;for(let i=1;i<s.length;i++){const a=s[i-1],b=s[i];b.x-=face*46*rt*k;b.y+=(sin(T*6-i*.8)*34+6)*rt*k;const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||1,m=6.5*k;if(d>m){b.x=a.x+dx/d*m;b.y=a.y+dy/d*m}}X.lineCap=X.lineJoin='round';for(const[f,e]of[[INK,3.6],[col,0]])for(let i=1;i<s.length;i++){X.strokeStyle=f;X.lineWidth=(7.5-i*.4+e)*k;X.beginPath();X.moveTo(s[i-1].x,s[i-1].y);X.lineTo(s[i].x,s[i].y);X.stroke()}}
function sword(x,y,a,l,col){X.save();X.translate(x,y);X.rotate(a);L(X,INK,7,-8,0,l,-2);L(X,'#5a2a3a',4,-8,0,1,0);L(X,'#ffd65a',4.5,3,-4,3,4);P(X,col,5,-2.6,'q',l*.6,-4.5,l+3,-4,'q',l*.6,1.500,5,2.4);X.restore()}
function drawHero(p,rt){
 const s=sk(),run=p.run||p.dash,fr=p.dash?1:p.run?floor(p.walk)%4:0,sp=Art.heroS(skin,fr,run?'run':'idle');
 scarf(p.scarf,p.x,p.y,p.face,1,rt,s.scarf);const sw=p.sw>0,behind=sw&&sin(p.swa)<-.3;const arm=()=>{if(sw){const u=1-p.sw/p.swM,sp2=p.spin?PI:1.4,b=p.swa+(-sp2+2*sp2*u)*p.swd;sword(p.x+cos(b)*13,p.y-21+sin(b)*10,b,42,s.steel)}else if(p.dash){const b=atan2(p.dash.dy,p.dash.dx);sword(p.x+cos(b)*14,p.y-20+sin(b)*10,b,48,s.steel)}else sword(p.x+p.face*15,p.y-19-(run?abs(sin(p.walk*1.57))*2:sin(T*3)),p.face>0?(run?2.6:-.5):(run?.54:-2.64),36,s.steel)};
 if(behind)arm();if(p.inv>.2&&!p.dash&&floor(T*16)%2)X.globalAlpha=.4;X.save();X.translate(p.x,p.y);X.scale(p.face,1);if(p.dash)X.rotate(.28);else if(!run)X.scale(1,1+sin(T*3)*.018);Art.put(X,sp);X.restore();X.globalAlpha=1;if(!behind)arm();
}
function drawFoe(e){
 const w2=['wind','fan','breath','fuse','jump','charge','spiral'].includes(e.st)?1:0,fr=floor(e.ph)%4;
 if(e.k==='dragon'){for(let i=e.seg.length;i--;){const s=e.seg[i],o=i?e.seg[i-1]:e,k=i>9?1-(i-9)*.12:1;X.save();X.translate(s.x,s.y-10);X.rotate(atan2(o.y-s.y,o.x-s.x));X.scale(k,k);Art.put(X,e.hit>0?Art.white(Art.foe('dseg')):Art.foe('dseg'));X.restore()}X.save();X.translate(e.x,e.y-12);X.rotate(e.f);let s=Art.foe('dhead',0,w2);Art.put(X,e.hit>0?Art.white(s):s);X.restore();return}
 let y=e.y,s=Art.foe(e.k,e.k==='bomb'&&w2?0:fr,e.st==='fuse'?floor(e.t*16)%2:w2);if(e.air)y-=sin(clamp(1-e.t/e.tm,0,1)*PI)*230;if(e.k==='tengu')y-=22+sin(T*5+e.cd*9)*5;
 X.save();X.translate(e.x+(e.hit>0?rnd(-3,3):0),y);X.scale(e.face,1);const bob=e.st==='walk'?abs(sin(e.ph*1.57))*3:0;X.translate(0,-bob);if(e.st==='hit'||e.st==='charge')X.rotate(.18);if(e.st==='rest'&&e.big)X.scale(1.03,.95+sin(T*12)*.02);Art.put(X,e.hit>0?Art.white(s):s);X.restore();
 if(e.k==='shield'&&e.guard>0){X.save();X.translate(e.x+cos(e.f)*17,y-20+sin(e.f)*10);X.rotate(abs(cos(e.f))>.35?0:1.2);X.scale(abs(cos(e.f))*.5+.75,1);Art.put(X,Art.foe('plate'));X.restore()}
 if(e.st==='stun'||e.big&&e.st==='rest'){const top=e.big?165:62;for(let i=0;i<3;i++){const a=T*6+i*2.09;O(X,INK,e.x+cos(a)*20,y-top+sin(a)*6,5.5);O(X,'#ffd93b',e.x+cos(a)*20,y-top+sin(a)*6,3.7)}}
}
function drawWorld(rt){
 const k=S*dpr*cam.z,sh=calm?0:min(1,shake)*13,ox=rnd(-sh,sh),oy=rnd(-sh,sh),vw=w/S/cam.z,vh=h/S/cam.z,x0=cam.x-vw/2,y0=cam.y-vh/2;
 X.setTransform(k,0,0,k,(w/2*dpr)-(cam.x+ox)*k,(h/2*dpr)-(cam.y+oy)*k);X.drawImage(map.cv,0,0,WW,WH);if(!G)return;const p=G.p;
 const shd=(x,y,r)=>{X.fillStyle='rgba(28,12,52,.27)';X.beginPath();X.ellipse(x+r*.45,y+1,r*1.25,r*.42,.12,0,TAU);X.fill()};
 for(const f of G.fires)for(let i=0;i<9;i++){const u=(i+.5)/9,x=f.x+(f.x2-f.x)*u,y=f.y+(f.y2-f.y)*u,hh=(26+sin(T*15+i*2)*6)*min(1,f.t*2);P(X,'#ff5a26',x-9,y,'q',x-8,y-hh*.6,x+sin(T*9+i)*4,y-hh,'q',x+9,y-hh*.5,x+9,y,'q',x,y+8,x-9,y);P(X,'#ffd23f',x-5,y,'q',x-4,y-hh*.35,x,y-hh*.6,'q',x+5,y-hh*.3,x+5,y,'q',x,y+4,x-5,y)}
 for(const e of G.en){
  if(e.st==='in'){const u=1-e.t/(e.big?1.1:.5);O(X,'#1d1230',e.x,e.y,e.r*1.7*u,e.r*.8*u);O(X,'#7b3fb0',e.x,e.y,e.r*1.1*u,e.r*.45*u);continue}if(e.gone)continue;
  if(e.air){X.globalAlpha=.32;O(X,'#e8152f',e.tx,e.ty,e.R||90,(e.R||90)*.8);X.globalAlpha=1;X.strokeStyle='#fff';X.lineWidth=3;X.beginPath();X.ellipse(e.tx,e.ty,(e.R||90)*(1-max(0,e.t/e.tm)*.7),(e.R||90)*.8*(1-max(0,e.t/e.tm)*.7),0,0,TAU);X.stroke();continue}
  if(e.seg)for(const s of e.seg)shd(s.x+4,s.y+14,17);shd(e.x,e.y,e.r);
  if(e.st==='wind'&&e.k!=='tengu'&&e.k!=='sumo'){const len={archer:520,ninja:300,wolf:210,oni:440,kitsune:350,dragon:520}[e.k],hw={archer:2.5,ninja:12,wolf:14,oni:46,kitsune:36,dragon:34}[e.k];X.save();X.translate(e.x,e.y);X.rotate(e.a||e.f);X.globalAlpha=e.t<.17?.75:.34;X.fillStyle='#ff1f3d';if(len){X.beginPath();X.moveTo(0,-hw*.6);X.lineTo(len,-hw);X.lineTo(len+hw,0);X.lineTo(len,hw);X.lineTo(0,hw*.6);X.fill()}else{X.beginPath();X.moveTo(0,0);X.arc(0,0,100,-.42,.42);X.fill()}X.restore()}
  if(e.st==='fuse'){X.globalAlpha=.3;O(X,'#ff4a1f',e.x,e.y,86,70);X.globalAlpha=1}}
 for(const f of G.echo){X.globalAlpha=.35;brush(f.x,f.y-14,f.x2,f.y2-14,14,'#2b1c5a');X.globalAlpha=1}
 if(mode!=='end'||G.hp>0){shd(p.x,p.y,16);
  X.lineWidth=4;X.strokeStyle='#17101f66';X.beginPath();X.ellipse(p.x,p.y,27,18,0,0,TAU);X.stroke();const n=maxCh();for(let i=0;i<n;i++){const a0=PI*.5+(i-n/2)*TAU/n+.09,full=G.focusOn||i<p.ch,part=!full&&i===p.ch?p.rt/.8:1;if(!full&&i>p.ch)continue;X.strokeStyle=G.focusOn?'#8ff4ff':full?sk().glow:'#ffffffaa';X.lineWidth=4.500;X.beginPath();X.ellipse(p.x,p.y,27,18,0,a0,a0+(TAU/n-.18)*part);X.stroke()}}
 const list=[];const vis=(x,y,m=120)=>x>x0-m&&x<x0+vw+m&&y>y0-40&&y<y0+vh+200;
 for(const o of map.props)if(o.k&&vis(o.x,o.y,150))list.push([o.y+(o.k==='shrine'?-20:0),0,o]);for(const o of G.pots)if(vis(o.x,o.y))list.push([o.y,1,o]);for(const e of G.en)if(e.st!=='in'&&!e.gone)list.push([e.air?9999:e.y,2,e]);for(const e of corpses)list.push([e.y-1,3,e]);for(const o of G.items)list.push([o.y,4,o]);for(const c of coins)list.push([c.y,5,c]);if(mode!=='end'||G.hp>0)list.push([p.y,6,p]);list.sort((a,b)=>a[0]-b[0]);
 for(const g of ghosts){X.globalAlpha=g.t*1.7;X.save();X.translate(g.x,g.y);X.scale(g.f,1);X.rotate(.28);Art.put(X,Art.white(Art.heroS(skin,1,'run')));X.restore();X.globalAlpha=1}
 for(const[,t,o]of list){
  if(t===0){const big=o.k==='tree'||o.k==='bamboo'||o.k==='torii',hide=big&&p.y<o.y&&p.y>o.y-150&&abs(p.x-o.x-(o.k==='torii'?0:0))<(o.k==='tree'?80:o.k==='torii'?90:45);X.save();X.translate(o.x,o.y);if(!calm&&(o.k==='tree'||o.k==='bamboo'))X.transform(1,0,sin(T*1.1+o.x)*.014,1,0,0);if(hide)X.globalAlpha=.42;Art.put(X,Art.prop(o.k,mapI,o.v));X.restore()}
  else if(t===1){shd(o.x,o.y,11);X.save();X.translate(o.x,o.y);Art.put(X,Art.prop('pot',mapI));X.restore()}else if(t===2)drawFoe(o);
  else if(t===3){const u=max(0,o.t-.06),sl=min(1,u*6),al=clamp(1-(u-.3)*2,0,1),s=Art.foe(o.k,0,0),cy=-26*(o.big?2.6:o.k==='sumo'?1.6:1);for(const q of[-1,1]){X.save();X.globalAlpha=al;X.translate(o.x+cos(o.cut)*q*sl*18-sin(o.cut)*q*sl*10,o.y+cy+sin(o.cut)*q*sl*18+cos(o.cut)*q*sl*10);X.rotate(o.cut);X.beginPath();X.rect(-200,q>0?0:-200,400,200);X.clip();X.rotate(-o.cut+q*sl*.12);X.translate(0,-cy);X.scale(o.face,1);Art.put(X,o.t<.07?Art.white(s):s);X.restore()}if(o.t<.15){X.save();X.translate(o.x,o.y+cy);X.rotate(o.cut);O(X,'#fff',0,0,o.r*3.4,2.6);X.restore()}}
  else if(t===4){const y=o.y-12-abs(sin(T*4))*6;shd(o.x,o.y,10);if(o.k==='rice'){P(X,INK,o.x-17,y+13,'q',o.x-14,y-8,o.x,y-17,'q',o.x+14,y-8,o.x+17,y+13);P(X,'#fff',o.x-13,y+10,'q',o.x-11,y-6,o.x,y-13,'q',o.x+11,y-6,o.x+13,y+10);P(X,'#23432f',o.x-6,y+10,o.x-6,y,o.x+6,y,o.x+6,y+10)}else{X.drawImage(Art.glow,o.x-32,y-32,64,64);O(X,INK,o.x,y,13);O(X,'#39d5e8',o.x,y,10);O(X,'#d5fbff',o.x-3,y-3,4)}}
  else if(t===5){const q=abs(cos(T*5+o.x));O(X,INK,o.x,o.y-5,3+5.5*q,8.500);O(X,'#ffc933',o.x,o.y-5,1+5.200*q,6.300);if(q>.5)O(X,'#a86a10',o.x,o.y-5,2*q,2)}
  else drawHero(o,rt)}
 for(let i=0,n=up('crane');i<n;i++){const a=T*3+i/n*TAU,fl=sin(T*18)*7;X.save();X.translate(p.x+cos(a)*74,p.y-18+sin(a)*60);X.rotate(a+PI/2);for(const[f,z]of[[INK,1.35],['#fff',1]]){X.save();X.scale(z,z);P(X,f,17,-1,3,-5,-3,-17-fl,-6,-3,-16,0,-6,3,-3,17+fl,3,5);X.restore()}X.restore()}
 for(const b of G.pr){X.save();X.translate(b.x,b.y-10);const a=atan2(b.vy,b.vx);if(b.k==='arrow'){X.rotate(a);L(X,'#ffffff66',3,-60,0,-22,0);L(X,INK,6,-22,0,12,0);L(X,'#b98a48',2.6,-22,0,12,0);P(X,INK,24,0,8,-8,8,8);P(X,'#ff5a4a',20,0,10,-4,10,4);P(X,'#fff',-26,-6,-14,0,-26,6,-21,0)}else if(b.k==='feather'){X.rotate(a);P(X,INK,20,0,'q',0,-11,-20,0,'q',0,11,20,0);P(X,'#8a62c8',14,0,'q',0,-6,-14,0,'q',0,6,14,0);L(X,'#fff',1.5,-14,0,14,0)}else{const f=b.k==='fox';X.rotate(a);P(X,f?'#5b6cff':'#ff5a26',10,-9,'q',-14,-10,-30,sin(T*20+b.x)*5,'q',-14,10,10,9);O(X,INK,0,0,12.5);O(X,f?'#7f8cff':'#ff8a2e',0,0,9.800);O(X,f?'#eef0ff':'#fff0a8',1,0,5.200)}X.restore()}
 for(const b of G.kn){X.save();X.translate(b.x,b.y);X.rotate(atan2(b.vy,b.vx));L(X,sk().glow,5,-60,0,-14,0);kunai(1);X.restore()}
 for(const f of fx){const u=f.t/f.m;if(f.star){X.save();X.translate(f.x,f.y);X.rotate(u);for(const[c,z]of[[INK,1.18],['#ffd93b',1],['#fff',.55]]){X.fillStyle=c;X.beginPath();for(let i=0;i<16;i++){const q=(i%2?.38:1)*f.R*z*(1.25-u*.5)*min(1,u*3);X.lineTo(cos(i*PI/8)*q,sin(i*PI/8)*q)}X.fill()}X.restore();continue}if(f.arc)crescent(f,u);else if(f.o){X.globalAlpha=min(1,u*1.6);for(const[c,q]of[[INK,20],[f.c,13]]){X.strokeStyle=c;X.lineWidth=q*u;X.beginPath();X.ellipse(f.x,f.y,f.R*(1.06-u*.6),f.R*(1.06-u*.6)*.82,0,0,TAU);X.stroke()}X.globalAlpha=1}
  else if(f.z){X.lineJoin='miter';for(const[c,q]of[[INK,14],['#ffe14d',8],['#fff',3]]){X.strokeStyle=c;X.lineWidth=q*u;X.beginPath();X.moveTo(f.x+30,f.y-460);for(let i=1;i<7;i++)X.lineTo(f.x+(i%2?-1:1)*(26-i*3)*(1+f.s),f.y-460+i*66);X.lineTo(f.x,f.y);X.stroke()}}
  else{X.globalAlpha=f.g?.55:1;brush(f.x,f.y-18,f.x2,f.y2-18,f.w*u*1.5,f.g?'#2b1c5a':sk().glow);if(!f.g)brush(f.x,f.y-18,f.x2,f.y2-18,f.w*u*.8,'#fff');X.globalAlpha=1}}
 if(!calm||mapI){X.globalCompositeOperation='lighter';for(const o of map.props)if((o.k==='lantern'||o.k==='shrine')&&vis(o.x,o.y,160)){const q=(o.k==='shrine'?260:mapI?190:110)*(1+sin(T*7+o.x)*.03);X.globalAlpha=mapI?.9:.5;X.drawImage(Art.glow,o.x-q/2,o.y-40-q/2,q,q)}X.globalAlpha=1;X.globalCompositeOperation='source-over'}
 for(const b of bits){X.globalAlpha=min(1,b.t*3.5);if(b.s){X.font=`400 ${b.z}px "Potta One",sans-serif`;X.textAlign='center';X.lineWidth=6;X.lineJoin='round';X.strokeStyle=INK;X.strokeText(b.s,b.x,b.y);X.fillStyle=b.c;X.fillText(b.s,b.x,b.y)}else if(b.mask){X.save();X.translate(b.x,b.y);X.rotate(T*14);O(X,INK,0,0,12);O(X,'#fff7ea',0,0,9.5);P(X,'#ff2f45',-6,-1,-1,1,-6,3);P(X,'#ff2f45',6,-1,1,1,6,3);X.restore()}else O(X,b.c,b.x,b.y,b.r)}X.globalAlpha=1;
 for(const e of G.en)if(!e.big&&e.mhp>1&&e.hp<e.mhp&&open(e)){const y=e.y-(e.k==='sumo'?104:72);X.fillStyle=INK;X.fillRect(e.x-21,y,42,8);X.fillStyle='#ff3b55';X.fillRect(e.x-19,y+2,38*max(0,e.hp/e.mhp),4)}
 if(atk?.len&&atk.k){const a=snapK(atk.a),x0=p.x,y0=p.y-24,hit=lineHits(x0,y0,a,560)[0],len=hit?hit.t:560,ok=G.ammo>0;atk.fa=a;X.globalAlpha=ok?.95:.35;X.setLineDash([14,10]);X.lineDashOffset=-T*60;L(X,INK,8,x0,y0,x0+cos(a)*len,y0+sin(a)*len);L(X,hit?.head?'#ffd93b':'#fff',4,x0,y0,x0+cos(a)*len,y0+sin(a)*len);X.setLineDash([]);X.globalAlpha=1;for(const e of G.en)if(open(e)&&dist(e,p)<580)reticle(headOf(e),hit?.e===e&&hit.head)}
 else if(atk?.len){const a=atk.a,x2=clamp(p.x+cos(a)*atk.len,M,WW-M),y2=clamp(p.y+sin(a)*atk.len,M+44,WH-M),ok=p.ch>0||G.focusOn;X.globalAlpha=ok?.9:.35;brush(p.x,p.y-10,x2,y2-10,15,INK);brush(p.x,p.y-10,x2,y2-10,9,sk().glow);X.globalAlpha=ok?.75:.3;X.save();X.translate(x2,y2);X.scale(cos(a)<0?-1:1,1);Art.put(X,Art.white(Art.heroS(skin,1,'run')));X.restore();X.globalAlpha=1;
  for(const e of G.en)if(open(e)&&nearSeg(e,p.x,p.y,x2,y2,20)){const y=e.y-(e.big?80:e.k==='sumo'?110:74),b=facing(e,a);for(const[c,q]of[[INK,10],[b?'#ffe28a':'#ff3b50',5]]){if(b)L(X,c,q,e.x-9,y,e.x+9,y);else{L(X,c,q,e.x-8,y-8,e.x+8,y+8);L(X,c,q,e.x+8,y-8,e.x-8,y+8)}}}}
}
function kunai(k){X.save();X.scale(k,k);L(X,INK,7,-12,0,2,0);P(X,INK,24,0,6,-9,0,0,6,9);X.strokeStyle=INK;X.lineWidth=6;X.beginPath();X.arc(-16,0,4,0,TAU);X.stroke();X.strokeStyle='#dfe6f2';X.lineWidth=2.4;X.beginPath();X.arc(-16,0,4,0,TAU);X.stroke();L(X,'#dc2a3e',3.6,-11,0,1,0);P(X,'#f4f7ff',20,0,7,-5.500,2.500,0,7,5.500);P(X,'#aab6cc',20,0,7,5.500,2.500,0);X.restore()}
function reticle(q,hot,n){const R=q.r+(hot?5:8)+(hot?sin(T*18)*1.500:0);for(const[c,W]of[[INK,7],[hot?'#ffd93b':'#ffffffcc',3.2]]){X.strokeStyle=c;X.lineWidth=W;X.lineCap='butt';for(let i=0;i<4;i++){X.beginPath();X.arc(q.x,q.y,R,i*PI/2+.32,i*PI/2+1.25);X.stroke();const a=i*PI/2;L(X,c,W,q.x+cos(a)*(R-5),q.y+sin(a)*(R-5),q.x+cos(a)*(R+5),q.y+sin(a)*(R+5))}}if(n){X.font='400 19px "Potta One",sans-serif';X.textAlign='center';X.lineWidth=6;X.strokeStyle=INK;X.strokeText(n,q.x+R+9,q.y-R+4);X.fillStyle='#ffd93b';X.fillText(n,q.x+R+9,q.y-R+4)}}
// everything drains to grey except the ronin, the marked demons and the route between them
function drawFocus(rt){
 const list=G.exec?G.exec.list.slice(G.exec.i):G.marks,on2=G.focusOn||G.exec;if(!on2)return;const k=S*dpr*cam.z,p=G.p;X.setTransform(k,0,0,k,w/2*dpr-cam.x*k,h/2*dpr-cam.y*k);
 const pts=[{x:p.x,y:p.y-22},...list.map(headOf)];X.setLineDash([3,11]);X.lineDashOffset=-T*40;for(let i=1;i<pts.length;i++){L(X,INK,9,pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y);L(X,sk().glow,4.500,pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y)}X.setLineDash([]);
 for(const e of[...new Set(list)].sort((a,b)=>a.y-b.y))if(!e.dead)drawFoe(e);if(G.exec)for(const f of fx)if(f.l){const u=f.t/f.m;brush(f.x,f.y-18,f.x2,f.y2-18,f.w*u*1.5,sk().glow);brush(f.x,f.y-18,f.x2,f.y2-18,f.w*u*.8,'#fff')}drawHero(p,0);
 for(const e of new Set(list))if(!e.dead)reticle(headOf(e),true,list.map((m,i)=>m===e?i+1:0).filter(Boolean).join(' '));for(const b of bits)if(b.s){X.globalAlpha=min(1,b.t*3.5);X.font=`400 ${b.z}px "Potta One",sans-serif`;X.textAlign='center';X.lineWidth=6;X.lineJoin='round';X.strokeStyle=INK;X.strokeText(b.s,b.x,b.y);X.fillStyle=b.c;X.fillText(b.s,b.x,b.y)}X.globalAlpha=1;
 if(!G.exec)for(const e of G.en)if(markable(e)&&!list.includes(e)&&dist(e,p)<430)reticle(headOf(e),false);
}
let fa=0;
function overlay(rt){
 X.setTransform(dpr,0,0,dpr,0,0);const t=map.t;if(t.tint){X.fillStyle=t.tint;X.fillRect(0,0,w,h)}
 for(const f of fall){if(mode!=='pause'){const v=G&&(G.focusOn||aiming())?.25:1;f.y+=rt*.075*f.s*v;f.x+=rt*(sin(T+f.p)*.02-.025)*v;if(f.y>1.04)f.y=-.04;if(f.x<-.04)f.x=1.04}const x=((f.x-cam.x/WW*1.2*f.s)%1+1)%1*w,y=((f.y-cam.y/WH*f.s)%1+1)%1*h;if(mapI===2)O(X,'#ffffffdd',x,y,2.6*f.s);else O(X,t.fall[f.p>3?0:1],x,y,5.500*f.s,3*f.s,T*f.s+f.p)}
 X.drawImage(vig,0,0,w,h);fa+=((G?.focusOn||G?.exec?1:G&&aiming()?.55:0)-fa)*min(1,rt*12);
 if(fa>.02){const full=G?.focusOn||G?.exec;if(full){X.globalCompositeOperation='saturation';X.globalAlpha=fa*.92;X.fillStyle='#808080';X.fillRect(0,0,w,h);X.globalCompositeOperation='source-over'}X.globalAlpha=fa*(full?.36:.16);X.fillStyle=full?'#1a0d2e':'#0a3a6b';X.fillRect(0,0,w,h);X.globalAlpha=fa;X.drawImage(vig,0,0,w,h);X.globalAlpha=1}
 if(flash>0&&!calm){X.globalAlpha=min(.4,flash*3);X.fillStyle='#fff';X.fillRect(0,0,w,h);X.globalAlpha=1}
}
const txt=(s,x,y,z,c='#fff',al='left')=>{X.font=`400 ${z}px "Potta One",sans-serif`;X.textAlign=al;X.lineJoin='round';X.lineWidth=z*.28;X.strokeStyle=INK;X.strokeText(s,x,y);X.fillStyle=c;X.fillText(s,x,y)};
const pads=()=>({joy:{x:I.l+88*U,y:h-I.b*.6-104*U},atk:{x:w-I.r-76*U,y:h-I.b*.6-92*U,r:43*U},foc:{x:w-I.r-68*U,y:h-I.b*.6-190*U,r:32*U},kn:{x:w-I.r-166*U,y:h-I.b*.6-62*U,r:30*U}});
function hudDraw(){
 X.setTransform(dpr,0,0,dpr,0,0);
 X.save();X.translate(I.l,I.t);const hw=min(150+(G.maxhp-100)*.5,w*.42),hr=max(0,G.hp/G.maxhp);G.lag+=(max(0,G.hp)-G.lag)*.06;const bar=(x,y,W,H)=>{X.beginPath();X.moveTo(x+6,y);X.lineTo(x+W,y);X.lineTo(x+W-6,y+H);X.lineTo(x,y+H);X.closePath()};
 X.fillStyle=INK;bar(11,11,hw+8,28);X.fill();X.save();bar(15,15,hw,20);X.clip();X.fillStyle='#5b5068';X.fillRect(15,15,hw,20);X.fillStyle='#fff';X.fillRect(15,15,hw*G.lag/G.maxhp,20);X.fillStyle=hr>.5?'#43c463':hr>.25?'#ffb02e':floor(T*6)%2?'#ff3b55':'#ff8a96';X.fillRect(15,15,hw*hr,20);X.fillStyle='#ffffff40';X.fillRect(15,15,hw*hr,7);X.restore();txt(Math.ceil(max(0,G.hp)),24,32,16);
 const y=46;txt(floor(G.score),14,y+20,24);const m=X.measureText(floor(G.score)).width;O(X,INK,34+m,y+12,9);O(X,'#ffc933',34+m,y+12,6.500);txt(G.got,48+m,y+18,17,'#ffe28a');txt(`Wave ${G.wave}`,14,y+42,15);X.restore();
 if(G.chain>2){X.save();X.translate(-I.r,I.t);const k=1+max(0,G.chainT-2.45)*2;txt(G.chain,w-14,92+10*k,40*k,'#ffe28a','right');txt('chain',w-16,122,16,'#fff','right');X.fillStyle=INK;X.fillRect(w-96,130,82,7);X.fillStyle='#ffe28a';X.fillRect(w-94,132,78*max(0,G.chainT/2.6),3);X.restore()}
 if(G.boss){const W=min(w>h?w*.33:w*.62,460),x=(w-W)/2,yy=I.t+(w>h?22:112),n={oni:'Gate oni',kitsune:'Nine-tailed fox',dragon:'River dragon'}[G.boss.k];X.fillStyle=INK;X.fillRect(x-4,yy,W+8,18);X.fillStyle='#5b5068';X.fillRect(x,yy+4,W,10);X.fillStyle=G.boss.st==='rest'?'#ffd93b':'#ff3b55';X.fillRect(x,yy+4,W*max(0,G.boss.hp/G.boss.mhp),10);txt(n,w/2,yy+38,17,'#fff','center')}
 for(const e of G.en){const x=wx(e.x),yy=wy(e.y-20);if(x>0&&x<w&&yy>0&&yy<h)continue;const a=atan2(yy-h/2,x-w/2),q=min((w/2-24)/abs(cos(a)||.001),(h/2-24)/abs(sin(a)||.001));X.save();X.translate(w/2+cos(a)*q,h/2+sin(a)*q);X.rotate(a);P(X,INK,15,0,-10,-12,-5,0,-10,12);P(X,e.big?'#ffd93b':'#ff3b55',10,0,-5,-7,-2,0,-5,7);X.restore()}
 const D=pads();if(!fine){const j=joy||{x:D.joy.x,y:D.joy.y,dx:0,dy:0};X.globalAlpha=joy?.5:.32;O(X,INK,j.x,j.y,54*U);X.globalAlpha=joy?.95:.6;X.strokeStyle='#fff';X.lineWidth=3;X.beginPath();X.arc(j.x,j.y,54*U,0,TAU);X.stroke();O(X,'#fff',j.x+j.dx*34*U,j.y+j.dy*34*U,24*U);
  const A=D.atk;X.globalAlpha=atk?.9:.72;O(X,INK,A.x,A.y,A.r+4);O(X,'#dc2a3e',A.x,A.y,A.r);X.globalAlpha=1;X.save();X.translate(A.x-13*U,A.y+13*U);X.scale(U*1.15,U*1.15);sword(0,0,-PI/4,36,'#fff');X.restore();
  const K=D.kn;X.globalAlpha=atk?.k?.95:.78;O(X,INK,K.x,K.y,K.r+4);O(X,G.ammo?'#2f6f9e':'#6b6474',K.x,K.y,K.r);X.globalAlpha=1;X.save();X.translate(K.x-1,K.y);X.rotate(-PI/4);kunai(U*1.15);X.restore();txt(G.ammo,K.x+K.r*.8,K.y+K.r+3,18,G.ammo?'#fff':'#ff8a96','center')}else{txt(G.ammo+' kunai',w-24,h-104,16,'#fff','right')}
 if(G.focusOn&&G.marks.length)txt(fine?'Click to strike':'Tap the sword to strike',w>h?w*.45:w/2,w>h?h-I.b-16:pads().foc.y-pads().foc.r-24,20,'#ffd93b','center')
 const F=D.foc,r=F.r,rdy=G.focus>=.25;if(fine){F.x=w-60;F.y=h-60}X.globalAlpha=.85;if(rdy&&!G.focusOn){X.globalAlpha=.5+sin(T*5)*.25;O(X,'#8ff4ff',F.x,F.y,r+12);X.globalAlpha=.85}O(X,INK,F.x,F.y,r+7);X.globalAlpha=1;X.strokeStyle='#5b5068';X.lineWidth=6;X.beginPath();X.arc(F.x,F.y,r+1,0,TAU);X.stroke();X.strokeStyle=G.focus>=1&&floor(T*5)%2?'#fff':'#39d5e8';X.beginPath();X.arc(F.x,F.y,r+1,-PI/2,-PI/2+TAU*G.focus);X.stroke();const c=G.focusOn?'#fff':rdy?'#8ff4ff':'#8c8494';P(X,c,F.x-17*U,F.y,'q',F.x,F.y-19*U,F.x+17*U,F.y,'q',F.x,F.y+19*U,F.x-17*U,F.y);O(X,INK,F.x,F.y,6.500*U);O(X,c,F.x-1.500*U,F.y-2*U,2*U);
}
const menuS=Array.from({length:9},()=>({x:180,y:400}));
function menuDraw(rt){
 const r=$('stage').getBoundingClientRect(),z=min(r.height/92,r.width/112,5.2),x=r.left+r.width/2,y=r.top+r.height/2+36*z,s=SKINS[look],got=own.includes(s.id);
 X.setTransform(dpr,0,0,dpr,0,0);X.save();X.translate(x,y-30*z);for(let i=0;i<14;i++){X.rotate(TAU/14);X.fillStyle=s.glow+(i%2?'38':'60');X.beginPath();X.moveTo(0,0);const q=60*z,a=T*.12;X.lineTo(cos(a-.17)*q,sin(a-.17)*q);X.lineTo(cos(a+.17)*q,sin(a+.17)*q);X.fill()}X.restore();
 O(X,'#1c0c3455',x+5*z,y,24*z,6*z);scarf(menuS,x,y,1,z,rt,s.scarf);X.save();X.translate(x,y);X.scale(z,z*(1+sin(T*3)*.012));if(!got)X.globalAlpha=1;const sp=Art.heroS(look,0,'idle',min(6,4*dpr*.8));Art.put(X,sp);sword(15,-19,-.6,36,s.steel);X.restore();
}
function frame(t){
 const rt=min((t-last)/1000||0,.034);last=t;T+=rt;if(mode==='play')step(rt);
 const v=mode==='pause'||mode==='pick'?0:rt*(G?.focusOn?.4:slow>0?.5:1);shake=max(0,shake-rt*1.4);flash=max(0,flash-rt);if(mode==='end')slow-=rt;
 for(const b of bits){b.t-=v;b.x+=b.vx*v;b.y+=b.vy*v;if(b.g)b.vy+=420*v;else if(!b.s){b.vx*=1-3*v;b.vy*=1-3*v}}bits=bits.filter(b=>b.t>0);for(const f of fx)f.t-=v;fx=fx.filter(f=>f.t>0);for(const g of ghosts)g.t-=v;ghosts=ghosts.filter(g=>g.t>0);for(const e of corpses){e.t+=v;e.x+=e.vx*v;e.y+=e.vy*v;e.vx*=1-5*v;e.vy*=1-5*v}corpses=corpses.filter(e=>e.t<.85);
 if(tipT>0&&tipT<1e8&&(tipT-=rt)<=0)$('tip').style.opacity=0;
 if(G){const p=G.p,k=min(1,rt*7),tz=calm?1:aiming()?1.06:G.focusOn?1.1:slow>.1?1.08:1;let lx=p.vx*.22,ly=p.vy*.22;if(atk?.len){lx=cos(atk.a)*60;ly=sin(atk.a)*60}const bo=G.boss&&!G.boss.dead&&G.boss.st!=='in'?G.boss:null;if(bo){lx+=clamp((bo.x-p.x)*.45,-w/S*.27,w/S*.27);ly+=clamp((bo.y-(bo.seg?0:70)-p.y)*.5,-h/S*.27,h/S*.27)}cam.z+=(tz-cam.z)*k;cam.x+=(p.x+lx-cam.x)*k;cam.y+=(p.y-14+ly-cam.y)*k}else{cam.z=1;cam.x=WW/2+sin(T*.1)*150;cam.y=WH/2+cos(T*.13)*60}
 const vw=w/S/cam.z/2,vh=h/S/cam.z/2;cam.x=vw*2>WW?WW/2:clamp(cam.x,vw,WW-vw);cam.y=vh*2>WH?WH/2:clamp(cam.y,vh,WH-vh);
 music();drawWorld(rt);if(!G)drawIdle();overlay(rt);if(G&&mode!=='menu')drawFocus(rt);if(G&&(mode==='play'||mode==='pause'))hudDraw();if(mode==='menu')menuDraw(rt);requestAnimationFrame(frame);
}
function drawIdle(){for(const o of [...map.props].filter(o=>o.k).sort((a,b)=>a.y-b.y)){X.save();X.translate(o.x,o.y);Art.put(X,Art.prop(o.k,mapI,o.v));X.restore()}}

/* ---------- interface ---------- */
function tip(s,t){const b=document.createElement('b');b.textContent=s;$('tip').replaceChildren(b);$('tip').style.opacity=1;tipT=t}
function show(id){for(const s of['menu','pick','end'])$(s).hidden=s!==id;$('pause').hidden=!!id;if(id){$('tip').style.opacity=0;tipT=0}else if(tut<5&&G?.wave===1)teach()}
function stats(){$('stats').innerHTML=[['Score',G.score],['Kills',G.kills],['Headshots',G.heads],['Coins',G.got]].map(([k,v])=>`<div><b>${floor(v)}</b>${k}</div>`).join('')}
function finish(won){mode='end';atk=joy=null;G.focusOn=false;const nb=G.score>best.score;best={score:max(best.score,G.score),wave:max(best.wave,G.wave)};LS.set('best',best);LS.set('bank',bank);if(!won){saved=null;LS.set('run',null);slow=.8}
 setTimeout(()=>{if(mode!=='end')return;$('etitle').textContent=won?'The dragon falls':nb?'A new best':'You fell';$('etext').textContent=won?'You beat all three bosses. Everything after this is stronger.':`Wave ${G.wave}. Your coins are safe, so go and spend them.`;stats();$('again').textContent=won?'Keep going':'Fight again';$('again').onclick=()=>{wake();if(won)offer();else newRun()};show('end')},won?300:1000)}
function offer(){
 mode='pick';$('ptitle').textContent=`Wave ${G.wave} cleared. Pick a power`;const pool=Object.keys(UPS).filter(k=>up(k)<UPS[k][3]&&!(k==='rice'&&G.hp>=G.maxhp));if(!pool.length)pool.push('rice');for(let i=pool.length;i>1;){const j=floor(random()*i--);[pool[i],pool[j]]=[pool[j],pool[i]]}
 $('cards').innerHTML=pool.slice(0,3).map(k=>`<button data-k="${k}"><i>${UPS[k][0]}</i><div><strong>${UPS[k][1]}</strong><span>${UPS[k][2]}</span></div></button>`).join('');const t0=performance.now();
 for(const b of $('cards').children)b.onclick=()=>{if(performance.now()-t0<350||mode!=='pick')return;const k=b.dataset.k;sfx('pick');if(k==='rice')G.hp=min(G.maxhp,G.hp+50);else{G.ups[k]=up(k)+1;if(k==='hp'){G.maxhp+=20;G.hp+=20}}G.wave++;const was=mapI;chapter();if(was!==mapI){coins=[];corpses=[];G.items=[];G.pots=[];G.p.x=WW/2;G.p.y=WH/2+60;cam.x=G.p.x;cam.y=G.p.y}G.p.ch=maxCh();show(null);mode='play';startWave()};show('pick')}
function menu(){mode='menu';G=null;mapI=-1;chapter();shop();show('menu')}
function shop(){const s=SKINS[look],got=own.includes(s.id);$('sname').textContent=s.n;$('stext').textContent=s.t;$('purse').textContent=`${bank} coins`;$('go').textContent=got?'Fight':bank>=s.cost?`Unlock for ${s.cost} coins`:`${s.cost-bank} more coins to unlock`;$('go').disabled=!got&&bank<s.cost;const c=got&&saved?.wave>1;$('cont').hidden=!c;if(c)$('cont').textContent=`Continue wave ${saved.wave}`;$('best').textContent=best.score?`Best ${floor(best.score)}, wave ${best.wave}`:'Play upright or sideways'}
function turn(d){wake();look=(look+d+SKINS.length)%SKINS.length;const s=SKINS[look];if(own.includes(s.id)){skin=look;LS.set('skin',s.id)}for(const q of menuS){q.x+=rnd(-20,20)}pluck(5+look,.14);shop()}
$('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);
const use=()=>{skin=look;LS.set('skin',SKINS[look].id)};
$('go').onclick=()=>{wake();const s=SKINS[look];if(!own.includes(s.id)){if(bank<s.cost)return;bank-=s.cost;own.push(s.id);LS.set('own',own);LS.set('bank',bank);use();sfx('pick');shop();return}use();newRun()};
$('cont').onclick=()=>{wake();use();newRun(saved)};$('quit').onclick=()=>menu();
function pause(){LS.set('bank',bank);if(mode!=='play')return;mode='pause';atk=joy=null;keys={};$('etitle').textContent='Paused';$('etext').textContent='The demons will wait.';stats();$('again').textContent='Keep fighting';$('again').onclick=()=>{wake();show(null);mode='play'};show('end')}
$('pause').onclick=()=>{wake();pause()};const showMute=()=>{$('mute').classList.toggle('off',muted);$('mute').setAttribute('aria-pressed',!muted)};$('mute').onclick=()=>{wake();muted=!muted;LS.set('mute',muted);if(out)out.gain.value=muted?0:.75;showMute()};

/* ---------- thumbs, mouse and keys ---------- */
function setJoy(e){const R=46*U;let dx=(e.clientX-joy.x)/R,dy=(e.clientY-joy.y)/R;const l=hypot(dx,dy);if(l>1){joy.x+=(dx-dx/l)*R*.6;joy.y+=(dy-dy/l)*R*.6;dx/=l;dy/=l}joy.dx=l<.12?0:dx;joy.dy=l<.12?0:dy}
function setAim(e){if(atk.mouse){const x=(e.clientX-wx(G.p.x)),y=(e.clientY-wy(G.p.y-15)),d=hypot(e.clientX-atk.x,e.clientY-atk.y);if(d>12||atk.len){atk.a=atan2(y,x);atk.len=clamp(hypot(x,y)/S,60,range())}return}const dx=e.clientX-atk.x,dy=e.clientY-atk.y,d=hypot(dx,dy);if(d>13*U){atk.a=atan2(dy,dx);atk.len=clamp(d/U*2.5,75,range())}else if(atk.len)atk.len=0,atk.off=1}
cv.addEventListener('pointerdown',e=>{wake();if(mode!=='play')return;e.preventDefault();const x=e.clientX,y=e.clientY,F=pads().foc;if(e.pointerType!=='mouse'&&hypot(x-F.x,y-F.y)<F.r+12*U){toggleFocus();return}
 const K=pads().kn,kb=e.pointerType==='mouse'?e.button===2:hypot(x-K.x,y-K.y)<K.r+9*U;
 if(G.focusOn&&x>w*.3&&!kb){const e2=G.en.filter(markable).map(o=>({o,d:hypot(wx(headOf(o).x)-x,wy(headOf(o).y)-y)})).sort((a,b)=>a.d-b.d)[0];if(e2&&e2.d<34&&hypot(x-pads().atk.x,y-pads().atk.y)>pads().atk.r+8){mark(e2.o);return}}
 if(e.pointerType!=='mouse'&&x<w*.5&&!joy&&!kb){joy={id:e.pointerId,x,y,dx:0,dy:0}}else if(!atk){atk={id:e.pointerId,x,y,len:0,a:0,t:T,k:kb,mouse:e.pointerType==='mouse'};if(atk.mouse)G.p.a=atan2(y-wy(G.p.y),x-wx(G.p.x))}else return;try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(joy?.id===e.pointerId)setJoy(e);else if(atk?.id===e.pointerId)setAim(e)});
cv.addEventListener('pointerup',e=>{wake();if(joy?.id===e.pointerId)joy=null;else if(atk?.id===e.pointerId){const a=atk;atk=null;if(mode!=='play')return;if(a.k){if(a.len)throwK(snapK(a.a));else if(!a.off&&(T-a.t<=.2||G.focusOn))autoK()}else if(a.len)dash(a.a,a.len);else if(!a.off&&(T-a.t<=.2||G.focusOn))slash()}});
cv.addEventListener('pointercancel',e=>{if(joy?.id===e.pointerId)joy=null;if(atk?.id===e.pointerId)atk=null});
for(const el of[cv,...document.querySelectorAll('section')])el.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='escape'||k==='p'){mode==='pause'?$('again').click():pause();return}if(mode==='menu'){if(k==='arrowleft')turn(-1);if(k==='arrowright')turn(1);return}if(mode!=='play')return;if(e.repeat)return;keys[k]=1;if(k===' '||k==='j'){e.preventDefault();slash()}if(k==='k'||k==='e'){const[x,y]=input();dash(x||y?atan2(y,x):G.p.a,range())}if(k==='shift')toggleFocus();if(k==='f')autoK()});
addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);addEventListener('blur',()=>keys={});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
const I={l:0,t:0,r:0,b:0};
function size(){const q=cv.getBoundingClientRect(),g=getComputedStyle($('safe'));w=q.width||innerWidth;h=q.height||innerHeight;for(const[k,n]of[['l','Left'],['t','Top'],['r','Right'],['b','Bottom']])I[k]=parseFloat(g['padding'+n])||0;dpr=min(devicePixelRatio||1,2);cv.width=w*dpr;cv.height=h*dpr;S=max(sqrt(w*h/(w>h?430000:370000)),w/WW,h/WH);U=clamp(min(w,h)/390,.85,1.25);joy=null;atk=null}
addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,350));
const app=navigator.standalone||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
$('install').hidden=app||!ios;
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
document.fonts?.load('20px "Potta One"');size();showMute();menu();requestAnimationFrame(frame);
/*TEST*/
}
