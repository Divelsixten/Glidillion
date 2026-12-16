/* 1 IN A WINDILLION 18.4 — orthographic traffic and independent exhaust trails. */
const V184Traffic=(()=>{
const liveries={a330:[['SWISS','#c72d3b','#ffffff'],['Lufthansa','#172d50','#ffffff'],['Delta','#243e69','#d32c43'],['Qatar','#782d50','#e8e8e8'],['Cathay Pacific','#176e72','#ffffff'],['Turkish Airlines','#c92c39','#ffffff'],['KLM','#42a8df','#ffffff'],['Air France','#233b76','#e83d46']],a380:[['Singapore Airlines','#183c63','#d6ad59'],['Emirates','#c8323b','#27804e'],['British Airways','#233e78','#c93443'],['Qantas','#d32d3b','#ffffff'],['Lufthansa','#172d50','#ffffff'],['Etihad','#a58a58','#e5d4a7'],['Korean Air','#76bde0','#d83b4b'],['ANA','#235aa6','#70b6e2']],il76:[['Volga-Dnepr','#245c99','#e5b347'],['Silk Way','#254e83','#e6a64c'],['Ilyushin','#477ca8','#ffffff'],['Cargo','#647b87','#d6e0e4']],lear:[['Executive','#263d62','#c5a16b'],['Silver','#687f91','#d7e0e8'],['Burgundy','#743346','#d7ad83'],['Midnight','#1e344f','#78b6c9'],['Classic','#325e91','#bfcbd5']]};
const types=['a330','il76','a380','lear'], pick=a=>a[Math.floor(Math.random()*a.length)], random=(a,b)=>a+Math.random()*(b-a);let jet=null,wait=random(8,28),trails=[];
function sprite(c,type,l){if(type!=='lear')return detailed(c,type,l);const [name,tail,accent]=l,wide=type==='a380',cargo=type==='il76',small=type==='lear',L=wide?150:cargo?125:small?108:142,top=wide?-13:cargo?-10:-6,bot=wide?13:cargo?11:7;const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},p=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
p([[9,top+2],[5,top-23],[15,top-23],[19,top-18],[24,top-10],[36,top+2]],tail);if(cargo||small)r(0,top-24,27,3,'#d9e1e6');if(name==='SWISS'){r(10,top-20,3,13,'#fff');r(6,top-15,11,3,'#fff')}else{p([[9,top-20],[15,top-18],[23,top-9],[15,top-12]],accent)}
p([[0,1],[7,-2],[18,top+2],[31,top],[L-22,top],[L-12,top+2],[L-5,top+6],[L,2],[L-2,bot-3],[L-8,bot],[26,bot],[12,bot-3],[0,4]],'#eef1ef');p([[7,4],[L-2,4],[L-8,bot],[26,bot],[12,bot-3]],'#b0bfcb');r(10,top+3,16,2,'#c4d0da');if(wide||cargo||small){r(16,bot-5,L-20,2,tail);r(16,bot-7,L-20,1,accent)}
if(!cargo){for(let x=small?36:27;x<L-20;x+=small?8:4){r(x,top+3,2,2,'#40576c');if(wide)r(x,0,2,2,'#40576c')}}else{r(L-10,5,6,3,'#40576c');r(L-7,5,1,3,'#b7c6d0')}
p([[L-16,top+2],[L-10,top+3],[L-5,top+7],[L-12,top+7]],'#344d62');const wingY=cargo?top+1:bot-3;p([[L*.58,wingY],[L*.49,wingY+5],[L*.24,wingY+7],[L*.22,wingY+5],[L*.40,wingY]],'#a0b2c1');
const engines=small?[[16,-5]]:wide||cargo?[[L*.32,wingY+8],[L*.46,wingY+11]]:[[L*.43,wingY+7]];for(const [x,y] of engines){r(x,y-3,8,4,'#8fa4b4');p([[x,y],[x+15,y],[x+18,y+2],[x+18,y+7],[x+15,y+9],[x,y+9],[x-2,y+6],[x-2,y+2]],'#dce4e9');r(x+15,y+2,3,5,'#43596b');r(x,y+7,15,2,'#9bafbf')}
if(!small){c.fillStyle=tail;c.font='bold 5px sans-serif';c.fillText(name,L*.56,wide?bot-8:bot-1)}return {L,engines};}
function detailed(c,type,l){
const [name,tail,accent]=l, A=type==='a330', B=type==='a380', C=type==='il76', L=A?142:B?166:125, t=A?-6:B?-9:-8,b=A?6:B?9:9;
const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},p=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
const base=name==='KLM'?'#55b9e7':name==='Korean Air'?'#a2d9ed':name==='Etihad'?'#f2e6cc':'#f4f5f3';
// Tail and far wing, then fuselage, then near wing and nacelles.
p([[8,t+2],[3,t-22],[13,t-22],[18,t-18],[29,t-3],[39,t+2]],tail);
if(C)p([[0,t-22],[26,t-22],[34,t-20],[23,t-18],[1,t-19]],'#c8d4dc');
else p([[0,t-1],[22,t-3],[38,t+1],[15,t+2]],'#9eafbd');
if(name==='SWISS'){r(10,t-19,3,12,'white');r(6,t-15,11,3,'white')}
else if(name==='Emirates'){p([[4,t-22],[9,t-22],[15,t-5],[10,t-8]],'#d32b38');p([[10,t-22],[14,t-20],[25,t-4],[18,t-7]],'#16834c');p([[13,t-19],[17,t-15],[28,t-3],[23,t-5]],'#202a32')}
else if(name==='Qantas'){p([[8,t-16],[13,t-13],[17,t-16],[16,t-10],[23,t-7],[16,t-8],[12,t-11],[9,t-9]],'#fff')}
else if(name==='Air France'){p([[5,t-22],[9,t-22],[21,t-5],[16,t-5]],'#fff');p([[10,t-22],[13,t-22],[26,t-4],[22,t-4]],accent)}
else {p([[8,t-19],[14,t-17],[22,t-8],[15,t-11],[12,t-15]],accent);if(name==='Lufthansa'||name==='Turkish Airlines'){c.strokeStyle='#fff';c.lineWidth=1;c.beginPath();c.arc(13,t-14,4,0,Math.PI*2);c.stroke();}}
const wy=C?t+1:b-2;
p([[L*.58,wy],[L*.33,wy+1],[L*.18,wy+8],[L*.24,wy+9],[L*.48,wy+5]],'#a0b2c1');
function engine(x,y,w,h){r(x+3,y-3,w-6,4,'#8498a9');p([[x,y+1],[x+2,y],[x+w-3,y],[x+w,y+2],[x+w,y+h-2],[x+w-3,y+h],[x+2,y+h],[x,y+h-2]],'#dce5e9');r(x+2,y+h-2,w-4,2,'#9bafbe');r(x+w-2,y+2,2,h-4,'#344b5e');r(x+w-3,y+2,1,h-4,'#b9c9d1');}
if(!A)engine(L*.48,wy+3,C?12:13,6);
const body=B?[[0,1],[8,-1],[19,-4],[32,-7],[48,-9],[L-36,-9],[L-25,-8],[L-17,-6],[L-10,-4],[L-4,-1],[L,2],[L-2,5],[L-9,8],[L-23,9],[42,9],[25,7],[12,5],[0,3]]:[[0,1],[8,-2],[22,t+1],[35,t],[L-24,t],[L-15,t+1],[L-8,t+3],[L-3,t+5],[L,0],[L-2,b-3],[L-8,b],[25,b],[12,b-2],[0,3]];
p(body,base);if(C)p([[43,5],[55,6],[83,6],[96,9],[99,11],[91,13],[55,13],[44,10]],'#aebfca');p([[5,3],[L-2,3],[L-8,b],[25,b],[12,b-2]],'#b8c7d1');r(35,t+1,L-60,1,'#ffffff');
if(name==='KLM'||name==='Korean Air')r(25,1,L-37,2,'#f5f6f4');
if(C||name==='Singapore Airlines'||name==='ANA'||name==='Delta'||name==='British Airways'){r(24,b-3,L-34,2,tail);r(24,b-4,L-34,1,accent)}
if(name==='Qatar')p([[0,1],[14,t+1],[26,t],[37,b],[20,b]],'#dedfe2');
if(!C){for(let x=27;x<L-21;x+=3){r(x,t+3,1.5,1.5,'#344c60');if(B)r(x,1,1.5,1.5,'#344c60')}for(let x of [23,54,L-39,L-21]){r(x,t+2,2,B?12:5,'#bac7cf');r(x+1,t+3,1,B?10:3,'#f6f7f6')}}else{r(25,t+2,2,5,'#8598a7');r(30,t+2,1,5,'#8598a7');p([[L-12,3],[L-3,2],[L-5,6],[L-12,7]],'#354d60');r(L-8,3,1,3,'#c4d2db');r(L-11,4,1,3,'#c4d2db');}
p([[L-17,t+2],[L-10,t+3],[L-5,t+5],[L-7,t+6],[L-15,t+5]],'#263f53');r(L-11,t+3,1,3,'#c3d1d9');
// near wing swept aft, high-mounted on the freighter
p([[L*.62,wy],[L*.51,wy+3],[L*.27,wy+10],[L*.19,wy+10],[L*.23,wy+7],[L*.43,wy]],'#8da4b5');p([[L*.60,wy],[L*.43,wy+2],[L*.24,wy+8],[L*.28,wy+8],[L*.53,wy+3]],'#d4dfe5');
if(!C)p([[L*.19,wy+10],[L*.18,wy+5],[L*.21,wy+5],[L*.24,wy+9]],tail);
const engines=A?[[L*.43,wy+5]]:[[L*.30,wy+8],[L*.45,wy+5]];for(const [x,y] of engines)engine(x,y,A?17:C?13:15,A?9:7);
// Airline titles are kept clear of the cockpit and window rows.
c.fillStyle=name==='Emirates'?'#a77b31':tail;c.font=`bold ${B?5:C?5:4}px sans-serif`;c.fillText(name,C?79: L*.53,B?-1:C?0:t+2,C?32: L*.40);
return {L,engines};}

function draw(c,W,H,depth,dt,s,enabled){if(!enabled||depth<9000||depth>12000){jet=null;trails=[];wait=random(8,28);return}const night=s.night||0;wait-=dt;if(!jet&&wait<=0){const type=pick(types),scale=Math.min(W/700,H/340)*({a330:.82,il76:.73,a380:.42,lear:.53}[type])*random(.85,1.12);jet={type,l:pick(liveries[type]),x:-160*scale,y:H*random(.09,.63),scale,speed:W*random(.16,.27)*(type==='a380'?.65:1),emit:0,ttl:random(8,22)};}
for(const p of trails){p.age+=dt;p.x-=W*.045*dt;p.y+=p.drift*dt;const f=p.age/p.ttl;if(f>=1)continue;c.globalAlpha=(1-f)*p.alpha*(1-night*.8);c.fillStyle=s.dusk>.35?'#f1d6b9':'#e0ebf5';const h=p.scale*(1.4+f*8);c.fillRect(p.x,p.y-h/2,p.width+1,h)}trails=trails.filter(p=>p.age<p.ttl&&p.x+p.width>0).slice(-1600);c.globalAlpha=1;
if(jet){const j=jet;j.x+=j.speed*dt;c.save();c.translate(Math.round(j.x),Math.round(j.y));c.scale(j.scale,j.scale);const alpha=j.type==='a380'?.55:.82;c.globalAlpha=alpha*(1-night*.68);const spec=sprite(c,j.type,j.l);c.globalAlpha=alpha;if(night>.4&&Math.floor(performance.now()/180)%9===0){c.fillStyle='#fff';c.fillRect(spec.L-3,1,2,2);c.fillStyle='#e35a50';c.fillRect(5,-10,2,2)}c.restore();j.emit+=dt;if(j.emit>=.045){const elapsed=j.emit;j.emit=0;if((typeof weather206==='undefined'?65:weather206?.humidity??65)>45)for(const [x,y] of spec.engines)trails.push({x:j.x+(x-2)*j.scale-j.speed*elapsed,y:j.y+(y+4)*j.scale,age:0,ttl:j.ttl,scale:j.scale,width:(j.speed+W*.045)*elapsed+2,alpha:alpha*.55,drift:random(-.7,.7)})}if(j.x>W+40){jet=null;wait=random(15,50)}}}
return {draw,sprite,liveries};})();
