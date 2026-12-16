/* Windillion V19.2.3 — calmer background air traffic with slow balloons, full paragliders and Mil Mi-6 helicopter. */
const V184Traffic=(()=>{
const random=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
let actors=[];
let spawnWait=random(6,14);

function reset(){actors=[];spawnWait=random(6,14)}

function spawn(W,H){
  const heliCount=actors.filter(a=>a.kind==='mi6').length;
  const paraCount=actors.filter(a=>a.kind==='paraglider').length;
  const roll=Math.random();
  let kind='balloon';
  if(roll>.72 && heliCount<1) kind='mi6';
  else if(roll>.36 && paraCount<2) kind='paraglider';

  if(kind==='balloon'){
    const scale=Math.min(W/700,H/340)*random(.22,.34);
    actors.push({
      kind,
      x:random(W*.08,W*.92),
      y:H*random(.56,.82),
      vx:W*random(-.0025,.0025),
      vy:-H*random(.0028,.0062),
      scale,
      alpha:random(.42,.58),
      ttl:random(28,52),
      age:0,
      body:pick([
        ['#d34b42','#f7d56a','#a02c30'],
        ['#457dcf','#f4f2e6','#204d84'],
        ['#c95c2c','#f7e08e','#7b3c1c'],
        ['#6b9c51','#f3e7bc','#426335']
      ])
    });
  }
  else if(kind==='paraglider'){
    const dir=Math.random()<.5?1:-1;
    const scale=Math.min(W/700,H/340)*random(.18,.24);
    actors.push({
      kind,
      dir,
      x:dir>0?-90*scale:W+90*scale,
      y:H*random(.24,.58),
      vx:dir*W*random(.010,.019),
      vy:H*random(-.002,.0015),
      wave:random(0,Math.PI*2),
      scale,
      alpha:random(.45,.6),
      ttl:random(24,40),
      age:0,
      canopy:pick([
        ['#f05b68','#9e2232'],
        ['#4e8fd1','#23588f'],
        ['#f1b544','#a66c13'],
        ['#69a861','#3b6e37']
      ])
    });
  }
  else if(kind==='mi6'){
    const dir=Math.random()<.5?1:-1;
    const scale=Math.min(W/700,H/340)*random(.28,.4);
    actors.push({
      kind,
      dir,
      x:dir>0?-170*scale:W+170*scale,
      y:H*random(.20,.46),
      vx:dir*W*random(.022,.036),
      vy:H*random(-.0006,.0006),
      scale,
      alpha:random(.68,.82),
      ttl:random(18,30),
      age:0,
      body:pick([
        ['#7f8d93','#56646a','#a6b3b7'],
        ['#8f9186','#64685d','#bcc1b3'],
        ['#6e7e89','#44505a','#95a6b1']
      ]),
      rotor:random(0,Math.PI*2)
    });
  }
}

function drawBalloon(c,a){
  const [main,highlight,shadow]=a.body;
  c.save();
  c.translate(Math.round(a.x),Math.round(a.y));
  c.scale(a.scale,a.scale);
  c.globalAlpha=a.alpha;
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const p=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
  // Far background hot-air balloon with clear envelope and basket.
  p([[0,-44],[11,-42],[20,-36],[26,-27],[28,-18],[27,-10],[24,-1],[18,8],[10,14],[0,16],[-11,14],[-19,9],[-24,1],[-27,-10],[-28,-18],[-26,-28],[-20,-36],[-11,-42]],main);
  p([[0,-41],[8,-39],[15,-32],[19,-24],[21,-16],[20,-7],[17,0],[12,6],[6,10],[0,11]],highlight);
  p([[0,-44],[-11,-42],[-20,-36],[-26,-27],[-28,-18],[-27,-10],[-24,-1],[-20,6],[-13,11],[-6,14],[0,16]],shadow);
  r(-1,-41,2,56,'rgba(255,240,190,0.45)');
  r(-14,-34,2,44,'rgba(255,240,190,0.25)');
  r(12,-33,2,42,'rgba(255,240,190,0.22)');
  // Cables + basket.
  r(-9,14,1,10,'#836346'); r(8,14,1,10,'#836346'); r(-3,15,1,10,'#836346'); r(2,15,1,10,'#836346');
  r(-9,24,18,8,'#8b633f'); r(-8,25,16,1,'#d9ba85'); r(-8,28,16,1,'#6e4c2e');
  c.restore();
}

function drawParaglider(c,a,time){
  const [main,shadow]=a.canopy;
  c.save();
  c.translate(Math.round(a.x),Math.round(a.y + Math.sin(time*1.2+a.wave)*3));
  c.scale(a.scale*a.dir,a.scale);
  c.globalAlpha=a.alpha;
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const p=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
  // Full paraglider: canopy + lines + pilot, never a detached pilot.
  p([[-30,-18],[-24,-22],[-15,-26],[-4,-28],[9,-28],[19,-25],[28,-21],[31,-16],[24,-14],[12,-12],[-1,-11],[-14,-12],[-25,-14]],main);
  p([[-2,-28],[9,-28],[19,-25],[28,-21],[31,-16],[24,-14],[11,-13],[2,-14]],shadow);
  for(const x of [-18,-9,0,9,18]){r(x,-12,1,17,'rgba(255,255,255,0.55)')}
  r(-1,5,2,8,'#2d3845');
  r(-4,11,8,4,'#51606e');
  r(-5,14,3,8,'#2d3845'); r(2,14,3,8,'#2d3845');
  r(-9,10,5,2,'#2d3845'); r(4,10,5,2,'#2d3845');
  r(-2,2,4,4,'#c8a17e');
  c.restore();
}

function drawMi6(c,a,time){
  const [body,dark,light]=a.body;
  c.save();
  c.translate(Math.round(a.x),Math.round(a.y + Math.sin(time*.9+a.rotor)*2));
  c.scale(a.scale*a.dir,a.scale);
  c.globalAlpha=a.alpha;
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const p=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
  // Stylised but recognisable Mil Mi-6 side view: bulky fuselage, side wings, big rotor and tail boom.
  p([[-56,-2],[-44,-10],[-26,-14],[-8,-14],[9,-13],[22,-11],[34,-8],[47,-5],[54,-2],[58,2],[58,8],[52,12],[41,15],[20,16],[-10,16],[-28,15],[-43,12],[-54,8],[-59,3]],body);
  p([[-35,-12],[-18,-13],[0,-13],[14,-12],[28,-9],[34,-7],[22,-4],[2,-3],[-18,-4],[-31,-6],[-40,-9]],light);
  p([[48,-4],[76,-2],[103,0],[111,2],[108,5],[97,6],[82,6],[65,6],[53,5]],body);
  p([[102,0],[110,1],[116,3],[111,5],[104,4]],dark);
  // Main rotor mast and disc.
  r(-2,-26,4,15,dark);
  const blur=.55+.18*Math.sin(time*28);
  c.globalAlpha=a.alpha*.45*blur;
  r(-54,-30,110,2,'#c5d2d9');
  r(-44,-32,88,1,'#dbe6eb');
  c.globalAlpha=a.alpha;
  // Rotor blades (five-blade impression).
  for(const y of [-30,-29,-28]) r(-3,y,6,1,dark);
  // Cockpit glazing.
  p([[-54,-1],[-47,-7],[-39,-9],[-30,-9],[-28,-4],[-33,1],[-43,3],[-52,2]],'#5d7685');
  r(-45,-5,6,2,'#9ec0ce'); r(-37,-6,5,2,'#9ec0ce');
  // Window row.
  for(let x=-14;x<42;x+=8) r(x,-5,4,2,dark);
  // Side wings / stubs.
  p([[3,1],[-14,8],[-26,10],[-18,3],[-4,-1]],dark);
  p([[18,0],[5,6],[26,8],[34,4],[30,1]],dark);
  // Landing gear.
  r(-28,14,3,7,dark); r(26,13,3,8,dark); r(-35,20,18,2,dark); r(20,20,18,2,dark);
  // Tail rotor hint.
  r(109,-2,1,10,dark); r(104,2,10,1,'#c8d4d9'); r(108,-2,1,9,'#c8d4d9');
  c.restore();
}

function stepActor(a,dt){
  a.age+=dt;
  a.x+=a.vx*dt;
  a.y+=a.vy*dt;
}

function alive(a,W,H){
  if(a.age>a.ttl) return false;
  const margin=140*a.scale;
  if(a.kind==='balloon') return a.y>-120*a.scale && a.x>-margin && a.x<W+margin;
  return a.x>-margin && a.x<W+margin && a.y>-80*a.scale && a.y<H+80*a.scale;
}

function draw(c,W,H,depth,dt,s,enabled){
  if(!enabled || depth<3500 || depth>14000){reset(); return}
  const time=performance.now()/1000;
  spawnWait-=dt;
  if(spawnWait<=0 && actors.length<3){spawn(W,H); spawnWait=random(7,16)}
  actors.sort((a,b)=>a.scale-b.scale);
  for(const a of actors){
    stepActor(a,dt);
    if(a.kind==='balloon') drawBalloon(c,a);
    else if(a.kind==='paraglider') drawParaglider(c,a,time);
    else drawMi6(c,a,time);
  }
  actors=actors.filter(a=>alive(a,W,H));
}

return {draw,sprite:()=>({}),liveries:{}};
})();
