/* V17.8 – hand-crafted deciduous forest, fixed world-space relief, shared wind. */
const AutumnForest=(()=>{
 const palettes=[['#78452e','#b36b35','#d6994b'],['#843e2b','#c46532','#e69a48'],['#97803a','#c8ab3c','#e6cf69'],['#792d32','#b83e32','#e66e3b'],['#646334','#929443','#c0b85e'],['#8b7237','#c2a14a','#e0c66e'],['#795334','#b78a45','#d8ad5e']];
 const weights=[25,25,15,12,5,10,8], sizes=[1,.99,.83,.85,.72,.94,.50], widths=[1.03,.78,.73,.95,1.14,.85,.88];
 const bark=['#554737','#77786e','#dddcd0','#69513c','#74634b','#6b6857','#73614c'];
 const barkLight=['#897052','#a9a69a','#f0eee0','#987453','#a18d68','#98917b','#9c8867'];
 const speeds=[.075,.20,.43,.72,1], height=[0,.09,.19,.30,.36], treeSize=[17,29,43,58,67], spacing=[12,14,22,32,43];
 const leafColors=['#b65332','#c58c3d','#d3ab54','#943b32','#d8ab61'];
 function type(r){let x=r*100;for(let i=0;i<7;i++){x-=weights[i];if(x<0)return i;}return 6;}
 function tone(c,layer,seed){let p=hexRGB(c),a=[.63,.43,.24,.08,0][layer],f=.95+Math.floor(rand(seed)*5)*.025;return rgb(p.map((v,i)=>Math.round(Math.min(255,v*f)*(1-a)+[154,153,137][i]*a)));}
 function tree(i,x,y,h,w,seed,t,layer){if(y-h>H||y<0||x+w<0||x-w>W)return;const c=palettes[i],colors=c.map(a=>tone(a,layer,seed)),b=tone(bark[i],layer,seed),bl=tone(barkLight[i],layer,seed);const flip=rand(seed+4)<.5?-1:1,wind=V17Wind.sway(v16Scene.kind,t,seed,i===4?5:3.7),lean=(rand(seed+8)-.5)*5;
 const P=(q,col,flex=1)=>poly(q.map(([a,z])=>[x+(flip*(a+lean*(-z/100))+wind*(-z/100)**2*flex)*w/100,y+z*h/100]),col);
 const C=(q,col)=>P(q,colors[col]);
 const cluster=(cx,cy,sx,sy,variant=0)=>{const Q=(q,c)=>C(q.map(([a,z])=>[cx+a*sx,cy+z*sy]),c);let v=variant%3;
 Q([[-50,8],[-50,-5],[-43,-5],[-43,-15],[-30,-15],[-30,-22],[-13,-22],[-13,-27],[10,-27],[10,-23],[27,-23],[27,-17],[42,-17],[42,-6],[50,-6],[50,9],[39,9],[39,17],[19,17],[19,14],[5,14],[5,22],[-18,22],[-18,17],[-35,17],[-35,8]],0);
 Q([[-43,-5],[-43,-15],[-30,-15],[-30,-22],[-13,-22],[-13,-27],[10,-27],[10,-23],[27,-23],[27,-17],[42,-17],[42,-6],[26,-6],[26,-11],[10,-11],[10,-5],[-6,-5],[-6,-12],[-22,-12],[-22,-6],[-35,-6],[-35,1],[-43,1]],1);
 Q([[-30,-15],[-30,-22],[-13,-22],[-13,-27],[v===1?18:7,-27],[v===1?18:7,-20],[-5,-20],[-5,-16],[-19,-16],[-19,-12],[-30,-12]],2);
 if(v===2)Q([[20,-17],[31,-17],[31,-12],[42,-12],[42,-6],[20,-6]],2);};
 const th=i===0?9:i===2?3.5:i===4?6:i===6?9:5.5,top=i===6?-68:-83;
 P([[-th-9,0],[-th-3,-7],[-th,-17],[-th,top],[-th-17,top-10],[-th-10,top-13],[0,top-3],[th+17,top-15],[th+23,top-12],[th,top+6],[th,-17],[th+4,-7],[th+9,0],[th,0],[th-3,-4],[0,0]],b);
 P([[-th+1,-17],[-th+1,top+6],[-th+3,top+6],[-th+3,-18],[-th-4,-4],[-th-7,-2]],bl);
 if(i===2){for(let j=0;j<6;j++){let z=-10-j*11;P([[-th,z],[-th+4,z],[-th+4,z+2],[-th,z+2]],'#55574f');}}
 if(i===0){cluster(-12,-72,.77,.91,0);cluster(17,-76,.69,.92,2);}
 else if(i===1){cluster(-4,-72,.95,1.12,0);cluster(4,-89,.65,.60,1);}
 else if(i===2){cluster(-10,-72,.60,.70,1);cluster(12,-84,.69,.62,2);cluster(0,-96,.42,.38,0);}
 else if(i===3){cluster(-18,-71,.66,.85,2);cluster(17,-77,.70,.84,1);cluster(0,-88,.58,.49,2);}
 else if(i===4){cluster(0,-83,1,.68,1);for(let j=0;j<8;j++){let a=-44+j*12.5,z=-74+rand(seed+j)*6,len=27+rand(seed+j*3+5)*19;const wig=V17Wind.sway(v16Scene.kind,t+.3,seed+j*17,5);P([[a,z],[a+6,z],[a+5+wig*.4,z+len*.60],[a+3+wig,z+len],[a+wig,z+len],[a+wig*.4,z+len*.60]],colors[1],1.2);P([[a+1,z+5],[a+3,z+5],[a+3+wig*.4,z+len*.6],[a+wig,z+len-5]],colors[2],1.2);}}
 else if(i===5){for(const [a,z,s] of [[-28,-71,.42],[3,-92,.51],[27,-77,.45],[-3,-60,.50]])cluster(a,z,s,.56,1);}
 else cluster(0,-69,.91,1.15,0);
 }
 function surface(wx,k,ground,u){return ground+H*height[k]+H*[.115,.070,.043,.026,.013][k]*(.66*Math.sin(wx/(150*u)+k*2.1)+.24*Math.sin(wx/(59*u)+k*.8)+.10*Math.sin(wx/(25*u)+k));}
 function hill(k,d,ground,u,col){const fn=wx=>surface(wx,k,ground,u);if(fn(d)>H+H*.4)return fn;const pts=[[-4,H+4]];for(let x=-4;x<=W+4;x+=3)pts.push([x,Math.round(fn(x+d))]);pts.push([W+4,H+4]);poly(pts,col);return fn;}
 function clearing(wx,u){return Math.sin(wx/(155*u)+3)+.4*Math.sin(wx/(53*u))>1.06;}
 function leafParticles(x,y,h,w,seed,t,u){if(depth>850||typeof reduce!=='undefined'&&reduce)return;const wind=V17Wind.strength(v16Scene.kind,t,seed),count=wind>.65?4:2;for(let j=0;j<count;j++){const dur=3.6+rand(seed+j*13)*3.8,phase=((t/dur+rand(seed+j*17))%1+1)%1;const startX=x+(rand(seed+j*23+8)-.5)*w*.72,startY=y-h*(.58+rand(seed+j*31)*.34);let px=startX+phase*dur*(1+wind*9)*u+Math.sin(phase*8+seed+j)*3*u,py=startY+(y-startY)*phase;const flip=Math.abs(Math.sin(t*3.8+j+seed)),a=Math.max(1,Math.round(u*(.6+flip*1.4)));rect(px,py,a,Math.max(1,u*1.2),leafColors[(Math.abs(seed+j))%leafColors.length]);}}
 function draw(ground,travel,t){const u=H/340;if(ground-H*.48>H)return;let near=null;const particles=[];for(let k=0;k<5;k++){const d=travel*speeds[k],surf=hill(k,d,ground,u,['#899e9d','#a59b7b','#9a8960','#80744d','#655b3d'][k]);if(k===4)near={d,surf};if(k===0)continue;
 worldSlots(d,spacing[k]*u,209+k*137,(x,i,wx)=>{if(k>=3&&clearing(wx,u)&&rand(i+97)<.65)return;const typ=type(rand(i*19+k*71+5)),h=treeSize[k]*u*sizes[typ]*(.78+rand(i*31+k)*.43),w=h*widths[typ],y=surf(wx)+2*u;tree(typ,x,y,h,w,i*61+k*791,t,k);if(k>=3&&rand(i+87)<.63)particles.push([x,y,h,w,i*61+k*791]);});
 if(k>=1&&k<=2){for(let row=1;row<=2;row++){worldSlots(d,(18+row*5)*u,811+k*71+row*29,(x,i,wx)=>{const typ=type(rand(i*11+row*97+k)),h=treeSize[k]*u*sizes[typ]*(.60+rand(i+row)*.28);tree(typ,x,surf(wx)+row*12*u,h,h*widths[typ],i*61+k*791+row*201,t,k);});}}
 if(k>=3){worldSlots(d,13*u,417+k*17,(x,i,wx)=>{const y=surf(wx)+3*u,h=(4+rand(i+9)*6)*u;if(clearing(wx,u)&&rand(i+7)<.72)return;const c=['#805334','#8a6335','#706b3a','#655e34'][Math.floor(rand(i+23)*4)];poly([[x-6*u,y],[x-6*u,y-h*.45],[x-3*u,y-h*.45],[x-3*u,y-h],[x+3*u,y-h],[x+3*u,y-h*.65],[x+7*u,y-h*.65],[x+7*u,y]],c);});}
 }
 if(near){const {d,surf}=near;worldSlots(d,5*u,675,(x,i,wx)=>{let y=surf(wx)+u*(3+rand(i+9)*13);rect(x,y,Math.max(1,u*(1+rand(i)*1.8)),1,leafColors[Math.floor(rand(i+3)*5)]);});
 // Occasional shallow pond placed within a naturally sparse clearing, with floating leaves.
 worldSlots(d,420*u,701,(x,i,wx)=>{if(!clearing(wx,u))return;const y=surf(wx)+8*u;pixelOval(x,y,19*u,4*u,'#535e53');pixelOval(x,y,16*u,3*u,'#64878b');rect(x-9*u,y-1,11*u,1,'#a5b7af');rect(x+((t*2+i*7)%20-10)*u,y+u,2*u,1,'#c58c3d');});
 if(depth<500&&v16Scene.night<.72){const period=900*u,wx=(travel*.72+W*.74+t*3*u)%period;const x=((wx-d)%period+period)%period-70*u;if(x<W+40*u)v16Animal('deer',x,surf(x+d)+9*u,2*u,t);}}
 for(const p of particles)leafParticles(...p,t,u);
 }
 return {draw,tree,surface,leafParticles,types:palettes.map((_,i)=>i)};
})();
