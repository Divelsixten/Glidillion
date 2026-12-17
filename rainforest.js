/* V17.7: hand-designed stepped pixel shapes, world-space clearings, shared wind. No image assets. */
const V17Wind=(()=>{
 const levels={clear:.16,cloudy:.29,overcast:.36,rain:.52,storm:.94,fog:.09,snow:.40};
 function strength(kind,t,world=0){const b=levels[kind]??.20;return Math.max(0,Math.min(1,b*(.78+.15*Math.sin(t*.53+world*.002)+.13*Math.sin(t*1.11+world*.0017))));}
 function sway(kind,t,world,flex=1){if(typeof reduce!=='undefined'&&reduce)return 0;const b=strength(kind,t,world);return flex*b*(.55+Math.sin(t*1.65+world*.041)*.72+Math.sin(t*2.89+world*.013)*.24);}
 return {strength,sway};
})();
const RF=(()=>{
 const types=['emergent','canopy','layered','buttress','palm','vine','understory'];
 const weights=[8,30,15,10,5,12,20],heights=[1,.72,.63,.80,.50,.72,.29],widths=[.82,1.02,.86,.85,.80,1.0,.86];
 const palettes=[['#214b3b','#326347','#467b50','#669251','#594b38','#766044','#8d7853'],['#244d3b','#3b6948','#4c8050','#739957','#574b3b','#76654b','#92805c'],['#204b40','#2d644e','#437a57','#61935c','#504638','#6d5d46','#887655'],['#284d35','#406b42','#54804a','#789654','#5b4e38','#796547','#917b54'],['#19483e','#30634e','#39765b','#578e68','#54483c','#6e604b','#8a7959'],['#304c35','#456840','#57794a','#819653','#594c3a','#786348','#907957'],['#214735','#305b3c','#3d6945','#5d864a','#554a37','#705e43','#87734e']];
 function choose(r){let n=r*100;for(let i=0;i<weights.length;i++){n-=weights[i];if(n<0)return i;}return 6;}
 function tint(c,layer){const f=[.57,.38,.19,0,0][layer]||0; if(!f)return c;const q=hexRGB(c),h=[126,164,153];return rgb(q.map((v,i)=>Math.round(v*(1-f)+h[i]*f)));}
 // Coordinates intentionally use stepped silhouettes on a small logical pixel grid.
 function tree(i,x,y,h,w,seed,t,layer=3){if(y-h>H||y<0||x+w*.65<0||x-w*.65>W)return;
  const pal=palettes[Math.floor(rand(seed+19)*palettes.length)],dir=rand(seed+31)<.5?-1:1, sway=V17Wind.sway(v16Scene.kind,t,seed, i===4?8:4),lean=(rand(seed+81)-.5)*7;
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
 function bush(x,y,h,w,seed,t,layer){const a=V17Wind.sway(v16Scene.kind,t,seed,3);const p=palettes[Math.floor(rand(seed)*palettes.length)];const P=(pts,c)=>poly(pts.map(([xx,yy])=>[x+(xx+a*(-yy/100))*w/100,y+yy*h/100]),tint(p[c],layer));P([[-50,0],[-50,-24],[-38,-24],[-38,-54],[-22,-54],[-22,-72],[-7,-72],[-7,-90],[12,-90],[12,-72],[28,-72],[28,-49],[42,-49],[42,-25],[50,-25],[50,0]],0);P([[-38,-24],[-38,-54],[-22,-54],[-22,-72],[-7,-72],[-7,-90],[12,-90],[12,-72],[28,-72],[28,-49],[9,-49],[9,-59],[-7,-59],[-7,-36],[-23,-36],[-23,-24]],2);}
 // Whole waterfall is one world-space formation. No independent random cliff/water positions.
 function waterfall(x,y,u,seed,t,surface){const v=Math.floor(rand(seed+43)*3),sx=u*(v===1?1.18:1),sy=u*(v===0?1.13:v===2?.94:1),ww=v===0?9:v===1?23:15;
  const P=(pts,c)=>poly(pts.map(([a,b])=>[x+a*sx,y+b*sy]),c),R=(a,b,w,h,c)=>rect(x+a*sx,y+b*sy,w*sx,h*sy,c);
  // A buried rock exposure, not an isolated mountain sprite. The side skirts
  // follow the same near terrain surface and end exactly at its ground line.
  const land=a=>surface? (surface(x+a*sx)-y)/sy : -8;
  const left=[-188,-167,-148,-129,-111,-94,-78,-64,-49,-35,-18];
  const right=[19,34,48,63,79,96,113,132,151,170,188];
  const ltop=left.map((a,i)=>[a,Math.min(land(a),-4-i*9.5+(i%3)*4)]);
  const rtop=right.map((a,i)=>[a,Math.min(land(a),-105+i*10+(i%3)*4)]);
  const stair=pts=>pts.flatMap((p,i)=>i?[[p[0],pts[i-1][1]],p]:[p]);
  // Continuous soil and moss shoulder. Its outer edges meet the existing terrain.
  const skirt=[...stair([...ltop,...rtop]),[188,land(188)+2],...right.slice().reverse().map(a=>[a,land(a)+3]),...left.slice().reverse().map(a=>[a,land(a)+3])];
  P(skirt,'#284c40');
  // Irregular central rock face; its edges disappear under vegetated ledges.
  P([[-105,land(-105)],[-105,-22],[-91,-22],[-91,-42],[-75,-42],[-75,-59],[-62,-59],[-62,-79],[-43,-79],[-43,-96],[-24,-96],[-24,-111],[-3,-111],[-3,-108],[19,-108],[19,-101],[37,-101],[37,-87],[53,-87],[53,-68],[69,-68],[69,-49],[85,-49],[85,-27],[105,-27],[105,land(105)], [72,land(72)+3],[46,13],[-43,13],[-75,land(-75)+3]],'#455b50');
  P([[-63,2],[-63,-34],[-51,-34],[-51,-59],[-38,-59],[-38,-80],[-23,-80],[-23,-102],[-9,-102],[-9,-107],[14,-107],[14,-95],[28,-95],[28,-77],[43,-77],[43,-51],[54,-51],[54,-28],[66,-28],[66,3],[31,9],[-29,9]],'#687368');
  P([[-56,-34],[-51,-34],[-51,-59],[-38,-59],[-38,-80],[-23,-80],[-23,-102],[-13,-102],[-13,-87],[-29,-87],[-29,-65],[-42,-65],[-42,-42],[-49,-42],[-49,-16],[-56,-16]],'#828b79');
  P([[22,-95],[28,-95],[28,-77],[43,-77],[43,-51],[54,-51],[54,-28],[66,-28],[66,3],[52,3],[52,-23],[42,-23],[42,-44],[32,-44],[32,-65],[22,-65]],'#46554d');
  // Broken moss ledges straddle rock and soil rather than tracing the whole outline.
  P([[-105,-22],[-91,-22],[-91,-42],[-75,-42],[-75,-59],[-62,-59],[-62,-79],[-43,-79],[-43,-96],[-24,-96],[-24,-111],[-3,-111],[-3,-104],[-18,-104],[-18,-90],[-35,-90],[-35,-72],[-53,-72],[-53,-51],[-66,-51],[-66,-34],[-83,-34],[-83,-13],[-105,-13]],'#315f46');
  P([[-43,-96],[-24,-96],[-24,-111],[-3,-111],[-3,-105],[-17,-105],[-17,-99],[-33,-99],[-33,-90],[-43,-90]],'#528052');
  P([[29,-95],[40,-95],[40,-85],[56,-85],[56,-74],[49,-74],[49,-80],[35,-80],[35,-88],[29,-88]],'#38694a');
  P([[65,-49],[85,-49],[85,-27],[105,-27],[105,-18],[79,-18],[79,-33],[65,-33]],'#315f46');
  P([[-78,-17],[-66,-17],[-66,-29],[-52,-29],[-52,-22],[-40,-22],[-40,-12],[-61,-12],[-61,-6],[-78,-6]],'#38694a');
  P([[35,-40],[48,-40],[48,-34],[59,-34],[59,-24],[44,-24],[44,-30],[35,-30]],'#38694a');
  // feed visibly connected to the crest; falling sheet clipped to its exact outline.
  P([[-27,-109],[-10,-109],[-10,-106],[ww/2,-106],[ww/2,-98],[-ww/2,-98],[-ww/2,-102],[-27,-102]],'#538f98');R(-21,-108,19,2,'#a2cbd0');
  const sheet=(xx,top,bottom,w)=>{const outline=[[xx-w/2,top],[xx+w/2,top],[xx+w/2,top+(bottom-top)*.7],[xx+w/2+3,bottom],[xx-w/2-3,bottom],[xx-w/2,top+(bottom-top)*.7]];P(outline,'#82b5c3');P([[xx-w*.31,top],[xx+w*.21,top],[xx+w*.21,bottom-6],[xx+w*.38,bottom],[xx-w*.38,bottom],[xx-w*.22,bottom-6]],'#b9dce0');ctx.save();ctx.beginPath();outline.forEach(([a,b],j)=>j?ctx.lineTo(x+a*sx,y+b*sy):ctx.moveTo(x+a*sx,y+b*sy));ctx.closePath();ctx.clip();for(let j=0;j<11;j++){const f=(j/11+t*(.52+rand(seed+j)*.34))%1;R(xx+(rand(j*21+seed)-.5)*w*.8,top+f*(bottom-top),1.5+rand(j+19)*1.5,4+rand(j*3)*9,j%3?'#edf1e3':'#6097ac');}ctx.restore();};
  if(v===2){sheet(0,-99,-54,ww);P([[-ww/2-5,-55],[ww/2+19,-55],[ww/2+19,-49],[-ww/2-5,-49]],'#82b5c3');sheet(15,-50,0,ww*.8);}else sheet(0,-99,0,ww);
  // Outlet runs away from the plunge pool into the valley foreground.
  P([[12,8],[48,8],[48,15],[60,15],[60,22],[83,22],[83,31],[109,31],[109,45],[70,45],[70,37],[49,37],[49,28],[27,28],[27,20],[12,20]],'#193d34');
  P([[16,10],[43,10],[43,18],[56,18],[56,25],[78,25],[78,34],[101,34],[101,45],[76,45],[76,39],[54,39],[54,30],[34,30],[34,21],[16,21]],'#3e7d83');
  P([[40,18],[48,18],[48,21],[40,21],[40,18]],'#69a7ae');
  for(let j=0;j<5;j++){const f=(t*.22+j/5)%1;R(48+f*37,23+f*17,5+f*5,1,'#69a7ae');}
  const px=v===2?15:0;P([[-67,4],[-50,4],[-50,-1],[-26,-1],[-26,-5],[34,-5],[34,0],[57,0],[57,6],[72,6],[72,15],[49,15],[49,21],[-37,21],[-37,16],[-67,16]],'#3e7d83');P([[-50,7],[-27,7],[-27,2],[31,2],[31,6],[53,6],[53,12],[29,12],[29,17],[-27,17],[-27,12],[-50,12]],'#69a7ae');
  P([[px-ww*.8,0],[px-ww*.8,-3],[px-ww*.4,-3],[px-ww*.4,-6],[px+ww*.4,-6],[px+ww*.4,-3],[px+ww*.85,-3],[px+ww*.85,4],[px-ww*.8,4]],'#c0dedc');
  for(let j=0;j<8;j++){const f=(t*.39+j/8)%1;R(-45+rand(seed+j*5)*88,7+rand(seed+j*3)*10,5+f*9,1,j%2?'#a2cbd0':'#82b5c3');}
  ctx.save();for(let j=0;j<11;j++){const f=(j/11+t*.74)%1;ctx.globalAlpha=(1-f)*.8;R(px+(rand(seed+j*17)-.5)*(ww+f*17),-3-f*13,1.4,1.4,'#edf1e3');}ctx.restore();
 }
 function macaw(x,y,s,t,seed){const kind=((seed%3)+3)%3,pal=kind===1?['#bf8733','#e8bc46','#f3d677','#699b72','#245477','#3a82a6']:kind===2?['#245e65','#388e92','#78b5a4','#a6bd65','#245477','#3a82a6']:['#a52e29','#df5140','#f07850','#e8b849','#245477','#3a82a6'];
 const phase=Math.floor(((t*7.5+seed*.37)%3+3)%3),P=(q,c)=>poly(q.map(([a,b])=>[x+(a-50)*s*.23,y+(b-36)*s*.23]),pal[c]||c);
 P([[39,37],[31,37],[31,40],[24,40],[24,43],[17,43],[17,46],[9,46],[9,49],[4,49],[4,53],[19,53],[19,50],[28,50],[28,47],[36,47],[36,44],[45,44]],4);
 P([[36,38],[29,38],[29,41],[22,41],[22,44],[16,44],[16,47],[28,47],[28,44],[36,44]],1);
 P([[34,33],[44,33],[44,28],[59,28],[59,24],[71,24],[71,27],[81,27],[81,35],[85,35],[85,40],[75,40],[75,44],[61,44],[61,47],[45,47],[45,43],[34,43]],0);
 if(phase===0){P([[43,34],[43,27],[38,27],[38,19],[34,19],[34,10],[29,10],[29,3],[35,3],[35,7],[43,7],[43,13],[50,13],[50,20],[58,20],[58,29],[66,29],[66,36],[54,40]],4);P([[35,7],[43,7],[43,13],[50,13],[50,20],[58,20],[58,29],[49,24],[43,18],[38,12]],5);P([[45,19],[51,19],[51,24],[58,24],[58,29],[65,35],[53,30],[45,30]],3);P([[51,27],[59,27],[59,30],[66,36],[54,36]],1);}
 else if(phase===1){P([[63,32],[52,32],[52,28],[39,28],[39,24],[28,24],[28,22],[16,22],[16,25],[21,30],[31,34],[42,39],[55,42],[64,42]],4);P([[21,25],[28,25],[28,27],[39,27],[39,30],[52,34],[40,32],[30,29],[21,29]],5);P([[39,28],[52,28],[52,32],[63,38],[51,35],[39,35]],3);P([[52,32],[63,32],[63,38],[55,36]],1);}
 else{P([[62,35],[49,35],[49,40],[43,40],[43,47],[37,47],[37,54],[30,64],[38,61],[46,54],[53,48],[61,42],[67,42]],4);P([[49,43],[57,43],[57,47],[50,54],[43,60],[35,63],[30,59],[37,51],[43,51]],5);P([[49,39],[62,39],[62,43],[56,48],[47,43]],3);P([[56,35],[67,35],[67,42],[57,42]],1);}
 P([[61,25],[65,25],[65,20],[78,20],[78,22],[85,22],[85,28],[88,28],[88,36],[82,42],[73,38],[66,33],[61,33]],1);P([[65,23],[78,23],[78,25],[84,29],[73,27],[65,27]],2);P([[75,28],[84,28],[84,30],[89,36],[83,39],[75,39]],'#efdfbd');P([[79,29],[82,29],[82,32],[79,32]],'#172c32');P([[88,28],[94,28],[94,31],[97,36],[94,41],[90,35],[86,31]],'#394343');P([[88,28],[94,28],[97,34],[90,34]],'#80817a');P([[56,43],[67,43],[67,47],[61,49],[55,49]],2);
 }
 function toucan(x,y,u,t){const f=Math.sin(t*7)*4*u;poly([[x-4*u,y],[x-8*u,y+3*u],[x-3*u,y+2*u]],'#172e30');poly([[x-3*u,y],[x-5*u,y-5*u-f],[x+1*u,y-2*u],[x+3*u,y+2*u]],'#223b3b');pixelOval(x,y,3*u,2*u,'#223033');rect(x+1*u,y-2*u,2*u,3*u,'#e9dfaa');poly([[x+3*u,y-2*u],[x+8*u,y-2*u],[x+9*u,y],[x+3*u,y+1*u]],'#e6a144');rect(x+8*u,y-1*u,1*u,1*u,'#303c32');}
 function monkey(x,y,u,t){const bob=Math.sin(t*2)*u*.5;pixelOval(x,y+bob,2*u,3*u,'#514331');pixelOval(x+u,y-3*u+bob,2*u,2*u,'#ad9470');rect(x+2*u,y-4*u+bob,u,u,'#433a2e');line([[x-u,y+u],[x-4*u,y+4*u],[x-4*u,y+7*u],[x-u,y+7*u]],'#6e5a3c',Math.max(1,u));line([[x+u,y],[x+4*u,y-3*u]],'#6b543a',Math.max(1,u));}
 let sessionStart=null,volcano=false,volcanoAt=0;
 function reset(t=null){sessionStart=typeof reduce!=='undefined'&&reduce?0:t;volcano=Math.random()<.025;volcanoAt=0;}
 function flockInfo(t){const elapsed=Math.max(0,t-(sessionStart??t)),cycle=Math.floor(elapsed/67),start=cycle*67+(cycle===0?5:12)+rand(cycle+763)*7,age=elapsed-start;return {age,cycle,n:8+Math.floor(rand(cycle+92)*6)};}
 function flock(ground,travel,t,u){if(depth>1450||v16Scene.night>.78||v16Scene.kind==='storm')return;const {age,cycle,n}=flockInfo(t),duration=24;if(age<0||age>duration)return;const spread=17*u,margin=n*spread*.5+25*u,x=W+margin-(W+2*margin)*age/duration,y=Math.min(H*.30,ground-H*.40)+Math.sin(cycle*2)*H*.025;for(let j=0;j<n;j++){const bx=x+(j-(n-1)/2)*spread+Math.sin(t*.8+j)*3*u,by=y+Math.sin(j*.89+cycle)*12*u+Math.sin(t*1.1+j*1.7)*2*u;if(bx<-30||bx>W+30||by<4||by>H*.53)continue;macaw(bx,by,.73*u,t,cycle*17+j);}}
 // Smooth world-space highland envelope. Shared by terrain and vegetation.
 const smooth=z=>{z=Math.max(0,Math.min(1,z));return z*z*(3-2*z);};
 function fallCenter(i,step){return (i+.63+(rand(i*13+37)-.5)*.20)*step;}
 function uplift(wx,step,u){let sum=0;for(let i=Math.floor(wx/step)-1;i<=Math.floor(wx/step)+1;i++){const center=fallCenter(i,step);const z=Math.abs(wx-center)/(step*.51);sum=Math.max(sum,smooth(1-z)*(112+rand(i+71)*34)*u);}return sum;}
 function terrain(fn,d,c){const first=Math.floor((d-8)/3)*3,last=Math.ceil((d+W+8)/3)*3,pts=[[first-d,H+8]];for(let wx=first;wx<=last;wx+=3)pts.push([wx-d,Math.min(H+8,Math.round(fn(wx)))]);pts.push([last-d,H+8]);poly(pts,c);return fn;}
 const ridgeSpeed=[.10,.24,.89];
 function ridgeY(wx,k,ground,step,u){return ground+H*[.035,.135,.23][k]+H*[.065,.055,.038][k]*Math.sin(wx/(90*u)+k*2)-uplift(wx,step,u)*[.42,.76,.91][k];}
 function nearestFallDistance(wx,step){const i=Math.floor(wx/step);return Math.min(...[i-1,i,i+1].map(j=>Math.abs(wx-fallCenter(j,step))));}
 function mountains(ground,travel,t,u){for(let k=0;k<2;k++){const dd=travel*[.055,.105][k],base=ground+H*[.01,.07][k],amp=H*[.38,.26][k];terrain(wx=>base-amp*(.46+.27*Math.sin(wx/(190*u)+3.1+k*2)+.16*Math.sin(wx/(74*u)+k*4)+.07*Math.sin(wx/(33*u)+k)),dd,['#86a8a3','#638f85'][k]);}
 if(!volcano||depth>900)return;if(!volcanoAt)volcanoAt=travel*.075+W*.85;const x=volcanoAt-travel*.075,y=ground+H*.025,h=H*.48,w=h*1.65;if(x+w<0||x-w>W)return;const P=(q,c)=>poly(q.map(([a,b])=>[x+a*w,y+b*h]),c);P([[-1,0],[-.78,-.13],[-.59,-.27],[-.42,-.47],[-.25,-.73],[-.12,-.91],[-.04,-1],[.08,-.98],[.19,-.81],[.35,-.57],[.53,-.33],[.77,-.14],[1,0]],'#64817c');P([[-.78,-.13],[-.59,-.27],[-.42,-.47],[-.25,-.73],[-.12,-.91],[-.04,-1],[.02,-.87],[-.13,-.64],[-.27,-.36],[-.48,-.14]],'#7f9991');P([[-.04,-1],[.08,-.98],[.13,-.90],[.03,-.94],[-.06,-.94]],'#435d59');if(v16Scene.kind!=='storm'){ctx.save();for(let j=0;j<5;j++){let f=(t*.11+j/5)%1;ctx.globalAlpha=.22*(1-f);rect(x+w*.02+f*w*.22,y-h-f*h*.18,9*u+f*10*u,3*u+f*4*u,'#c1d1cc');}ctx.restore();}}
 function draw(ground,travel,t){const u=H/340,d=travel*.89,step=1120*u,falls=[];if(sessionStart===null)reset(t);mountains(ground,travel,t,u);
  // Stable world positions and a single protected footprint used by all near vegetation.
  for(let i=Math.floor((d-200*u)/step);i<=Math.ceil((d+W+200*u)/step);i++){const wx=fallCenter(i,step);falls.push({x:wx-d,wx,i,half:78*u});}
  const gap=(x,pad=0)=>falls.some(f=>Math.abs(f.x-x)<f.half+pad);
  // Distant forested ridges, muted continuous canopy layers; main plane moves faster.
  for(let k=0;k<3;k++){const dd=travel*ridgeSpeed[k],surf=terrain(wx=>ridgeY(wx,k,ground,step,u),dd,['#759d96','#527e70','#3b6953'][k]);
   worldSlots(dd,(17+k*5)*u,241+k*31,(x,i,wx)=>{const typ=choose(rand(i*17+77+k*11)),h=(29+k*13)*u*(.8+rand(i+41)*.32)*Math.max(.53,heights[typ]);tree(typ,x,surf(wx)+4*u,h,h*widths[typ],i*47+k*791,t,k);});
   worldSlots(dd,(19+k*4)*u,801+k*23,(x,i,wx)=>{const h=(9+k*4+rand(i+7)*6)*u;bush(x,surf(wx)+8*u,h,h*1.75,i+k*91,t,k);});
  }
  // Plant the slopes as well as their skyline; otherwise the relief exposes a blank green wall.
  for(let row=0;row<3;row++){worldSlots(d,(23+row*5)*u,934+row*83,(x,i,wx)=>{const lift=uplift(wx,step,u);if(lift<20*u)return;const y=ridgeY(wx,2,ground,step,u)+(row+1)*lift*.23;const f=falls.find(f=>Math.abs(f.x-x)<65*u);if(f&&y>ground+H*.10)return;const h=(12+rand(i*23+row)*13)*u;tree(row===0?6:choose(rand(i+row*19)),x,y,h,h*.95,i*71+row*157,t,2);bush(x+8*u,y+4*u,h*.44,h*.8,i+row*91,t,2);});}
  const basin=wx=>ground+H*.34+H*.022*Math.sin(wx/(120*u)+379);const nearLift=wx=>uplift(wx,step,u)*.72*smooth((nearestFallDistance(wx,step)-80*u)/(90*u));const surf=terrain(wx=>basin(wx)-nearLift(wx),d,'#284c40');
  // Low continuous leafy masses behind the main trunks, not a flat empty floor.
  worldSlots(d,16*u,643,(x,i,wx)=>{const h=(20+rand(i+71)*14)*u,w=h*1.55;if(gap(x,w*.55))return;bush(x,surf(wx)+5*u,h,w,i*67+13,t,2);});
  // Main trees: spacing and varied heights produce an organic canopy, not piles of sprites.
  worldSlots(d,35*u,512,(x,i,wx)=>{const typ=choose(rand(i*7+43)),h=(109+rand(i+17)*20)*u*heights[typ],w=h*widths[typ]*(.86+rand(i+11)*.19);if(gap(x,w*.56))return;const y=surf(wx)+2*u;tree(typ,x,y,h,w,i*61+29,t,3);if(typ===5&&rand(i+712)>.82&&v16Scene.night<.7)monkey(x+h*.09,y-h*.45,u*.7,t+i);});
  // Foreground is lower and intentionally sparse, leaving a visible waterfall/river corridor.
  const fg=terrain(wx=>ground+H*.405+H*.013*Math.sin(wx/(85*u)+801)-nearLift(wx)*.45,d,'#193d34');
  // Paint the rock exposure after the terrain, before its foreground vegetation.
  for(const f of falls){if(f.x<-245*u||f.x>W+245*u)continue;const y=basin(f.wx)-12*u;waterfall(f.x,y,u,f.i,t,x=>surf(x+d));const v=Math.floor(rand(f.i+43)*3),sx=u*(v===1?1.18:1),sy=u*(v===0?1.13:v===2?.94:1);
   for(const [ox,oy,h,typ] of [[-142,-39,26,6],[-117,-61,31,1],[-91,-75,25,6],[-63,-91,26,5],[54,-85,21,6],[82,-57,29,1],[110,-33,27,5],[140,-20,26,6]]){const xx=f.x+ox*sx,yy=Math.min(y+oy*sy,surf(xx+d)+5*u);tree(typ,xx,yy,h*u,h*u*.9,f.i*197+ox,t,3);}
   for(let j=0;j<18;j++){const sign=j<9?-1:1,k=j%9,ox=sign*(58+k*13),xx=f.x+ox*sx,yy=Math.min(surf(xx+d)+5*u,y+(-40+k*5.5)*sy),h=(12+rand(f.i*37+j)*11)*u;bush(xx,yy,h,h*1.65,f.i*71+j,t,3);}
   // Lower banks hide the bottom edge of the exposed rock, leaving the pool and outlet clear.
   for(let j=0;j<7;j++){const sign=j<4?-1:1,k=j<4?j:j-4,ox=sign*(66+k*17),xx=f.x+ox*sx,yy=y+(8+k*2)*sy,h=(12+rand(f.i*31+j)*9)*u;if(sign===1&&ox<110)continue;bush(xx,yy,h,h*1.7,f.i*99+j,t,3);}
  }
  worldSlots(d,18*u,821,(x,i,wx)=>{const h=(17+rand(i+21)*15)*u,w=h*1.7;if(gap(x,w*.55)||falls.some(f=>x>f.x+30*u&&x<f.x+110*u))return;bush(x,fg(wx)+2*u,h,w,i*91,t,4);});
  worldSlots(d,49*u,691,(x,i,wx)=>{const h=(26+rand(i+5)*17)*u,w=h*.87;if(gap(x,w*.6)||falls.some(f=>x>f.x+30*u&&x<f.x+110*u))return;tree(rand(i+17)<.24?4:6,x,fg(wx),h,w,i*31,t,4);});
  flock(ground,travel,t,u);if(depth<550&&v16Scene.night<.7){const xx=((W*.82+t*13*u-travel*.46)%(W+180*u)+W+180*u)%(W+180*u)-80*u,yy=ground-H*.10+Math.sin(t*1.7)*7*u;macaw(xx,yy,.78*u,t,7);toucan(((xx+W*.55)%(W+180*u)+W+180*u)%(W+180*u)-90*u,yy+H*.13,.72*u,t);for(let j=0;j<3;j++){const xx2=((W*.2+j*29*u+t*5*u-travel*.8)%(W+70*u)+W+70*u)%(W+70*u)-35*u,yy2=ground+H*.25+Math.sin(t*2+j)*6*u,fl=Math.abs(Math.sin(t*10+j));rect(xx2,yy2,1*u,2*u,'#372f38');rect(xx2-2*fl*u,yy2-1,Math.max(1,fl*2*u),2*u,'#64b6ca');rect(xx2+u,yy2-1,Math.max(1,fl*2*u),2*u,'#a2dae1');}}
 }
 return {draw,types,tree,waterfall,macaw,macawTypes:[0,1,2],reset,flockInfo,uplift,ridgeY,nearestFallDistance,fallCenter};
})();
