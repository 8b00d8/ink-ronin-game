// Skins, themes, the painted ground and the layout of each world.
const Art=(()=>{
const {PI,sin,cos,max,min,abs,floor}=Math,TAU=PI*2,INK='#17101f';
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
const P=(c,f,...a)=>{c.fillStyle=f;c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;)a[i]==='q'?(c.quadraticCurveTo(a[i+1],a[i+2],a[i+3],a[i+4]),i+=5):(c.lineTo(a[i],a[i+1]),i+=2);c.closePath();c.fill()};
const O=(c,f,x,y,r,s=r,a=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,s,a,0,TAU);c.fill()};
const L=(c,f,w,...a)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;)a[i]==='q'?(c.quadraticCurveTo(a[i+1],a[i+2],a[i+3],a[i+4]),i+=5):(c.lineTo(a[i],a[i+1]),i+=2);c.stroke()};
const twin=(c,fn)=>{fn(1);c.save();c.scale(-1,1);fn(-1);c.restore()};
function seeded(n){return()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- the hero ---------- */
const SKINS=[
 {id:'ronin',n:'The ronin',t:'A straw hat, a borrowed sword, no master.',cost:0,robe:'#fdf6e8',pants:'#3d4a78',belt:'#d9273a',scarf:'#e0283c',steel:'#ffffff',glow:'#ff5a4a',skin:'#f3c79c'},
 {id:'shinobi',n:'Night shinobi',t:'You only see the scarf.',cost:60,robe:'#2f4468',pants:'#22304e',belt:'#18c1b4',scarf:'#1fd3c4',steel:'#d8fffb',glow:'#1fd3c4',skin:'#f0c090'},
 {id:'frog',n:'Lord Frog',t:'Small, green and very offended.',cost:130,robe:'#f2a531',pants:'#7c4a2c',belt:'#fff1c9',scarf:'#ff7f3b',steel:'#e9ffd0',glow:'#8ee04a',skin:'#7fc84b'},
 {id:'fox',n:'Shrine fox',t:'The mask smiles. The fox does not.',cost:220,robe:'#ffffff',pants:'#e2402f',belt:'#f6b93b',scarf:'#ff8a2a',steel:'#fff3d0',glow:'#ff9a2e',skin:'#ffffff'},
 {id:'panda',n:'Panda monk',t:'Took a vow of peace. Broke it.',cost:320,robe:'#e9862a',pants:'#6d3b22',belt:'#5a2a18',scarf:'#5db04a',steel:'#e6ffd9',glow:'#6fd35a',skin:'#ffffff'},
 {id:'samurai',n:'Crimson general',t:'Full armour, gold horns, no mercy.',cost:450,robe:'#c21d35',pants:'#4a1526',belt:'#f3bd3f',scarf:'#f3bd3f',steel:'#fff0c4',glow:'#ffb52e',skin:'#e9b98e'},
 {id:'bones',n:'Old bones',t:'Died once already. Did not like it.',cost:600,robe:'#5b3a8c',pants:'#33205a',belt:'#7dffcf',scarf:'#8d5be0',steel:'#c9ffee',glow:'#5dffc0',skin:'#f4efe0'},
 {id:'dragon',n:'Dragon king',t:'The sea wants its sword back.',cost:900,robe:'#0f8f86',pants:'#0b5563',belt:'#ffd65a',scarf:'#ffd65a',steel:'#fff7c9',glow:'#ffd23f',skin:'#44c7a4'},
 {id:'rabbit',n:'Moon rabbit',t:'It lives on the other side of the gate.',secret:1,cost:0,robe:'#e9ecff',pants:'#6d7fd6',belt:'#ffb3cf',scarf:'#ff8fc0',steel:'#f3f0ff',glow:'#c9a2ff',skin:'#ffffff'},
 {id:'shadow',n:'Shadow shogun',t:'Beat him, and his armour is yours.',secret:1,cost:0,robe:'#3a2a5a',pants:'#15121f',belt:'#ff4a6a',scarf:'#ff2f55',steel:'#ffd0dc',glow:'#ff4a6a',skin:'#cfc8dc'},
 {id:'cat',n:'Lucky cat',t:'Comes to whoever finds every secret.',secret:1,cost:0,robe:'#e2402f',pants:'#7d1524',belt:'#ffd23f',scarf:'#ffd23f',steel:'#fff0a8',glow:'#ffd23f',skin:'#ffd34a'}];
/* ---------- scenery ---------- */
const THEMES=[
 {n:'Blossom garden',g:'#8fbf6b',g2:['#7fb15c','#a3cf7c','#74a653'],path:'#e6cf9f',path2:'#c9ab74',stone:'#c9c4b8',water:['#5cc4cf','#2b8fae'],leaf:['#ff9fbf','#ffc4d6','#f57aa5'],trunk:'#7a4a3a',fall:['#ffb7cf','#ffd9e5'],flower:['#fff','#ffe066','#ff8fb3'],vig:'rgba(40,20,70,',bush:'#5f9a4a'},
 {n:'Autumn temple',g:'#d9964a',g2:['#cb8439','#e5aa5f','#bd7430'],path:'#f0d3a0',path2:'#b98549',stone:'#b9a898',water:['#5fa0a8','#2f6478'],leaf:['#e23c2a','#ff7a33','#b8202a'],trunk:'#4f2c28',fall:['#ff5a2e','#ffa02e'],flower:['#e23c2a','#ffb52e','#fff0c0'],vig:'rgba(90,10,30,',bush:'#b5521f'},
 {n:'Moonlit snow',swap:{tree:'pine'},g:'#b9c8ea',g2:['#aabbe2','#ccd9f5','#9dafd9'],path:'#dfe7fa',path2:'#8f9fcb',stone:'#8b95b8',water:['#8fb6e8','#4c71b8'],leaf:['#4b7f8f','#eef4ff','#34606f'],trunk:'#4a3a55',fall:['#fff','#eef4ff'],flower:['#fff','#e8f0ff','#7fa0e0'],vig:'rgba(14,14,70,',snow:1,bush:'#5b87a0'},
 {n:'Spirit hollow',swap:{tree:'crystal',bamboo:'crystal'},g:'#5a4a94',g2:['#4c3d84','#6a58a8','#43357a'],path:'#8d7fd0',path2:'#3d2f70',stone:'#8f86c4',water:['#7be8ff','#3a56c0'],leaf:['#7be8ff','#b78bff','#ff8ce0'],trunk:'#3a2a5a',fall:['#7be8ff','#ffb0ee'],flower:['#7be8ff','#ff8ce0','#fff'],vig:'rgba(12,4,50,',bush:'#6f5fc0'},
 {n:'Firefly forest',swap:{tree:'bamboo'},g:'#3f7a5c',g2:['#356b50','#4c8c68','#2f6048'],path:'#9fbf8f',path2:'#5f8a68',stone:'#8fa89a',water:['#4fd0b8','#1f6a78'],leaf:['#7fd06a','#a8e07a','#4f9a4a'],trunk:'#3a4a3a',fall:['#eaff8a','#c8ff6a'],flower:['#eaff8a','#8ff4d0','#fff'],vig:'rgba(4,24,40,',bush:'#3f8a56'},
 {n:'Ember forge',swap:{tree:'dead',bamboo:'spike'},lava:1,grass:.3,g:'#6b4642',g2:['#5c3a38','#7c544c','#4e3032'],path:'#a88474',path2:'#4a2c2c',stone:'#8a7478',water:['#ffb02e','#e03a12'],leaf:['#ff7a2e','#ffb02e','#c03a1a'],trunk:'#2c1c20',fall:['#ff9a2e','#ff5a1a'],flower:['#ff8a2e','#ffd23f','#ff5a2a'],vig:'rgba(50,6,10,',bush:'#7a3a2a'},
 {n:'Sunken shore',swap:{tree:'palm',bamboo:'coral'},grass:.35,g:'#ecd69c',g2:['#e2c888','#f5e4b4','#d8bc7c'],path:'#fbf0d0',path2:'#cfb078',stone:'#c8c0b0',water:['#5fe0dc','#1f8ac0'],leaf:['#4fb85a','#7fd46a','#2f9450'],trunk:'#8f6438',fall:['#ffffff','#bff4ff'],flower:['#ff8fa0','#fff','#ffb35a'],vig:'rgba(6,50,90,',bush:'#58ac5a'},
 {n:'Ghost village',swap:{tree:'dead',bamboo:'grave'},houses:1,g:'#7c8794',g2:['#6e7987','#8c97a3','#66707f'],path:'#b4bac4',path2:'#5c6474',stone:'#a2a8b8',water:['#7ac8b0','#2f5a68'],leaf:['#8a8fae','#a8add0','#6a6f8e'],trunk:'#3f3848',fall:['#cfe8ff','#a8f4ff'],flower:['#cfe8ff','#8ff4ff','#e0c8ff'],vig:'rgba(14,10,40,',bush:'#5f6f78'},
 {n:'Sky castle',swap:{bamboo:'cloud'},grass:.7,g:'#cfe0d0',g2:['#c0d6c4','#dcebdc','#b6cebc'],path:'#fbe9b4',path2:'#d8b45a',stone:'#f4f0e6',water:['#a8e8ff','#5a9ae0'],leaf:['#ffd23f','#ffe88a','#f0a830'],trunk:'#a07048',fall:['#ffe28a','#ffffff'],flower:['#ffd23f','#fff','#ff9ac0'],vig:'rgba(60,40,90,',bush:'#a8c86a'}];
const WW=2000,WH=1560,M=80; // world size and the wooded margin around it
function world(ti){
 const t=THEMES[ti],k=1.4,cv=canvas(WW*k,WH*k),c=cv.getContext('2d'),r=seeded(ti*91+17),cx=WW/2,cy=WH/2;c.scale(k,k);c.fillStyle=t.g;c.fillRect(0,0,WW,WH);
 for(let i=0;i<520;i++){c.globalAlpha=.16;O(c,t.g2[i%3],r()*WW,r()*WH,30+r()*70,14+r()*34,r()*3)}c.globalAlpha=1;
 const path=(...a)=>{L(c,t.path2,74,...a);L(c,t.path,64,...a)};path(cx,0,'q',cx+40,cy*.5,cx,cy,'q',cx-160,cy*1.4,cx-60,WH);path(0,cy+60,'q',cx*.5,cy-110,cx,cy,'q',cx*1.5,cy+120,WW,cy-70);
 for(let i=0;i<520;i++){const u=r();c.globalAlpha=.3;O(c,t.path2,r()*WW,cy+60-sin(u*PI)*60+(r()-.5)*50,2+r()*3,1.5+r()*2)}c.globalAlpha=1;
 // stone plaza
 O(c,'#00000026',cx+5,cy+9,176,136);O(c,t.path2,cx,cy,174,132);for(let ring=0;ring<5;ring++){const R=[26,62,98,134,166][ring],n=[1,9,15,21,27][ring];if(!ring){O(c,t.stone,cx,cy,34,26);continue}for(let i=0;i<n;i++){const a0=(i+ring*.37)/n*TAU+.018,a1=(i+1+ring*.37)/n*TAU-.018,r0=R-24,r1=R+7;c.fillStyle=t.stone;c.beginPath();c.ellipse(cx,cy,r1,r1*.76,0,a0,a1);c.ellipse(cx,cy,r0,r0*.76,0,a1,a0,true);c.fill();c.fillStyle=`rgba(${r()<.5?'255,255,255':'40,20,60'},${r()*.14})`;c.fill()}}
 c.strokeStyle='#00000030';c.lineWidth=3;c.beginPath();c.ellipse(cx,cy,22,17,0,.5,5.8);c.stroke();
 // pond
 const pd=ti===3?null:{x:WW*[.77,.23,.77,0,.23,.77,.77,.23,.77][ti],y:WH*[.7,.7,.31,0,.7,.7,.31,.7,.7][ti],rx:[160,150,170,0,140,215,230,150,165][ti],ry:[105,100,112,0,95,130,140,98,108][ti]};if(pd){O(c,t.path2,pd.x,pd.y,pd.rx+15,pd.ry+13);for(let i=0;i<30;i++){const a=i/30*TAU;O(c,'#00000030',pd.x+cos(a)*(pd.rx+8)+2,pd.y+sin(a)*(pd.ry+7)+5,15,10);O(c,i%3?t.stone:'#ffffff',pd.x+cos(a)*(pd.rx+8),pd.y+sin(a)*(pd.ry+7),14,9.5);if(i%3===0)O(c,t.stone,pd.x+cos(a)*(pd.rx+8)+1,pd.y+sin(a)*(pd.ry+7)+2,13,8.500)}
 const g=c.createLinearGradient(0,pd.y-pd.ry,0,pd.y+pd.ry);g.addColorStop(0,t.water[1]);g.addColorStop(1,t.water[0]);O(c,g,pd.x,pd.y,pd.rx,pd.ry);c.globalAlpha=.4;for(let i=0;i<9;i++)L(c,'#fff',2,pd.x-70+r()*120,pd.y-50+i*12,pd.x-50+r()*140,pd.y-50+i*12);c.globalAlpha=1;
 for(let i=0;i<8;i++){const a=r()*TAU,x=pd.x+cos(a)*pd.rx*.7,y=pd.y+sin(a)*pd.ry*.7;if(t.lava)continue;if(ti===2){O(c,'#ffffffaa',x,y,16,8);continue}c.fillStyle=['#4f9a52','#6db55a'][i%2];c.beginPath();c.moveTo(x,y);c.ellipse(x,y,15,9,0,.4,6);c.fill();if(i%3===0)for(let j=0;j<5;j++)O(c,'#ffb3cf',x+cos(j*1.26)*4,y-3+sin(j*1.26)*3,3.6,2.4,j*1.26)}
 }
 // grass, flowers and fallen leaves
 for(let i=0;i<1500;i++){const x=r()*WW,y=r()*WH;if(Math.hypot((x-cx)/180,(y-cy)/140)<1||pd&&Math.hypot((x-pd.x)/(pd.rx+17),(y-pd.y)/(pd.ry+16))<1)continue;const f=t.g2[i%3];for(const d of[-3,0,3])L(c,f,1.8,x+d*.5,y,'q',x+d,y-5,x+d*1.6,y-9-r()*4);if(i%6===0){for(let j=0;j<5;j++)O(c,t.flower[floor(i/6)%3],x+7+cos(j*1.26)*2.6,y-4+sin(j*1.26)*2.2,1.9);O(c,'#f3a52e',x+7,y-4,1.4)}}
 for(let i=0;i<700;i++){c.globalAlpha=.8;O(c,t.fall[i%2],r()*WW,r()*WH,3.4,1.9,r()*3)}c.globalAlpha=1;
 // props
 const ps=[],add=(k,x,y,rad,v=0,q={})=>{const o={k,x,y,r:rad,v,...q};ps.push(o);return o};
 if(ti!==3){add('shrine',cx,M+26,0);for(let i=-2;i<3;i++)ps.push({k:'',x:cx+i*44,y:M+24,r:44})}
 for(let x=30;x<WW;x+=78+r()*22){if(ti===3||abs(x-cx)>170)add(r()<.62?'tree':'bamboo',x,M-8+r()*18,0,floor(r()*3));add(r()<.7?'bush':'bamboo',x,WH-12+r()*14,0,floor(r()*3))}
 for(let y=150;y<WH-60;y+=82){add(r()<.6?'tree':'bamboo',26+r()*18,y,0,floor(r()*3));add(r()<.6?'tree':'bamboo',WW-26-r()*18,y,0,floor(r()*3))}
 // each world has its own layout; positions are shares of the map
 const LAY=[
  {tree:[[.2,.3],[.33,.76],[.73,.25],[.13,.66],[.9,.4]],rock:[[.24,.53],[.84,.52],[.58,.86],[.43,.21]],bush:[[.27,.2],[.8,.17],[.22,.86],[.7,.92]],lantern:[[.36,.33],[.64,.33],[.36,.67],[.6,.7]],boulder:[.09,.85],bell:[.88,.2],house:[.13,.2],fence:[[.3,.9],[.36,.9]]},
  {tree:[[.8,.3],[.67,.78],[.27,.25],[.88,.64],[.1,.42]],rock:[[.76,.53],[.14,.5],[.58,.86],[.57,.21]],bush:[[.73,.2],[.2,.17],[.78,.86],[.3,.92]],lantern:[[.36,.33],[.64,.33],[.4,.7],[.64,.67]],boulder:[.91,.86],bell:[.12,.2],house:[.87,.2],fence:[[.7,.9],[.76,.9]]},
  {tree:[[.2,.3],[.33,.78],[.75,.62],[.13,.68],[.9,.52]],rock:[[.24,.53],[.86,.74],[.62,.86],[.4,.21]],bush:[[.3,.18],[.92,.16],[.22,.88],[.7,.92]],lantern:[[.36,.33],[.62,.35],[.36,.67],[.64,.67]],boulder:[.9,.9],bell:[.12,.87],house:[.12,.2],fence:[[.76,.9],[.7,.9]]},
  {tree:[[.2,.3],[.33,.78],[.75,.62],[.13,.68],[.86,.42],[.7,.2],[.48,.86]],rock:[[.24,.53],[.86,.74],[.4,.21]],bush:[],lantern:[[.36,.33],[.64,.33],[.36,.67],[.64,.67]]}][[0,1,2,3,1,0,2,1,0][ti]];
 LAY.tree.forEach(([x,y],i)=>add('tree',WW*x,WH*y,15,i%3));for(const[x,y]of LAY.lantern)add('lantern',WW*x,WH*y,13,0,{lit:ti===3});
 LAY.rock.forEach(([x,y],i)=>add('rock',WW*x,WH*y,22,i%3));LAY.bush.forEach(([x,y],i)=>add('bush',WW*x,WH*y,0,i%3));
 if(LAY.boulder)add('boulder',WW*LAY.boulder[0],WH*LAY.boulder[1],29,0,{hp:6});if(LAY.bell)add('bell',WW*LAY.bell[0],WH*LAY.bell[1],20,0,{rings:0});
 if(LAY.house){const[x,y]=LAY.house;add('house',WW*x,WH*y,0);for(const d of[-34,0,34])ps.push({k:'',x:WW*x+d,y:WH*y,r:32})}
 for(const[x,y]of LAY.fence||[]){add('fence',WW*x,WH*y,0);for(const d of[-26,0,26])ps.push({k:'',x:WW*x+d,y:WH*y,r:7})}
 for(let i=0;i<(ti===3?34:ti===2?0:9);i++){const x=M+r()*(WW-2*M),y=M+50+r()*(WH-2*M-60);if(Math.hypot((x-cx)/190,(y-cy)/150)>1&&(!pd||Math.hypot((x-pd.x)/(pd.rx+32),(y-pd.y)/(pd.ry+31))>1))add('mushroom',x,y,0,0,{s:.6+r()*.8,rot:r()*6})}
 if(pd)for(let i=0,n=Math.round(pd.rx/5.8);i<n;i++){const a=i/n*TAU;add('rock',pd.x+cos(a)*(pd.rx+9),pd.y+sin(a)*(pd.ry+8),0,i%3,{s:.42+r()*.16,rot:i*1.9})}
 const gate=add('torii',cx-30,WH-150,0);ps.push({k:'',x:cx-82,y:WH-150,r:11},{k:'',x:cx+22,y:WH-150,r:11});
 if(pd)for(let i=-3;i<4;i++)ps.push({k:'',x:pd.x+i/3*(pd.rx-pd.ry*.72),y:pd.y,r:pd.ry*(abs(i)>2?.74:1)});
 const ht=LAY.tree[[2,1,3,0,0,3,1,2,4][ti]],hide=ti===3?null:{x:WW*ht[0]+6,y:WH*ht[1]-44};
 // fill the open country with small groves, keeping the paths, the plaza and every landmark clear
 const kinds=ti===3?['tree','rock','mushroom']:['tree','tree','bamboo','rock','bush','bush'],free=(x,y,q)=>ps.every(p=>Math.hypot(p.x-x,p.y-y)>(p.r||(p.k==='bush'||p.k==='mushroom'?22:p.k==='torii'||p.k==='shrine'?150:40))+q)&&(!hide||Math.hypot(hide.x-x,hide.y-y)>70)&&Math.hypot((x-cx)/250,(y-cy)/200)>1&&(!pd||Math.hypot((x-pd.x)/(pd.rx+60),(y-pd.y)/(pd.ry+60))>1);
 if(t.houses)for(const[x,y]of[[.32,.2],[.66,.2],[.88,.42],[.5,.8]])if(free(WW*x,WH*y,30)){add('house',WW*x,WH*y,0);for(const d of[-34,0,34])ps.push({k:'',x:WW*x+d,y:WH*y,r:32})}
 for(let i=0,n=0;i<400&&n<44;i++){const x=M+50+r()*(WW-2*M-100),y=M+110+r()*(WH-2*M-170),k=kinds[floor(r()*kinds.length)];if(!free(x,y,46))continue;n++;add(k,x,y,{tree:15,bamboo:20,rock:22}[k]||0,floor(r()*3),k==='bamboo'?{s:.8}:{})}
 return{t,cv,c,k,props:ps,pd,gate,hide};
}
const glow=(()=>{const a=canvas(128,128),c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,214,120,.75)');g.addColorStop(.4,'rgba(255,170,70,.28)');g.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=g;c.fillRect(0,0,128,128);return a})();
return{P,O,L,INK,SKINS,THEMES,WW,WH,M,world,glow,canvas};
})();window.Art=Art;
