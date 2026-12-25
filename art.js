// All drawing that can be prepared once: characters, demons, scenery and the three worlds.
// Art functions draw flat shapes with the feet at (0,0); bake() adds the outline and the light.
const Art=(()=>{
const {PI,sin,cos,max,min,abs,floor}=Math,TAU=PI*2,INK='#17101f';
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
const P=(c,f,...a)=>{c.fillStyle=f;c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;)a[i]==='q'?(c.quadraticCurveTo(a[i+1],a[i+2],a[i+3],a[i+4]),i+=5):(c.lineTo(a[i],a[i+1]),i+=2);c.closePath();c.fill()};
const O=(c,f,x,y,r,s=r,a=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,s,a,0,TAU);c.fill()};
const L=(c,f,w,...a)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;)a[i]==='q'?(c.quadraticCurveTo(a[i+1],a[i+2],a[i+3],a[i+4]),i+=5):(c.lineTo(a[i],a[i+1]),i+=2);c.stroke()};
const twin=(c,fn)=>{fn(1);c.save();c.scale(-1,1);fn(-1);c.restore()};
function seeded(n){return()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function bake(w,h,ox,oy,k,fn,ol=2,shade=.42){
 const a=canvas(w*k,h*k),c=a.getContext('2d');c.setTransform(k,0,0,k,ox*k,oy*k);fn(c);
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.globalAlpha=1;
 const g=c.createLinearGradient(a.width*.2,a.height*.1,a.width*.8,a.height*.9);g.addColorStop(0,'rgba(255,244,214,.3)');g.addColorStop(.45,'rgba(255,244,214,0)');g.addColorStop(1,`rgba(30,8,62,${shade})`);c.fillStyle=g;c.fillRect(0,0,a.width,a.height);
 const sil=canvas(a.width,a.height),s=sil.getContext('2d');s.drawImage(a,0,0);s.globalCompositeOperation='source-in';s.fillStyle=INK;s.fillRect(0,0,a.width,a.height);
 const b=canvas(a.width,a.height),d=b.getContext('2d');if(ol)for(let i=0;i<14;i++)d.drawImage(sil,cos(i/14*TAU)*ol*k,sin(i/14*TAU)*ol*k);d.drawImage(a,0,0);
 return{img:b,w,h,ox,oy};
}
const put=(c,s)=>c.drawImage(s.img,-s.ox,-s.oy,s.w,s.h);
function white(s){if(!s.hit){const b=canvas(s.img.width,s.img.height),c=b.getContext('2d');c.drawImage(s.img,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#fff';c.fillRect(0,0,b.width,b.height);s.hit={...s,img:b}}return s.hit}

/* ---------- the hero ---------- */
const SKINS=[
 {id:'ronin',n:'The ronin',t:'A straw hat, a borrowed sword, no master.',cost:0,robe:'#fdf6e8',pants:'#3d4a78',belt:'#d9273a',scarf:'#e0283c',steel:'#ffffff',glow:'#ff5a4a',skin:'#f3c79c'},
 {id:'shinobi',n:'Night shinobi',t:'You only see the scarf.',cost:60,robe:'#2f4468',pants:'#22304e',belt:'#18c1b4',scarf:'#1fd3c4',steel:'#d8fffb',glow:'#1fd3c4',skin:'#f0c090'},
 {id:'frog',n:'Lord Frog',t:'Small, green and very offended.',cost:130,robe:'#f2a531',pants:'#7c4a2c',belt:'#fff1c9',scarf:'#ff7f3b',steel:'#e9ffd0',glow:'#8ee04a',skin:'#7fc84b'},
 {id:'fox',n:'Shrine fox',t:'The mask smiles. The fox does not.',cost:220,robe:'#ffffff',pants:'#e2402f',belt:'#f6b93b',scarf:'#ff8a2a',steel:'#fff3d0',glow:'#ff9a2e',skin:'#ffffff'},
 {id:'panda',n:'Panda monk',t:'Took a vow of peace. Broke it.',cost:320,robe:'#e9862a',pants:'#6d3b22',belt:'#5a2a18',scarf:'#5db04a',steel:'#e6ffd9',glow:'#6fd35a',skin:'#ffffff'},
 {id:'samurai',n:'Crimson general',t:'Full armour, gold horns, no mercy.',cost:450,robe:'#c21d35',pants:'#4a1526',belt:'#f3bd3f',scarf:'#f3bd3f',steel:'#fff0c4',glow:'#ffb52e',skin:'#e9b98e'},
 {id:'bones',n:'Old bones',t:'Died once already. Did not like it.',cost:600,robe:'#5b3a8c',pants:'#33205a',belt:'#7dffcf',scarf:'#8d5be0',steel:'#c9ffee',glow:'#5dffc0',skin:'#f4efe0'},
 {id:'dragon',n:'Dragon king',t:'The sea wants its sword back.',cost:900,robe:'#0f8f86',pants:'#0b5563',belt:'#ffd65a',scarf:'#ffd65a',steel:'#fff7c9',glow:'#ffd23f',skin:'#44c7a4'}];
function eyesH(c,f='#1b1020',y=-42){twin(c,()=>{O(c,'#fff',5,y,3.1,3.6);O(c,f,5.6,y+.3,1.9,2.6);O(c,'#fff',6.200,y-.9,.7)})}
const HEAD={
 ronin(c,s){O(c,'#2a1a22',0,-44,13,12);O(c,s.skin,1,-41,11,10);eyesH(c);L(c,'#2a1a22',1.8,2,-46.500,8,-45);L(c,'#2a1a22',1.8,-2,-46.500,-7,-45);L(c,'#a8543e',1.4,-1,-35.500,4,-36);
  P(c,'#d9a24f',-24,-47,'q',-10,-56,0,-68,'q',10,-56,24,-47,'q',0,-41,-24,-47);P(c,'#f2cb7c',-20,-48.500,'q',-9,-56,0,-66,'q',2,-56,-4,-47);for(const x of[-15,-8,0,8,15])L(c,'#a86f2a',1,x*.12,-65,x,-45.500);L(c,s.belt,2.6,-21,-48,'q',0,-42.500,21,-48)},
 shinobi(c,s){P(c,s.scarf,-10,-46,'q',-24,-52,-30,-42,'q',-20,-44,-10,-42);O(c,s.robe,0,-43,13,13);P(c,s.skin,-11,-46,11,-46,11,-39,-11,-39);eyesH(c,'#0f8a80',-42.500);P(c,'#1c2740',-12,-39,'q',0,-36,12,-39,'q',10,-29,0,-29.500,'q',-10,-29,-12,-39);P(c,'#c9d5e2',-10,-53,'q',0,-56,10,-53,10,-47,'q',0,-49,-10,-47);O(c,s.belt,0,-51,2.4)},
 frog(c,s){O(c,s.skin,0,-41,15,11);twin(c,()=>{O(c,s.skin,8,-51,6);O(c,'#fff',8.500,-51.500,4.2);O(c,INK,9.500,-51.500,2.2);O(c,'#ff9d7a88',10,-38,2.6,1.7)});L(c,'#33691e',1.8,-10,-39,'q',0,-32,10,-39);O(c,'#cdeea0',0,-33,8,2.5);P(c,'#3f8f3a',-19,-55,'q',-8,-68,4,-67,'q',18,-65,19,-54,'q',0,-60,-19,-55);L(c,'#2c6b2b',1.4,3,-67,2,-58);L(c,'#2c6b2b',1.3,2,-66,-12,-57);L(c,'#2c6b2b',1.3,4,-66,14,-57)},
 fox(c,s){twin(c,()=>{P(c,'#fff',4,-52,14,-68,15,-47);P(c,'#ff8a5a',7.500,-53,12.500,-62,13,-50)});O(c,'#fff',0,-44,14,11.5);P(c,'#fff',-10,-40,0,-28,10,-40);twin(c,()=>{P(c,INK,3,-42,'q',8,-48,12,-46,'q',9,-41,3,-42);L(c,'#e2402f',1.8,7,-37,12,-39);L(c,'#e2402f',1.8,6,-34.500,11,-36);P(c,'#e2402f',1,-51,5,-54,2.500,-47)});O(c,INK,0,-31,2.4,1.7);O(c,s.belt,0,-53,2)},
 panda(c){twin(c,()=>{O(c,INK,10.500,-53,5.5)});O(c,'#fff',0,-42,15,12.5);twin(c,()=>{O(c,INK,6,-42,4.2,5.2,.5);O(c,'#fff',6.300,-43,1.9);O(c,'#ffb3a7',11,-36,2.4,1.5)});O(c,INK,0,-37.500,2.8,2);L(c,INK,1.4,-3,-33.500,'q',0,-32,3,-33.500);L(c,'#8a4a22',3,-14,-49,'q',0,-55,14,-49);for(const x of[-10,-5,0,5,10])O(c,'#c4783a',x,-51.500+abs(x)*.14,2.5)},
 samurai(c,s){O(c,s.skin,0,-41,11,10);eyesH(c);P(c,'#7e1022',-11,-39,'q',0,-36,11,-39,9,-30,0,-28,-9,-30);L(c,'#f3bd3f',1.3,-5,-34,5,-34);P(c,'#7e1022',-15,-46,-20,-33,-11,-35);P(c,'#7e1022',15,-46,20,-33,11,-35);P(c,s.robe,-15,-45,'q',-14,-60,0,-61,'q',14,-60,15,-45,'q',0,-51,-15,-45);P(c,s.belt,-16,-45,'q',0,-52,16,-45,'q',0,-48,-16,-45);twin(c,()=>P(c,s.belt,1,-52,'q',14,-56,16,-74,'q',24,-54,2,-48));O(c,s.belt,0,-52,3.6);O(c,'#c21d35',0,-52,1.7)},
 bones(c,s){O(c,s.skin,0,-44,12.5,12);P(c,s.skin,-7,-36,7,-36,6,-29,-6,-29);twin(c,()=>{O(c,INK,5,-43,3.9,4.4);O(c,s.belt,5.300,-43,1.8)});P(c,INK,-1.500,-37,0,-40,1.500,-37);for(const x of[-3.500,0,3.500])L(c,INK,1,x,-34,x,-30);P(c,'#3a2b4a',-23,-49,'q',-9,-56,-1,-69,'q',10,-58,22,-51,16,-49,13,-52,6,-47,0,-50,-8,-46,-12,-50);L(c,'#7a5fa6',1.4,-16,-51,-2,-65)},
 dragon(c,s){twin(c,()=>{L(c,'#fff1c0',3.4,6,-54,'q',9,-64,18,-68);L(c,'#fff1c0',2.6,10,-61,9,-70);P(c,s.scarf,12,-48,24,-50,15,-41,22,-37,11,-36)});O(c,s.skin,0,-43,13.5,12);O(c,'#7be0bd',0,-36.500,8.5,5.5);twin(c,()=>{O(c,'#ffe25a',6,-45,3.8,3.4);O(c,INK,6.500,-45,1.3,3);L(c,s.scarf,2.2,1.500,-49,10,-51);O(c,'#0b5563',2.500,-38.500,1.1);L(c,s.scarf,1.6,7,-36,'q',16,-32,19,-40)});P(c,s.scarf,-7,-54,-4,-61,0,-56,4,-61,7,-54);O(c,'#e8364a',0,-55,2)}};
function hero(c,s,fr,pose){
 const st=[0,1,0,-1][fr]*(pose==='idle'?.0:1),b=pose==='idle'?0:abs(st)*-1.5;
 if(s.id==='fox'){P(c,'#ff9a3c',-6,-14,'q',-34,-4,-34,-30,'q',-22,-20,-6,-20);P(c,'#fff',-32,-20,'q',-36,-24,-34,-30,'q',-29,-24,-26,-20)}
 if(s.id==='dragon')P(c,'#44c7a4',-6,-10,'q',-22,0,-32,-12,'q',-20,-10,-6,-20);
 for(const d of[-1,1]){const x=d*6+d*st*5,y=-max(0,d*st)*4;L(c,s.pants,8,d*5,-14,x,-5+y);P(c,'#2b1a18',x-6,1+y,x-5,-4+y,x+5,-4+y,x+8,1+y)}
 c.translate(0,b);L(c,'#2a1626',5,-6,-20,-25,-10);L(c,s.belt,5,-15,-15,-18,-13.500);
 P(c,s.pants,-9,-22,9,-22,'q',14,-14,15,-5-st,'q',8,-3,0,-6,'q',-8,-3,-15,-5+st,'q',-14,-14,-9,-22);for(const x of[-6,0,6])L(c,'#0000002e',1.3,x*.7,-20,x*1.4,-7);
 P(c,s.robe,-10,-19,'q',-14,-28,-9,-35,9,-35,'q',14,-28,10,-19);P(c,'#00000022',2,-35,9,-35,12,-26,10,-19,3,-19);P(c,s.skin==='#ffffff'?'#e8dfd2':s.skin,-4,-35,4,-35,0,-27);L(c,s.belt,1.7,-5,-35,1,-24);L(c,s.belt,1.7,5,-35,0,-26);
 P(c,s.belt,-10.500,-23,10.500,-23,11,-18,-11,-18);P(c,s.belt,4,-19,8,-19,9,-11,5,-12);
 if(s.id==='samurai')for(const d of[-1,1])for(let i=0;i<3;i++)P(c,i%2?s.belt:'#8d1428',d*8,-35+i*4,d*(18+i),-33+i*4,d*(18+i),-29.500+i*4,d*8,-31+i*4);
 else twin(c,d=>{P(c,s.robe,6,-34,'q',17,-34,17+d*st*1.5,-22,10,-20,'q',10,-28,6,-34);O(c,s.id==='panda'?INK:s.skin,14+d*st*1.5,-20,3.4)});
 if(s.id==='panda')for(let i=0;i<7;i++)O(c,'#7a3f1d',-7+i*2.300,-29+sin(i/6*PI)*5,2);
 HEAD[s.id](c,s);
}
/* ---------- demons ---------- */
const D1='#3a2c52',D2='#261b3a',D3='#5b4680',MASK='#fff7ea',RED='#ff2f45';
function robe(c,w,h,s,f=D1,f2=D2){P(c,f,-w*.55,-h,'q',0,-h-5,w*.55,-h,'q',w*.95,-h*.45,w+s,-4,w*.7,-8,w*.42+s,0,w*.1,-6,-w*.3+s,1,-w*.55,-7,-w+s,-3,'q',-w*.9,-h*.45,-w*.55,-h);P(c,f2,w*.1,-h-2,w*.55,-h,'q',w*.95,-h*.45,w+s,-4,w*.7,-8,w*.42+s,0,'q',w*.35,-h*.5,w*.1,-h-2)}
const evil=(c,y,g=2,k=1)=>twin(c,()=>{P(c,RED,g,y+2*k,g+7*k,y-3*k,g+6*k,y+2.500*k);O(c,'#ffe9a0',g+4*k,y,.9*k)});
function katana(c,x,y,a,l=30){c.save();c.translate(x,y);c.rotate(a);L(c,'#1a1024',4,-7,0,2,0);L(c,'#e8b23c',4,2,-3.500,2,3.500);P(c,'#f4f7ff',3,-2.200,'q',l*.6,-4,l,-6,'q',l*.6,1,3,2);c.restore()}
const FOE={
 grunt(c,s,w){robe(c,17,30,s*2);P(c,'#8d1f3a',-13,-18,14,-18,15,-12,-15,-12);O(c,D2,0,-34,12,12);O(c,MASK,1,-33,9.5,10);evil(c,-34,1);L(c,INK,1.6,-4,-27,'q',1,-30,6,-27);P(c,'#b98a48',-22,-38,'q',-6,-46,1,-57,'q',9,-46,23,-38,'q',1,-32,-22,-38);P(c,'#7d5426',4,-52,'q',10,-44,23,-38,'q',14,-35,7,-35.500);L(c,'#e0b873',1.4,-15,-41,'q',-6,-46,0,-54);L(c,D1,8,9,-24,w?6:17,w?-34:-17);katana(c,w?6:18,w?-36:-17,w?-2.2:-.45,34)},
 archer(c,s,w){L(c,'#8a4b25',5,-10,-12,-17,-38);for(const i of[0,1,2])P(c,'#fff',-20+i*3,-44,-17+i*3,-39,-14+i*3,-45);robe(c,14,32,s*2,'#2f4a58','#1f3240');O(c,'#2f4a58',0,-38,13,14);P(c,'#1f3240',2,-52,'q',14,-46,12,-32,6,-26);O(c,'#0f1722',3,-37,9,8.5);evil(c,-38,1.5);P(c,'#c9a24a',-10,-24,12,-24,11,-20,-10,-20);L(c,'#2f4a58',7,6,-26,19,-25);c.strokeStyle='#b0632c';c.lineWidth=4;c.beginPath();c.arc(11,-25,21,-1.25,1.25);c.stroke();L(c,'#e8dcc0',1.2,17.500,-45,w?3:17.500,-25,17.500,-5);if(w){L(c,'#f3e6c8',2.2,3,-25,34,-25);P(c,'#dfe8f2',40,-25,32,-29,32,-21)}},
 bomb(c,s,w){twin(c,d=>{L(c,D2,5,5,-8,8+s*d*2,-1);O(c,D2,10+s*d*2,-1,4.5,2.5)});L(c,'#3d2a20',3,2,-46,'q',6,-54,11,-52);O(c,w?'#fff':'#ffb02e',12,-53,w?7:4.5);O(c,'#fff2a8',12,-53,2.2);O(c,w?'#ffd9c2':'#ef4b32',0,-25,20,20);for(const y of[-37,-29,-21,-13])L(c,w?'#ef4b32':'#b62a20',1.5,-18+abs(y+25)*.4,y,'q',0,y+4,18-abs(y+25)*.4,y);O(c,'#ff9a5a66',-7,-33,6,8);P(c,'#2a1c30',-10,-47,10,-47,8,-42,-8,-42);P(c,'#2a1c30',-9,-9,9,-9,7,-4,-7,-4);twin(c,()=>{P(c,INK,3,-25,13,-32,12,-24);O(c,'#ffe14d',8.500,-26.500,1.6)});P(c,INK,-10,-19,'q',0,-14,10,-19,'q',4,-7,0,-8,'q',-6,-8,-10,-19);for(const x of[-5,0,5])P(c,'#fff',x-2,-17,x+2,-17,x,-13)},
 shield(c,s){twin(c,d=>L(c,D2,9,7,-12,8+s*d*3,-3));P(c,'#4b5a75',-16,-36,16,-36,20,-10,-20,-10);for(let y=-31;y<-10;y+=6)L(c,'#e6b84a',1.6,-17,y,17,y);twin(c,()=>P(c,'#364259',12,-38,25,-32,24,-22,14,-26));O(c,D2,0,-43,12,11);evil(c,-42,1.5,1.1);P(c,'#364259',-17,-46,'q',-13,-62,0,-62,'q',13,-62,17,-46,'q',0,-53,-17,-46);twin(c,()=>P(c,'#e6b84a',3,-55,'q',15,-58,15,-73,'q',23,-58,5,-51));O(c,RED,0,-53,3)},
 plate(c){O(c,'#5a3520',0,0,10,27);O(c,'#e9dcc3',0,0,7.5,24);O(c,'#c9243c',0,0,4.6,14);O(c,'#e9b949',0,0,2.6,6)},
 ninja(c,s,w){twin(c,d=>L(c,'#1d2b44',7,5,-13,6+s*d*6,-2));P(c,'#29406a',-9,-14,-11,-32,11,-32,9,-14);L(c,RED,3,-10,-18,10,-18);L(c,'#8fa0bd',1.5,-8,-31,8,-19);P(c,RED,-8,-44,'q',-24,-50,-34,-41+s*3,'q',-22,-42,-8,-39);O(c,'#29406a',0,-41,12,12);P(c,'#f0c49a',-10,-45,11,-45,10,-38,-9,-38);evil(c,-42,1.5,.9);L(c,RED,3.4,-11,-48,11,-48);L(c,'#29406a',6,-9,-29,-17,-22);L(c,'#29406a',6,9,-29,16,-23);katana(c,-17,-22,w?-2.5:2.4,22);katana(c,17,-23,w?-.7:.5,22)},
 wolf(c,s,w){for(const[x,k]of[[-17,1],[-10,-1],[12,1],[18,-1]])L(c,D2,6,x,-14,x+s*k*8,-2);P(c,D1,-24,-22,'q',-40,-22,-44,-38+s*3,'q',-34,-34,-22,-30);P(c,D1,-26,-20,'q',-20,-36,6,-33,'q',24,-30,24,-18,'q',2,-6,-26,-20);for(let i=0;i<6;i++)P(c,D3,-18+i*6,-31,-16+i*6,-41,-10+i*6,-31);O(c,D1,24,-30,12,11);P(c,D1,26,-37,47,-27,'q',46,-21,28,-21);P(c,'#8d1f3a',30,-24,45,-24,40,w?-15:-20,30,-19);for(const x of[33,37,41])P(c,'#fff',x-2,-24,x+2,-24,x,-19.500);P(c,D1,15,-36,14,-52,24,-40);P(c,D3,24,-39,26,-52,32,-37);P(c,RED,26,-31,35,-34,33,-29);O(c,INK,46,-26,2.4)},
 sumo(c,s,w){twin(c,d=>{L(c,'#c98d74',16,13,-16,16+s*d*4,-7);O(c,'#b57860',19+s*d*4,-3,10,5)});O(c,'#d89c82',0,-34,33,28);P(c,'#7a1f4d',-31,-26,'q',0,-10,31,-26,'q',26,-10,8,-7,6,0,-6,0,-8,-7,'q',-26,-10,-31,-26);L(c,'#f3bd3f',3,-29,-23,'q',0,-8,29,-23);twin(c,()=>{L(c,'#d89c82',15,26,-44,w?40:41,w?-66:-30);O(c,'#e3ab92',w?41:42,w?-70:-26,10);L(c,'#b57860',1.8,6,-42,'q',14,-36,20,-42);L(c,'#4b2a86',3,24,-56,'q',30,-48,24,-42)});O(c,'#d89c82',0,-64,17,16);O(c,INK,0,-78,9,6);O(c,INK,0,-86,5.5,5);evil(c,-65,3,1.2);twin(c,()=>L(c,INK,2.6,3,-70,13,-74));P(c,INK,-9,-56,'q',0,-62,9,-56,'q',0,-50,-9,-56);twin(c,()=>P(c,'#fff',3,-57,7,-57,5,-64))},
 tengu(c,s,w){const f=s*9;twin(c,()=>{P(c,'#241c38',8,-34,'q',26,-60-f,54,-50-f,46,-42-f*.7,50,-34-f*.5,38,-32,38,-22,26,-26,'q',18,-20,8,-22);L(c,'#4f3f78',1.6,12,-31,'q',28,-50-f,46,-46-f)});robe(c,14,32,s,'#eae0cc','#c3b397');P(c,'#2c7a5a',-11,-22,12,-22,12,-17,-11,-17);O(c,'#e8edf4',0,-44,14,11);O(c,'#e0332f',0,-41,11.5,11);P(c,'#ff5a45',-3,-42,3,-44,w?27:24,-40,'q',12,-35,-2,-37);twin(c,()=>{P(c,'#fff',2,-44,10,-48,10,-43);O(c,INK,7,-45,1.4);L(c,'#fff',2.4,2,-48,11,-52)});P(c,'#fff',-6,-33,6,-33,'q',5,-20,0,-17,'q',-5,-20,-6,-33);P(c,INK,-6,-54,6,-54,5,-61,-5,-61);O(c,'#f3bd3f',0,-61,3)},
 oni(c,s,w){twin(c,d=>{L(c,'#8d1428',26,18,-22,24+s*d*3,-10);P(c,'#f5e4c0',14+s*d*3,-2,40+s*d*3,-2,36,-9,20,-9)});P(c,'#e9a63a',-36,-46,36,-46,'q',42,-22,26,-10,14,-20,4,-7,-8,-20,-20,-8,'q',-42,-22,-36,-46);for(const[x,y]of[[-24,-32],[-8,-38],[10,-34],[26,-36],[-14,-24],[20,-22]])P(c,'#2a1a22',x-5,y,x,y-4,x+6,y+1,x,y+4);
  P(c,'#d42a3c',-38,-44,'q',-58,-90,-24,-104,24,-104,'q',58,-90,38,-44);twin(c,()=>{L(c,'#a81a30',3,4,-76,'q',18,-68,30,-80);L(c,'#a81a30',2.4,3,-62,14,-60);L(c,'#a81a30',2.4,3,-54,12,-52)});
  L(c,'#d42a3c',22,-42,-86,-58,-56);O(c,'#d42a3c',-58,-48,14);L(c,'#f3bd3f',5,-68,-60,-48,-56);
  if(w){L(c,'#d42a3c',22,42,-88,58,-116);c.save();c.translate(60,-122);c.rotate(-.9)}else{L(c,'#d42a3c',22,42,-86,58,-54);c.save();c.translate(60,-48);c.rotate(-.35)}
  P(c,'#3a3346',-12,-5,20,-7,78,-17,'q',88,0,78,17,20,7,-12,5);for(let i=0;i<5;i++){P(c,'#cfd3e0',26+i*12,-9-i,31+i*12,-19-i*1.5,35+i*12,-10-i);P(c,'#cfd3e0',26+i*12,9+i,31+i*12,19+i*1.5,35+i*12,10+i)}O(c,'#d42a3c',0,0,14);c.restore();
  P(c,'#2a1a22',-34,-112,'q',-44,-146,0,-150,'q',44,-146,34,-112,40,-92,26,-98,-26,-98,-40,-92);O(c,'#e63a48',0,-112,30,27);twin(c,()=>{P(c,'#fff0c8',10,-132,'q',16,-156,34,-166,'q',34,-144,24,-126);L(c,'#c9a86a',2,15,-139,24,-134);P(c,INK,3,-118,27,-130,26,-119);O(c,'#ffd93b',14,-117,7,5);O(c,INK,13,-117,2.6);P(c,'#2a1a22',4,-124,28,-136,27,-128)});O(c,'#a81a30',0,-108,8,5);P(c,INK,-21,-101,'q',0,-94,21,-101,'q',16,-82,0,-83,'q',-16,-82,-21,-101);twin(c,()=>{P(c,'#fff',8,-92,17,-94,15,-114);P(c,'#fff',1,-97,6,-97.500,3.500,-91)})},
 kitsune(c,s,w){for(let i=0;i<9;i++){const a=-2.95+i*.21+s*.03*(i%2?1:-1),l=88+(i%3)*9,x=-26+cos(a)*l,y=-34+sin(a)*l;L(c,i%2?'#f0f3ff':'#ffffff',19,-22,-30,'q',-26+cos(a+.35)*l*.7,-34+sin(a+.35)*l*.7,x,y);O(c,'#7f8cff',x,y,9.5)}
  for(const[x,k]of[[-26,1],[-14,-1],[20,1],[30,-1]]){L(c,'#fff',11,x,-24,x+s*k*8,-5);O(c,'#7f8cff',x+s*k*8+2,-4,7,4.5)}P(c,'#fff',-38,-32,'q',-30,-62,4,-58,'q',38,-60,40,-34,'q',0,-10,-38,-32);P(c,'#dfe4ff',18,-54,44,-56,38,-28,26,-22);O(c,'#fff',44,-66,22,20);P(c,'#fff',46,-78,84,-58,'q',78,-46,48,-48);P(c,'#fff',28,-78,24,-108,44,-84);P(c,'#7f8cff',30,-84,28,-99,38,-85);P(c,'#fff',46,-84,56,-110,62,-78);P(c,'#7f8cff',50,-86,56,-101,58,-82);P(c,INK,48,-68,63,-76,61,-65);O(c,'#ff4fa0',57,-69,3);twin(c,()=>0);L(c,'#ff4f7a',3,42,-58,54,-55);L(c,'#ff4f7a',3,40,-52,50,-49);O(c,INK,83,-57,4,3);P(c,'#ff4f7a',44,-80,49,-86,52,-78);if(w)P(c,'#8d1f3a',58,-52,78,-52,68,-42);O(c,'#e33a55',18,-44,7);L(c,'#e33a55',5,10,-56,'q',20,-40,34,-46)},
 dhead(c,s,w){ // seen from above, facing right
  twin2(c,d=>{L(c,'#fff0c8',6,-14,d*16,'q',-34,d*30,-54,d*26);L(c,'#fff0c8',4.5,-34,d*27,-40,d*42);P(c,'#ffb52e',-10,d*20,-40,d*44,-26,d*20,-48,d*22,-20,d*6);L(c,'#ffd65a',3,34,d*12,'q',52,d*36,20,d*46)});
  P(c,'#12a08f',-26,-20,'q',0,-32,20,-22,'q',52,-18,54,0,'q',52,18,20,22,'q',0,32,-26,20);P(c,'#5fe0bf',6,-9,46,-8,'q',54,0,46,8,6,9);twin2(c,d=>{O(c,'#ffe25a',14,d*15,8,6);O(c,INK,16,d*15,2.6,5.5);P(c,'#0b6d70',2,d*19,24,d*25,26,d*18);O(c,'#0b6d70',45,d*5,2.6);if(w)O(c,'#ff7a1a',52,d*4,7)});P(c,'#ff7a4a',-26,-7,6,-3,6,3,-26,7);},
 dseg(c){P(c,'#ffb52e',-14,-5,2,-34,10,-6);P(c,'#ffb52e',-14,5,2,34,10,6);O(c,'#0f8a80',0,0,25,23);O(c,'#1cb5a0',-1,0,19,18);for(const y of[-9,0,9])L(c,'#0b6d70',2,-8,y-5,'q',2,y,-8,y+5);P(c,'#ff7a4a',-20,0,-4,-7,14,0,-4,7)}
};
function twin2(c,fn){fn(-1);fn(1)}
const BOX={oni:[310,250,125,205],kitsune:[270,200,140,170],sumo:[120,120,60,105],wolf:[120,80,56,65],tengu:[136,100,68,80],dhead:[150,120,75,60],dseg:[84,84,42,42],plate:[34,66,17,33]};
const store={};
function foe(k,fr=0,w=0){const key=k+fr+w;return store[key]??=(()=>{const[bw,bh,x,y]=BOX[k]||[110,100,52,82];return bake(bw,bh,x,y,2.2,c=>FOE[k](c,[0,1,0,-1][fr],w),BOX[k]&&bw>200?3:2)})()}
function heroS(i,fr=0,pose='idle',k=2.4){const key='h'+i+fr+pose+k;return store[key]??=bake(84,96,46,84,k,c=>hero(c,SKINS[i],fr,pose),2,.3)}

/* ---------- scenery ---------- */
const THEMES=[
 {n:'Blossom garden',g:'#8fbf6b',g2:['#7fb15c','#a3cf7c','#74a653'],path:'#e6cf9f',path2:'#c9ab74',stone:'#c9c4b8',water:['#5cc4cf','#2b8fae'],leaf:['#ff9fbf','#ffc4d6','#f57aa5'],trunk:'#7a4a3a',fall:['#ffb7cf','#ffd9e5'],flower:['#fff','#ffe066','#ff8fb3'],vig:'rgba(40,20,70,',tint:null,bush:'#5f9a4a'},
 {n:'Autumn temple',g:'#d9964a',g2:['#cb8439','#e5aa5f','#bd7430'],path:'#f0d3a0',path2:'#b98549',stone:'#b9a898',water:['#5fa0a8','#2f6478'],leaf:['#e23c2a','#ff7a33','#b8202a'],trunk:'#4f2c28',fall:['#ff5a2e','#ffa02e'],flower:['#e23c2a','#ffb52e','#fff0c0'],vig:'rgba(90,10,30,',tint:'rgba(255,120,40,.10)',bush:'#b5521f'},
 {n:'Moonlit snow',g:'#b9c8ea',g2:['#aabbe2','#ccd9f5','#9dafd9'],path:'#dfe7fa',path2:'#8f9fcb',stone:'#8b95b8',water:['#8fb6e8','#4c71b8'],leaf:['#4b7f8f','#eef4ff','#34606f'],trunk:'#4a3a55',fall:['#fff','#eef4ff'],flower:['#fff','#e8f0ff','#7fa0e0'],vig:'rgba(14,14,70,',tint:'rgba(40,50,140,.22)',bush:'#5b87a0'}];
const WW=1340,WH=1040,M=80; // world size and the wooded margin around it
const PROP={
 tree(c,t,r){L(c,t.trunk,17,0,0,'q',-4,-40,4,-78);L(c,t.trunk,9,2,-58,'q',18,-74,34,-86);L(c,t.trunk,8,0,-52,'q',-20,-66,-32,-80);P(c,t.trunk,-18,3,-6,-14,6,-14,18,3);L(c,'#ffffff30',3,-5,-8,'q',-7,-36,-1,-60);
  if(t===THEMES[2]){for(let i=0;i<4;i++){const y=-34-i*30,w=62-i*13;P(c,t.leaf[i%2?0:2],-w,y,'q',-w*.4,y-16,0,y-50,'q',w*.4,y-16,w,y,'q',w*.5,y+9,w*.3,y,'q',0,y+12,-w*.3,y,'q',-w*.5,y+9,-w,y);P(c,'#f4f8ff',-w*.85,y-6,'q',-w*.35,y-19,0,y-50,'q',w*.3,y-20,w*.5,y-14,'q',w*.1,y-22,-w*.05,y-12,'q',-w*.4,y-16,-w*.85,y-6)}return}
  const blob=(f,n,y,rx,ry,s)=>{for(let i=0;i<n;i++){const a=r()*TAU,d=Math.sqrt(r());O(c,f,cos(a)*d*rx,y+sin(a)*d*ry,s*(.7+r()*.6))}};blob(t.leaf[2],16,-92,56,28,19);blob(t.leaf[0],22,-102,54,28,16);blob(t.leaf[1],16,-114,42,20,11);for(let i=0;i<70;i++){const a=r()*TAU,d=Math.sqrt(r());O(c,t.leaf[i%3],cos(a)*d*74,-100+sin(a)*d*44,3+r()*3,2+r()*2,r()*3)}},
 bamboo(c,t,r){const snow=t===THEMES[2];for(let i=0;i<7;i++){const x=-30+i*10+r()*5,h=110+r()*45,l=(r()-.5)*22,f=['#6fa544','#86bb52','#588a37'][i%3];L(c,snow?'#6a93a0':f,6.5,x,-r()*6,'q',x,-h*.6,x+l,-h);for(let y=.15;y<1;y+=.17)L(c,'#00000033',2,x-3+l*y*y,-h*y,x+3+l*y*y,-h*y);for(let j=0;j<7;j++){const u=.5+r()*.5,a=(r()-.5)*3.6-.3,px=x+l*u*u,py=-h*u;O(c,snow&&j%2?'#f4f8ff':['#7fb84a','#a2d060','#5f9a3c'][j%3],px+cos(a)*12,py+sin(a)*8,13,3,a)}}},
 rock(c,t,r){P(c,t.stone,-24,0,'q',-28,-18,-12,-26,'q',4,-36,18,-22,'q',30,-10,24,1,'q',0,6,-24,0);P(c,'#ffffff44',-18,-10,'q',-14,-24,0,-27,'q',8,-24,-2,-18,'q',-12,-14,-18,-10);if(t===THEMES[2])P(c,'#f8fbff',-18,-16,'q',-10,-30,6,-29,'q',18,-24,20,-16,'q',8,-22,0,-16,'q',-8,-20,-18,-16);else for(let i=0;i<6;i++)O(c,t.bush,-18+r()*34,-2-r()*7,4,3)},
 lantern(c,t){P(c,t.stone,-14,2,-11,-6,11,-6,14,2);P(c,t.stone,-5,-5,-5,-28,5,-28,5,-5);P(c,t.stone,-13,-28,13,-28,10,-34,-10,-34);P(c,'#ffdf80',-9,-50,9,-50,9,-34,-9,-34);L(c,t.stone,3.5,-9,-50,-9,-34);L(c,t.stone,3.5,9,-50,9,-34);L(c,t.stone,2,0,-50,0,-34);P(c,t.stone,-20,-49,'q',-8,-54,0,-66,'q',8,-54,20,-49,'q',0,-45,-20,-49);O(c,t.stone,0,-67,4);if(t===THEMES[2])P(c,'#fff',-17,-51,'q',-6,-56,0,-65,'q',8,-55,17,-51,'q',0,-51,-17,-51)},
 torii(c,t){for(const x of[-52,52]){L(c,'#d8352f',12,x*.94,-104,x,-3);P(c,'#2a1a2c',x-9,2,x-8,-12,x+8,-12,x+9,2)}L(c,'#d8352f',9,-60,-80,60,-80);P(c,'#d8352f',-70,-104,70,-104,74,-114,-74,-114);P(c,'#2a1a2c',-84,-120,'q',0,-108,84,-120,80,-110,'q',0,-102,-80,-110);P(c,'#f3c04a',-9,-104,9,-104,8,-78,-8,-78);L(c,'#2a1a2c',2,-3,-98,3,-86);if(t===THEMES[2])L(c,'#fff',5,-80,-121,'q',0,-110,80,-121);L(c,'#fff4d6',5,-46,-92,'q',0,-70,46,-92);for(const x of[-24,0,24])P(c,'#fff',x-4,-80+abs(x)*-.1,x+4,-80,x+7,-70,x,-68,x+3,-60,x-5,-66)},
 pot(c){P(c,'#c96f3c',-10,0,'q',-20,-16,-8,-28,8,-28,'q',20,-16,10,0);P(c,'#e39154',-10,-6,'q',-14,-18,-5,-26,0,-26,'q',-8,-16,-4,-3);P(c,'#8a4524',-10,-32,10,-32,9,-27,-9,-27);L(c,'#fff1d0',2.4,-13,-15,-7,-19,-1,-15,5,-19,13,-15)},
 bush(c,t,r){for(let i=0;i<9;i++)O(c,i<5?t.bush:(t===THEMES[2]?'#eef4ff':t.leaf[i%3]),-22+r()*44,-8-r()*16-(i>4?5:0),i<5?13:6,i<5?11:5)},
 shrine(c,t){P(c,'#efe2c6',-86,0,-86,-70,86,-70,86,0);P(c,'#6a2a2c',-96,4,96,4,96,-7,-96,-7);for(const x of[-80,-40,40,80])L(c,'#c8322e',10,x,-5,x,-70);P(c,'#3a2032',-32,-6,-32,-58,32,-58,32,-6);for(const x of[-24,-8,8,24])P(c,'#ffd98a',x-6,-54,x+6,-54,x+6,-12,x-6,-12);
  const roof=(y,w,h)=>{P(c,'#3c4a6b',-w,y,'q',-w*.55,y-h*.35,-w*.42,y-h,w*.42,y-h,'q',w*.55,y-h*.35,w,y,'q',0,y-9,-w,y);for(let x=-.36;x<=.37;x+=.12)L(c,'#2b3550',2.5,x*w,y-h+2,'q',x*w*1.2,y-h*.4,x*w*2.1,y-6);L(c,'#f3c04a',4,-w,y,'q',0,y-10,w,y);if(t===THEMES[2])P(c,'#f8fbff',-w*.9,y-7,'q',-w*.52,y-h*.4,-w*.42,y-h-3,w*.42,y-h-3,'q',w*.45,y-h*.6,w*.5,y-h*.5,'q',0,y-h*.62,-w*.9,y-7)};
  roof(-66,122,44);P(c,'#efe2c6',-46,-108,46,-108,46,-128,-46,-128);for(const x of[-40,0,40])L(c,'#c8322e',7,x,-108,x,-128);roof(-124,80,42);L(c,'#f3c04a',5,0,-166,0,-182);O(c,'#f3c04a',0,-184,5);for(const x of[-96,96]){L(c,'#2a1a2c',1.5,x,-70,x,-56);O(c,'#ef4b32',x,-46,9,11);L(c,'#f3c04a',2,x-5,-56,x+5,-56)}}
};
const PB={tree:[180,190,90,172],bamboo:[130,190,64,176],rock:[64,50,32,38],lantern:[50,82,25,74],torii:[190,142,95,130],pot:[48,46,24,38],bush:[84,56,42,42],shrine:[272,216,136,200]};
function prop(k,ti,v=0){const key='p'+k+ti+v;return store[key]??=(()=>{const[w,h,x,y]=PB[k];return bake(w,h,x,y,2,c=>PROP[k](c,THEMES[ti],seeded(v*77+k.length*13+5)),2,.4)})()}
function world(ti){
 const t=THEMES[ti],k=1.5,cv=canvas(WW*k,WH*k),c=cv.getContext('2d'),r=seeded(ti*91+17),cx=WW/2,cy=WH/2;c.scale(k,k);c.fillStyle=t.g;c.fillRect(0,0,WW,WH);
 for(let i=0;i<260;i++){c.globalAlpha=.16;O(c,t.g2[i%3],r()*WW,r()*WH,30+r()*70,14+r()*34,r()*3)}c.globalAlpha=1;
 const path=(...a)=>{L(c,t.path2,74,...a);L(c,t.path,64,...a)};path(cx,0,'q',cx+40,cy*.5,cx,cy,'q',cx-160,cy*1.4,cx-60,WH);path(0,cy+60,'q',cx*.5,cy-110,cx,cy,'q',cx*1.5,cy+120,WW,cy-70);
 for(let i=0;i<260;i++){const u=r();c.globalAlpha=.3;O(c,t.path2,r()*WW,cy+60-sin(u*PI)*60+(r()-.5)*50,2+r()*3,1.5+r()*2)}c.globalAlpha=1;
 // stone plaza
 O(c,'#00000026',cx+5,cy+9,176,136);O(c,t.path2,cx,cy,174,132);for(let ring=0;ring<5;ring++){const R=[26,62,98,134,166][ring],n=[1,9,15,21,27][ring];if(!ring){O(c,t.stone,cx,cy,34,26);continue}for(let i=0;i<n;i++){const a0=(i+ring*.37)/n*TAU+.018,a1=(i+1+ring*.37)/n*TAU-.018,r0=R-24,r1=R+7;c.fillStyle=t.stone;c.beginPath();c.ellipse(cx,cy,r1,r1*.76,0,a0,a1);c.ellipse(cx,cy,r0,r0*.76,0,a1,a0,true);c.fill();c.fillStyle=`rgba(${r()<.5?'255,255,255':'40,20,60'},${r()*.14})`;c.fill()}}
 c.strokeStyle='#00000030';c.lineWidth=3;c.beginPath();c.ellipse(cx,cy,22,17,0,.5,5.8);c.stroke();
 // pond
 const pd={x:WW*.77,y:WH*.7,rx:128,ry:84};O(c,t.path2,pd.x,pd.y,pd.rx+15,pd.ry+13);for(let i=0;i<30;i++){const a=i/30*TAU;O(c,'#00000030',pd.x+cos(a)*(pd.rx+8)+2,pd.y+sin(a)*(pd.ry+7)+5,15,10);O(c,i%3?t.stone:'#ffffff',pd.x+cos(a)*(pd.rx+8),pd.y+sin(a)*(pd.ry+7),14,9.5);if(i%3===0)O(c,t.stone,pd.x+cos(a)*(pd.rx+8)+1,pd.y+sin(a)*(pd.ry+7)+2,13,8.500)}
 const g=c.createLinearGradient(0,pd.y-pd.ry,0,pd.y+pd.ry);g.addColorStop(0,t.water[1]);g.addColorStop(1,t.water[0]);O(c,g,pd.x,pd.y,pd.rx,pd.ry);c.globalAlpha=.4;for(let i=0;i<9;i++)L(c,'#fff',2,pd.x-70+r()*120,pd.y-50+i*12,pd.x-50+r()*140,pd.y-50+i*12);c.globalAlpha=1;
 for(let i=0;i<8;i++){const a=r()*TAU,x=pd.x+cos(a)*pd.rx*.7,y=pd.y+sin(a)*pd.ry*.7;if(ti===2){O(c,'#ffffffaa',x,y,16,8);continue}c.fillStyle=['#4f9a52','#6db55a'][i%2];c.beginPath();c.moveTo(x,y);c.ellipse(x,y,15,9,0,.4,6);c.fill();if(i%3===0)for(let j=0;j<5;j++)O(c,'#ffb3cf',x+cos(j*1.26)*4,y-3+sin(j*1.26)*3,3.6,2.4,j*1.26)}
 // grass, flowers and fallen leaves
 for(let i=0;i<900;i++){const x=r()*WW,y=r()*WH;if(Math.hypot((x-cx)/180,(y-cy)/140)<1||Math.hypot((x-pd.x)/145,(y-pd.y)/100)<1)continue;const f=t.g2[i%3];for(const d of[-3,0,3])L(c,f,1.8,x+d*.5,y,'q',x+d,y-5,x+d*1.6,y-9-r()*4);if(i%6===0){for(let j=0;j<5;j++)O(c,t.flower[floor(i/6)%3],x+7+cos(j*1.26)*2.6,y-4+sin(j*1.26)*2.2,1.9);O(c,'#f3a52e',x+7,y-4,1.4)}}
 for(let i=0;i<420;i++){c.globalAlpha=.8;O(c,t.fall[i%2],r()*WW,r()*WH,3.4,1.9,r()*3)}c.globalAlpha=1;
 // props
 const ps=[],add=(k,x,y,rad,v=0)=>ps.push({k,x,y,r:rad,v});add('shrine',cx,M+26,0);ps.at(-1).wall=1;
 for(let x=30;x<WW;x+=78+r()*22){if(abs(x-cx)>170)add(r()<.62?'tree':'bamboo',x,M-8+r()*18,0,floor(r()*3));add(r()<.7?'bush':'bamboo',x,WH-12+r()*14,0,floor(r()*3))}
 for(let y=150;y<WH-60;y+=82){add(r()<.6?'tree':'bamboo',26+r()*18,y,0,floor(r()*3));add(r()<.6?'tree':'bamboo',WW-26-r()*18,y,0,floor(r()*3))}
 add('torii',cx-30,WH-150,0);ps.push({k:'',x:cx-82,y:WH-150,r:11},{k:'',x:cx+22,y:WH-150,r:11});
 for(const[x,y,v]of[[.2,.3,0],[.33,.74,1],[.73,.27,2],[.14,.68,1],[.88,.42,0]])add('tree',WW*x,WH*y,15,v);
 for(const[x,y]of[[.36,.33],[.64,.33],[.36,.67],[.6,.7]])add('lantern',WW*x,WH*y,13);
 for(const[x,y,v]of[[.24,.52,0],[.83,.55,1],[.58,.84,2],[.44,.2,1]])add('rock',WW*x,WH*y,22,v);
 for(const[x,y,v]of[[.27,.2,0],[.8,.2,1],[.22,.84,2],[.7,.9,0]])add('bush',WW*x,WH*y,0,v);
 for(let i=0;i<4;i++)ps.push({k:'',x:pd.x-75+i*50,y:pd.y,r:i%3?84:64});
 for(const p of ps)if(p.k&&p.k!=='bush'){const w={tree:62,bamboo:36,rock:28,lantern:18,torii:0,shrine:150}[p.k];c.fillStyle=t.vig+'.2)';c.beginPath();if(p.k==='torii'){for(const x of[-52,52]){c.ellipse(p.x+x+22,p.y+6,30,7,.25,0,TAU)}}else c.ellipse(p.x+w*.45,p.y+w*.12,w*1.05,w*.36,.18,0,TAU);c.fill()}
 return{t,cv,c,k,props:ps,pd};
}
const glow=(()=>{const a=canvas(128,128),c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,214,120,.75)');g.addColorStop(.4,'rgba(255,170,70,.28)');g.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=g;c.fillRect(0,0,128,128);return a})();
return{P,O,L,INK,SKINS,THEMES,WW,WH,M,foe,heroS,prop,world,put,white,glow,canvas};
})();
