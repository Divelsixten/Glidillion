/* V17.4: hand-designed stepped pixel shapes, world-space clearings, shared wind. No image assets. */
const V17Wind=(()=>{
 const levels={clear:.16,cloudy:.29,overcast:.36,rain:.52,storm:.94,fog:.09,snow:.40};
 function strength(kind,t,world=0){const b=levels[kind]??.20;return Math.max(0,Math.min(1,b*(.78+.15*Math.sin(t*.53+world*.002)+.13*Math.sin(t*1.11+world*.0017))));}
 function sway(kind,t,world,flex=1){if(typeof reduce!=='undefined'&&reduce)return 0;const b=strength(kind,t,world);return flex*b*(.55+Math.sin(t*1.65+world*.041)*.72+Math.sin(t*2.89+world*.013)*.24);}
 return {strength,sway};
})();
const RF=(()=>{
 const types=['emergent','canopy','layered','buttress','palm','vine','understory'];
 const weights=[8,30,15,10,5,12,20],heights=[1,.72,.63,.80,.50,.72,.29],widths=[.82,1.02,.86,.85,.80,1.0,.86];
 const palettes=[['#214b3b','#326347','#467b50','#669251','#594b38','#766044','#8d7853'],['#244d3b','#3b6948','#4c8050','#739957','#574b3b','#76654b','#92805c'],['#204b40','#2d644e','#437a57','#61935c','#504638','#6d5d46','#887655']];
 function choose(r){let n=r*100;for(let i=0;i<weights.length;i++){n-=weights[i];if(n<0)return i;}return 6;}
 function tint(c,layer){const f=[.57,.38,.19,0,0][layer]||0; if(!f)return c;const q=hexRGB(c),h=[126,164,153];return rgb(q.map((v,i)=>Math.round(v*(1-f)+h[i]*f)));}
 // Coordinates intentionally use stepped silhouettes on a small logical pixel grid.
 function tree(i,x,y,h,w,seed,t,layer=3){if(y-h>H||y<0||x+w*.65<0||x-w*.65>W)return;
  const pal=palettes[Math.floor(rand(seed+19)*3)],dir=rand(seed+31)<.5?-1:1, sway=V17Wind.sway(v16Scene.kind,t,seed, i===4?8:4),lean=(rand(seed+81)-.5)*7;
  const point=(a,b,flex=1)=>[Math.round(x+(dir*(a+lean*(-b/100))+sway*Math.pow(Math.max(0,-b/100),2)*flex)*w/100),Math.round(y+b*h/100)];
  const P=(pts,c,f=1)=>poly(pts.map(([a,b])=>point(a,b,f)),tint(pal[c]||c,layer));
  const crown=(cx,cy,sx,sy)=>{const A=(pts,c)=>P(pts.map(([a,b])=>[cx+a*sx,cy+b*sy]),c);A([[-50,8],[-50,-4],[-42,-4],[-42,-13],[-28,-13],[-28,-21],[-7,-21],[-7,-25],[17,-25],[17,-19],[33,-19],[33,-11],[44,-11],[44,-2],[50,-2],[50,10],[38,10],[38,18],[17,18],[17,13],[-4,13],[-4,20],[-26,20],[-26,14],[-41,14],[-41,8]],0);A([[-42,-4],[-42,-13],[-28,-13],[-28,-21],[-7,-21],[-7,-25],[17,-25],[17,-19],[33,-19],[33,-11],[44,-11],[44,-2],[27,-2],[27,-8],[7,-8],[7,-3],[-13,-3],[-13,-9],[-28,-9],[-28,0],[-42,0]],2);A([[-28,-13],[-28,-21],[-7,-21],[-7,-25],[10,-25],[10,-17],[-6,-17],[-6,-13],[-17,-13],[-17,-8],[-28,-8]],3);A([[-35,8],[-23,8],[-23,4],[-8,4],[-8,9],[12,9],[12,15],[-5,15],[-5,20],[-26,20],[-26,14],[-35,14]],1);};
  if(i===4){P([[-8,0],[-6,-18],[-1,-43],[4,-66],[5,-80],[12,-80],[11,-63],[6,-39],[2,-16],[0,0]],5);P([[-5,0],[-3,-20],[2,-45],[7,-67],[8,-78],[11,-78],[9,-63],[4,-39],[0,-16],[-2,0]],6);for(let j=0;j<5;j++){const z=-12-j*12;P([[-3-z*.09,z],[5-z*.09,z],[5-z*.09,z+2],[-3-z*.09,z+2]],4);}
   P([[8,-78],[-5,-84],[-22,-91],[-39,-91],[-50,-84],[-41,-84],[-31,-87],[-17,-82],[-5,-72],[8,-69],[15,-74],[28,-82],[43,-85],[50,-79],[50,-88],[38,-94],[21,-90],[14,-85],[12,-98],[2,-100],[-7,-96],[1,-91],[6,-89]],0,1.5);P([[8,-79],[-9,-76],[-25,-70],[-39,-58],[-46,-45],[-41,-45],[-31,-59],[-18,-66],[-5,-68],[8,-72],[23,-67],[36,-58],[45,-47],[49,-52],[38,-65],[24,-73],[15,-77]],2,1.5);P([[8,-78],[14,-87],[21,-92],[28,-98],[20,-100],[12,-96],[8,-88]],3,1.5);return;}
  const root=i===3?24:i===0?13:12,th=i===3?10:i===0?4:i===6?7:6,top=i===6?-65:i===2?-83:-78;
  P([[-root,0],[-th-3,-8],[-th,-20],[-th,top],[-th-13,top-9],[-th-7,top-13],[-1,top-4],[th+12,top-15],[th+18,top-12],[th,top+3],[th,-20],[th+4,-8],[root,0],[th+3,0],[th,-5],[0,0],[-th,0],[-th-3,-4]],4);
  P([[-th+1,-19],[-th+1,top+4],[-th+4,top+4],[-th+4,-20],[-th-2,-7],[-root+4,-1],[-th-5,-1]],6);
  if(i===3)P([[2,-22],[5,-28],[9,-10],[20,-1],[10,-1],[4,-7]],5);
  if(i===0)crown(0,-82,1,.67);else if(i===1){crown(-12,-74,.77,.86);crown(13,-77,.73,.96);}else if(i===2){crown(1,-88,.55,.46);crown(-5,-68,.78,.49);crown(3,-48,1,.54);}else if(i===3)crown(0,-78,.88,.99);else if(i===5)crown(0,-75,1,1);else crown(0,-66,.91,1.25);
  if(i===5||((i===0||i===1)&&rand(seed+21)<.25)){for(let j=0;j<(i===5?4:2);j++){const a=(i===5?-32+j*21:-25+j*50),b=-61+rand(seed+j)*5,len=13+rand(seed+j*7+1)*22,wiggle=V17Wind.sway(v16Scene.kind,t+.25+j*.1,seed+j*13,5);P([[a,b],[a+2.4,b],[a+2.4,b+len*.36],[a+wiggle+4,b+len*.72],[a+wiggle+3,b+len],[a+wiggle,b+len],[a+wiggle+1,b+len*.72],[a,b+len*.36]],1);}}
 }
 function bush(x,y,h,w,seed,t,layer){const a=V17Wind.sway(v16Scene.kind,t,seed,3);const p=palettes[Math.floor(rand(seed)*3)];const P=(pts,c)=>poly(pts.map(([xx,yy])=>[x+(xx+a*(-yy/100))*w/100,y+yy*h/100]),tint(p[c],layer));P([[-50,0],[-50,-24],[-38,-24],[-38,-54],[-22,-54],[-22,-72],[-7,-72],[-7,-90],[12,-90],[12,-72],[28,-72],[28,-49],[42,-49],[42,-25],[50,-25],[50,0]],0);P([[-38,-24],[-38,-54],[-22,-54],[-22,-72],[-7,-72],[-7,-90],[12,-90],[12,-72],[28,-72],[28,-49],[9,-49],[9,-59],[-7,-59],[-7,-36],[-23,-36],[-23,-24]],2);}
 // Whole waterfall is one world-space formation. No independent random cliff/water positions.
 function waterfall(x,y,u,seed,t){const v=Math.floor(rand(seed+43)*3),sx=u*(v===1?1.18:1),sy=u*(v===0?1.13:v===2?.94:1),ww=v===0?9:v===1?23:15;
  const P=(pts,c)=>poly(pts.map(([a,b])=>[x+a*sx,y+b*sy]),c),R=(a,b,w,h,c)=>rect(x+a*sx,y+b*sy,w*sx,h*sy,c);
  P([[-93,2],[-93,-22],[-77,-22],[-77,-40],[-63,-40],[-63,-65],[-47,-65],[-47,-88],[-30,-88],[-30,-105],[-12,-105],[-12,-114],[13,-114],[13,-107],[36,-107],[36,-93],[50,-93],[50,-72],[66,-72],[66,-47],[79,-47],[79,-23],[94,-23],[94,4]],'#455b50');
  P([[-58,0],[-58,-38],[-46,-38],[-46,-65],[-32,-65],[-32,-89],[-17,-89],[-17,-103],[17,-103],[17,-91],[31,-91],[31,-72],[42,-72],[42,-45],[55,-45],[55,0]],'#626b61');
  P([[-58,-38],[-46,-38],[-46,-65],[-32,-65],[-32,-89],[-17,-89],[-17,-103],[-8,-103],[-8,-88],[-25,-88],[-25,-60],[-39,-60],[-39,-30],[-58,-30]],'#818779');
  P([[22,-91],[31,-91],[31,-72],[42,-72],[42,-45],[55,-45],[55,0],[43,0],[43,-37],[30,-37],[30,-64],[22,-64]],'#414e49');
  P([[-77,-40],[-63,-40],[-63,-65],[-47,-65],[-47,-88],[-30,-88],[-30,-105],[-12,-105],[-12,-114],[13,-114],[13,-107],[36,-107],[36,-93],[50,-93],[50,-85],[34,-85],[34,-97],[16,-97],[16,-106],[-10,-106],[-10,-97],[-22,-97],[-22,-80],[-38,-80],[-38,-57],[-54,-57],[-54,-32],[-77,-32]],'#315e43');
  P([[-30,-105],[-12,-105],[-12,-114],[13,-114],[13,-107],[25,-107],[25,-103],[5,-103],[5,-108],[-9,-108],[-9,-101],[-30,-101]],'#548353');
  P([[-69,-24],[-56,-24],[-56,-32],[-43,-32],[-43,-24],[-33,-24],[-33,-16],[-69,-16]],'#3e704c');P([[37,-60],[50,-60],[50,-53],[64,-53],[64,-44],[43,-44],[43,-50],[37,-50]],'#3e704c');
  // feed visibly connected to the crest; falling sheet clipped to its exact outline.
  P([[-27,-109],[-10,-109],[-10,-106],[ww/2,-106],[ww/2,-98],[-ww/2,-98],[-ww/2,-102],[-27,-102]],'#538f98');R(-21,-108,19,2,'#a2cbd0');
  const sheet=(xx,top,bottom,w)=>{const outline=[[xx-w/2,top],[xx+w/2,top],[xx+w/2,top+(bottom-top)*.7],[xx+w/2+3,bottom],[xx-w/2-3,bottom],[xx-w/2,top+(bottom-top)*.7]];P(outline,'#82b5c3');P([[xx-w*.31,top],[xx+w*.21,top],[xx+w*.21,bottom-6],[xx+w*.38,bottom],[xx-w*.38,bottom],[xx-w*.22,bottom-6]],'#b9dce0');ctx.save();ctx.beginPath();outline.forEach(([a,b],j)=>j?ctx.lineTo(x+a*sx,y+b*sy):ctx.moveTo(x+a*sx,y+b*sy));ctx.closePath();ctx.clip();for(let j=0;j<11;j++){const f=(j/11+t*(.52+rand(seed+j)*.34))%1;R(xx+(rand(j*21+seed)-.5)*w*.8,top+f*(bottom-top),1.5+rand(j+19)*1.5,4+rand(j*3)*9,j%3?'#edf1e3':'#6097ac');}ctx.restore();};
  if(v===2){sheet(0,-99,-54,ww);P([[-ww/2-5,-55],[ww/2+19,-55],[ww/2+19,-49],[-ww/2-5,-49]],'#82b5c3');sheet(15,-50,0,ww*.8);}else sheet(0,-99,0,ww);
  const px=v===2?15:0;P([[-67,4],[-50,4],[-50,-1],[-26,-1],[-26,-5],[34,-5],[34,0],[57,0],[57,6],[72,6],[72,15],[49,15],[49,21],[-37,21],[-37,16],[-67,16]],'#3e7d83');P([[-50,7],[-27,7],[-27,2],[31,2],[31,6],[53,6],[53,12],[29,12],[29,17],[-27,17],[-27,12],[-50,12]],'#69a7ae');
  P([[px-ww*.8,0],[px-ww*.8,-3],[px-ww*.4,-3],[px-ww*.4,-6],[px+ww*.4,-6],[px+ww*.4,-3],[px+ww*.85,-3],[px+ww*.85,4],[px-ww*.8,4]],'#c0dedc');
  for(let j=0;j<8;j++){const f=(t*.39+j/8)%1;R(-45+rand(seed+j*5)*88,7+rand(seed+j*3)*10,5+f*9,1,j%2?'#a2cbd0':'#82b5c3');}
  ctx.save();for(let j=0;j<11;j++){const f=(j/11+t*.74)%1;ctx.globalAlpha=(1-f)*.8;R(px+(rand(seed+j*17)-.5)*(ww+f*17),-3-f*13,1.4,1.4,'#edf1e3');}ctx.restore();
 }
 function macaw(x,y,s,t,seed){const flap=Math.sin(t*9+seed*2.31),dy=flap*6*s,kind=((seed%3)+3)%3,red=kind===1?'#dca343':kind===2?'#4e9db4':'#bd4738',gold=kind===2?'#e3b253':'#e7b34f',blue=kind===2?'#337c9b':'#386e9f';
 poly([[x-2*s,y],[x-10*s,y+3*s],[x-6*s,y-1*s],[x-2*s,y-2*s]],blue);poly([[x-1*s,y-1*s],[x-6*s,y-5*s-dy],[x-10*s,y-4*s-dy],[x-5*s,y+1*s],[x+2*s,y+2*s]],blue);poly([[x-1*s,y-1*s],[x-6*s,y-5*s-dy],[x-4*s,y-3*s-dy],[x+2*s,y+1*s]],gold);poly([[x-2*s,y],[x-5*s,y+4*s+dy],[x-2*s,y+3*s+dy],[x+3*s,y+1*s]],blue);poly([[x-4*s,y-1*s],[x+1*s,y-3*s],[x+4*s,y-2*s],[x+5*s,y],[x+1*s,y+2*s],[x-4*s,y+1*s]],red);rect(x+3*s,y-2*s,s,s,'#f2dfb5');rect(x+5*s,y-1*s,s,s,'#293c38');}
 function toucan(x,y,u,t){const f=Math.sin(t*7)*4*u;poly([[x-4*u,y],[x-8*u,y+3*u],[x-3*u,y+2*u]],'#172e30');poly([[x-3*u,y],[x-5*u,y-5*u-f],[x+1*u,y-2*u],[x+3*u,y+2*u]],'#223b3b');pixelOval(x,y,3*u,2*u,'#223033');rect(x+1*u,y-2*u,2*u,3*u,'#e9dfaa');poly([[x+3*u,y-2*u],[x+8*u,y-2*u],[x+9*u,y],[x+3*u,y+1*u]],'#e6a144');rect(x+8*u,y-1*u,1*u,1*u,'#303c32');}
 function monkey(x,y,u,t){const bob=Math.sin(t*2)*u*.5;pixelOval(x,y+bob,2*u,3*u,'#514331');pixelOval(x+u,y-3*u+bob,2*u,2*u,'#ad9470');rect(x+2*u,y-4*u+bob,u,u,'#433a2e');line([[x-u,y+u],[x-4*u,y+4*u],[x-4*u,y+7*u],[x-u,y+7*u]],'#6e5a3c',Math.max(1,u));line([[x+u,y],[x+4*u,y-3*u]],'#6b543a',Math.max(1,u));}
 function flock(ground,travel,t,u){if(depth>1400||v16Scene.night>.78||v16Scene.kind==='storm')return;const dist=travel*.21-t*6*u-210*u,step=1450*u;worldSlots(dist,step,597,(x,i)=>{if(rand(i+111)<.20)return;const n=7+Math.floor(rand(i+92)*9),y=ground-H*.37+Math.sin(i*2)*H*.05;for(let j=0;j<n;j++){const bx=x+(j-(n-1)/2)*12*u+Math.sin(t*.8+j)*3*u,by=y+Math.sin(j*.89+i)*9*u+Math.sin(t*1.1+j*1.7)*2*u;if(bx<-20||bx>W+20||by<4||by>H)continue;macaw(bx,by,.44*u,t,i*17+j);}});}

 function draw(ground,travel,t){const u=H/340,d=travel*.89,step=780*u,falls=[];
  // Stable world positions and a single protected footprint used by all near vegetation.
  for(let i=Math.floor((d-200*u)/step);i<=Math.ceil((d+W+200*u)/step);i++){const wx=(i+.63+(rand(i*13+37)-.5)*.20)*step;falls.push({x:wx-d,wx,i,half:112*u});}
  const gap=(x,pad=0)=>falls.some(f=>Math.abs(f.x-x)<f.half+pad);
  // Distant forested ridges, muted continuous canopy layers; main plane moves faster.
  for(let k=0;k<3;k++){const dd=travel*[.10,.24,.44][k],base=ground+H*[.035,.135,.23][k],surf=v16Surface(base,dd,H*[.065,.055,.038][k],182+k*51,[.003,.005,.008][k],['#759d96','#527e70','#3b6953'][k]);
   worldSlots(dd,(17+k*5)*u,241+k*31,(x,i,wx)=>{const typ=choose(rand(i*17+77+k*11)),h=(29+k*13)*u*(.8+rand(i+41)*.32)*Math.max(.53,heights[typ]);tree(typ,x,surf(wx)+4*u,h,h*widths[typ],i*47+k*791,t,k);});
   worldSlots(dd,(19+k*4)*u,801+k*23,(x,i,wx)=>{const h=(9+k*4+rand(i+7)*6)*u;bush(x,surf(wx)+8*u,h,h*1.75,i+k*91,t,k);});
  }
  const surf=v16Surface(ground+H*.34,d,H*.022,379,.006,'#284c40');
  // Low continuous leafy masses behind the main trunks, not a flat empty floor.
  worldSlots(d,16*u,643,(x,i,wx)=>{const h=(20+rand(i+71)*14)*u,w=h*1.55;if(gap(x,w*.55))return;bush(x,surf(wx)+5*u,h,w,i*67+13,t,2);});
  // Main trees: spacing and varied heights produce an organic canopy, not piles of sprites.
  worldSlots(d,35*u,512,(x,i,wx)=>{const typ=choose(rand(i*7+43)),h=(109+rand(i+17)*20)*u*heights[typ],w=h*widths[typ]*(.86+rand(i+11)*.19);if(gap(x,w*.56))return;const y=surf(wx)+2*u;tree(typ,x,y,h,w,i*61+29,t,3);if(typ===5&&rand(i+712)>.82&&v16Scene.night<.7)monkey(x+h*.09,y-h*.45,u*.7,t+i);});
  // Foreground is lower and intentionally sparse, leaving a visible waterfall/river corridor.
  const fg=v16Surface(ground+H*.405,d,H*.013,801,.008,'#193d34');
  worldSlots(d,18*u,821,(x,i,wx)=>{const h=(17+rand(i+21)*15)*u,w=h*1.7;if(gap(x,w*.55))return;bush(x,fg(wx)+2*u,h,w,i*91,t,4);});
  worldSlots(d,49*u,691,(x,i,wx)=>{const h=(26+rand(i+5)*17)*u,w=h*.87;if(gap(x,w*.6))return;tree(rand(i+17)<.24?4:6,x,fg(wx),h,w,i*31,t,4);});
  // Draw formation on top of terrain, with pool below and reserved space to all sides.
  for(const f of falls){if(f.x<-160*u||f.x>W+160*u)continue;waterfall(f.x,surf(f.wx)+2*u,u,f.i,t);}
  flock(ground,travel,t,u);if(depth<550&&v16Scene.night<.7){const xx=((W*.82+t*13*u-travel*.46)%(W+180*u)+W+180*u)%(W+180*u)-80*u,yy=ground-H*.10+Math.sin(t*1.7)*7*u;macaw(xx,yy,.78*u,t,7);toucan(((xx+W*.55)%(W+180*u)+W+180*u)%(W+180*u)-90*u,yy+H*.13,.72*u,t);for(let j=0;j<3;j++){const xx2=((W*.2+j*29*u+t*5*u-travel*.8)%(W+70*u)+W+70*u)%(W+70*u)-35*u,yy2=ground+H*.25+Math.sin(t*2+j)*6*u,fl=Math.abs(Math.sin(t*10+j));rect(xx2,yy2,1*u,2*u,'#372f38');rect(xx2-2*fl*u,yy2-1,Math.max(1,fl*2*u),2*u,'#64b6ca');rect(xx2+u,yy2-1,Math.max(1,fl*2*u),2*u,'#a2dae1');}}
 }
 return {draw,types,tree,waterfall};
})();
