import * as R3 from './render3d.js';
{
const $=i=>document.getElementById(i),cv=$('c'),X=cv.getContext('2d'),{P,O,L,INK,SKINS,THEMES,WW,WH,M}=Art;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const {PI,sin,cos,hypot,atan2,max,min,random,abs,floor,sqrt}=Math,TAU=PI*2;
const rnd=(a,b)=>a+random()*(b-a),clamp=(v,a,b)=>max(a,min(b,v)),angd=(a,b)=>atan2(sin(a-b),cos(a-b)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
function LS_(k){try{return JSON.parse(localStorage.getItem('ronin-'+k))}catch{return null}}
const UPS={
 range:['歩','Long stride','Dash 25% farther.',3],charge:['息','Deep breath','Hold one more dash.',2],wide:['刃','Longer blade','Slashes and dashes reach wider.',3],swift:['風','Swift feet','Run 12% faster.',3],
 whirl:['旋','Whirlwind','Every second slash spins all the way round.',1],echo:['影','Shadow twin','A shadow repeats every dash.',1],fire:['火','Burning path','Dashes leave a trail of fire.',2],
 bolt:['雷','Thunder','Every fourth kill calls lightning on another demon.',2],parry:['返','Return to sender','Arrows and fire you cut fly back.',1],crane:['鶴','Paper crane','A razor crane circles you.',3],
 calm:['静','Still mind','Focus lasts longer and marks two more demons.',3],kunai:['投','Full pouch','Carry three more kunai, and throw them faster.',2],drumm:['鼓','War drum','Starting focus blasts everything near you.',2],wavee:['波','Hard landing','Dashes end with a stunning shockwave.',2],lucky:['福','Lucky cat','Demons drop more coins.',2],
 hp:['心','Iron heart','20 more health, and heal 20.',4],dawn:['暁','Second dawn','Once, rise again instead of dying.',1],sharp:['斬','Sharper steel','Slashes and dashes hit 1 harder.',3],triple:['散','Triple throw','Every throw sends three kunai.',1],leech:['血','Blood oath','Every sixth kill heals 4.',2],rage:['怒','Long rage','Rage lasts three seconds longer.',2],
 rice:['飯','Rice ball','Heal 50 health.',99]};
const LS={get(k){try{return JSON.parse(localStorage.getItem('ronin-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('ronin-'+k,JSON.stringify(v))}catch{}}};
let best=LS.get('best')||{score:0,wave:0},muted=!!LS.get('mute'),saved=LS.get('run'),seen=LS.get('seen2')||{},bank=LS.get('bank')||0,own=LS.get('own')||['ronin'],skin=max(0,SKINS.findIndex(s=>s.id===LS.get('skin'))),look=skin,tut=LS.get('tut2')||0;
// Things to find. The riddle shows in the book until the secret is found.
const SECRETS={boulder:['Cracked stone','One boulder rattles when you hit it.','You split the cracked boulder and took what was inside.'],lanterns:['Four flames','Strike all four stone lanterns in one wave.','You woke the lanterns and opened the gate.'],spirit:['The other side','When the red gate glows, walk through it.','You crossed into the spirit hollow.'],bell:['Unwelcome music','Ring the old bell three times. Be ready.','You rang the bell and beat what answered.'],frog:['Golden frog','It glitters, it hops and it hates company.','You caught the golden frog.'],tanuki:['Stop, thief','A raccoon with a leaf hat has your coins.','You caught the tanuki thief.'],koi:['A wish','Stand still beside the pond. Bring ten coins.','You paid the koi and it listened.'],
 scroll0:['Garden scroll','Something is hidden behind a pink tree.','You now start with 10 more health.'],scroll1:['Temple scroll','Look behind the red leaves.','You now carry one more kunai.'],scroll2:['Snow scroll','Not every pine is just a pine.','You now start every run with full focus.'],
 scroll4:['Forest scroll','The fireflies are guarding something.','Your power now starts charged.'],scroll5:['Forge scroll','Search behind a burnt tree.','You now start with 10 more health.'],scroll6:['Shore scroll','Buried treasure likes the shade of a palm.','You can now hold one more dash.'],scroll7:['Ghost scroll','The dead tree in the village is not alone.','You now take 5% less damage.'],scroll8:['Sky scroll','Gold leaves, gold secret.','You now earn 15% more coins.']};
// The journey: theme index, name shown, boss name. Five waves each, the fifth is the boss.
const WORLDS=[[0,'Blossom garden','Gate oni'],[1,'Autumn temple','Nine-tailed fox'],[2,'Moonlit snow','River dragon'],[4,'Firefly forest','Spider queen'],[5,'Ember forge','Forge golem'],[6,'Sunken shore','Crab general'],[7,'Ghost village','Bone giant'],[8,'Sky castle','Shadow shogun']],NW=WORLDS.length,LAST=NW*5;
const BOSSES=['oni','kitsune','dragon','spider','golem','crab','skull','shogun'],chap=n=>floor((n-1)/5);
const WEAP={katana:{n:'Katana',t:'Fast and balanced.',c:0,r:0,cd:1,d:0},twin:{n:'Twin blades',t:'Much faster slashes, a little shorter.',c:250,r:-8,cd:.6,d:0},naginata:{n:'Naginata',t:'Very long reach, a bit slower.',c:400,r:36,cd:1.25,d:0},hammer:{n:'War hammer',t:'Slow. Hits very hard and breaks shields.',c:600,r:6,cd:1.75,d:2}};
let arms=LS_('arms')||['katana'],wp=LS_('weapon')||'katana';if(!WEAP[wp])wp='katana';
// Bought with menu coins and kept for good: name, what one level gives, levels
const PERM={hp:['Tough skin','15 more health',5],edge:['Sharp edge','15% more critical hits',5],armor:['Thick robe','Take 6% less damage',5],swift:['Light feet','Run 4% faster',5],breath:['Strong lungs','Dashes come back 10% sooner',5],pouch:['Kunai belt','Carry 1 more kunai',4],mind:['Clear mind','Focus fills 12% faster',5],spirit:['Inner fire','Your power charges 12% faster',5],luck:['Golden touch','12% more coins',5]};
const PCOST=[40,90,170,280,420],POW={ronin:['旋','Iron whirl','Spin through everything around you.'],shinobi:['隠','Smoke veil','Vanish. Demons freeze and you hit twice as hard.'],frog:['跳','Frog stomp','Leap onto the crowd and flatten it.'],fox:['狐','Spirit fire','Nine flames hunt the demons down.'],panda:['茶','Tea break','Heal 35 and shove everyone away.'],samurai:['鎧','War cry','Six seconds of no damage and double hits.'],bones:['骨','Grave call','Hold every demon still and drink their life.'],dragon:['竜','Dragon breath','Burn everything in front of you.'],rabbit:['月','Moonlight','Time stops for them, not for you.'],shadow:['影','Thousand cuts','Strike the heads of the six nearest demons.'],cat:['福','Coin storm','Heavy gold rains on every demon.']};
let perm=LS.get('perm')||{};const pm=k=>min(PERM[k][2],perm[k]||0);
let found=LS.get('found')||{},uid=1,cps=LS.get('cps')||{},won=!!LS.get('won'),hardOn=false;
let unl=max(LS.get('unl')||0,min(3,floor((LS.get('best')?.wave||0)/5))),unlH=LS.get('unlh')||0;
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
 if(!on()||mode!=='play')return;if(nextBeat<ac.currentTime-.3)nextBeat=ac.currentTime+.05;const hot=G.boss||G.rage>0||G.back?2:G.en.length>4?1:0;
 while(nextBeat<ac.currentTime+.12){const b=beat++%16;if([0,6,8].includes(b)||hot&&[3,11,14].includes(b)||hot>1&&b%2)drum(b%8?.26:.46,b%8?130:95,nextBeat);if(b%4===2||b%8===0||hot>1&&b%2===0){if(random()<.65)pluck([0,2,3,5,4,7,5,3][floor(beat/4)%8]+(random()<.3?1:0),.065,nextBeat,lp)}nextBeat+=hot>1?.118:hot?.132:.15}
 lp.frequency.setTargetAtTime(G.focusOn||aiming()?480:9000,ac.currentTime,.04);
}

/* ---------- run ---------- */
const maxK=()=>6+pm('pouch')+(found.scroll1?1:0)+3*up('kunai'),maxMarks=()=>4+2*up('calm'),maxCh=()=>3+(found.scroll6?1:0)+up('charge'),range=()=>185*(1+.25*up('range')),reach=()=>66+WEAP[wp].r+up('wide')*13,aiming=()=>atk?.len&&G&&G.aimB>0;
function chapter(){const i=G?WORLDS[chap(G.wave)%NW][0]:0;if(i!==mapI){setMap(i)}}
function setMap(i){const old=map;mapI=i;map=Art.world(i);R3.build(map,i);if(old&&old!==G?.back?.map)old.cv.width=0;theme()}
function theme(){document.body.style.background=map.t.g;const v=Art.canvas(256,256),c=v.getContext('2d'),g=c.createRadialGradient(128,128,70,128,128,182);g.addColorStop(0,map.t.vig+'0)');g.addColorStop(1,map.t.vig+'.4)');c.fillStyle=g;c.fillRect(0,0,256,256);vig=v;$('vig').style.background=`radial-gradient(ellipse 71% 71% at 50% 50%,${map.t.vig}0) 52%,${map.t.vig}.4) 100%)`;fall=Array.from({length:calm?0:34},()=>({x:random(),y:random(),s:rnd(.5,1.2),p:random()*6}))}
const baseHp=()=>100+(found.scroll0?10:0)+(found.scroll5?10:0)+15*pm('hp');
function newRun(s){
 // health bought since this run was saved is added when you continue it
 if(s?.maxhp>=100){const more=max(0,15*(pm('hp')-(s.php||0)));s={...s,hp:s.hp+more,maxhp:s.maxhp+more}}
 const ups={};for(const k in s?.ups||{})if(UPS[k])ups[k]=min(s.ups[k],UPS[k][3]);if(s?.ups?.used)ups.used=1;
 G={wave:s?.wave||1,score:s?.score||0,hp:s?.maxhp>=100?max(s.hp,40):baseHp(),maxhp:s?.maxhp>=100?s.maxhp:baseHp(),lag:100,hard:s?.hard?1:0,haz:[],env:0,pw:found.scroll4?1:.5,moon:0,guard:0,veil:0,whirl:0,breath:0,hopT:0,safe:0,heads:s?.heads||0,kn:[],marks:[],exec:null,ammo:6,kt:0,kcd:0,ups,kills:s?.kills||0,top:s?.top||0,got:s?.got||0,en:[],pr:[],q:[],fires:[],echo:[],pots:[],items:[],chain:0,chainT:0,bolt:0,focus:found.scroll2?1:.5,rage:0,crates:[],things:[],leech:0,went:-1,gate:0,focusOn:false,aimB:1.3,
  p:{x:WW/2,y:WH/2+60,vx:0,vy:0,ch:3,rt:0,inv:0,face:1,a:0,dash:null,cd:0,combo:0,sw:0,swa:0,walk:0,still:0}};
 bits=[];corpses=[];fx=[];ghosts=[];coins=[];atk=joy=null;mapI=-1;chapter();cam.x=G.p.x;cam.y=G.p.y;show(null);mode='play';startWave();
}
const DMG={kappa:15,yurei:14,drummer:8,kasa:16,wheel:17,spiderling:9,spider:24,golem:28,crab:24,skull:26,shogun:28,rock:13,haz:16,tanuki:0,crate:16,grunt:14,archer:10,bomb:24,shield:18,ninja:17,wolf:11,sumo:26,tengu:10,oni:26,kitsune:20,dragon:24,arrow:11,feather:9,ember:12,fox:11};
// where each head sits on the model: forward, up, and how big a target it is
const HEADS={kappa:[4,42,12],yurei:[2,64,13],drummer:[1,45,12],kasa:[8,44,14],wheel:[4,28,15],spiderling:[6,14,12],spider:[42,50,23],golem:[8,130,25],crab:[36,86,24],skull:[8,94,34],shogun:[6,106,21],grunt:[2,43,12],archer:[3,46,12],bomb:[4,31,15],shield:[1,52,12],ninja:[2,48,12],wolf:[27,34,13],sumo:[5,81,16],tengu:[1,49,13],tanuki:[7,40,12],oni:[3,138,25],kitsune:[60,85,20],dragon:[14,30,24]};
const size1=e=>e.elite?1.38:1,hover=e=>e.k==='tengu'?29+sin(T*5+e.cd*9)*3.5:0;
const headOf=e=>{const q=HEADS[e.k],s=size1(e),f=e.yaw??e.f,g=atan2(sin(f)/.8076,cos(f));return e.k==='dragon'?{x:e.x+cos(e.f)*q[0],y:e.y-19+sin(e.f)*q[0],r:q[2]}:{x:e.x+q[0]*s*cos(g),y:e.y+q[0]*s*sin(g)*.575-q[1]*s*.82-hover(e),r:q[2]*s}};
const COST={kappa:2,yurei:2.2,drummer:3,kasa:1.8,wheel:2.6,spiderling:.8,grunt:1,archer:1.5,wolf:1.3,bomb:1.5,shield:2,ninja:2,tengu:2.4,sumo:4},FROM={spiderling:16,kasa:17,wheel:21,kappa:26,yurei:31,drummer:32,archer:2,bomb:3,wolf:3,shield:4,ninja:6,sumo:7,tengu:8};
const STAT={kappa:[18,2],yurei:[16,2],drummer:[17,2],kasa:[17,2],wheel:[20,3],spiderling:[15,1],spider:[52,150],golem:[48,190],crab:[56,210],skull:[50,240],shogun:[36,320],grunt:[17,1],archer:[16,1],bomb:[19,1],shield:[21,1],ninja:[16,1],wolf:[20,1],sumo:[34,6],tengu:[19,2],tanuki:[18,5],oni:[50,45],kitsune:[46,85],dragon:[36,130]};
const TIPS={spiderling:'Spiderlings: small, fast, never alone',kasa:'Umbrellas hop on you. Keep moving',wheel:'Fire wheels leave burning ground',kappa:'Kappa spins off the walls. Hit it when it rests',yurei:'Ghosts fade out. Strike when they are solid',drummer:'Stop the drummer first! It heals and speeds up the rest',spider:'The spider queen tires after her tricks',golem:'Step out of the glowing circles',crab:'The crab charges. Make it miss',skull:'Watch the ground, then go for the skull',shogun:'The last duel. He fights like you do',tanuki:'A thief! Catch it before it gets away',archer:'Archers! Cut the arrows too',bomb:'Lanterns explode. Use that',wolf:'Wolves hunt in packs',shield:'Shields: a kunai to the head goes over',ninja:'Ninja: sidestep the line, then strike',sumo:'Sumo: leave the circle when he jumps',tengu:'Tengu: dash up to it',oni:'The oni is weak when winded',kitsune:'She strikes three times, then tires',dragon:'Cut the dragon anywhere'};
function startWave(){
 const n=G.wave,q=[];G.boss=null;G.ev='';G.haz=[];G.clear=0;
 if(n%5===0)q.push(BOSSES[(n/5-1)%NW]);
 else{let b=min(4+n*2.8+max(0,n-4)**2*.4,30+n*.9);for(const k in FROM)if(FROM[k]===n)for(let i=0;i<(k==='wolf'?3:k==='sumo'?1:2);i++){q.push(k);b-=COST[k]}
  const pool=['grunt','grunt',...Object.keys(FROM).filter(k=>FROM[k]<=n)];for(const k in FROM)if(FROM[k]<=n&&n-FROM[k]<6&&FROM[k]>15)pool.push(k,k);while(b>0){const k=pool[floor(random()*pool.length)];if(k==='sumo'&&b<4)continue;for(let i=k==='wolf'?2:k==='spiderling'?3:1;i--;){q.push(k);b-=COST[k]}}
  // the third wave of a world has a twist
  if(n>5&&n%5===3){const v=['horde','hunt','storm'][chap(n)%3];G.ev=v;if(v==='horde'){q.length=0;const k=['grunt','wolf',n>15?'spiderling':'grunt',n>20?'kasa':'ninja'];for(let i=0;i<min(46,20+n);i++)q.push(k[floor(random()*4)])}if(v==='hunt'){q.length=min(q.length,12);const k=pool.filter(k=>k!=='bomb'&&k!=='sumo'&&k!=='wolf'&&k!=='spiderling');for(let i=0;i<4+chap(n);i++)q.splice(i*2,0,'!'+k[floor(random()*k.length)])}}}
 if(n>1&&n%5&&random()<.3)q.splice(floor(q.length*rnd(.2,.7)),0,'tanuki');
 G.q=q;G.sp=.7;stock();while(G.pots.length<16){const o={x:rnd(M+30,WW-M-30),y:rnd(M+70,WH-M-20)};if(map.props.every(p=>hypot(p.x-o.x,p.y-o.y)>p.r+26)&&dist(o,G.p)>80)G.pots.push(o)}
 saved={hard:G.hard,php:pm('hp'),wave:n,score:G.score,hp:G.hp,maxhp:G.maxhp,ups:G.ups,kills:G.kills,top:G.top,got:G.got,heads:G.heads};LS.set('run',saved);
 const ch=chap(n);if((n-1)%5===0){cps[(G.hard?'h':'')+ch]={...saved,ups:{...G.ups}};LS.set('cps',cps);if(G.hard){unlH=max(unlH,min(NW-1,ch));LS.set('unlh',unlH)}else{unl=max(unl,min(NW-1,ch));LS.set('unl',unl)}}LS.set('bank',bank);G.ammo=maxK();G.bell=0;G.wish=0;G.gate=0;G.lit=0;for(const o of map.props)if(o.k==='lantern')o.lit=mapI===3;G.marks=[];G.exec=null;G.kn=[];
 if(tut>=5||n>1)tip((n-1)%5===0?`World ${chap(n)%NW+1}: ${map.t.n}`:n%5===0?`${WORLDS[chap(n)%NW][2]} is coming`:G.ev==='horde'?`Wave ${n}: a horde!`:G.ev==='hunt'?`Wave ${n}: golden demons!`:G.ev==='storm'?`Wave ${n}: watch the ground!`:`Wave ${n}`,(n-1)%5===0?2.4:1.7);else teach();drum(.7,90);
}
// pots, firework crates, scrolls and frogs for this wave
const clearOf=(o,r=26)=>map.props.every(p=>!(p.r||p.k==='shrine')||hypot(p.x-o.x,p.y-o.y)>p.r+r)&&dist(o,G.p)>90;
function place(r){for(let i=0;i<40;i++){const o={x:rnd(M+30,WW-M-30),y:rnd(M+80,WH-M-20)};if(clearOf(o,r))return o}return{x:WW/2,y:WH/2}}
const thing=(k,x,y,q={})=>{const o={id:uid++,k,x,y,t:0,...q};G.things.push(o);return o};
function stock(){while(G.crates.length<min(8,3+floor(G.wave/4)))G.crates.push(place(34));const id='scroll'+mapI;if(map.hide&&!found[id]&&!G.things.some(o=>o.k==='scroll'))thing('scroll',map.hide.x,map.hide.y,{float:1,id2:id});if(G.wave>1&&G.wave%5&&random()<.28&&!G.things.some(o=>o.k==='frog')){const o=place(30);thing('frog',o.x,o.y,{hop:0,yaw:0,s:1.15})}}
function secret(id){if(found[id])return;found[id]=1;LS.set('found',found);const n=Object.keys(SECRETS).filter(k=>found[k]).length,all=Object.keys(SECRETS).length;setTimeout(()=>tip(`Secret found: ${SECRETS[id][0]} (${n} of ${all})`,3),60);jingle();if(n===all)skinGift('cat')}
function skinGift(id){if(own.includes(id))return;own.push(id);LS.set('own',own);setTimeout(()=>{if(G)tip(`New skin: ${SKINS.find(s=>s.id===id).n}`,3.2);jingle()},3200)}
// each character's own power
const powerOn=()=>G.whirl>0||G.veil>0||G.guard>0||G.moon>0||G.breath>0||G.hopT>0,near=(R,o=G.p)=>G.en.filter(e=>open(e)&&nearPt(e,o.x,o.y,R));
function power(){const p=G.p,id=SKINS[skin].id;if(G.exec||G.clear||G.focusOn||p.dash||powerOn())return;if(G.pw<1){word(p.x,p.y-72,'Power not ready',16);return}G.pw=0;word(p.x,p.y-96,POW[id][1],28,sk().glow);flash=.12;shake=max(shake,.35);drum(.8,70);osc(220,660,.4,.2,'sawtooth',0,lp);R3.light(p.x,p.y,sk().glow,9);sparks(p.x,p.y-25,24,sk().glow);
 if(id==='ronin'){G.whirl=2.6;G.wt=0}
 else if(id==='shinobi'){G.veil=3.6;for(const e of near(340))if(!e.big&&e.k!=='bomb'){e.st='stun';e.t=3}for(let i=0;i<34;i++)bits.push({x:p.x+rnd(-30,30),y:p.y-rnd(0,50),vx:rnd(-170,170),vy:rnd(-120,60),r:rnd(9,20),t:rnd(.4,.9),c:'#3a4a6acc'})}
 else if(id==='frog'){let t=null,b=0;for(const e of near(330)){const n=near(130,e).length+(e.big?3:0);if(n>b){b=n;t=e}}const q={x:t?t.x:p.x+cos(p.a)*150,y:t?t.y:p.y+sin(p.a)*150};collide(q,14);G.hopT=.55;G.hop={x:p.x,y:p.y,tx:q.x,ty:q.y}}
 else if(id==='fox')for(let i=0;i<9;i++){const a=i/9*TAU;G.pr.push({x:p.x+cos(a)*20,y:p.y+sin(a)*20,vx:cos(a)*300,vy:sin(a)*300,k:'fox',t:3.4,back:1,hunt:1})}
 else if(id==='panda'){G.hp=min(G.maxhp,G.hp+35);word(p.x,p.y-68,'+35 health',22,'#b8ff9a');blast(210,1)}
 else if(id==='samurai'){G.guard=6;blast(120,1)}
 else if(id==='bones'){const l=near(420);let h=0;for(const e of l){if(!e.big&&e.k!=='bomb'){e.st='stun';e.t=3.2}fx.push({l:1,x:e.x,y:e.y,x2:p.x,y2:p.y,t:.5,m:.5,w:9});h+=e.big?12:3}h=min(30,h);if(h){G.hp=min(G.maxhp,G.hp+h);word(p.x,p.y-68,'+'+h+' health',22,'#b8ff9a')}for(const e of l)strike(e,rnd(0,TAU),1,'boom')}
 else if(id==='dragon'){G.breath=1.9;G.wt=0}
 else if(id==='rabbit')G.moon=4;
 else if(id==='shadow'){const l=near(460).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,6);if(l.length&&l.length<6&&l.some(e=>e.big))while(l.length<6)l.push(l.find(e=>e.big));if(l.length)G.exec={list:l,i:0,t:.05,n:0}}
 else for(const e of near(480)){for(let i=0;i<4;i++)bits.push({x:e.x+rnd(-20,20),y:e.y-rnd(120,260),vx:0,vy:520,r:6,t:.35,c:'#ffcc33'});strike(e,PI/2,e.big?8:3,'boom');drop(e.x,e.y,1)}}
function stepPower(rt,pt){const p=G.p,was=G.pw;if(!powerOn())G.pw=min(1,G.pw+pt/20*(1+.12*pm('spirit')));if(G.pw>=1&&was<1){pluck(12,.14);if(!seen.pow&&tut>=5){seen.pow=1;LS.set('seen2',seen);tip(fine?'Your power is ready. Press Q':'Your power is ready. Tap the glowing button',3)}}
 for(const k of['veil','guard','moon'])if(G[k]>0){G[k]-=rt;if(random()<rt*30)bits.push({x:p.x+rnd(-20,20),y:p.y-rnd(0,45),vx:0,vy:-60,r:rnd(2,4.5),t:.45,c:sk().glow})}
 if(G.hopT>0){G.hopT-=rt;const u=clamp(1-G.hopT/.55,0,1),q=G.hop;p.x=q.x+(q.tx-q.x)*u;p.y=q.y+(q.ty-q.y)*u;p.hop=sin(u*PI)*170;p.vx=p.vy=0;if(G.hopT<=0){p.hop=0;collide(p,14);p.inv=.5;sfx('boom');shake=.6;R3.ink(p.x,p.y,170,0);R3.light(p.x,p.y,'#b0ff70',9);blast(165,4);fx.push({o:1,x:p.x,y:p.y,t:.5,m:.5,R:165,c:'#8ee04a'});for(const o of G.pots)if(dist(o,p)<150)smash(o);tapProps(o=>dist(o,p)<150,6)}}
 if(G.whirl>0){G.whirl-=rt;if((G.wt-=rt)<=0){G.wt=.17;p.sw=p.swM=.17;p.swa=p.a;p.swd=1;p.spin=true;sfx('swing');fx.push({a:p.a,sp:PI,R:118,t:.17,m:.17,d:1,arc:1});for(const e of near(112))strike(e,atan2(e.y-p.y,e.x-p.x),1,'boom');for(const b of G.pr)if(dist(b,p)<118)cutShot(b);for(const o of G.pots)if(dist(o,p)<110)smash(o)}}
 if(G.breath>0){G.breath-=rt;const t=near(280)[0];if(!p.run&&t)p.a=atan2(t.y-p.y,t.x-p.x);const a=p.a;for(let i=0;i<3&&bits.length<130;i++){const b=a+rnd(-.4,.4),s=rnd(420,640);bits.push({x:p.x+cos(b)*20,y:p.y-24+sin(b)*16,vx:cos(b)*s,vy:sin(b)*s,r:rnd(6,14),t:rnd(.3,.55),c:['#ff5a26','#ff9a2e','#ffe28a'][i]})}if((G.wt-=rt)<=0){G.wt=.2;hiss(500,1400,.2,.3,.7);R3.light(p.x+cos(a)*110,p.y+sin(a)*110,'#ff7a30',6);for(const e of near(275))if(abs(angd(atan2(e.y-p.y,e.x-p.x),a))<.62||dist(e,p)<50)strike(e,a,1,'boom');for(const b of G.pr)if(!b.back&&dist(b,p)<240&&abs(angd(atan2(b.y-p.y,b.x-p.x),a))<.6)b.dead=1}}}
const jingle=()=>[5,7,8,10,12,15].forEach((n,i)=>pluck(n,.17,ac?ac.currentTime+i*.075:0));
// scenery that answers when you hit it
function tapProps(test,dmg=1){for(const o of map.props)if((o.k==='lantern'||o.k==='bell'||o.k==='boulder')&&!o.gone&&(o.ht||0)<T&&test(o)){o.ht=T+.16;
  if(o.k==='lantern'){if(o.lit||mapI===3)continue;const c=floor((G.wave-1)/5);sfx('clang');sparks(o.x,o.y-34,14,'#ffd23f');if(G.went===c){o.lit=1;continue}o.lit=1;const n=map.props.filter(q=>q.k==='lantern'&&q.lit).length;pluck(5+n*2,.2);word(o.x,o.y-70,n<4?n+' of 4':'The gate opens',n<4?20:26,'#ffd98a');if(n===4){G.gate=1;secret('lanterns');fx.push({o:1,x:map.gate.x,y:map.gate.y,t:.8,m:.8,R:240,c:'#c9a2ff'});tip('The red gate is open',2.6)}}
  else if(o.k==='bell'){o.sw=1;osc(196,190,2.2,.3);osc(392*1.19,0,1.4,.12);osc(980,0,.7,.05);shake=max(shake,.1);if(G.bell||G.boss||G.clear||mapI===3)continue;o.rings=(o.rt>T?o.rings:0)+1;o.rt=T+5;word(o.x,o.y-80,o.rings+' of 3',20,'#ffd98a');if(o.rings>=3){o.rings=0;G.bell=1;tip('Something answers the bell',2.4);shake=.5;const pool=Object.keys(FROM).filter(k=>FROM[k]<=G.wave&&k!=='bomb'&&k!=='sumo');pool.push('grunt');for(let i=0;i<5+min(6,G.wave>>1);i++)G.q.unshift((i%3===0?'!':'')+pool[floor(random()*pool.length)])}}
  else{o.hp-=dmg;sfx('clang');shake=max(shake,.12);o.sh=.2;sparks(o.x,o.y-24,7,map.t.stone);if(o.hp<=0){o.gone=1;o.r=0;R3.hideProp(o);sfx('boom');shake=.5;sparks(o.x,o.y-20,30,map.t.stone);thing('chest',o.x,o.y,{n:30,yaw:PI/2});secret('boulder')}}}
 if(dmg)for(const o of G.crates)if(!o.lit&&test({x:o.x,y:o.y,r:14})){o.lit=1;o.t=.38;sfx('warn')}
 for(const o of G.things)if(o.k==='frog'&&test({x:o.x,y:o.y,r:16}))catchFrog(o)}
function catchFrog(o){if(o.dead)return;o.dead=1;drop(o.x,o.y,18);word(o.x,o.y-40,'Golden frog!',26,'#ffd23f');sparks(o.x,o.y-10,20,'#ffd23f');secret('frog')}
function fireworks(o){if(o.dead)return;o.dead=1;const cs=['#39b5e8','#ffd23f','#7bd35a','#ff5a9a'];for(const c of cs)sparks(o.x,o.y-30,13,c);sfx('boom');shake=max(shake,.4);fx.push({o:1,x:o.x,y:o.y,t:.45,m:.45,R:125,c:cs[floor(random()*4)]});R3.light(o.x,o.y,'#ffc060',9);R3.ink(o.x,o.y,130,0);G.pr=G.pr.filter(b=>dist(b,o)>120);
 for(const e of [...G.en])if(nearPt(e,o.x,o.y,112))strike(e,atan2(e.y-o.y,e.x-o.x),e.k==='bomb'?1:4,e.k==='bomb'?'':'boom');for(const q of G.pots)if(dist(q,o)<110)smash(q);for(const q of G.crates)if(!q.lit&&dist(q,o)<130){q.lit=1;q.t=.18}tapProps(q=>hypot(q.x-o.x,q.y-o.y)<120,0);for(const q of map.props)if(q.k==='boulder'&&!q.gone&&dist(q,o)<130){q.ht=0;tapProps(z=>z===q,9)}if(dist(G.p,o)<62)hurt(o.x,o.y,DMG.crate)}
function openChest(o){if(o.dead)return;o.dead=1;drop(o.x,o.y,o.n||20);sparks(o.x,o.y-20,26,'#ffd23f');R3.light(o.x,o.y,'#ffd060',7);jingle();if(o.rabbit){if(!own.includes('rabbit'))skinGift('rabbit');else drop(o.x,o.y,20)}else if(random()<.5)G.items.push({k:random()<.5?'rice':'orb',x:o.x+30,y:o.y+10,t:0})}
function stepSecrets(dt,pt){const p=G.p;
 for(const o of map.props){if(o.sh>0){o.sh-=dt;R3.shakeProp(o,o.sh>0?8:0)}if(o.sw>0){o.sw-=dt;R3.shakeProp(o,o.sw>0?o.sw*5:0)}}
 for(const o of G.crates)if(o.lit&&(o.t-=dt)<=0)fireworks(o);G.crates=G.crates.filter(o=>!o.dead);
 for(const o of G.things){o.t+=dt;const d=dist(o,p);if(o.k==='scroll'){if(random()<dt*1.1)bits.push({x:o.x+rnd(-16,16),y:o.y-rnd(10,60),vx:0,vy:-26,r:2.4,t:.8,c:'#ffe28a'});if(d<34){o.dead=1;secret(o.id2);sparks(o.x,o.y-20,26,'#ffe28a');if(o.id2==='scroll0'){G.maxhp+=10;G.hp+=10}else if(o.id2==='scroll2')G.focus=1}}
  else if(o.k==='chest'){if(o.t>.5&&d<44)openChest(o)}
  else if(o.k==='frog'){if(o.hop>0){o.hop-=dt;o.x+=cos(o.yaw)*330*dt;o.y+=sin(o.yaw)*330*dt;o.h=sin(clamp(o.hop/.42,0,1)*PI)*46;collide(o,14)}else{o.h=0;if(d<170&&(o.w=(o.w||0)-dt)<=0){o.hop=.42;o.w=rnd(.25,.6);let a=atan2(o.y-p.y,o.x-p.x)+rnd(-.7,.7);if(o.x<M+90||o.x>WW-M-90||o.y<M+130||o.y>WH-M-80)a=atan2(WH/2-o.y,WW/2-o.x)+rnd(-.9,.9);o.yaw=a;osc(300,620,.12,.1,'square')}}if(d<30)catchFrog(o);else if(o.t>22&&!o.hop){o.dead=1;sparks(o.x,o.y-10,10,'#ffd23f')}}}
 G.things=G.things.filter(o=>!o.dead);
 // a coin for the koi
 const q=map.pd,near=q&&hypot((p.x-q.x)/(q.rx+50),(p.y-q.y)/(q.ry+50))<1;p.still=near&&!p.run&&!p.dash&&!p.sw&&!atk&&!G.wish&&!G.clear&&bank>=10?p.still+dt:0;
 if(p.still>1&&p.still-dt<=1)word(p.x,p.y-80,'Making a wish...',18,'#8ff4ff');
 if(p.still>2.4){p.still=0;G.wish=1;bank-=10;const r=random();if(r<.35){G.hp=min(G.maxhp,G.hp+50);word(p.x,p.y-80,'+50 health',24,'#b8ff9a')}else if(r<.65){G.focus=1;G.ammo=maxK();word(p.x,p.y-80,'Full focus',24,'#8ff4ff')}else if(r<.9){drop(q.x,q.y+q.ry+20,35);word(p.x,p.y-80,'The koi is generous',22,'#ffd23f')}else{rage();}sparks(q.x,q.y,30,'#8ff4ff');sfx('pick');secret('koi')}
 // the gate
 const g=map.gate;if(G.gate&&!G.exec&&!p.dash&&!G.clear&&mapI!==3&&abs(p.x-g.x)<44&&abs(p.y-g.y)<20)enterHollow();
 if(G.back){G.hollow-=dt;if(random()<dt*9){const o=place(10);bits.push({x:o.x,y:o.y,vx:0,vy:-50,r:3,t:1.2,c:random()<.5?'#7be8ff':'#ffb0ee'})}if(G.hollow<=0||G.hollow<18&&abs(p.x-g.x)<44&&abs(p.y-g.y)<20)leaveHollow()}
 if(G.rage>0){G.rage-=dt;p.ch=maxCh();if(random()<pt*40)bits.push({x:p.x+rnd(-16,16),y:p.y-rnd(0,40),vx:0,vy:-90,r:rnd(2,5),t:.4,c:random()<.5?'#ff5a26':'#ffd23f'});if(G.rage<=0)word(p.x,p.y-80,'Calm',18)}}
function rage(){if(G.rage>0)return;G.rage=6+3*up('rage');tip('RAGE',1.2);flash=.12;shake=.4;drum(.9,60);osc(110,440,.5,.25,'sawtooth',0,lp);blast(130,0);R3.light(G.p.x,G.p.y,'#ff6a30',9)}
function enterHollow(){const p=G.p;G.went=floor((G.wave-1)/5);G.gate=0;G.back={i:mapI,en:G.en,q:G.q,pots:G.pots,crates:G.crates,things:G.things,items:G.items,boss:G.boss,x:p.x,y:p.y-50,map};G.en=[];G.q=[];G.pr=[];G.pots=[];G.crates=[];G.things=[];G.items=[];G.boss=null;G.haz=[];coins=[];corpses=[];G.focusOn=false;G.marks=[];G.hollow=24;setMap(3);p.x=WW/2;p.y=WH/2+60;p.vx=p.vy=0;cam.x=p.x;cam.y=p.y;flash=.4;p.inv=1.5;sfx('focus');jingle();secret('spirit');
 while(G.pots.length<22)G.pots.push(place(26));thing('chest',WW*.5,WH*.2,{n:26,yaw:PI/2,rabbit:1});for(const[x,y]of[[.15,.45],[.86,.6]])thing('chest',WW*x,WH*y,{n:16,yaw:PI/2});for(let i=0;i<54;i++){const a=i/54*TAU*3,r=130+i*9;coins.push({x:clamp(WW/2+cos(a)*r,M,WW-M),y:clamp(WH/2+sin(a)*r*.76,M+50,WH-M),z:0,vx:0,vy:0,t:40})}for(let i=0;i<4;i++)spawn('tanuki');setTimeout(()=>{if(G?.back)tip('Spirit hollow. Take everything!',2.4)},3100)}
function leaveHollow(){const b=G.back,p=G.p;for(const k of['en','q','pots','crates','things','items','boss'])G[k]=b[k];G.back=null;G.pr=[];coins=[];corpses=[];mapI=b.i;const hol=map;map=b.map;R3.build(map,mapI);hol.cv.width=0;theme();p.x=b.x;p.y=b.y;p.inv=2;p.dash=null;cam.x=p.x;cam.y=p.y;flash=.4;sfx('focus');for(const o of map.props)if(o.gone)R3.hideProp(o)}
const TUT=()=>fine?['Move with W A S D','Click to slash','Hold, drag and let go to dash','Right click throws a kunai. Aim for the head','Shift to focus and mark heads, then click to strike']:['Left thumb: move','Right thumb: tap to slash','Right thumb: drag, let go to dash','Drag the kunai and line up a head','Tap the eye to mark heads, then tap the sword'];
function teach(){if(tut<5)tip(TUT()[tut],1e9)}
function learned(i){if(tut===i){tut++;LS.set('tut2',tut);if(tut<5)teach();else tip('Now go',1.2)}}
function spawn(k,x,y){
 const el=k[0]==='!';if(el)k=k.slice(1);const p=G.p,big=BOSSES.includes(k);if(x===undefined)for(let i=0;i<30;i++){const a=rnd(0,TAU),d=rnd(190,330);x=p.x+cos(a)*d;y=p.y+sin(a)*d*.85;if(x>M&&x<WW-M&&y>M+40&&y<WH-M&&map.props.every(o=>hypot(o.x-x,o.y-y)>o.r+20))break}
 const lv=ceilv(),e={k,x:clamp(x,M,WW-M),y:clamp(y,M+40,WH-M),r:STAT[k][0],hp:STAT[k][1]+(big?0:floor(G.wave/8)*(k==='sumo'?4:1)),st:'in',t:big?1.1:.5,f:0,a:0,ph:random()*6,cd:rnd(.3,1),face:1,big,guard:2};
 e.mhp=e.hp;if(big){e.hp=e.mhp=STAT[k][1]*(1+.012*max(0,G.wave-5)+1.2*floor((G.wave-1)/LAST));e.x=WW/2;e.y=dist(p,{x:WW/2,y:WH/2-130})<130?WH/2+150:WH/2-130;G.boss=e;e.n=0;if(k==='dragon'){e.x=M;e.y=M+60;e.f=.7;e.seg=Array.from({length:15},(_,i)=>({x:e.x-i*30,y:e.y-i*20}));e.next=3}}
 if(!big&&k!=='tanuki'&&k!=='bomb'&&(el||G.wave>3&&random()<.05+G.wave*.004)){e.elite=1;e.r*=1.25;e.hp=e.mhp=e.hp+3+floor(G.wave/4)}if(k==='tanuki'){e.hp=e.mhp=4;e.life=G.back?99:13}
 if(G.hard)e.hp=e.mhp=Math.ceil(e.hp*1.6);
 G.en.push(e);if(TIPS[k]&&!seen[k]&&tut>=5){seen[k]=1;LS.set('seen2',seen);tip(TIPS[k],2.6)}
}
const ceilv=()=>Math.ceil(G.wave/5);

/* ---------- effects ---------- */
const word=(x,y,s,z=18,c='#fff')=>bits.push({x,y,vx:0,vy:-60,t:.75,s,z,c});
function splat(x,y,a,n=1){
 R3.ink(x+cos(a)*14,y+sin(a)*10,rnd(55,95)*sqrt(n),a);
 if(bits.length<110)for(let i=0;i<(calm?4:9*n);i++){const b=a+rnd(-.8,.8),s=rnd(80,430);bits.push({x,y:y-20,vx:cos(b)*s,vy:sin(b)*s-40,r:rnd(2,5.5),t:rnd(.25,.6),c:i%3?'#1d1230':'#7b3fb0'})}
}
function sparks(x,y,n,c){for(let i=0;i<n&&bits.length<130;i++){const b=rnd(0,TAU),s=rnd(60,300);bits.push({x,y,vx:cos(b)*s,vy:sin(b)*s-60,r:rnd(1.5,4),t:rnd(.3,.7),c,g:1})}}
function drop(x,y,n){n*=(1+.12*pm('luck')+(found.scroll8?.15:0))*(G.hard?1.6:1);n=floor(n)+(random()<n%1?1:0);for(let i=0;i<n;i++)coins.push({x,y:y-10,z:0,vx:rnd(-130,130),vy:rnd(-130,130),t:12})}

/* ---------- combat ---------- */
const segd=(px,py,ax,ay,bx,by)=>{const vx=bx-ax,vy=by-ay,t=clamp(((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy||1),0,1);return hypot(px-ax-vx*t,py-ay-vy*t)};
const parts=e=>e.seg?[e,...e.seg]:[e],nearSeg=(e,ax,ay,bx,by,r)=>parts(e).some(o=>segd(o.x,o.y,ax,ay,bx,by)<e.r*(o===e?1:.75)+r),nearPt=(e,x,y,r)=>nearSeg(e,x,y,x,y,r);
const open=e=>!e.dead&&!e.fade&&e.st!=='in'&&!e.air&&!e.gone;
const facing=(e,a)=>e.k==='shield'&&e.guard>0&&abs(angd(a+PI,e.f))<1.3&&e.st!=='stun';
function gain(v){if(G.exec)return;G.focus=min(1,G.focus+v*(1+.25*up('calm')+.12*pm('mind')))}
function strike(e,a,dmg=1,src=''){
 if(!open(e))return 0;if(src!=='head'){if(G.guard>0||G.veil>0)dmg*=2;if((!src||src==='ham')&&random()<.15*pm('edge')){dmg*=2;if(e.hp>1)word(e.x+20,e.y-86,'Critical',20,'#ff9d5a')}}
 if(facing(e,a)&&src!=='boom'&&src!=='bolt'&&src!=='head'&&src!=='ham'){e.guard--;sfx('clang');shake=max(shake,.18);sparks(e.x+cos(e.f)*20,e.y-20,8,'#ffe28a');if(e.guard<=0){e.st='stun';e.t=1.4;word(e.x,e.y-70,'Guard broken',18,'#ffe28a')}else{e.st='stun2';e.t=.35;word(e.x,e.y-70,'Block',16)}e.x+=cos(a)*16;e.y+=sin(a)*16;return -1}
 if(e.k==='bomb'&&src!=='boom'){if(e.lit)return 0;e.lit=1;e.st='fuse';e.t=.32;e.kx=cos(a)*420;e.ky=sin(a)*420;sfx('warn');chain();return 1}
 const weak=e.big&&(e.st==='rest');if(weak)dmg*=2;e.hp-=dmg;e.hit=.1;chain();gain(e.big?.035:.05);
 if(e.hp>0){if(e.k==='tanuki')drop(e.x,e.y,4);sfx('cut',G.chain);sparks(e.x,e.y-30,7,sk().glow);splat(e.x,e.y,a,.4);if(e.big){word(e.x+rnd(-30,30),e.y-(e.seg?40:150),weak?'Double!':'-'+dmg,weak?26:20,weak?'#ffe28a':'#fff');G.score+=20*dmg}else{e.x+=cos(a)*14;e.y+=sin(a)*14;if(e.k!=='sumo'&&e.st!=='hit'){e.st='stun';e.t=.22}}
  if(e.big&&e.hp<e.mhp/2&&!e.half){e.half=1;for(let i=0;i<3+ceilv();i++)spawn(BS[e.k]?.kid||(i%2?'wolf':'grunt'))}stopT=max(stopT,.03);return 1}
 die(e,a);return 1;
}
function headshot(e,a,dmg=5){
 if(!open(e))return 0;const q=headOf(e);G.heads++;G.score+=25;if(!G.exec)gain(.12);word(q.x,q.y-26,'Headshot',26,'#ffd93b');if(on()&&(limit.head||0)<T){limit.head=T+.05;osc(1760,2640,.22,.13,'triangle');osc(3520,0,.3,.06)}
 fx.push({star:1,x:q.x,y:q.y,t:.22,m:.22,R:q.r*3.4});R3.light(q.x,e.y,'#ffe08a',4);sparks(q.x,q.y,10,'#ffd93b');if(!e.big&&e.k!=='bomb')bits.push({x:q.x,y:q.y,vx:cos(a)*150+rnd(-40,40),vy:-330,t:.8,mask:1,r:9,g:1,c:'#fff7ea'});
 slow=max(slow,G.exec?0:.14);shake=max(shake,.22);return strike(e,a,e.big?dmg:e.elite?4:99,'head')}
function throwK(a){
 const p=G.p;if(G.kcd>0||G.exec||p.dash)return;if(G.ammo<1){word(p.x,p.y-72,'No kunai',16);return}G.ammo--;G.kcd=up('kunai')?.13:.2;if(abs(cos(a))>.1)p.face=cos(a)<0?-1:1;p.a=a;for(const b of up('triple')?[a,a-.2,a+.2]:[a])G.kn.push({x:p.x+cos(b)*14,y:p.y-24+sin(b)*14,vx:cos(b)*1250,vy:sin(b)*1250,t:.5,h:new Set});hiss(3000,6500,.09,.25,2);learned(3)}
const body=e=>({x:e.x,y:e.y-HEADS[e.k][1]*size1(e)*.36-hover(e)});
function autoK(){const p=G.p,e=G.en.filter(open).filter(e=>dist(e,p)<520).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(!e)return throwK(p.a);const b=body(e);throwK(atan2(b.y-p.y+24,b.x-p.x))}
// a line of fire: which demon it reaches first, and whether it crosses the head
function lineHits(x,y,a,len){const c=cos(a),s=sin(a),out=[];for(const e of G.en){if(!open(e))continue;const q=headOf(e),t=(q.x-x)*c+(q.y-y)*s,off=abs(-(q.x-x)*s+(q.y-y)*c);if(t>0&&t<len&&off<q.r){out.push({e,t,head:1});continue}for(const o of(e.seg?e.seg.map(o=>({x:o.x,y:o.y-10})):[body(e)])){const t2=(o.x-x)*c+(o.y-y)*s,o2=abs(-(o.x-x)*s+(o.y-y)*c);if(t2>0&&t2<len&&o2<e.r*(e.big&&!e.seg?1.3:.9)){out.push({e,t:t2,head:0});break}}}return out.sort((a,b)=>a.t-b.t)}
function snapK(a){const p=G.p;let best=a,bd=.075;for(const e of G.en)if(open(e)){const q=headOf(e),d=hypot(q.x-p.x,q.y-p.y+24);if(d>560)continue;const b=atan2(q.y-p.y+24,q.x-p.x),o=abs(angd(b,a));if(o<bd){bd=o;best=b}}return best}
function stepK(dt){for(const k of G.kn){const v=1250*dt,a=atan2(k.vy,k.vx),q=lineHits(k.x,k.y,a,v+4).filter(o=>!k.h.has(o.e))[0];if(q){k.h.add(q.e);
   // a body in the way still counts as a head hit when the throw is lined up with that head
   const g=headOf(q.e),head=q.head||abs(-(g.x-k.x)*sin(a)+(g.y-k.y)*cos(a))<g.r&&(g.x-k.x)*cos(a)+(g.y-k.y)*sin(a)>0;const res=head?headshot(q.e,a):strike(q.e,a,1,'kunai');if(!head||q.e.big||res<=0)k.dead=1}
  k.x+=k.vx*dt;k.y+=k.vy*dt;k.t-=dt;for(const o of G.pots)if(hypot(o.x-k.x,o.y-14-k.y)<20)smash(o);tapProps(o=>hypot(o.x-k.x,o.y-22-k.y)<o.r+10);if(k.t<0)k.dead=1}G.kn=G.kn.filter(k=>!k.dead)}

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
 const n=5;for(let i=0;i<n;i++)ghosts.push({x:ox+(p.x-ox)*i/n,y:oy+(p.y-oy)*i/n,a,t:.2+.05*i});fx.push({l:1,x:ox,y:oy,x2:p.x,y2:p.y,t:.42,m:.42,w:26});for(const o of G.pots)if(segd(o.x,o.y,ox,oy,p.x,p.y)<26)smash(o);sfx('dash');
 if(headshot(e,a,6))x.n++;x.t=.125}
function chain(){G.chain++;if(G.chain%20===0)rage();G.chainT=2.6;G.top=max(G.top,G.chain)}
function die(e,a){
 if(e.dead)return;e.dead=1;G.kills++;if(!powerOn())G.pw=min(1,G.pw+.025);if(random()<.55)G.ammo=min(maxK(),G.ammo+1);if(up('leech')&&++G.leech>=(up('leech')>1?4:6)){G.leech=0;G.hp=min(G.maxhp,G.hp+4);word(G.p.x,G.p.y-72,'+4',18,'#b8ff9a')}if(e.k==='tanuki'){secret('tanuki');word(e.x,e.y-80,'Caught!',26,'#ffd23f')}const pts=(e.elite?4:1)*(e.big?1500:e.k==='sumo'?60:10)*min(1+floor(G.chain/3),12);G.score+=pts;gain(.05);
 const c=(e.big?60:e.elite?8:e.k==='tanuki'?14:e.k==='sumo'?6:random()<.6?1:2)+(up('lucky')&&random()<.5*up('lucky')?2:0);drop(e.x,e.y,c);
 if(e.seg)for(const s of e.seg){splat(s.x,s.y,rnd(0,TAU),1);sparks(s.x,s.y,8,'#5fe0bf')}else{Object.assign(e,{cut:a+rnd(-.2,.2),t:0,vx:cos(a)*170,vy:sin(a)*170});corpses.push(e);R3.kill(e)}
 splat(e.x,e.y,a,e.big?3:1);sparks(e.x,e.y-25,e.big?40:5,sk().glow);word(e.x,e.y-50,'+'+pts,min(16+G.chain*.4,30));sfx('cut',G.chain);slow=max(slow,e.big?1.1:.07);shake=max(shake,e.big?.6:.14);
 if(e.big){G.haz=[];sfx('boom');flash=.25;G.pr=[];G.q=[];G.boss=null;for(const o of G.en)if(!o.dead&&o!==e)die(o,rnd(0,TAU))}
 if(up('bolt')&&++G.bolt>=(up('bolt')>1?3:4)){const o=G.en.filter(o=>open(o)&&!o.lit&&dist(o,e)<420).sort((p,q)=>dist(p,e)-dist(q,e))[0];if(o){G.bolt=0;fx.push({z:1,x:o.x,y:o.y,t:.3,m:.3,s:random()});drum(.6,200);strike(o,PI/2,2,'bolt')}}
}
function boom(e){
 e.dead=1;R3.light(e.x,e.y,'#ff9a40',8);for(const o of G.crates)if(!o.lit&&dist(o,e)<110){o.lit=1;o.t=.15}tapProps(o=>dist(o,e)<100,9);sfx('boom');shake=max(shake,.5);flash=max(flash,.1);fx.push({o:1,x:e.x,y:e.y,t:.4,m:.4,R:92,c:'#ffb02e'});splat(e.x,e.y,rnd(0,TAU),1.3);sparks(e.x,e.y-20,22,'#ff8a2e');G.kills++;if(e.lit){G.score+=20;drop(e.x,e.y,1)}
 for(const o of G.en)if(o!==e&&nearPt(o,e.x,e.y,86))strike(o,atan2(o.y-e.y,o.x-e.x),3,o.k==='bomb'?'':'boom');for(const o of G.pots)if(dist(o,e)<90)smash(o);if(dist(G.p,e)<74)hurt(e.x,e.y,DMG[e.k]);
}
function hurt(x,y,dmg=15){
 const p=G.p;if(p.inv>0||p.dash||G.exec||mode!=='play'||G.clear||G.veil>0||G.whirl>0||G.hopT>0)return;if(G.guard>0){p.inv=.15;sfx('clang');sparks(p.x,p.y-25,6,'#ffd23f');return}dmg=max(1,Math.round(dmg*(1+min(G.wave,40)*.018)*(1-.06*pm('armor')-(found.scroll7?.05:0))*(G.hard?1.35:1)));G.hp-=dmg;G.safe=0;word(p.x,p.y-72,'-'+dmg,22,'#ff6a78');p.inv=.85;shake=.5;stopT=.09;flash=.16;G.chain=0;sfx('hurt');sparks(p.x,p.y-25,14,'#ff3b50');const a=atan2(p.y-y,p.x-x);p.vx=cos(a)*520;p.vy=sin(a)*520;gain(.12);
 for(const e of G.en)if(!e.big&&open(e)&&e.st!=='fuse'){const d=dist(e,p);if(d<95){const b=atan2(e.y-p.y,e.x-p.x);e.x+=cos(b)*40;e.y+=sin(b)*40;e.st='stun';e.t=.45}}
 if(G.hp<=0){if(up('dawn')&&!G.ups.used){G.ups.used=1;G.hp=G.maxhp*.5;p.inv=2.5;tip('Second dawn',1.8);G.pr=[];sfx('pick');sparks(p.x,p.y,40,'#ffe28a');fx.push({o:1,x:p.x,y:p.y,t:.5,m:.5,R:200,c:'#ffe28a'});for(const e of G.en)if(!e.big&&dist(e,p)<200)die(e,atan2(e.y-p.y,e.x-p.x))}else{G.hp=0;finish()}}
}
function smash(o){if(o.dead)return;o.dead=1;sfx('pot');for(let i=0;i<9;i++)bits.push({x:o.x,y:o.y-14,vx:rnd(-190,190),vy:rnd(-240,20),r:rnd(3,6),t:rnd(.4,.7),c:i%3?'#c96f3c':'#fff1d0',g:1});const q=random();if(q<.16)G.items.push({k:'rice',x:o.x,y:o.y,t:0});else if(q<.34)G.items.push({k:'orb',x:o.x,y:o.y,t:0});else drop(o.x,o.y,floor(rnd(2,5)))}
function cutShot(b){if(b.back||b.dead)return;G.score+=5;gain(.02);sfx('clang');sparks(b.x,b.y,5,'#ffe28a');const o=up('parry')&&G.en.filter(open).sort((p,q)=>dist(p,b)-dist(q,b))[0];if(o){const a=atan2(o.y-b.y,o.x-b.x);b.back=1;b.t=3;b.vx=cos(a)*620;b.vy=sin(a)*620}else b.dead=1}
function perfect(){const p=G.p;if(G.en.some(e=>open(e)&&(e.st==='hit'||e.st==='charge'||e.st==='wind'&&e.t<.16)&&dist(e,p)<(e.big?150:105))||G.pr.some(b=>!b.back&&hypot(b.x+b.vx*.08-p.x,b.y+b.vy*.08-p.y)<48)){word(p.x,p.y-78,'Perfect dodge',24,'#8ff4ff');slow=max(slow,.45);gain(.15);G.score+=50}}
function dash(a,len){
 const p=G.p;if(p.dash||G.exec)return;if(p.ch<1&&!G.focusOn&&!(G.rage>0)){word(p.x,p.y-72,'Catch your breath',16);return}perfect();if(!G.focusOn)p.ch--;p.dash={x0:p.x,y0:p.y,dx:cos(a),dy:sin(a),len,go:0,hit:new Set,n:0};p.a=a;if(abs(cos(a))>.1)p.face=cos(a)<0?-1:1;sfx('dash');learned(2);
}
function doDash(dt){
 const p=G.p,d=p.dash,ox=p.x,oy=p.y,st=min(2200*dt,d.len-d.go),a=atan2(d.dy,d.dx),bl=20+up('wide')*7;d.go+=st;p.x+=d.dx*st;p.y+=d.dy*st;let end=d.go>=d.len-.01;ghosts.push({x:ox,y:oy,a,t:.28});bound(p);
 for(const b of G.pr)if(segd(b.x,b.y,ox,oy,p.x,p.y)<bl+8)cutShot(b);for(const o of G.pots)if(segd(o.x,o.y,ox,oy,p.x,p.y)<bl+6)smash(o);tapProps(o=>segd(o.x,o.y,ox,oy,p.x,p.y)<o.r+bl,2);
 for(const e of G.en){if(!open(e)||d.hit.has(e)||!nearSeg(e,ox,oy,p.x,p.y,bl))continue;d.hit.add(e);const r=strike(e,a,2+up('sharp'));if(r<0){p.x=e.x-d.dx*(e.r+30);p.y=e.y-d.dy*(e.r+30);end=true;break}if(r){d.n++;if(d.n===1||!e.big)p.ch=min(maxCh(),p.ch+1);stopT=max(stopT,.03)}}
 if(end){p.dash=null;collide(p,14);p.vx=d.dx*160;p.vy=d.dy*160;p.inv=max(p.inv,.16);fx.push({l:1,x:d.x0,y:d.y0,x2:p.x,y2:p.y,t:.26,m:.26,w:bl});
  if(d.n>=3){word(p.x,p.y-84,d.n+' in one cut',28,'#ffe28a');G.score+=d.n*40;slow=max(slow,.28)}
  if(up('echo'))G.echo.push({x:d.x0,y:d.y0,x2:p.x,y2:p.y,t:.35});if(up('fire'))G.fires.push({x:d.x0,y:d.y0,x2:p.x,y2:p.y,t:1.2+up('fire')*.7,o:new Map});if(up('wavee'))blast(60+up('wavee')*24,0)}
}
function blast(R,dmg){const p=G.p;fx.push({o:1,x:p.x,y:p.y,t:.3,m:.3,R,c:sk().glow});for(const e of G.en)if(open(e)&&!e.lit&&nearPt(e,p.x,p.y,R)){const b=atan2(e.y-p.y,e.x-p.x);if(dmg)strike(e,b,dmg,'boom');if(!e.dead&&!e.big){e.x+=cos(b)*44;e.y+=sin(b)*44;if(e.k!=='bomb'){e.st='stun';e.t=.9}}}}
function slash(dir){
 const p=G.p;if(G.focusOn&&G.marks.length){execute();return}if(p.cd>0||p.dash||G.exec)return;p.combo=T-p.lastS<.6?(p.combo+1)%3:0;p.lastS=T;const spin=p.combo===2||up('whirl')&&p.combo===1,R=reach()+(spin?16:0);
 let t=null,bd=165;for(const e of G.en)if(open(e))for(const o of parts(e)){const d=dist(o,p)-e.r;if(d<bd){bd=d;t=o}}
 const a=t?atan2(t.y-p.y,t.x-p.x):dir??p.a;p.a=a;if(abs(cos(a))>.1)p.face=cos(a)<0?-1:1;p.cd=(spin?.32:.2)*WEAP[wp].cd*(G.rage>0?.6:1);p.sw=p.swM=spin?.26:.17;p.swa=a;p.swd=p.combo%2?-1:1;p.spin=spin;sfx('swing');
 const go=t?clamp(bd-26,0,60):18;p.vx+=cos(a)*go*9;p.vy+=sin(a)*go*9;const sp=spin?PI:1.25,ax=p.x+cos(a)*go*.7,ay=p.y+sin(a)*go*.7;fx.push({a,sp,R:R+8,t:p.sw,m:p.sw,d:p.swd,arc:1});let hit=0;
 const inArc=(o,r)=>{const d=hypot(o.x-ax,o.y-ay);return d<R+r&&(spin||d<r+14||abs(angd(atan2(o.y-ay,o.x-ax),a))<sp)};
 for(const e of G.en)if(open(e)&&parts(e).some(o=>inArc(o,e.r*.8))){const W=WEAP[wp],b=atan2(e.y-p.y,e.x-p.x),r=strike(e,b,1+up('sharp')+W.d,wp==='hammer'?'ham':'');if(r)hit++;if(wp==='hammer'&&!e.dead&&!e.big&&e.k!=='bomb'){e.x+=cos(b)*26;e.y+=sin(b)*26;e.st='stun';e.t=.6}}
 for(const b of G.pr)if(inArc(b,12))cutShot(b);for(const o of G.pots)if(inArc(o,12))smash(o);tapProps(o=>inArc(o,o.r+4));
 if(hit){stopT=max(stopT,.035);p.sc=(p.sc||0)+hit*.4;while(p.sc>=1){p.sc--;p.ch=min(maxCh(),p.ch+1)}}learned(1);
}
function toggleFocus(){if(G.exec)return;if(G.focusOn){execute();return}if(G.focus<.25){word(G.p.x,G.p.y-72,'Focus not ready',16);return}G.focusOn=true;G.marks=[];G.markT=.12;sfx('focus');flash=.08;fx.push({o:1,x:G.p.x,y:G.p.y,t:.4,m:.4,R:180,c:'#8ff4ff'});if(up('drumm')){blast(110+up('drumm')*45,1);drum(.9,70)}}
function bound(o){o.x=clamp(o.x,M,WW-M);o.y=clamp(o.y,M+44,WH-M)}
function collide(o,r){for(const p of map.props)if(p.r){const dx=o.x-p.x,dy=o.y-p.y,d=hypot(dx,dy),q=p.r+r*.6;if(d<q){const s=q/(d||1);o.x=p.x+(d?dx:1)*s;o.y=p.y+dy*s}}bound(o)}
const shoot=(x,y,a,v,k)=>G.pr.push({x,y,vx:cos(a)*v,vy:sin(a)*v,k,t:4});

/* ---------- demons think ---------- */
function think(e,dt){
 const p=G.p,dx=p.x-e.x,dy=p.y-e.y,d=hypot(dx,dy)||1,a=atan2(dy,dx),sp=1.18+min(G.wave,25)*.03+(G.hard?.12:0),q=max(.5,.95-G.wave*.03);e.t-=dt;if(e.hit)e.hit=max(0,e.hit-dt);
 if(e.hype>0)e.hype-=dt;const go=(v,b=a)=>{if(e.hype>0)v*=1.35;e.x+=cos(b)*v*dt;e.y+=sin(b)*v*dt;e.ph+=abs(v)*dt*.055},to=(s,t)=>{e.st=s;e.t=t};
 if(e.st==='in'){if(e.t<=0){to('walk',e.cd);if(e.big){shake=.6;sfx('boom')}}return}
 if(e.st==='stun'||e.st==='stun2'){if(e.t<=0)to('walk',.25);return}
 if(e.st==='fuse'){if(e.kx){e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=1-5*dt;e.ky*=1-5*dt}if(e.t<=0)boom(e);return}
 if(!['shield','dragon','tanuki'].includes(e.k))e.f=a;if(!['hit','charge','wind','rest'].includes(e.st)&&abs(dx)>6)e.face=dx<0?-1:1;
 if(e.k==='grunt'){if(e.st==='walk'){if(d<88&&e.t<=0)to('wind',.4*q);else if(d>40)go(135*sp,a+sin(e.ph*.3)*.3)}else if(e.st==='wind'){e.a=a;if(e.t<=0)to('hit',.17)}else if(e.st==='hit'){go(520,e.a);if(d<34)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)to('rest',.5)}else if(e.t<=0)to('walk',.1)}
 else if(e.k==='archer'){if(e.st==='walk'){go(d<200?-105:d>300?115:0);if(d<300&&d>150)go(60,a+(e.cd>.6?1.57:-1.57));if(e.t<=0&&d<430){to('wind',.7*q);sfx('warn')}}else{if(e.t>.2)e.a=atan2(dy+p.vy*.18,dx+p.vx*.18);if(e.t<=0){shoot(e.x+cos(e.a)*18,e.y-6,e.a,520*sp,'arrow');sfx('shot');to('walk',rnd(1,1.7))}}}
 else if(e.k==='bomb'){go(165*sp);if(d<52){e.st='fuse';e.t=.5;sfx('warn')}}
 else if(e.k==='shield'){if(e.st==='walk'){e.f+=clamp(angd(a,e.f),-2.6*dt,2.6*dt);if(d<95&&abs(angd(a,e.f))<.5)to('wind',.42*q);else if(d>50)go(100*sp)}else if(e.st==='wind'){e.a=e.f;if(e.t<=0)to('hit',.22)}else if(e.st==='hit'){go(540,e.a);if(d<42)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)to('rest',.75)}else if(e.t<=0)to('walk',0)}
 else if(e.k==='ninja'){if(e.st==='walk'){go(d>240?230:130,a+(e.cd>.6?1.1:-1.1));if(e.t<=0&&d<330){to('wind',.46*q);sfx('warn')}}else if(e.st==='wind'){if(e.t>.18)e.a=a;if(e.t<=0){to('hit',.24);sfx('dash')}}else if(e.st==='hit'){go(1350,e.a);if(d<30)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)to('rest',.6)}else if(e.t<=0)to('walk',rnd(.4,.9))}
 else if(e.k==='wolf'){if(e.st==='walk'){go(255*sp,a+(d<190?(e.cd>.6?1.2:-1.2):.2));if(e.t<=0&&d<210)to('wind',.3*q)}else if(e.st==='wind'){if(e.t>.12)e.a=a;if(e.t<=0)to('hit',.3)}else if(e.st==='hit'){go(700,e.a);if(d<32)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)to('rest',.4)}else if(e.t<=0)to('walk',rnd(.4,1))}
 else if(e.k==='sumo'){if(e.st==='walk'){go(d>60?95*sp:0);if(e.t<=0&&d<300){to('wind',.45);sfx('warn')}}else if(e.st==='wind'){if(e.t<=0){leap(e,.65);e.j='rest'}}else if(e.st==='jump')jump(e,dt,82,.8);else if(e.t<=0)to('walk',rnd(.6,1.2))}
 else if(e.k==='tengu'){e.ph+=dt*9;if(e.st==='walk'){go(d<190?-150:d>280?190:0);go(120,a+1.57*(e.cd>.6?1:-1));if(e.t<=0){to('wind',.45*q);sfx('warn')}}else if(e.st==='wind'){e.a=a;if(e.t<=0){for(const i of[-1,0,1])shoot(e.x,e.y-12,a+i*.24,380,'feather');sfx('shot');to('walk',rnd(1.1,1.8))}}}
 else if(e.k==='spiderling'){if(e.st==='walk'){go(230*sp,a+sin(T*3+e.cd*9)*.9);if(e.t<=0&&d<130)to('wind',.26*q)}else if(e.st==='wind'){if(e.t>.1)e.a=a;if(e.t<=0)to('hit',.2)}else if(e.st==='hit'){go(640,e.a);if(d<28)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)to('rest',.45)}else if(e.t<=0)to('walk',rnd(.2,.6))}
 else if(e.k==='kasa'){if(e.st==='walk'){go(d>70?90*sp:0);if(e.t<=0&&d<340){to('wind',.28);sfx('warn')}}else if(e.st==='wind'){if(e.t<=0)leap(e,.55)}else if(e.st==='jump'){jump(e,dt,58,.55)}else if(e.t<=0)to('walk',rnd(.2,.7))}
 else if(e.k==='wheel'){if(e.st==='walk'){go(d>150?150*sp:0);go(80,a+1.57*(e.cd>.6?1:-1));if(e.t<=0&&d<400){to('wind',.5*q);sfx('warn')}}else if(e.st==='wind'){if(e.t>.16)e.a=a;e.ph+=dt*20;if(e.t<=0){to('hit',.85);e.n=0;sfx('dash')}}else if(e.st==='hit'){go(620,e.a);if((e.n-=dt)<=0){e.n=.13;haz(e.x,e.y,26,.02,1.7)}if(d<34)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)to('rest',.8)}else if(e.t<=0)to('walk',rnd(.4,1))}
 else if(e.k==='kappa'){if(e.st==='walk'){go(d>200?140*sp:60,a+(e.cd>.6?.8:-.8));if(e.t<=0&&d<360){to('wind',.45*q);sfx('warn')}}else if(e.st==='wind'){if(e.t>.14)e.a=a;if(e.t<=0){to('hit',1.25);sfx('dash')}}else if(e.st==='hit'){const x=e.x,y=e.y;go(560,e.a);if(d<32)hurt(e.x,e.y,DMG[e.k]);let vx=cos(e.a),vy=sin(e.a);if(e.x<M+2||e.x>WW-M-2)vx=-vx;if(e.y<M+46||e.y>WH-M-2)vy=-vy;for(const o of map.props)if(o.r&&hypot(o.x-e.x,o.y-e.y)<o.r+e.r*.7){const n=atan2(e.y-o.y,e.x-o.x),k=vx*cos(n)+vy*sin(n);if(k<0){vx-=2*k*cos(n);vy-=2*k*sin(n);sfx('clang')}break}e.a=atan2(vy,vx);if(e.t<=0)to('rest',1)}else if(e.t<=0)to('walk',rnd(.3,.8))}
 else if(e.k==='yurei'){e.gt=(e.gt??rnd(1,2))-dt;if(e.gt<=0&&e.st==='walk'){e.fade=!e.fade;e.gt=e.fade?1.3:2.4;if(!e.fade)sparks(e.x,e.y-30,8,'#cfd8ff')}if(e.st==='walk'){go((e.fade?230:105)*sp,a+sin(T*2+e.cd*9)*.5);if(e.t<=0&&d<96&&!e.fade)to('wind',.38*q)}else if(e.st==='wind'){e.a=a;if(e.t<=0)to('hit',.2)}else if(e.st==='hit'){go(560,e.a);if(d<34)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0)to('rest',.6)}else if(e.t<=0)to('walk',.3)}
 else if(e.k==='drummer'){if(e.st==='walk'){go(d<260?-150*sp:d>380?120:0);go(50,a+1.57*(e.cd>.6?1:-1));if(e.t<=0){to('wind',.5);e.a=undefined}}else if(e.t<=0){drum(.6,80);fx.push({o:1,x:e.x,y:e.y,t:.5,m:.5,R:230,c:'#ffd23f'});for(const o of G.en)if(o!==e&&!o.big&&!o.dead&&dist(o,e)<240){o.hype=3;o.hp=min(o.mhp,o.hp+1)}to('walk',2.4)}}
 else if(BS[e.k])brute(e,dt,d,a,go,to);
 else if(e.k==='tanuki'){e.life-=dt;if(e.life<=0){e.dead=1;sparks(e.x,e.y-20,16,'#c98a4c');word(e.x,e.y-50,'It got away',18)}else{let b=a+PI+sin(T*2+e.cd*9)*.7;if(e.x<M+110||e.x>WW-M-110||e.y<M+150||e.y>WH-M-90)b=atan2(WH/2-e.y,WW/2-e.x)+(e.cd>.6?.9:-.9);e.f+=angd(b,e.f)*min(1,dt*7);go(d<330?250:90,e.f)}}
 else if(e.k==='oni')oni(e,dt,d,a,go,to);else if(e.k==='kitsune')fox(e,dt,d,a,go,to);else dragon(e,dt,d,a,to);
 {const f=e.st==='hit'||e.st==='charge'||e.st==='wind'&&e.a!==undefined&&e.t<.2?e.a:e.f;e.yaw=(e.yaw??f)+angd(f,e.yaw??f)*min(1,dt*14)}
 if(!e.air&&!e.gone&&e.k!=='dragon'){if(e.k==='tengu')bound(e);else collide(e,e.r)}
}
// a marked circle on the ground that goes off after a moment and can keep burning
const haz=(x,y,R,t,live=.12,c='#ff6a20')=>{if(G.haz.length<26&&x>M-20&&x<WW-M+20&&y>M+10&&y<WH-M+20)G.haz.push({x,y,R,t,m:t,live,c,on:0})};
function stepHaz(dt){const p=G.p;for(const h of G.haz){h.t-=dt;if(h.t<=0){if(!h.on){h.on=1;if(h.m>.1){sfx('boom');shake=max(shake,.16);R3.light(h.x,h.y,h.c,5);sparks(h.x,h.y-10,9,h.c);fx.push({o:1,x:h.x,y:h.y,t:.3,m:.3,R:h.R,c:h.c})}}if(hypot(p.x-h.x,p.y-h.y)<h.R*.92)hurt(h.x,h.y,DMG.haz);h.live-=dt;if(h.live<=0)h.dead=1}}G.haz=G.haz.filter(h=>!h.dead);
 // some worlds fight back
 const env={5:['#ff6a20',2.6],7:['#8ff4ff',2.9],8:['#ffe14d',2.7]}[mapI],storm=G.ev==='storm';if((env||storm)&&G.en.length&&!G.clear&&!G.boss&&(G.env-=dt)<=0){G.env=(storm?.5:env[1])*rnd(.7,1.3);const near=random()<.45;haz(p.x+(near?p.vx*.5:rnd(-330,330)),p.y+(near?p.vy*.5:rnd(-300,300)),storm?58:62,1.05,.15,env?env[0]:'#ff9a2e')}}
const BS={spider:{v:190,hold:210,shot:'fox',R:105,cv:900,kid:'spiderling',a:['slam','charge','fan','call','rain'],c:'#c07bff'},golem:{v:95,hold:120,shot:'ember',R:135,cv:760,kid:'wheel',a:['slam','rain','lines','fan'],c:'#ff6a20'},crab:{v:210,hold:170,shot:'fox',R:120,cv:1000,kid:'kappa',a:['charge','charge','spiral','lines','call'],c:'#5fd0ff'},skull:{v:120,hold:160,shot:'fox',R:125,cv:800,kid:'yurei',a:['rain','lines','spiral','fan','call'],c:'#b07bff'},shogun:{v:230,hold:150,shot:'ember',R:110,cv:1500,kid:'ninja',a:['blink','charge','fan','slam','lines','rain','call'],c:'#ff3b55'}};
function brute(e,dt,d,a,go,to){const B=BS[e.k],p=G.p,more=e.hp<e.mhp/2?1:0;
 if(e.st==='walk'){go(d>B.hold?B.v:d<B.hold*.5?-B.v*.6:0);go(B.v*.45,a+1.57*(e.cd>.6?1:-1));if(e.t<=0){const o=B.a.filter(k=>k!==e.last&&!(k==='call'&&G.en.length>5));e.last=o[floor(random()*o.length)];e.n=0;sfx('warn');const k=e.last;if(k==='slam')leap(e,.85);else if(k==='blink'){to('blink',.35);e.gone=1;sparks(e.x,e.y-50,24,B.c)}else to({charge:'wind',fan:'fan',spiral:'spiral',rain:'cast',lines:'lines',call:'call'}[k],{charge:.5,call:.8}[k]||.55)}}
 else if(e.st==='jump'){if(jump(e,dt,B.R,1.25)){const n=8+4*more;for(let i=0;i<n;i++)shoot(e.x,e.y,i/n*TAU+e.n*.3,250,B.shot);if(++e.n<2+more)leap(e,.72)}}
 else if(e.st==='blink'){if(e.t<=0){const b=rnd(0,TAU);e.x=clamp(p.x+cos(b)*175,M+20,WW-M-20);e.y=clamp(p.y+sin(b)*150,M+70,WH-M-20);e.gone=0;sparks(e.x,e.y-50,24,B.c);e.a=undefined;to('wind',.36)}}
 else if(e.st==='wind'){if(e.t>.15||e.a===undefined)e.a=a;if(e.t<=0){to('charge',B.cv>1200?.3:.5);sfx('dash')}}
 else if(e.st==='charge'){go(B.cv,e.a);if(d<e.r+12)hurt(e.x,e.y,DMG[e.k]);if(e.t<=0||e.x<=M+4||e.x>=WW-M-4)if(++e.n<2+more){if(e.last==='blink'){to('blink',.25);e.gone=1;sparks(e.x,e.y-50,16,B.c)}else to('wind',.34)}else to('rest',1.5)}
 else if(e.st==='fan'){if(e.t<=0){const n=7+2*more;for(let i=0;i<n;i++)shoot(e.x,e.y-20,a+(i-(n-1)/2)*.22+(e.n%2?.11:0),310,B.shot);sfx('shot');if(++e.n>2+more)to('rest',1.3);else to('fan',.36)}}
 else if(e.st==='spiral'){if(e.t<.2){e.n+=dt*12;while(e.n>1){e.n--;e.m=(e.m||0)+.4;for(const o of[0,TAU/3,TAU/1.5])shoot(e.x,e.y-20,e.m+o,230,B.shot)}}if(e.t<-1.4-more*.5){e.n=0;to('rest',1.4)}}
 else if(e.st==='cast'){if(e.t<=0){haz(p.x+p.vx*.35+rnd(-150,150)*(e.n%3?1:0),p.y+p.vy*.35+rnd(-130,130)*(e.n%3?1:0),64,.85,.15,B.c);if(++e.n>11+6*more)to('rest',1.5);else to('cast',.17)}}
 else if(e.st==='lines'){if(e.t<=0){for(const o of more?[-.5,0,.5]:[e.n%2?.28:-.28,0])for(let i=1;i<8;i++)haz(e.x+cos(a+o)*i*76,e.y+sin(a+o)*i*76,40,.55+i*.055,.12,B.c);if(++e.n>2)to('rest',1.4);else to('lines',.75)}}
 else if(e.st==='call'){if(e.t<=0){for(let i=0;i<3+more;i++)spawn(B.kid);word(e.x,e.y-150,'Come forth!',20,B.c);to('walk',.6)}}
 else if(e.t<=0)to('walk',rnd(.35,.75));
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
 const dt=rt*(G.exec?.04:G.moon>0?.05:G.focusOn?.1:aim?.2:slow>0?.3:1),pt=rt*(G.exec?0:G.focusOn?.6:aim?.35:slow>0?.6:1);
 stepK(dt);G.kcd-=pt;if(G.ammo<maxK()&&(G.kt+=dt)>1.5){G.kt=0;G.ammo++}G.safe+=dt;if(G.safe>4&&G.hp<G.maxhp*.4&&!G.clear)G.hp=min(G.maxhp*.4,G.hp+5*dt);
 if(p.dash)doDash(rt);else if(!G.exec){
  const[ix,iy]=input(),v=212*(1+.12*up('swift'))*(G.rage>0?1.3:1)*(1+.04*pm('swift')),k=min(1,pt*13);p.vx+=(ix*v-p.vx)*k;p.vy+=(iy*v-p.vy)*k;p.x+=p.vx*pt;p.y+=p.vy*pt;collide(p,14);const m=hypot(ix,iy);p.run=m>.15;if(p.run){p.walk+=pt*11*m;p.a=atan2(iy,ix);if(abs(ix)>.12&&p.sw<=0)p.face=ix<0?-1:1;p.moved=(p.moved||0)+pt;if(p.moved>.6)learned(0);if(random()<pt*7)bits.push({x:p.x,y:p.y,vx:-ix*30,vy:-10,r:rnd(2,4),t:.35,c:'#fff8',g:0})}}
 stepHaz(dt);if(mode!=='play')return;stepPower(rt,pt);if(mode!=='play')return;stepSecrets(dt,pt);if(mode!=='play')return;
 p.cd-=pt;p.sw=max(0,p.sw-pt);p.inv=max(0,p.inv-dt);if(p.ch<maxCh()){p.rt+=pt*(1+.1*pm('breath'));if(p.rt>.8){p.rt=0;p.ch++}}
 if(atk&&!atk.len&&T-atk.t>.2&&!G.focusOn){if(atk.k)autoK();else slash()};
 if(G.chain&&(G.chainT-=dt)<=0)G.chain=0;
 for(const e of [...G.en])if(!e.dead)think(e,dt);
 for(let i=0;i<G.en.length;i++)for(let j=i+1;j<G.en.length;j++){const a=G.en[i],b=G.en[j];if(a.dead||b.dead||a.air||b.air||a.seg||b.seg)continue;const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||1,o=a.r+b.r+2-d;if(o>0){const wa=a.big?0:b.big?1:.5;a.x-=dx/d*o*wa;a.y-=dy/d*o*wa;b.x+=dx/d*o*(1-wa);b.y+=dy/d*o*(1-wa)}}
 for(const b of G.pr){if(b.dead)continue;if(b.hunt&&b.t<3.2){const o=G.en.filter(open).sort((m,n)=>dist(m,b)-dist(n,b))[0];if(o){const a=atan2(b.vy,b.vx),n=a+clamp(angd(atan2(o.y-b.y,o.x-b.x),a),-11*dt,11*dt);b.vx=cos(n)*520;b.vy=sin(n)*520}}if(b.k==='fox'&&!b.back&&b.t>2.6){const s=hypot(b.vx,b.vy),a=atan2(b.vy,b.vx),n=a+clamp(angd(atan2(p.y-b.y,p.x-b.x),a),-.8*dt,.8*dt);b.vx=cos(n)*s;b.vy=sin(n)*s}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;if(b.t<0||b.x<0||b.x>WW||b.y<0||b.y>WH)b.dead=1;else if(b.back){for(const e of G.en)if(!b.dead&&open(e)&&nearPt(e,b.x,b.y,8)&&strike(e,atan2(b.vy,b.vx),2,'bolt'))b.dead=1}else if(!p.dash&&p.inv<=0&&hypot(b.x-p.x,b.y-p.y+8)<17){b.dead=1;hurt(b.x-b.vx,b.y-b.vy,DMG[b.k])}else if(b.k==='arrow'&&map.props.some(o=>o.r&&o.k&&hypot(o.x-b.x,o.y-b.y)<o.r*.7))b.dead=1}
 for(const f of G.echo)if((f.t-=dt)<=0){f.dead=1;fx.push({l:1,g:1,x:f.x,y:f.y,x2:f.x2,y2:f.y2,t:.28,m:.28,w:18});sfx('dash');const a=atan2(f.y2-f.y,f.x2-f.x);for(const e of G.en)if(open(e)&&nearSeg(e,f.x,f.y,f.x2,f.y2,18))strike(e,a,1)}
 for(const f of G.fires){f.t-=dt;if(f.t<=0)f.dead=1;for(const e of G.en)if(open(e)&&!e.lit&&(f.o.get(e)||-9)<T-.8&&nearSeg(e,f.x,f.y,f.x2,f.y2,2)){f.o.set(e,T);strike(e,rnd(0,TAU),1,'boom')}}
 for(let i=0,n=up('crane');i<n;i++){const a=T*3+i/n*TAU,c={x:p.x+cos(a)*74,y:p.y+sin(a)*60};for(const b of G.pr)if(hypot(b.x-c.x,b.y-c.y)<20)cutShot(b);for(const e of G.en)if(open(e)&&(e.cr||0)<T&&nearPt(e,c.x,c.y,10)){e.cr=T+1.8;strike(e,a+1.57,1)}}
 for(const c of coins){c.t-=dt;c.x+=c.vx*pt;c.y+=c.vy*pt;c.vx*=1-4*pt;c.vy*=1-4*pt;const d=dist(c,p);if(d<120||G.clear&&c.t<11.6){const k=min(1,pt*(G.clear?9:7));c.x+=(p.x-c.x)*k;c.y+=(p.y-c.y)*k}if(d<24){c.dead=1;bank++;G.got++;sfx('coin')}if(c.t<=0)c.dead=1}coins=coins.filter(c=>!c.dead);
 for(const o of G.items){o.t+=dt;if(o.t>.3&&dist(o,p)<34){if(o.k==='rice'){if(G.hp>=G.maxhp)G.score+=100;else G.hp=min(G.maxhp,G.hp+30);word(p.x,p.y-72,'+30 health',20,'#b8ff9a')}else{G.focus=1;word(p.x,p.y-72,'Full focus',20,'#8ff4ff')}sfx('pick');o.dead=1}}
 for(const k of['en','pr','echo','fires','pots','items'])G[k]=G[k].filter(o=>!o.dead);
 if(G.back)return;
 if(G.q.length){G.sp-=dt;const n=G.en.length;if(tut<2&&n>=1)return;if(G.sp<=0&&n<min(16,5+G.wave*1.05)||!n&&G.sp<.35){spawn(G.q.shift());G.sp=max(.12,.6-G.wave*.03)}}
 else if(!G.en.length&&!G.clear&&!G.exec){G.clear=1.5;if(G.bell){G.bell=0;G.clear=2.6;thing('chest',p.x,p.y+4,{n:45,t:.4,yaw:PI/2});secret('bell')}slow=.5;G.pr=[];G.focusOn=false;G.marks=[];const heal=G.wave%5===0?50:G.wave<5?20:8;if(heal&&G.hp<G.maxhp){G.hp=min(G.maxhp,G.hp+heal);word(p.x,p.y-80,'+'+heal,24,'#b8ff9a')}}
 if(G.clear&&!G.exec&&(G.clear-=rt)<=0){G.clear=0;atk=joy=null;LS.set('bank',bank);if(G.wave===LAST)finish(true);else offer()}
}

/* ---------- drawing ---------- */
const wx=x=>(x-cam.x)*cam.z*S+w/2,wy=y=>(y-cam.y)*cam.z*S+h/2;
function crescent(f,u){const p=G.p,x=p.x,y=p.y-20,a=f.a,R=f.R,s=f.sp,e=clamp((1-u)*1.9,0,1),a0=a-s*f.d,a1=a0+2*s*f.d*e;X.globalAlpha=min(1,u*2.4);for(const[c,k,i]of[[sk().glow,1.1,.5],[sk().steel,1,.66]]){X.fillStyle=c;X.beginPath();const n=14;for(let j=0;j<=n;j++){const b=a0+(a1-a0)*j/n;X[j?'lineTo':'moveTo'](x+cos(b)*R*k,y+sin(b)*R*k*.82)}for(let j=n;j>=0;j--){const b=a0+(a1-a0)*j/n,q=R*(1-(1-i)*(j/n));X.lineTo(x+cos(b)*q,y+sin(b)*q*.82)}X.fill()}X.globalAlpha=1}
function brush(x,y,x2,y2,W,f){const l=hypot(x2-x,y2-y);X.save();X.translate(x,y);X.rotate(atan2(y2-y,x2-x));P(X,f,0,0,'q',l*.5,-W,l,-W*.2,l+W*1.5,0,l,W*.3,'q',l*.5,W*.7,0,0);X.restore()}
function sword(x,y,a,l,col){X.save();X.translate(x,y);X.rotate(a);L(X,INK,7,-8,0,l,-2);L(X,'#5a2a3a',4,-8,0,1,0);L(X,'#ffd65a',4.5,3,-4,3,4);P(X,col,5,-2.6,'q',l*.6,-4.5,l+3,-4,'q',l*.6,1.500,5,2.4);X.restore()}
const reachOf={kappa:460,wheel:480,spiderling:130,spider:440,golem:380,crab:480,shogun:450,archer:520,ninja:300,wolf:210,oni:440,kitsune:350,dragon:520},wideOf={kappa:15,wheel:15,spiderling:11,spider:44,golem:46,crab:52,shogun:30,archer:2.5,ninja:12,wolf:14,oni:46,kitsune:36,dragon:34},ZS=1/.8076;
// marks painted on the ground, under everyone
function marks3(){const D=R3.decal;for(const o of map.props)if(o.k==='lantern'||o.k==='shrine'||o.k==='house'){const on=o.k!=='lantern'||o.lit;D('glow',o.x,o.y+(o.k==='shrine'?60:4),0,on?(o.k==='shrine'?230:120):60,on?(o.k==='shrine'?170:110):50,o.lit&&mapI===3?'#9a7bff':'#ffb040',(on?.75:.28)*(1+sin(T*7+o.x)*.06))}
 if(!G)return;const p=G.p;if(G.gate||G.back&&G.hollow<18)for(let i=0;i<3;i++)D('glow',map.gate.x,map.gate.y,0,110+i*30+sin(T*4+i)*10,60+i*14,['#c9a2ff','#7be8ff','#ff8ce0'][i],.6);
 for(const e of G.en){const col='#ff1f3d';if(e.st==='in'){const u=1-e.t/(e.big?1.1:.5);D('disc',e.x,e.y,0,e.r*1.8*u,e.r*1.4*u,'#1d1230',.8);D('ring',e.x,e.y,0,e.r*(2.6-u),e.r*(2.6-u),e.elite?'#ffd23f':'#a35be0',u);continue}if(e.gone)continue;
  if(e.air){const R=e.R||90;D('disc',e.tx,e.ty,0,R,R*ZS,col,.3);D('ring',e.tx,e.ty,0,R*(1-max(0,e.t/e.tm)*.7),R*ZS*(1-max(0,e.t/e.tm)*.7),'#ffffff',.9);continue}
  if(e.elite){D('ring',e.x,e.y,0,34+sin(T*6)*2,34*ZS,'#ffd23f',.95);D('glow',e.x,e.y,0,60,60,'#ffb020',.5)}
  if(e.st==='wind'&&e.k!=='tengu'&&e.k!=='sumo'&&e.k!=='kasa'&&e.k!=='drummer'){const len=reachOf[e.k],a=e.a??e.f,op=e.t<.17?.75:.34;if(len)D('rect',e.x,e.y,a,len,wideOf[e.k]*2,col,op,2);else D('fan',e.x,e.y,a,100,100,col,op,2)}
  if(e.st==='fuse')D('disc',e.x,e.y,0,86,86*ZS*.9,'#ff4a1f',.35)}
 for(const h of G.haz){if(h.on){D('glow',h.x,h.y,0,h.R*1.5,h.R*1.45,h.c,min(1,h.live*2));if(h.live>.2)D('disc',h.x,h.y,0,h.R*.9,h.R*ZS*.9,'#ffd23f',.4)}else{const u=1-h.t/h.m;D('disc',h.x,h.y,0,h.R*u,h.R*ZS*u,h.c,.42);D('ring',h.x,h.y,0,h.R,h.R*ZS,h.c,.95)}}
 for(const e of G.en)if(e.hype>0&&!e.gone)D('ring',e.x,e.y,0,e.r+9,(e.r+9)*ZS,'#ffd23f',.7);
 for(const o of G.crates)if(o.lit)D('disc',o.x,o.y,0,112,112*ZS*.9,'#ffb02e',.3);for(const f of G.fires)for(let i=0;i<3;i++){const u=(i+.5)/3;D('glow',f.x+(f.x2-f.x)*u,f.y+(f.y2-f.y)*u,0,70,60,'#ff6a20',.5*min(1,f.t*2))}
 for(const b of G.pr)if(b.k!=='arrow'&&b.k!=='feather')D('glow',b.x,b.y,0,46,44,b.k==='fox'?'#6a7bff':'#ff7a20',.7);
 for(const o of G.things)if(o.k==='chest'||o.k==='scroll'&&dist(o,p)<150||o.k==='frog')D('glow',o.x,o.y,0,64,60,'#ffc030',.6);for(const o of G.items)D('glow',o.x,o.y,0,40,40,o.k==='orb'?'#39d5e8':'#ffffff',.5);
 for(const c of fx)if(c.o)D('glow',c.x,c.y,0,c.R*1.4,c.R*1.4,c.c,c.t/c.m*.6);
 if(mode==='end'&&G.hp<=0)return;if(G.guard>0){D('ring',p.x,p.y,0,42+sin(T*8)*2,42*ZS,'#ffd23f',.95);D('glow',p.x,p.y,0,100,95,'#ffb52e',.8)}if(G.veil>0)D('disc',p.x,p.y,0,46,46*ZS,'#1f2c48',.55);if(G.moon>0)D('glow',p.x,p.y,0,330,300,'#a9b8ff',.7);if(p.hop)D('ring',G.hop.tx,G.hop.ty,0,165,165*ZS,'#8ee04a',.8);const n=maxCh(),gl=G.rage>0?'#ff6a20':G.focusOn?'#8ff4ff':sk().glow;D('ring',p.x,p.y,0,27,27,'#17101f',.45);D('glow',p.x,p.y,0,G.rage>0?120:58,G.rage>0?110:54,gl,G.rage>0?.8:.35)}
function view3(rt){const sh=calm?0:min(1,shake)*13,p=G?.p,fo=!!(G&&(G.focusOn||G.exec)),keep=new Set(G?.exec?G.exec.list.slice(G.exec.i):G?.focusOn?G.marks:[]);let H;
 if(G)H={x:p.x,y:p.y,h:p.hop||0,a:p.dash?atan2(p.dash.dy,p.dash.dx):p.sw>0?p.swa:p.a,show:(mode!=='end'||G.hp>0)&&!(p.inv>.2&&!p.dash&&!G.exec&&mode==='play'&&floor(T*16)%2),dash:!!p.dash,run:p.run&&mode==='play',walk:p.walk,sw:p.sw>0?p.sw/p.swM:0,swd:p.swd||1,spin:p.spin};
 else{const r=$('stage').getBoundingClientRect(),z=min(r.height/92,r.width/104,5.2)/S,x=cam.x+(r.left+r.width/2-w/2)/S,y=cam.y+(r.top+r.height/2-h/2)/S+34*z,L=330;H={x,y:y+L*.5898,h:L,a:-PI/2+sin(T*.8)*.75,k:z,show:mode==='menu',menu:1,walk:0,sw:0,run:0};H.rays=()=>{const s=SKINS[look];R3.decal('glow',x,y-34*z+(L-90)*.5898,0,70*z,70*z*ZS,s.glow,.95,L-90);R3.decal('glow',x,y-34*z+(L-90)*.5898,0,40*z,40*z*ZS,'#ffffff',.45,L-89)}}
 R3.frame({G,cam,S,w,h,rt:mode==='pause'||mode==='pick'?0:rt,v:mode==='pause'||mode==='pick'?0:rt*(G?.focusOn?.4:slow>0?.5:1),T,map,shake:[rnd(-sh,sh),rnd(-sh,sh)],gray:fo,keep,hero:H,heroSkin:G?skin:look,weapon:wp,coins,ghosts:ghosts.slice(-14).map(g=>({...g,o:min(.6,g.t*1.9)})),
  things:G?[...G.things,...G.items.map(o=>({...o,id:o.id||(o.id='i'+uid++),float:1}))]:[],after(){marks3();H.rays?.()}})}
function drawWorld(rt){
 const k=S*dpr*cam.z;X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,cv.width,cv.height);view3(rt);X.setTransform(k,0,0,k,(w/2*dpr)-cam.x*k,(h/2*dpr)-cam.y*k);if(!G)return;const p=G.p,vw=w/S/cam.z,vh=h/S/cam.z,x0=cam.x-vw/2,y0=cam.y-vh/2;
 for(const f of G.fires)for(let i=0;i<9;i++){const u=(i+.5)/9,x=f.x+(f.x2-f.x)*u,y=f.y+(f.y2-f.y)*u,hh=(26+sin(T*15+i*2)*6)*min(1,f.t*2);P(X,'#ff5a26',x-9,y,'q',x-8,y-hh*.6,x+sin(T*9+i)*4,y-hh,'q',x+9,y-hh*.5,x+9,y,'q',x,y+8,x-9,y);P(X,'#ffd23f',x-5,y,'q',x-4,y-hh*.35,x,y-hh*.6,'q',x+5,y-hh*.3,x+5,y,'q',x,y+4,x-5,y)}
 for(const f of G.echo){X.globalAlpha=.35;brush(f.x,f.y-14,f.x2,f.y2-14,14,'#2b1c5a');X.globalAlpha=1}
 for(const o of map.props)if(o.k==='lantern'&&o.lit){const y=o.y-32,hh=15+sin(T*13+o.x)*3,c=mapI===3?['#8f6bff','#d9c9ff']:['#ff7a26','#ffe28a'];P(X,c[0],o.x-6,y,'q',o.x-7,y-hh*.6,o.x+sin(T*9)*2,y-hh,'q',o.x+7,y-hh*.5,o.x+6,y);P(X,c[1],o.x-3,y,'q',o.x-3,y-hh*.3,o.x,y-hh*.6,'q',o.x+3,y-hh*.3,o.x+3,y)}
 if(G.gate||G.back&&G.hollow<18){const g=map.gate;X.save();X.translate(g.x,g.y-34);for(let i=5;i--;){X.globalAlpha=.5;X.strokeStyle=['#ffffff','#7be8ff','#c9a2ff','#ff8ce0','#7f6bff'][i];X.lineWidth=5;X.beginPath();X.ellipse(0,0,9+i*8,8+i*6.5,0,T*(3-i*.4)+i,T*(3-i*.4)+i+4.4);X.stroke()}X.restore();X.globalAlpha=1}
 if(mode!=='end'||G.hp>0){const n=maxCh();for(let i=0;i<n;i++){const a0=PI*.5+(i-n/2)*TAU/n+.09,full=G.focusOn||G.rage>0||i<p.ch,part=!full&&i===p.ch?p.rt/.8:1;if(!full&&i>p.ch)continue;const lo=a0,hi=a0+(TAU/n-.18)*part;X.strokeStyle=G.focusOn?'#8ff4ff':full?sk().glow:'#ffffffaa';X.lineWidth=4;X.beginPath();X.ellipse(p.x,p.y,27,22,0,max(lo,-.1),min(hi,PI+.1));if(hi>-.1&&lo<PI+.1)X.stroke()}}
 for(const o of corpses)if(o.t<.15){X.save();X.translate(o.x,o.y-26*(o.big?2.6:1));X.rotate(o.cut);O(X,'#fff',0,0,o.r*3.4,2.6);X.restore()}
 for(const e of G.en)if((e.st==='stun'||e.big&&e.st==='rest')&&!e.gone){const q=headOf(e),top=e.seg?30:q.r+12;for(let i=0;i<3;i++){const a=T*6+i*2.09;O(X,INK,q.x+cos(a)*20,q.y-top+sin(a)*6,5.5);O(X,'#ffd93b',q.x+cos(a)*20,q.y-top+sin(a)*6,3.7)}}
 for(let i=0,n=up('crane');i<n;i++){const a=T*3+i/n*TAU,fl=sin(T*18)*7;X.save();X.translate(p.x+cos(a)*74,p.y-18+sin(a)*60);X.rotate(a+PI/2);for(const[f,z]of[[INK,1.35],['#fff',1]]){X.save();X.scale(z,z);P(X,f,17,-1,3,-5,-3,-17-fl,-6,-3,-16,0,-6,3,-3,17+fl,3,5);X.restore()}X.restore()}
 for(const b of G.pr){X.save();X.translate(b.x,b.y-10);const a=atan2(b.vy,b.vx);if(b.k==='arrow'){X.rotate(a);L(X,'#ffffff66',3,-60,0,-22,0);L(X,INK,6,-22,0,12,0);L(X,'#b98a48',2.6,-22,0,12,0);P(X,INK,24,0,8,-8,8,8);P(X,'#ff5a4a',20,0,10,-4,10,4);P(X,'#fff',-26,-6,-14,0,-26,6,-21,0)}else if(b.k==='feather'){X.rotate(a);P(X,INK,20,0,'q',0,-11,-20,0,'q',0,11,20,0);P(X,'#8a62c8',14,0,'q',0,-6,-14,0,'q',0,6,14,0);L(X,'#fff',1.5,-14,0,14,0)}else{const f=b.k==='fox';X.rotate(a);P(X,f?'#5b6cff':'#ff5a26',10,-9,'q',-14,-10,-30,sin(T*20+b.x)*5,'q',-14,10,10,9);O(X,INK,0,0,12.5);O(X,f?'#7f8cff':'#ff8a2e',0,0,9.800);O(X,f?'#eef0ff':'#fff0a8',1,0,5.200)}X.restore()}
 for(const b of G.kn){X.save();X.translate(b.x,b.y);X.rotate(atan2(b.vy,b.vx));L(X,sk().glow,5,-60,0,-14,0);kunai(1);X.restore()}
 for(const f of fx){const u=f.t/f.m;if(f.star){X.save();X.translate(f.x,f.y);X.rotate(u);for(const[c,z]of[[INK,1.18],['#ffd93b',1],['#fff',.55]]){X.fillStyle=c;X.beginPath();for(let i=0;i<16;i++){const q=(i%2?.38:1)*f.R*z*(1.25-u*.5)*min(1,u*3);X.lineTo(cos(i*PI/8)*q,sin(i*PI/8)*q)}X.fill()}X.restore();continue}if(f.arc)crescent(f,u);else if(f.o){X.globalAlpha=min(1,u*1.6);for(const[c,q]of[[INK,20],[f.c,13]]){X.strokeStyle=c;X.lineWidth=q*u;X.beginPath();X.ellipse(f.x,f.y,f.R*(1.06-u*.6),f.R*(1.06-u*.6)*.82,0,0,TAU);X.stroke()}X.globalAlpha=1}
  else if(f.z){X.lineJoin='miter';for(const[c,q]of[[INK,14],['#ffe14d',8],['#fff',3]]){X.strokeStyle=c;X.lineWidth=q*u;X.beginPath();X.moveTo(f.x+30,f.y-460);for(let i=1;i<7;i++)X.lineTo(f.x+(i%2?-1:1)*(26-i*3)*(1+f.s),f.y-460+i*66);X.lineTo(f.x,f.y);X.stroke()}}
  else{X.globalAlpha=f.g?.55:1;brush(f.x,f.y-18,f.x2,f.y2-18,f.w*u*1.5,f.g?'#2b1c5a':sk().glow);if(!f.g)brush(f.x,f.y-18,f.x2,f.y2-18,f.w*u*.8,'#fff');X.globalAlpha=1}}
 for(const b of bits){X.globalAlpha=min(1,b.t*3.5);if(b.s){X.font=`400 ${b.z}px "Potta One",sans-serif`;X.textAlign='center';X.lineWidth=6;X.lineJoin='round';X.strokeStyle=INK;X.strokeText(b.s,b.x,b.y);X.fillStyle=b.c;X.fillText(b.s,b.x,b.y)}else if(b.mask){X.save();X.translate(b.x,b.y);X.rotate(T*14);O(X,INK,0,0,12);O(X,'#fff7ea',0,0,9.5);P(X,'#ff2f45',-6,-1,-1,1,-6,3);P(X,'#ff2f45',6,-1,1,1,6,3);X.restore()}else O(X,b.c,b.x,b.y,b.r)}X.globalAlpha=1;
 for(const e of G.en)if(!e.big&&e.mhp>1&&e.hp<e.mhp&&open(e)){const q=headOf(e),y=q.y-q.r-22;X.fillStyle=INK;X.fillRect(e.x-21,y,42,8);X.fillStyle='#ff3b55';X.fillRect(e.x-19,y+2,38*max(0,e.hp/e.mhp),4)}
 if(atk?.len&&atk.k){const a=snapK(atk.a),x0=p.x,y0=p.y-24,hit=lineHits(x0,y0,a,560)[0],len=hit?hit.t:560,ok=G.ammo>0;atk.fa=a;X.globalAlpha=ok?.95:.35;X.setLineDash([14,10]);X.lineDashOffset=-T*60;L(X,INK,8,x0,y0,x0+cos(a)*len,y0+sin(a)*len);L(X,hit?.head?'#ffd93b':'#fff',4,x0,y0,x0+cos(a)*len,y0+sin(a)*len);X.setLineDash([]);X.globalAlpha=1;for(const e of G.en)if(open(e)&&dist(e,p)<580)reticle(headOf(e),hit?.e===e&&hit.head)}
 else if(atk?.len){const a=atk.a,x2=clamp(p.x+cos(a)*atk.len,M,WW-M),y2=clamp(p.y+sin(a)*atk.len,M+44,WH-M),ok=p.ch>0||G.focusOn;X.globalAlpha=ok?.9:.35;brush(p.x,p.y-10,x2,y2-10,15,INK);brush(p.x,p.y-10,x2,y2-10,9,sk().glow);X.globalAlpha=ok?.9:.35;X.strokeStyle='#fff';X.lineWidth=4;X.beginPath();X.ellipse(x2,y2,20,16,0,0,TAU);X.stroke();X.globalAlpha=1;
  for(const e of G.en)if(open(e)&&nearSeg(e,p.x,p.y,x2,y2,20)){const y=e.y-(e.big?80:e.k==='sumo'?110:74),b=facing(e,a);for(const[c,q]of[[INK,10],[b?'#ffe28a':'#ff3b50',5]]){if(b)L(X,c,q,e.x-9,y,e.x+9,y);else{L(X,c,q,e.x-8,y-8,e.x+8,y+8);L(X,c,q,e.x+8,y-8,e.x-8,y+8)}}}}
}
function kunai(k){X.save();X.scale(k,k);L(X,INK,7,-12,0,2,0);P(X,INK,24,0,6,-9,0,0,6,9);X.strokeStyle=INK;X.lineWidth=6;X.beginPath();X.arc(-16,0,4,0,TAU);X.stroke();X.strokeStyle='#dfe6f2';X.lineWidth=2.4;X.beginPath();X.arc(-16,0,4,0,TAU);X.stroke();L(X,'#dc2a3e',3.6,-11,0,1,0);P(X,'#f4f7ff',20,0,7,-5.500,2.500,0,7,5.500);P(X,'#aab6cc',20,0,7,5.500,2.500,0);X.restore()}
function reticle(q,hot,n){const R=q.r+(hot?5:8)+(hot?sin(T*18)*1.500:0);for(const[c,W]of[[INK,7],[hot?'#ffd93b':'#ffffffcc',3.2]]){X.strokeStyle=c;X.lineWidth=W;X.lineCap='butt';for(let i=0;i<4;i++){X.beginPath();X.arc(q.x,q.y,R,i*PI/2+.32,i*PI/2+1.25);X.stroke();const a=i*PI/2;L(X,c,W,q.x+cos(a)*(R-5),q.y+sin(a)*(R-5),q.x+cos(a)*(R+5),q.y+sin(a)*(R+5))}}if(n){X.font='400 19px "Potta One",sans-serif';X.textAlign='center';X.lineWidth=6;X.strokeStyle=INK;X.strokeText(n,q.x+R+9,q.y-R+4);X.fillStyle='#ffd93b';X.fillText(n,q.x+R+9,q.y-R+4)}}
// everything drains to grey except the ronin, the marked demons and the route between them
function drawFocus(rt){
 const list=G.exec?G.exec.list.slice(G.exec.i):G.marks,on2=G.focusOn||G.exec;if(!on2)return;const k=S*dpr*cam.z,p=G.p;X.setTransform(k,0,0,k,w/2*dpr-cam.x*k,h/2*dpr-cam.y*k);
 const pts=[{x:p.x,y:p.y-22},...list.map(headOf)];X.setLineDash([3,11]);X.lineDashOffset=-T*40;for(let i=1;i<pts.length;i++){L(X,INK,9,pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y);L(X,sk().glow,4.500,pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y)}X.setLineDash([]);
if(G.exec)for(const f of fx)if(f.l){const u=f.t/f.m;brush(f.x,f.y-18,f.x2,f.y2-18,f.w*u*1.5,sk().glow);brush(f.x,f.y-18,f.x2,f.y2-18,f.w*u*.8,'#fff')}
 for(const e of new Set(list))if(!e.dead)reticle(headOf(e),true,list.map((m,i)=>m===e?i+1:0).filter(Boolean).join(' '));for(const b of bits)if(b.s){X.globalAlpha=min(1,b.t*3.5);X.font=`400 ${b.z}px "Potta One",sans-serif`;X.textAlign='center';X.lineWidth=6;X.lineJoin='round';X.strokeStyle=INK;X.strokeText(b.s,b.x,b.y);X.fillStyle=b.c;X.fillText(b.s,b.x,b.y)}X.globalAlpha=1;
 if(!G.exec)for(const e of G.en)if(markable(e)&&!list.includes(e)&&dist(e,p)<430)reticle(headOf(e),false);
}
let fa=0;
function overlay(rt){
 X.setTransform(dpr,0,0,dpr,0,0);const t=map.t;
 for(const f of fall){if(mode!=='pause'){const v=G&&(G.focusOn||aiming())?.25:1;f.y+=rt*.075*f.s*v;f.x+=rt*(sin(T+f.p)*.02-.025)*v;if(f.y>1.04)f.y=-.04;if(f.x<-.04)f.x=1.04}const x=((f.x-cam.x/WW*1.2*f.s)%1+1)%1*w,y=((f.y-cam.y/WH*f.s)%1+1)%1*h;if(mapI===2||mapI===4)O(X,mapI===4?(sin(T*3+f.p*3)>0?'#eaff8a':'#eaff8a55'):'#ffffffdd',x,y,2.6*f.s);else O(X,t.fall[f.p>3?0:1],x,y,5.500*f.s,3*f.s,T*f.s+f.p)}
 fa+=((G?.focusOn||G?.exec?1:G&&aiming()?.55:0)-fa)*min(1,rt*12);
 if(fa>.02){const full=G?.focusOn||G?.exec;X.globalAlpha=fa*(full?.06:.16);X.fillStyle=full?'#1a0d2e':'#0a3a6b';X.fillRect(0,0,w,h);X.globalAlpha=fa;X.drawImage(vig,0,0,w,h);X.globalAlpha=1}
 if(flash>0&&!calm){X.globalAlpha=min(.4,flash*3);X.fillStyle='#fff';X.fillRect(0,0,w,h);X.globalAlpha=1}
}
const txt=(s,x,y,z,c='#fff',al='left')=>{X.font=`400 ${z}px "Potta One",sans-serif`;X.textAlign=al;X.lineJoin='round';X.lineWidth=z*.28;X.strokeStyle=INK;X.strokeText(s,x,y);X.fillStyle=c;X.fillText(s,x,y)};
const pads=()=>({joy:{x:I.l+88*U,y:h-I.b*.6-104*U},atk:{x:w-I.r-76*U,y:h-I.b*.6-92*U,r:43*U},foc:{x:w-I.r-68*U,y:h-I.b*.6-190*U,r:32*U},kn:{x:w-I.r-166*U,y:h-I.b*.6-62*U,r:30*U},pw:{x:w-I.r-153*U,y:h-I.b*.6-157*U,r:30*U}});
function hudDraw(){
 X.setTransform(dpr,0,0,dpr,0,0);
 X.save();X.translate(I.l,I.t);const hw=min(150+(G.maxhp-100)*.5,w*.42),hr=max(0,G.hp/G.maxhp);G.lag+=(max(0,G.hp)-G.lag)*.06;const bar=(x,y,W,H)=>{X.beginPath();X.moveTo(x+6,y);X.lineTo(x+W,y);X.lineTo(x+W-6,y+H);X.lineTo(x,y+H);X.closePath()};
 X.fillStyle=INK;bar(11,11,hw+8,28);X.fill();X.save();bar(15,15,hw,20);X.clip();X.fillStyle='#5b5068';X.fillRect(15,15,hw,20);X.fillStyle='#fff';X.fillRect(15,15,hw*G.lag/G.maxhp,20);X.fillStyle=hr>.5?'#43c463':hr>.25?'#ffb02e':floor(T*6)%2?'#ff3b55':'#ff8a96';X.fillRect(15,15,hw*hr,20);X.fillStyle='#ffffff40';X.fillRect(15,15,hw*hr,7);X.restore();txt(Math.ceil(max(0,G.hp)),24,32,16);
 const y=46;txt(floor(G.score),14,y+20,24);const m=X.measureText(floor(G.score)).width;O(X,INK,34+m,y+12,9);O(X,'#ffc933',34+m,y+12,6.500);txt(G.got,48+m,y+18,17,'#ffe28a');txt(`${G.hard?'Nightmare':'World'} ${chap(G.wave)%NW+1}, wave ${(G.wave-1)%5+1} of 5`,14,y+42,15);X.restore();
 if(G.back)txt('Gate closes in '+Math.ceil(max(0,G.hollow)),w/2,I.t+(w>h?40:118),22,'#c9a2ff','center');if(G.rage>0){const W=min(w*.4,200),y2=I.t+(w>h?h*.2:148);txt('Rage',w/2,y2,24,'#ff8a2e','center');X.fillStyle=INK;X.fillRect(w/2-W/2-3,y2+7,W+6,10);X.fillStyle='#ff6a20';X.fillRect(w/2-W/2,y2+10,W*min(1,G.rage/(6+3*up('rage'))),4)}
 if(G.chain>2){X.save();X.translate(-I.r,I.t);const k=1+max(0,G.chainT-2.45)*2;txt(G.chain,w-14,92+10*k,40*k,'#ffe28a','right');txt('chain',w-16,122,16,'#fff','right');X.fillStyle=INK;X.fillRect(w-96,130,82,7);X.fillStyle='#ffe28a';X.fillRect(w-94,132,78*max(0,G.chainT/2.6),3);X.restore()}
 if(G.boss){const W=min(w>h?w*.33:w*.62,460),x=(w-W)/2,yy=I.t+(w>h?22:112),n=WORLDS[BOSSES.indexOf(G.boss.k)][2];X.fillStyle=INK;X.fillRect(x-4,yy,W+8,18);X.fillStyle='#5b5068';X.fillRect(x,yy+4,W,10);X.fillStyle=G.boss.st==='rest'?'#ffd93b':'#ff3b55';X.fillRect(x,yy+4,W*max(0,G.boss.hp/G.boss.mhp),10);txt(n,w/2,yy+38,17,'#fff','center')}
 for(const e of G.en){const x=wx(e.x),yy=wy(e.y-20);if(x>0&&x<w&&yy>0&&yy<h)continue;const a=atan2(yy-h/2,x-w/2),q=min((w/2-24)/abs(cos(a)||.001),(h/2-24)/abs(sin(a)||.001));X.save();X.translate(w/2+cos(a)*q,h/2+sin(a)*q);X.rotate(a);P(X,INK,15,0,-10,-12,-5,0,-10,12);P(X,e.big?'#ffd93b':'#ff3b55',10,0,-5,-7,-2,0,-5,7);X.restore()}
 const D=pads();if(!fine){const j=joy||{x:D.joy.x,y:D.joy.y,dx:0,dy:0};X.globalAlpha=joy?.5:.32;O(X,INK,j.x,j.y,54*U);X.globalAlpha=joy?.95:.6;X.strokeStyle='#fff';X.lineWidth=3;X.beginPath();X.arc(j.x,j.y,54*U,0,TAU);X.stroke();O(X,'#fff',j.x+j.dx*34*U,j.y+j.dy*34*U,24*U);
  const A=D.atk;X.globalAlpha=atk?.9:.72;O(X,INK,A.x,A.y,A.r+4);O(X,'#dc2a3e',A.x,A.y,A.r);X.globalAlpha=1;X.save();X.translate(A.x-13*U,A.y+13*U);X.scale(U*1.15,U*1.15);sword(0,0,-PI/4,36,'#fff');X.restore();
  const K=D.kn;X.globalAlpha=atk?.k?.95:.78;O(X,INK,K.x,K.y,K.r+4);O(X,G.ammo?'#2f6f9e':'#6b6474',K.x,K.y,K.r);X.globalAlpha=1;X.save();X.translate(K.x-1,K.y);X.rotate(-PI/4);kunai(U*1.15);X.restore();txt(G.ammo,K.x+K.r*.8,K.y+K.r+3,18,G.ammo?'#fff':'#ff8a96','center')}else{txt(G.ammo+' kunai',w-24,h-104,16,'#fff','right')}
 if(G.focusOn&&G.marks.length)txt(fine?'Click to strike':'Tap the sword to strike',w>h?w*.45:w/2,w>h?h-I.b-16:pads().foc.y-pads().foc.r-24,20,'#ffd93b','center')
 {const Q=D.pw,on2=powerOn(),rd=G.pw>=1,id=SKINS[skin].id;if(fine){Q.x=w-150;Q.y=h-60}if(rd){X.globalAlpha=.5+sin(T*6)*.3;O(X,sk().glow,Q.x,Q.y,Q.r+12);X.globalAlpha=1}O(X,INK,Q.x,Q.y,Q.r+5);O(X,rd||on2?sk().glow:'#4a4256',Q.x,Q.y,Q.r);if(!rd&&!on2){X.save();X.beginPath();X.arc(Q.x,Q.y,Q.r,0,TAU);X.clip();X.globalAlpha=.6;X.fillStyle=sk().glow;X.fillRect(Q.x-Q.r,Q.y+Q.r-2*Q.r*G.pw,2*Q.r,2*Q.r*G.pw);X.restore()}X.font=`400 ${32*U}px "Yuji Boku","Hiragino Mincho ProN",serif`;X.textAlign='center';X.lineWidth=5;X.strokeStyle=INK;X.strokeText(POW[id][0],Q.x,Q.y+11*U);X.fillStyle=rd||on2?'#fff':'#c9c2d2';X.fillText(POW[id][0],Q.x,Q.y+11*U)}
 const F=D.foc,r=F.r,rdy=G.focus>=.25;if(fine){F.x=w-60;F.y=h-60}X.globalAlpha=.85;if(rdy&&!G.focusOn){X.globalAlpha=.5+sin(T*5)*.25;O(X,'#8ff4ff',F.x,F.y,r+12);X.globalAlpha=.85}O(X,INK,F.x,F.y,r+7);X.globalAlpha=1;X.strokeStyle='#5b5068';X.lineWidth=6;X.beginPath();X.arc(F.x,F.y,r+1,0,TAU);X.stroke();X.strokeStyle=G.focus>=1&&floor(T*5)%2?'#fff':'#39d5e8';X.beginPath();X.arc(F.x,F.y,r+1,-PI/2,-PI/2+TAU*G.focus);X.stroke();const c=G.focusOn?'#fff':rdy?'#8ff4ff':'#8c8494';P(X,c,F.x-17*U,F.y,'q',F.x,F.y-19*U,F.x+17*U,F.y,'q',F.x,F.y+19*U,F.x-17*U,F.y);O(X,INK,F.x,F.y,6.500*U);O(X,c,F.x-1.500*U,F.y-2*U,2*U);
}
// Keep it smooth: never more than 60 pictures a second, a ceiling on pixels, and a quality level that
// steps down when frames run late and carefully tries to step back up. The level is remembered.
const LEVEL=[1,.72,.52,.38,.28];let qual=clamp(LS.get('qual')||0,0,4),ft=[],calmT=0,holdT=0,upBan=0,trial=null;
const pix=()=>min(dpr,sqrt(1.9e6/(w*h))),res=()=>{R3.resize(w,h,pix()*sqrt(LEVEL[qual]));R3.shadows(qual>2?4:qual>0?3:2)};
function setQ(q){qual=q;LS.set('qual',q);res()}
function tune(d){if(mode!=='play'||d>.25){ft=[];return}ft.push(d);holdT-=d;upBan-=d;if(ft.length<90)return;const s=ft.sort((a,b)=>a-b),avg=s.reduce((a,b)=>a+b)/s.length,late=avg>1/50;ft=[];
 // screens only show 60, 30 or 20 a second, so one step down may not help yet: try up to three before deciding
 // that quality is not the cause (Low Power Mode holds a phone at exactly 30), then go back and wait a while
 if(!late){trial=null;if((calmT+=1.5)>40&&qual>0&&upBan<=0){calmT=0;upBan=90;setQ(qual-1)}return}
 calmT=0;if(holdT>0)return;if(trial&&avg<trial.avg*.93)trial=null;trial??={from:qual,avg};
 if(qual===4||qual-trial.from>2){holdT=60;const q=avg<trial.avg*.93?qual:trial.from;trial=null;if(q!==qual)setQ(q)}else{upBan=90;setQ(qual+1)}}
let lastT=0,due=0;
function frame(t){
 requestAnimationFrame(frame);if(t<due-3)return;due=max(due+(mode==='play'?16.6:mode==='menu'||mode==='end'?33.2:100),t);
 const rt=min((t-last)/1000||0,.034);last=t;T+=rt;if(mode==='play')step(rt);
 const v=mode==='pause'||mode==='pick'?0:rt*(G?.focusOn?.4:slow>0?.5:1);shake=max(0,shake-rt*1.4);flash=max(0,flash-rt);if(mode==='end')slow-=rt;
 for(const b of bits){b.t-=v;b.x+=b.vx*v;b.y+=b.vy*v;if(b.g)b.vy+=420*v;else if(!b.s){b.vx*=1-3*v;b.vy*=1-3*v}}bits=bits.filter(b=>b.t>0);for(const f of fx)f.t-=v;fx=fx.filter(f=>f.t>0);for(const g of ghosts)g.t-=v;ghosts=ghosts.filter(g=>g.t>0);for(const e of corpses){e.t+=v;e.x+=e.vx*v;e.y+=e.vy*v;e.vx*=1-5*v;e.vy*=1-5*v}corpses=corpses.filter(e=>e.t<.85);
 if(tipT>0&&tipT<1e8&&(tipT-=rt)<=0)$('tip').style.opacity=0;
 if(G){const p=G.p,k=min(1,rt*7),tz=calm?1:aiming()?1.06:G.focusOn?1.1:slow>.1?1.08:1;let lx=p.vx*.22,ly=p.vy*.22;if(atk?.len){lx=cos(atk.a)*60;ly=sin(atk.a)*60}const bo=G.boss&&!G.boss.dead&&G.boss.st!=='in'?G.boss:null;if(bo){lx+=clamp((bo.x-p.x)*.45,-w/S*.27,w/S*.27);ly+=clamp((bo.y-(bo.seg?0:70)-p.y)*.5,-h/S*.27,h/S*.27)}cam.z+=(tz-cam.z)*k;cam.x+=(p.x+lx-cam.x)*k;cam.y+=(p.y-14+ly-cam.y)*k}else{cam.z=1;cam.x=WW/2+sin(T*.1)*150;cam.y=WH/2+cos(T*.13)*60}
 const vw=w/S/cam.z/2,vh=h/S/cam.z/2;cam.x=vw*2>WW?WW/2:clamp(cam.x,vw,WW-vw);cam.y=vh*2>WH?WH/2:clamp(cam.y,vh,WH-vh+(fine||w>h?0:130));
 music();drawWorld(rt);overlay(rt);if(G&&mode!=='menu')drawFocus(rt);if(G&&(mode==='play'||mode==='pause'))hudDraw();tune((t-lastT)/1000);lastT=t;
}

/* ---------- interface ---------- */
function tip(s,t){const b=document.createElement('b');b.textContent=s;$('tip').replaceChildren(b);$('tip').style.opacity=1;tipT=t}
function show(id){for(const s of['menu','pick','end','book','dojo','worlds'])$(s).hidden=s!==id;$('pause').hidden=!!id;if(id){$('tip').style.opacity=0;tipT=0}else if(tut<5&&G?.wave===1)teach()}
function stats(){$('stats').innerHTML=[['Score',G.score],['Kills',G.kills],['Headshots',G.heads],['Coins',G.got]].map(([k,v])=>`<div><b>${floor(v)}</b>${k}</div>`).join('')}
function wonGame(){won=true;LS.set('won',true);skinGift('shadow')}
function finish(won){mode='end';atk=joy=null;G.focusOn=false;const nb=G.score>best.score;best={score:max(best.score,G.score),wave:max(best.wave,G.wave)};LS.set('best',best);LS.set('bank',bank);const cp=cps[(G.hard?'h':'')+chap(G.wave)];if(!won){saved=cp?{...cp,hp:cp.maxhp}:null;LS.set('run',saved);slow=.8}else{wonGame();if(G.hard)jingle()}
 setTimeout(()=>{if(mode!=='end')return;$('etitle').textContent=won?'The shogun falls':nb?'A new best':'You fell';$('etext').textContent=won?(G.hard?'You finished nightmare. There is nothing left to prove.':'You freed all eight worlds. Nightmare mode is open in Worlds, and his armour is yours.'):`${WORLDS[chap(G.wave)%NW][1]}, wave ${(G.wave-1)%5+1} of 5. Your coins and upgrades are safe.`;stats();$('again').textContent=won?'Keep going':'Retry this world';$('again').onclick=()=>{wake();if(won)offer();else newRun(saved)};show('end')},won?300:1000)}
function offer(){
 mode='pick';$('ptitle').textContent=(G.wave%5?`Wave ${(G.wave-1)%5+1} cleared.`:`${WORLDS[chap(G.wave)%NW][1]} is free!`)+' Pick a power';const pool=Object.keys(UPS).filter(k=>up(k)<UPS[k][3]&&!(k==='rice'&&G.hp>=G.maxhp));if(!pool.length)pool.push('rice');for(let i=pool.length;i>1;){const j=floor(random()*i--);[pool[i],pool[j]]=[pool[j],pool[i]]}
 $('cards').innerHTML=pool.slice(0,3).map(k=>`<button data-k="${k}"><i>${UPS[k][0]}</i><div><strong>${UPS[k][1]}</strong><span>${UPS[k][2]}</span></div></button>`).join('');const t0=performance.now();
 for(const b of $('cards').children)b.onclick=()=>{if(performance.now()-t0<350||mode!=='pick')return;const k=b.dataset.k;sfx('pick');if(k==='rice')G.hp=min(G.maxhp,G.hp+50);else{G.ups[k]=up(k)+1;if(k==='hp'){G.maxhp+=20;G.hp+=20}}G.wave++;const was=mapI;chapter();if(was!==mapI){coins=[];corpses=[];G.items=[];G.pots=[];G.crates=[];G.things=[];G.p.x=WW/2;G.p.y=WH/2+60;cam.x=G.p.x;cam.y=G.p.y}G.p.ch=maxCh();show(null);mode='play';startWave()};show('pick')}
function book(){const ks=Object.keys(SECRETS);$('blist').innerHTML=ks.map(k=>`<li class="${found[k]?'got':''}"><strong>${found[k]?SECRETS[k][0]:'???'}</strong><span>${SECRETS[k][found[k]?2:1]}</span></li>`).join('');$('btitle').textContent=`Secrets: ${ks.filter(k=>found[k]).length} of ${ks.length}`;show('book')}
const gift=c=>{const u={},k=['range','wide','swift','sharp','hp','calm','charge','kunai','whirl','fire','wavee','crane'];for(let i=0;i<c*3;i++){const q=k.filter(x=>(u[x]||0)<UPS[x][3]);const x=q[floor(random()*min(q.length,7))];u[x]=(u[x]||0)+1}return u};
function goWorld(c,hard){wake();use();const s=cps[(hard?'h':'')+c],ups=s?.ups||gift(c);newRun(s?{...s,hp:s.maxhp,hard}:{wave:c*5+1,ups,hard,maxhp:baseHp()+20*(ups.hp||0),hp:baseHp()+20*(ups.hp||0),php:pm('hp')})}
function worlds(){const top=hardOn?unlH:unl;$('wmode').hidden=!won;$('wmode').textContent=hardOn?'Switch to normal':'Switch to nightmare';$('whead').textContent=hardOn?'Nightmare':'Worlds';$('wlist').innerHTML=WORLDS.map(([t,n,b],c)=>`<li style="--c:${THEMES[t].g}"><i></i><div><strong>${c<=top?n:'???'}</strong><span>${c<=top?`Boss: ${b}`:'Beat the world before it'}</span></div><button data-c="${c}" ${c<=top?'':'disabled'}>${c<=top?'Play':'Locked'}</button></li>`).join('');
 for(const b of $('wlist').querySelectorAll('button'))b.onclick=()=>goWorld(+b.dataset.c,hardOn?1:0)}
$('wb').onclick=()=>{wake();pluck(8,.14);worlds();show('worlds')};$('wclose').onclick=()=>show('menu');$('wmode').onclick=()=>{hardOn=!hardOn;pluck(3,.2);worlds()};
function dojo(){$('dcoins').textContent=`${bank} coins`;$('dlist').innerHTML=Object.keys(WEAP).map(k=>{const W=WEAP[k],has=arms.includes(k);return`<li><div><strong>${W.n}</strong><span>${W.t}</span></div><button data-w="${k}" ${k===wp||!has&&bank<W.c?'disabled':''}>${k===wp?'In use':has?'Use':W.c}</button></li>`}).join('')+Object.keys(PERM).map(k=>{const[n,t,m]=PERM[k],l=pm(k),c=PCOST[l],full=l>=m;return`<li><div><strong>${n}</strong><span>${t}</span><em aria-label="Level ${l} of ${m}">${'<i class="on"></i>'.repeat(l)+'<i></i>'.repeat(m-l)}</em></div><button data-k="${k}" ${full||bank<c?'disabled':''}>${full?'Max':c}</button></li>`}).join('');
 for(const b of $('dlist').querySelectorAll('button'))b.onclick=()=>{const q=b.dataset.w;if(q){wake();if(!arms.includes(q)){if(bank<WEAP[q].c)return;bank-=WEAP[q].c;arms.push(q);LS.set('arms',arms);LS.set('bank',bank)}wp=q;LS.set('weapon',q);sfx('pick');dojo();return}const k=b.dataset.k,l=pm(k),c=PCOST[l];if(l>=PERM[k][2]||bank<c)return;wake();bank-=c;perm[k]=l+1;LS.set('perm',perm);LS.set('bank',bank);sfx('pick');dojo()}}
$('upb').onclick=()=>{wake();pluck(7,.14);dojo();show('dojo')};$('dclose').onclick=()=>{shop();show('menu')};
$('bookb').onclick=()=>{wake();pluck(9,.14);book()};$('bclose').onclick=()=>{show('menu')};
function menu(){mode='menu';G=null;mapI=-1;chapter();shop();show('menu')}
function shop(){const s=SKINS[look],got=own.includes(s.id);$('sname').textContent=s.n;$('stext').textContent=s.t;$('spow').innerHTML=`<b>${POW[s.id][1]}</b> ${POW[s.id][2]}`;$('purse').textContent=`${bank} coins`;$('bookb').textContent=`Secrets ${Object.keys(SECRETS).filter(k=>found[k]).length}/${Object.keys(SECRETS).length}`;$('go').textContent=got?'Fight':s.secret?'Hidden':bank>=s.cost?`Unlock for ${s.cost} coins`:`${s.cost-bank} more coins to unlock`;$('go').disabled=!got&&(s.secret||bank<s.cost);const c=got&&saved?.wave>1;$('cont').hidden=!c;if(c)$('cont').textContent=`Continue ${saved.hard?'nightmare':'world'} ${chap(saved.wave)%NW+1}`;$('best').textContent=best.score?`Best score ${floor(best.score)}`:'Play upright or sideways'}
function turn(d){wake();look=(look+d+SKINS.length)%SKINS.length;const s=SKINS[look];if(own.includes(s.id)){skin=look;LS.set('skin',s.id)}pluck(5+look,.14);shop()}
$('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);
const use=()=>{skin=look;LS.set('skin',SKINS[look].id)};
$('go').onclick=()=>{wake();const s=SKINS[look];if(!own.includes(s.id)){if(s.secret||bank<s.cost)return;bank-=s.cost;own.push(s.id);LS.set('own',own);LS.set('bank',bank);use();sfx('pick');shop();return}use();newRun()};
$('cont').onclick=()=>{wake();use();newRun(saved)};$('quit').onclick=()=>menu();
function pause(){LS.set('bank',bank);if(mode!=='play')return;mode='pause';atk=joy=null;keys={};$('etitle').textContent='Paused';$('etext').textContent='The demons will wait.';stats();$('again').textContent='Keep fighting';$('again').onclick=()=>{wake();show(null);mode='play'};show('end')}
$('pause').onclick=()=>{wake();pause()};const showMute=()=>{$('mute').classList.toggle('off',muted);$('mute').setAttribute('aria-pressed',!muted)};$('mute').onclick=()=>{wake();muted=!muted;LS.set('mute',muted);if(out)out.gain.value=muted?0:.75;showMute()};

/* ---------- thumbs, mouse and keys ---------- */
function setJoy(e){const R=46*U;let dx=(e.clientX-joy.x)/R,dy=(e.clientY-joy.y)/R;const l=hypot(dx,dy);if(l>1){joy.x+=(dx-dx/l)*R*.6;joy.y+=(dy-dy/l)*R*.6;dx/=l;dy/=l}joy.dx=l<.12?0:dx;joy.dy=l<.12?0:dy}
function setAim(e){if(atk.mouse){const x=(e.clientX-wx(G.p.x)),y=(e.clientY-wy(G.p.y-15)),d=hypot(e.clientX-atk.x,e.clientY-atk.y);if(d>12||atk.len){atk.a=atan2(y,x);atk.len=clamp(hypot(x,y)/S,60,range())}return}const dx=e.clientX-atk.x,dy=e.clientY-atk.y,d=hypot(dx,dy);if(d>13*U){atk.a=atan2(dy,dx);atk.len=clamp(d/U*2.5,75,range())}else if(atk.len)atk.len=0,atk.off=1}
cv.addEventListener('pointerdown',e=>{wake();if(mode!=='play')return;e.preventDefault();const x=e.clientX,y=e.clientY,F=pads().foc;if(e.pointerType!=='mouse'&&hypot(x-F.x,y-F.y)<F.r+12*U){toggleFocus();return}{const Q=pads().pw;if(e.pointerType!=='mouse'&&hypot(x-Q.x,y-Q.y)<Q.r+9*U){power();return}}
 const K=pads().kn,kb=e.pointerType==='mouse'?e.button===2:hypot(x-K.x,y-K.y)<K.r+9*U;
 if(G.focusOn&&x>w*.3&&!kb){const e2=G.en.filter(markable).map(o=>({o,d:hypot(wx(headOf(o).x)-x,wy(headOf(o).y)-y)})).sort((a,b)=>a.d-b.d)[0];if(e2&&e2.d<34&&hypot(x-pads().atk.x,y-pads().atk.y)>pads().atk.r+8){mark(e2.o);return}}
 if(e.pointerType!=='mouse'&&x<w*.5&&!joy&&!kb){joy={id:e.pointerId,x,y,dx:0,dy:0}}else if(!atk){atk={id:e.pointerId,x,y,len:0,a:0,t:T,k:kb,mouse:e.pointerType==='mouse'};if(atk.mouse)G.p.a=atan2(y-wy(G.p.y),x-wx(G.p.x))}else return;try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(joy?.id===e.pointerId)setJoy(e);else if(atk?.id===e.pointerId)setAim(e)});
cv.addEventListener('pointerup',e=>{wake();if(joy?.id===e.pointerId)joy=null;else if(atk?.id===e.pointerId){const a=atk;atk=null;if(mode!=='play')return;if(a.k){if(a.len)throwK(snapK(a.a));else if(!a.off&&(T-a.t<=.2||G.focusOn))autoK()}else if(a.len)dash(a.a,a.len);else if(!a.off&&(T-a.t<=.2||G.focusOn))slash()}});
cv.addEventListener('pointercancel',e=>{if(joy?.id===e.pointerId)joy=null;if(atk?.id===e.pointerId)atk=null});
for(const el of[cv,...document.querySelectorAll('section:not(#book):not(#dojo):not(#worlds)')])el.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='escape'||k==='p'){mode==='pause'?$('again').click():pause();return}if(mode==='menu'){if(k==='arrowleft')turn(-1);if(k==='arrowright')turn(1);return}if(mode!=='play')return;if(e.repeat)return;keys[k]=1;if(k===' '||k==='j'){e.preventDefault();slash()}if(k==='k'||k==='e'){const[x,y]=input();dash(x||y?atan2(y,x):G.p.a,range())}if(k==='shift')toggleFocus();if(k==='q')power();if(k==='f')autoK()});
addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);addEventListener('blur',()=>keys={});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
const I={l:0,t:0,r:0,b:0};
function size(){const q=cv.getBoundingClientRect(),g=getComputedStyle($('safe'));w=q.width||innerWidth;h=q.height||innerHeight;for(const[k,n]of[['l','Left'],['t','Top'],['r','Right'],['b','Bottom']])I[k]=parseFloat(g['padding'+n])||0;dpr=min(devicePixelRatio||1,2,sqrt(2.6e6/(w*h)));cv.width=w*dpr;cv.height=h*dpr;S=max(sqrt(w*h/(w>h?430000:370000)),w/WW,h/WH);U=clamp(min(w,h)/390,.85,1.25);joy=null;atk=null;res()}
addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,350));
const app=navigator.standalone||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
$('install').hidden=app||!ios;
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});
let ok3=false;try{ok3=R3.init($('g'))}catch(e){console.error(e)}
if(!ok3)$('best').textContent='This phone could not start 3D graphics. Close other apps and open the game again.';else{
document.fonts?.load('20px "Potta One"');size();showMute();menu();requestAnimationFrame(frame)}
/*TEST*/
}
