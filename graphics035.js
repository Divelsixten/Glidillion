/* Shared gameplay drawing functions (singleplayer, multiplayer and object viewer). */
"use strict";
function rect(x,y,w,h,c){ctx.fillStyle=v16Shade(c);ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
function poly(points,c){ctx.fillStyle=v16Shade(c);ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.closePath();ctx.fill();}
function line(points,c,width=1){ctx.strokeStyle=v16Shade(c);ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.stroke();}
const palettes=[[0,[119,177,189],[226,222,174]],[900,[92,157,188],[205,223,218]],[2800,[67,126,184],[184,216,229]],[5500,[48,94,157],[160,196,225]],[9500,[23,48,103],[114,157,210]],[14000,[9,18,52],[70,106,169]],[22000,[4,10,28],[35,66,127]],[32000,[2,5,17],[18,33,80]],[50000,[1,3,10],[8,15,35]],[85000,[0,1,5],[2,6,15]],[100000,[0,0,3],[1,3,9]]];
function skyColors(a){let i=palettes.findIndex(p=>p[0]>a);if(i<0)i=palettes.length-1;i=Math.max(1,i);const l=palettes[i-1],r=palettes[i],f=ease((a-l[0])/(r[0]-l[0]));return [mix(l[1],r[1],f),mix(l[2],r[2],f)];}
function zone(a){return a<220?activeBiome.label.toUpperCase():a<3000?'UNTERE TROPOSPHÄRE':a<12000?'WOLKENSCHICHT':a<50000?'STRATOSPHÄRE':a<85000?'MESOSPHÄRE':a<100000?'THERMOSPHÄRE':'KÁRMÁN-LINIE';}
function mountain(x,y,w,h,base,light,snow,seed){let top=[];for(let i=0;i<=16;i++){let f=i/16,v=Math.sin(f*Math.PI)**.85*(.65+.22*Math.sin(i*1.74+seed)+.16*rand(i+seed));top.push([x+f*w,y-h*v]);}poly([[x,y],...top,[x+w,y],[x+w,H],[x,H]],base);for(let i=1;i<top.length-1;i+=2){let [px,py]=top[i];poly([[px,py],[px+w*.045,py+h*.16],[px+w*.13,y+h*.1],[px-w*.075,y+h*.09]],light);if(snow){poly([[px,py],[px+w*.026,py+h*.10],[px+w*.04,py+h*.25],[px-w*.012,py+h*.17],[px-w*.04,py+h*.22]],snow);}}}
function ridge(y,h,seed,base,light,snow,travel=0){
 const step=W*.20,first=Math.floor(travel/step)-2,last=Math.ceil((travel+W)/step)+2;
 for(let i=first;i<=last;i++){const x=i*step-travel+(rand(i+seed)-.5)*step*.25;mountain(x,y,W*.31,h*(.75+rand(i+seed)*.45),base,light,snow,seed+i*71);}
}
function pine(x,y,h,c,l){rect(x-1,y-h*.36,2,h*.37,c);for(let k=0;k<4;k++){let yy=y-h+k*h*.17,w=h*(.18+k*.055);poly([[x,yy],[x-w,yy+h*.43],[x+w,yy+h*.43]],c);if(k%2===0)poly([[x,yy],[x-w,yy+h*.43],[x-1,yy+h*.36]],l);}}
function forest(y,seed,c,l,scale,travel=0,t=0){
 const spacing=10,margin=48,first=Math.floor((travel-margin)/spacing),last=Math.ceil((travel+W+margin)/spacing);
 const terrain=wx=>y+Math.sin(wx*.017+seed)*H*.035+Math.sin(wx*.041+seed)*H*.012;
 const path=[[first*spacing-travel,H]];
 for(let i=first;i<=last;i++)path.push([i*spacing-travel,terrain(i*spacing)]);
 path.push([last*spacing-travel,H]);poly(path,c);
 for(let i=first;i<=last;i++){const wx=i*spacing+rand(i+seed)*4;const h=(13+rand(i+seed*8)*20)*scale*(.97+.055*Math.sin(t*2.8+i));pine(wx-travel,terrain(wx)+2,h,c,l);}
}
function cloud(x,y,w,h,seed,alpha=1){if(alpha<.003||w<1||h<1)return;ctx.save();ctx.globalAlpha=alpha;const n=Math.max(12,Math.ceil(w/3)),step=w/n,night=v16Scene.night||0,storm=v16Scene.kind==='storm'?.42:0;const base=rgb(mix([221,235,239],[77,91,114],night*.72+storm*(1-night*.72))),shadow=rgb(mix([159,188,205],[44,57,81],night*.78+storm*(1-night*.78))),mid=rgb(mix([193,216,225],[61,74,99],night*.72+storm*(1-night*.72)));for(let j=0;j<n;j++){const u=(j+.5)/n,env=Math.sin(Math.PI*u)**.55,bump=.68+.14*Math.sin(u*17+seed)+.09*Math.sin(u*31+seed*.7)+.07*Math.sin(u*8+seed*2),hh=Math.max(1,h*env*bump),bot=y-h*.08*Math.sin(Math.PI*u)+h*.045*Math.sin(u*15+seed),top=bot-hh,xx=Math.round(x+j*step),ww=Math.max(1,Math.round(x+(j+1)*step)-xx);rect(xx,top,ww,hh*.46,base);rect(xx,top+hh*.46,ww,hh*.32,mid);rect(xx,top+hh*.78,ww,hh*.22,shadow);}ctx.restore();}

// Seventeen distinct, procedurally illustrated land-cover scenes. Every object
// is anchored to the same height function as its opaque terrain layer.
const WORLD_STYLE={
 enf:{sky:[99,162,185],haze:[199,220,194],land:['#779c99','#476d65','#224d41'],relief:1.0,plants:'pine',animal:'elk'},
 ebf:{sky:[89,169,166],haze:[212,231,176],land:['#76a497','#397b58','#17543b'],relief:.22,plants:'jungle',animal:'parrot'},
 dnf:{sky:[133,168,184],haze:[236,222,170],land:['#9daba2','#88905b','#5c6e46'],relief:.5,plants:'larch',animal:'elk'},
 dbf:{sky:[126,171,191],haze:[255,218,170],land:['#b7a18a','#9b7752','#6b593c'],relief:.35,plants:'autumn',animal:'deer'},
 mix:{sky:[106,165,183],haze:[222,231,189],land:['#88a69a','#64815b','#34563c'],relief:.55,plants:'mixed',animal:'fox'},
 csh:{sky:[115,171,190],haze:[231,222,183],land:['#a3ae91','#8a956a','#64724d'],relief:.33,plants:'dense',animal:'boar'},
 osh:{sky:[125,176,199],haze:[246,220,175],land:['#c2b19a','#b49c75','#967d5e'],relief:.14,plants:'scrub',animal:'hare'},
 wsav:{sky:[118,170,189],haze:[245,216,154],land:['#a1a07c','#b0a065','#827a42'],relief:.12,plants:'woodsav',animal:'giraffe'},
 sav:{sky:[130,184,203],haze:[255,220,159],land:['#c7b28b','#c5a15b','#a98b4b'],relief:.035,plants:'sav',animal:'cheetah'},
 grass:{sky:[104,169,206],haze:[226,237,192],land:['#9bb594','#83a963','#5c883f'],relief:.18,plants:'grass',animal:'horse'},
 wet:{sky:[133,174,193],haze:[222,230,202],land:['#99b2a1','#6e9981','#4b715c'],relief:.025,plants:'wet',animal:'heron'},
 crop:{sky:[111,175,205],haze:[246,229,178],land:['#a9b798','#9fa95d','#8a9b4f'],relief:.025,plants:'crop',animal:'tractor'},
 urban:{sky:[90,162,216],haze:[244,223,183],land:['#93a4ac','#647784','#465763'],relief:0,plants:'urban',animal:'train'},
 mosaic:{sky:[116,177,198],haze:[236,233,183],land:['#a3b598','#899e60','#65864b'],relief:.05,plants:'mosaic',animal:'cow'},
 snow:{sky:[91,147,188],haze:[230,244,246],land:['#adc8d8','#d2e4eb','#eaf3f5'],relief:.72,plants:'ice',animal:'bear'},
 barren:{sky:[137,173,190],haze:[255,218,170],land:['#c5a383','#c69364','#aa714b'],relief:.4,plants:'desert',animal:'camel'},
 water:{sky:[97,168,202],haze:[211,234,229],land:['#6aa6b9','#408ba6','#246982'],relief:0,plants:'sea',animal:'dolphin'}
};
function biomeStyle(){return WORLD_STYLE[activeBiome.id]||WORLD_STYLE.enf;}
function worldSlots(travel,spacing,seed,fn){const start=Math.floor((travel-100)/spacing),end=Math.ceil((travel+W+100)/spacing);for(let i=start;i<=end;i++){const wx=i*spacing+rand(i*17+seed)*spacing*.64;fn(wx-travel,i,wx);}}
function terrainLayer(y,travel,amplitude,seed,color){const surface=wx=>y+amplitude*(Math.sin(wx*.008+seed)*.65+Math.sin(wx*.021+seed)*.23+Math.sin(wx*.044+seed)*.12);const p=[[-12,H+10]];for(let x=-12;x<=W+12;x+=4)p.push([x,surface(x+travel)]);p.push([W+12,H+10]);poly(p,color);return surface;}
function shadeTree(x,y,h,kind,t,seed){const sway=Math.sin(t*1.5+seed)*h*.025;const top=x+sway;let leaf='#276747',light='#52975a',dark='#184634',trunk='#604636';if(kind==='autumn'){const colors=[['#b95e35','#e3a353','#78432c'],['#b88b38','#e5c56b','#7e602e'],['#a64435','#da7550','#733733']];[leaf,light,dark]=colors[Math.floor(rand(seed+3)*3)];}if(kind==='larch'){leaf='#bba34e';light='#e1c66a';dark='#847536';}if(kind==='pine'||kind==='larch'){if(kind==='pine'){leaf='#245c45';light='#41815a';dark='#193e36';}rect(x-1,y-h*.72,3,h*.72,trunk);for(let i=0;i<5;i++){const yy=y-h+i*h*.135,w=h*(.12+i*.047);poly([[top,yy],[x-w,yy+h*.35],[x+w,yy+h*.35]],leaf);poly([[top,yy],[x+w,yy+h*.35],[x,yy+h*.30]],dark);poly([[top,yy],[x-w,yy+h*.35],[x-2,yy+h*.25]],light);}return;}
 const spread=kind==='jungle'?h*.43:h*.31;poly([[x-2,y],[x+3,y],[top+2,y-h*.70],[top-2,y-h*.70]],trunk);line([[x,y-h*.35],[top-spread*.55,y-h*.72]],trunk,2);line([[x,y-h*.38],[top+spread*.6,y-h*.72]],trunk,2);
 for(let j=0;j<7;j++){const xx=top+(rand(seed+j*7)-.5)*spread*1.55,yy=y-h*(.68+rand(seed+j+8)*.25),r=spread*(.48+rand(seed+j*13)*.25);pixelOval(xx,yy,r,r*.66,j%3===0?dark:leaf);pixelOval(xx-r*.20,yy-r*.25,r*.63,r*.34,light);} }
function pixelOval(x,y,rx,ry,c){if(rx<=0||ry<=0)return;for(let j=-Math.ceil(ry);j<=ry;j++){const q=Math.sqrt(Math.max(0,1-j*j/(ry*ry)));if(q>0)rect(x-rx*q,y+j,rx*q*2,1,c);}}
function acacia9(x,y,h,t,seed){const sway=Math.sin(t*1.7+seed)*1.4;poly([[x-2,y],[x+2,y],[x+sway+3,y-h*.76],[x+sway-1,y-h*.76]],'#695039');line([[x,y-h*.40],[x-h*.34,y-h*.80]],'#695039',2);line([[x,y-h*.52],[x+h*.35,y-h*.83]],'#695039',2);for(let j=0;j<4;j++){let xx=x+(j-1.5)*h*.24+sway,yy=y-h*(.83+rand(seed+j)*.1);pixelOval(xx,yy,h*.26,h*.11,'#62773c');pixelOval(xx-2,yy-2,h*.22,h*.06,'#96a45b');}}
function scrub9(x,y,h,seed){for(let j=0;j<4;j++){const dx=(j-1.5)*h*.34;pixelOval(x+dx,y-h*.26,h*.32,h*.29,j%2?'#66784c':'#82935d');}line([[x,y],[x-2,y-h*.55]],'#5d6443');}
function grass9(x,y,h,t,i,c){let w=Math.sin(t*2+i)*h*.25;for(let j=-1;j<=1;j++)line([[x+j*2,y],[x+j*3+w,y-h*(j===0?1:.65)]],c,1);}
// V13 wildlife: individual stepped silhouettes, shaded anatomy, animated limbs.
const fauna13={
 cheetah:{c:['#bd904f','#e0bc76','#775638','#e7d1a1'],body:[[-20,-13],[-16,-17],[-6,-17],[0,-15],[9,-16],[15,-13],[14,-8],[5,-7],[-4,-9],[-16,-8],[-20,-10]],head:[[9,-15],[12,-20],[17,-22],[21,-20],[24,-16],[22,-13],[16,-13],[14,-10]],legs:[[-15,-9],[-9,-8],[8,-8],[13,-8]],eye:[20,-19],tail:[[-18,-13],[-25,-16],[-32,-15],[-36,-19]],ears:[[15,-23],[19,-23]]},
 giraffe:{c:['#c39d62','#e1bc7e','#78563c','#e4cba2'],body:[[-16,-28],[-9,-31],[4,-30],[10,-33],[13,-25],[9,-19],[-12,-19],[-17,-23]],head:[[4,-30],[10,-35],[12,-48],[10,-55],[14,-58],[21,-56],[25,-53],[23,-49],[17,-49],[16,-35],[12,-24]],legs:[[-13,-20],[-7,-20],[5,-20],[10,-21]],eye:[20,-54],tail:[[-15,-28],[-21,-20],[-23,-13]],ears:[[13,-61],[18,-61]]},
 bear:{c:['#e5e6d7','#faf5e5','#a0b4b5','#c7d3cd'],body:[[-22,-10],[-22,-18],[-17,-23],[-8,-25],[3,-23],[11,-19],[15,-12],[10,-7],[-17,-7]],head:[[8,-19],[13,-23],[20,-21],[24,-17],[28,-15],[26,-11],[17,-10],[11,-13]],legs:[[-17,-8],[-10,-8],[8,-8],[15,-10]],eye:[22,-18],tail:[[-22,-17],[-25,-15]],ears:[[13,-24],[18,-24]],thick:4},
 camel:{c:['#b68b5a','#dbb581','#78583d','#cfb089'],body:[[-17,-18],[-15,-24],[-10,-29],[-5,-27],[0,-20],[4,-24],[9,-24],[14,-16],[10,-12],[-15,-12]],head:[[8,-19],[11,-31],[14,-41],[20,-43],[25,-39],[24,-35],[19,-35],[16,-23],[14,-15]],legs:[[-13,-13],[-7,-13],[6,-13],[11,-13]],eye:[21,-39],tail:[[-17,-21],[-21,-16],[-21,-12]],ears:[[15,-45]]},
 fox:{c:['#b86c42','#df9f6a','#533c31','#eee1bd'],body:[[-16,-10],[-13,-15],[-7,-16],[4,-15],[10,-12],[9,-7],[-12,-7]],head:[[6,-13],[9,-20],[14,-18],[17,-15],[23,-12],[20,-10],[12,-10],[9,-8]],legs:[[-11,-8],[-6,-8],[5,-8],[10,-8]],eye:[16,-15],tail:[[-14,-11],[-23,-15],[-31,-14],[-35,-10]],ears:[[9,-22],[14,-21]]},
 hare:{c:['#a59980','#cfc1a5','#685b4c','#e1d3b7'],body:[[-12,-6],[-14,-11],[-9,-17],[-3,-17],[5,-12],[8,-7],[2,-4],[-8,-4]],head:[[3,-12],[5,-20],[10,-21],[14,-17],[14,-13],[10,-10],[6,-10]],legs:[[-9,-6],[-5,-5],[6,-6],[9,-6]],eye:[11,-17],tail:[[-13,-11],[-17,-12]],ears:[[5,-29],[10,-31]]},
 boar:{c:['#766653','#9a8268','#463d34','#b6a38b'],body:[[-18,-7],[-19,-14],[-14,-19],[-6,-20],[6,-18],[12,-15],[13,-9],[6,-6],[-14,-6]],head:[[8,-16],[14,-17],[18,-14],[25,-11],[25,-8],[18,-7],[10,-9]],legs:[[-14,-7],[-8,-7],[7,-7],[12,-7]],eye:[17,-14],tail:[[-18,-14],[-22,-18],[-23,-15]],ears:[[12,-21],[16,-20]],thick:3},
 horse:{c:['#986d50','#bc9067','#534337','#c5ad87'],body:[[-18,-17],[-14,-21],[-5,-20],[4,-19],[12,-21],[15,-15],[10,-11],[-13,-11]],head:[[8,-19],[11,-30],[15,-36],[19,-35],[24,-26],[23,-22],[19,-22],[15,-27],[13,-16]],legs:[[-14,-12],[-8,-12],[7,-12],[12,-12]],eye:[19,-30],tail:[[-17,-18],[-23,-13],[-24,-3]],ears:[[14,-39],[18,-39]]},
 cow:{c:['#d8d0ba','#f1e7d1','#63594c','#e1c9ab'],body:[[-19,-13],[-18,-19],[-9,-20],[6,-20],[13,-17],[14,-10],[7,-8],[-16,-8]],head:[[10,-17],[14,-22],[20,-21],[24,-16],[24,-12],[17,-11],[12,-13]],legs:[[-14,-9],[-8,-9],[8,-9],[13,-10]],eye:[20,-18],tail:[[-18,-18],[-22,-14],[-23,-6]],ears:[[13,-24],[20,-24]],thick:3},
 elk:{c:['#82664f','#aa8965','#4d4034','#b59b7d'],body:[[-19,-18],[-17,-23],[-9,-25],[1,-23],[10,-26],[14,-20],[10,-13],[-13,-13]],head:[[7,-24],[10,-33],[15,-37],[21,-34],[26,-28],[24,-25],[16,-26],[12,-20]],legs:[[-15,-14],[-8,-14],[7,-14],[12,-14]],eye:[21,-32],tail:[[-18,-22],[-22,-20]],ears:[[12,-39],[18,-39]]},
 deer:{c:['#987653','#b8966d','#604736','#dfc2a0'],body:[[-15,-13],[-15,-18],[-9,-20],[3,-19],[10,-21],[13,-15],[8,-10],[-12,-10]],head:[[7,-19],[10,-28],[14,-32],[18,-31],[22,-25],[21,-22],[15,-23],[12,-16]],legs:[[-12,-11],[-6,-11],[7,-11],[11,-11]],eye:[18,-28],tail:[[-14,-17],[-19,-19]],ears:[[12,-34],[17,-34]]}
};
function groundedAnimal(type,x,y,s,t){const a=fauna13[type];if(!a)return;ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);const [base,light,dark,belly]=a.c;const speed=type==='cheetah'?12:type==='hare'?9:5,phase=t*speed;const jump=type==='cheetah'?Math.max(0,Math.sin(phase))*2:type==='hare'?Math.max(0,Math.sin(phase))*3:0;pixelOval(0,1,19,2,'#39463866');ctx.translate(0,-jump);
 const leg=(j,far)=>{const [lx,ly]=a.legs[j],v=Math.sin(phase+(j===0||j===3?0:Math.PI)),w=a.thick||2;const knee=lx+v*(type==='cheetah'?6:3),foot=lx-v*(type==='cheetah'?8:3),col=far?shadeHex(dark,.82):base;line([[lx,ly],[knee,ly*.45],[foot,0]],col,w);line([[knee,ly*.45],[foot,0]],dark,1);rect(foot-1,-1,w+1,2,dark);};
 leg(0,true);leg(2,true);const tail=a.tail.map(([xx,yy],i)=>[xx,yy+(i?Math.sin(phase*.65+i)*1.8:0)]);line(tail,base,type==='fox'?5:2);if(type==='fox')line(tail.slice(-2),belly,3);else if(type==='cheetah'){line(tail.slice(-2),dark,2);rect(tail.at(-1)[0],tail.at(-1)[1],2,2,belly);}poly(a.body,dark);poly(a.body.map(([xx,yy])=>[xx*.96,yy+1]),base);const top=a.body.slice(0,Math.min(6,a.body.length));line(top,light,2);line(a.body.slice(-4),belly,1);poly(a.head,base);line(a.head.slice(0,Math.min(5,a.head.length)),light,1);for(const [xx,yy] of a.ears){if(type==='hare'){poly([[xx-1,yy+11],[xx-1,yy+2],[xx+1,yy],[xx+3,yy+2],[xx+2,yy+11]],dark);rect(xx,yy+3,1,7,light);}else{poly([[xx-2,yy+4],[xx-1,yy],[xx+2,yy],[xx+3,yy+4]],dark);rect(xx,yy+1,1,2,light);}}
 rect(a.eye[0],a.eye[1],1,1,'#292b27');rect(a.eye[0]-1,a.eye[1]-1,1,1,light);const nose=a.head.reduce((m,q)=>q[0]>m[0]?q:m,a.head[0]);rect(nose[0]-1,nose[1],2,2,dark);
 if(type==='cheetah'){for(let i=0;i<21;i++){const xx=-15+i%7*4,yy=-15+Math.floor(i/7)*2;if(rand(i+6)>.12)rect(xx,yy,1+(i%3===0?1:0),1,dark);}line([[20,-18],[21,-15],[22,-14]],dark,1);}
 if(type==='giraffe'){for(let i=0;i<12;i++){const xx=-13+i%6*4,yy=-28+Math.floor(i/6)*4;rect(xx,yy,2,2,dark);}for(let yy=-48;yy<-29;yy+=4)rect(13+(yy%3),yy,2,2,dark);rect(14,-62,2,3,dark);rect(18,-62,2,3,dark);}
 if(type==='cow'){poly([[-15,-18],[-8,-18],[-5,-15],[-9,-11],[-15,-13]],dark);poly([[2,-19],[7,-18],[9,-13],[4,-11],[1,-15]],dark);rect(17,-13,6,2,'#c39788');rect(-6,-8,5,3,'#c39788');}
 if(type==='horse')line([[12,-32],[10,-27],[8,-23],[8,-20]],dark,3);
 if(type==='boar'){line([[-13,-20],[-4,-21],[4,-19]],dark,2);rect(22,-8,2,2,belly);}
 if(type==='elk'||type==='deer'){const [xx,yy]=a.ears[0];for(const k of [-1,1]){const v=type==='elk'?9:5;line([[xx+3,yy+2],[xx+3+k*v*.5,yy-6],[xx+3+k*v,yy-11]],dark,2);line([[xx+3+k*v*.5,yy-6],[xx+3+k*v,yy-4]],light,1);line([[xx+3+k*v*.7,yy-8],[xx+3+k*v*.55,yy-12]],dark,1);}}
 if(type==='bear')rect(nose[0]-1,nose[1],3,2,'#41565d');leg(1,false);leg(3,false);ctx.restore();}
function flyingBird(x,y,s,t,kind){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const f=Math.sin(t*(kind==='parrot'?7:4))*12,par=kind==='parrot';const base=par?'#a95946':'#c7d0c8',dark=par?'#355c63':'#637d85',light=par?'#d99c65':'#e7e9df';poly([[-11,0],[-4,-5],[5,-4],[10,-1],[8,3],[-5,3]],base);poly([[-5,-2],[-15,-7-f],[-23,-7-f*.8],[-13,-2-f*.45],[3,2]],dark);poly([[-5,-2],[-15,-7-f],[-10,-5-f*.7],[0,0]],light);for(let j=0;j<4;j++)line([[-13-j*2,-4-f*.6],[-17-j*2,-6-f*.8]],dark,1);poly([[0,0],[-8,7+f],[1,8+f*.6],[8,2]],par?'#a58b4c':'#82989d');if(par){poly([[-8,1],[-24,5],[-17,0]],'#3e7577');rect(8,-3,4,4,'#dfcaa1');rect(10,-2,2,1,'#343e3e');rect(12,-1,3,2,'#9e805c');}else{line([[6,-2],[12,-5],[16,-4]],base,3);rect(15,-5,3,2,light);rect(17,-4,5,1,'#bca06a');line([[-9,2],[-21,4],[-24,3]],dark,1);}ctx.restore();}
function dolphin13(x,y,t){ctx.save();ctx.translate(x,y);const p=Math.sin(t*1.7),c='#6d92a4';poly([[-24,1],[-19,-3],[-11,-6],[0,-7],[10,-5],[16,-2],[22,-1],[23,1],[13,3],[4,5],[-10,4],[-20,2]],c);poly([[-18,1],[-7,3],[4,3],[13,1],[18,1],[13,3],[4,5],[-10,4]],'#b1c4c5');poly([[-5,-5],[0,-14],[5,-12],[3,-5]],'#527688');poly([[1,3],[-3,9],[6,5]],'#527688');poly([[-20,1],[-30,-4+p*3],[-28,1],[-32,5+p*3]],'#527688');rect(13,-3,1,1,'#293e49');line([[-12,-5],[0,-6],[9,-4]],'#a3b7bd',1);ctx.restore();}

function cityBuilding(x,y,w,h,i){const colors=['#4a6478','#647d8d','#54687a','#87969a'];const c=colors[Math.floor(rand(i+13)*4)];rect(x,y-h,w,h,c);rect(x+w*.72,y-h,w*.28,h,'#344d60');rect(x,y-h,w,2,'#b1c4c7');if(i%4===0){rect(x+w*.45,y-h-8,2,8,'#405569');rect(x+w*.45,y-h-8,2,2,'#f1c46d');}for(let yy=y-h+7;yy<y-3;yy+=7)for(let xx=x+3;xx<x+w-4;xx+=5)rect(xx,yy,2,3,rand(i+xx+yy)>.76?'#e3cb8b':'#a4bfc9');}
function barn9(x,y,s){rect(x,y-12*s,23*s,12*s,'#a96a49');poly([[x-2*s,y-12*s],[x+11*s,y-22*s],[x+25*s,y-12*s]],'#65483f');rect(x+9*s,y-8*s,6*s,8*s,'#493d39');rect(x+2*s,y-9*s,4*s,4*s,'#e6d3a8');}
function windmill9(x,y,s,t){poly([[x-4*s,y],[x+4*s,y],[x+2*s,y-23*s],[x-2*s,y-23*s]],'#ddd9c4');const cy=y-23*s;for(let j=0;j<3;j++){let a=t*.8+j*2.094;line([[x,cy],[x+Math.cos(a)*15*s,cy+Math.sin(a)*15*s]],'#ece9dc',2*s);}rect(x-1,cy-1,3,3,'#6f7880');}
// V10: layered, restrained pixel-art scenery. Terrain and props share a world-space surface.
function hexRGB(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}
function shadeHex(h,f){return rgb(hexRGB(h).map(v=>clamp(Math.round(v*f),0,255)));}
function blendHex(a,b,f){return rgb(mix(hexRGB(a),hexRGB(b),f));}
const ART={
 enf:['#799995','#496e68','#31594f','#21483d','#13382f'],
 ebf:['#7daca1','#4a8473','#326952','#205540','#113b31'],
 dnf:['#a4aa9a','#8a9774','#777b4b','#575c3a','#393d2f'],
 dbf:['#b8a18a','#a88c70','#886a4c','#67503c','#423a30'],
 mix:['#9aaea1','#718f79','#526f56','#38523f','#243d32'],
 csh:['#a4ad93','#929e79','#76835f','#596a4d','#3b5140'],
 osh:['#c5a389','#bb7853','#a95e40','#944d35','#753d2d'],
 wsav:['#c1b99a','#aca578','#9b9259','#827344','#62573b'],
 sav:['#dac09a','#c1a77a','#ad9259','#957842','#796039'],
 grass:['#a7bba1','#8ba584','#72965f','#517745','#375b36'],
 wet:['#a4bdaf','#7caa9f','#638c7a','#456e61','#32594e'],
 crop:['#b1c0a5','#a2ae83','#8f9a60','#727f48','#545f36'],
 urban:['#b7c4ac','#c5b699','#b6a181','#5797ad','#397b96'],
 mosaic:['#b0be9f','#9aaf80','#82945f','#657d48','#445d36'],
 snow:['#b0c5d2','#a0baca','#bfd6df','#9abcca','#779eaf'],
 barren:['#d9b99a','#c59b7a','#b38260','#946849','#76543e'],
 water:['#a0c4ce','#70a6b8','#4b90a8','#347b97','#255e7b']
};
function relief10(x,seed,amplitude){return amplitude*(Math.sin(x*.007+seed)*.58+Math.sin(x*.017+seed*2)*.29+Math.sin(x*.037+seed*.6)*.13);}
function land10(y,travel,amp,seed,c){const surface=wx=>Math.round(y+relief10(wx,seed,amp));const p=[[-8,H+12]];for(let x=-8;x<=W+8;x+=3)p.push([x,surface(x+travel)]);p.push([W+8,H+12]);poly(p,c);return surface;}
function flecks10(surface,travel,col,seed,density=9){worldSlots(travel,density,seed,(x,i,wx)=>{let y=surface(wx)+4+rand(i*9+seed)*H*.27;for(let j=0;j<3;j++){const yy=y+j*H*.055;if(yy>H)continue;rect(x+(j%2)*5,yy,2+rand(i+j+seed)*8,1,shadeHex(col,j%2?.90:1.10));}});}
// Branch masses with stepped, irregular edges and clustered light, not round cartoon crowns.
function crown10(x,y,rx,ry,seed,base,light,dark){for(let j=-Math.ceil(ry);j<=ry;j+=2){const q=Math.sqrt(Math.max(0,1-(j/ry)**2));const rag=(.78+.22*rand(seed+Math.floor(j/2)*17));const w=Math.max(1,rx*q*rag);rect(x-w,y+j,w*2,2,dark);rect(x-w+1,y+j,Math.max(1,w*1.45),2,base);if(j<ry*.32)rect(x-w+2,y+j,Math.max(1,w*.65),1,light);}for(let k=0;k<7;k++){const dx=(rand(seed+k*21)-.5)*rx*1.2,dy=(rand(seed+k*31+8)-.5)*ry*1.2;rect(x+dx,y+dy,2+rand(seed+k)*3,1,k%3?base:light);}}
function tree10(x,y,h,kind,t,i,base,level){const sway=Math.sin(t*1.1+i)*h*.018;const dark=shadeHex(base,.65), mid=shadeHex(base,.93), light=shadeHex(base,1.24);const trunk=level===0?dark:'#524d39';
 if(kind==='pine'||kind==='larch'){const col=kind==='larch'?['#8a8247','#b4a05a','#d7bc72']:null;rect(x-1,y-h*.78,2,h*.78,trunk);for(let j=0;j<7;j++){let yy=y-h+j*h*.115,ww=h*(.07+j*.032);const a=x+sway*(1-j/9);poly([[a,yy],[x-ww,yy+h*.30],[x-ww*.45,yy+h*.275],[x+ww,yy+h*.31]],col?blendHex(col[0],base,level===0?.75:.3):dark);poly([[a,yy],[x-ww,yy+h*.30],[x-ww*.15,yy+h*.22]],col?blendHex(col[1],base,level===0?.75:.35):mid);if(level>0)line([[a,yy+h*.08],[x-ww*.55,yy+h*.24]],col?col[2]:light,1);}return;}
 let c=base;if(kind==='autumn'){const cols=['#c67c42','#b54632','#d5a148','#967d43'];c=cols[Math.floor(rand(i+18)*4)];}if(kind==='jungle')c=level===0?base:'#286048';const cl=shadeHex(c,1.25),cd=shadeHex(c,.65),cm=shadeHex(c,.94);rect(x-1,y-h*.72,3,h*.72,trunk);line([[x,y-h*.38],[x-h*.22,y-h*.69]],trunk,2);line([[x,y-h*.4],[x+h*.25,y-h*.74]],trunk,2);
 const rx=h*(kind==='jungle'?.28:.24);for(let j=0;j<5;j++){const xx=x+sway+(j-2)*rx*.45,yy=y-h*(.65+rand(i*13+j)*.26);crown10(xx,yy,rx*(.7+rand(i+j*7)*.4),h*.17,i*31+j,cm,cl,cd);} }
function acacia10(x,y,h,t,i,base){const trunk='#67513c',dark=shadeHex(base,.62),light=shadeHex(base,1.18);rect(x-1,y-h*.71,3,h*.71,trunk);for(let j=-1;j<=1;j++)line([[x,y-h*.38],[x+j*h*.21,y-h*.69],[x+j*h*.40,y-h*.83]],trunk,Math.max(1,h*.045));for(let j=0;j<5;j++){const xx=x+(j-2)*h*.17,yy=y-h*(.80+rand(i*7+j)*.09);crown10(xx,yy,h*.21,h*.075,i*7+j,base,light,dark);}}
function grass10(x,y,h,t,i,c){const lean=Math.sin(t*1.7+i)*h*.16;line([[x,y],[x-1,y-h*.6],[x-3+lean,y-h]],c,1);line([[x+2,y],[x+3,y-h*.7],[x+5+lean,y-h*.95]],c,1);if(i%3===0)rect(x+5+lean,y-h,2,2,c);}
// V14 Zurich: warm masonry, terracotta roofs, riverfront and separate railway.
function zurichHouse(x,y,w,h,i,far=false){
 const walls=far?['#cbb99d','#d8c7ae','#bfae9b','#c7c6b8']:['#e6d1ab','#d9af85','#f0dfbf','#cc9a80','#e4c1a1','#c8c9b6'];
 const roofs=far?['#a07c66','#a88b78','#8e8580']:['#a65b3f','#b16b48','#855646','#765c53','#747b7a'];
 const c=walls[Math.floor(rand(i+77)*walls.length)],roof=roofs[Math.floor(rand(i+99)*roofs.length)];
 const rh=Math.max(5,Math.round(6+rand(i+18)*h*.29)),top=y-h,side=Math.max(3,Math.round(w*.18)),face=w-side;
 rect(x,top,w,h,c);rect(x+face,top,side,h,shadeHex(c,.78));rect(x,top,1,h,shadeHex(c,1.08));
 const hip=rand(i+32)>.35,peak=x+w*(hip?.43:.5);
 poly([[x-2,top],[peak-(hip?w*.20:0),top-rh],[peak+(hip?w*.21:0),top-rh],[x+w+2,top]],roof);
 poly([[peak+(hip?w*.21:0),top-rh],[x+w+2,top],[x+face,top]],shadeHex(roof,.69));
 // tile courses, eaves, dormers and chimney pots
 for(let r=2;r<rh;r+=3){let q=r/rh,xx=peak-w*(hip?.20:0)-(w*.5-w*(hip?.20:0))*q,ww=Math.max(2,w*(hip?.4:0)+(w-w*(hip?.4:0))*q);rect(xx,top-rh+r,ww,1,shadeHex(roof,.83));if(!far)for(let j=3;j<ww-2;j+=5)rect(xx+j+(r%2),top-rh+r-1,2,1,shadeHex(roof,1.14));}
 if(v16Scene.kind==='snow'){line([[x-2,top],[peak-(hip?w*.20:0),top-rh],[peak+(hip?w*.21:0),top-rh],[x+w+2,top]],'#e1e9e9',2);}rect(x-1,top,w+2,2,shadeHex(roof,.70));rect(x,top+2,face,1,shadeHex(c,1.1));
 if(!far&&w>19){const cx=x+w*.64;rect(cx,top-rh-3,3,8,'#995f48');rect(cx-1,top-rh-4,5,1,'#663f36');if(rh>10){const dx=x+w*.28,dy=top-rh*.48;rect(dx,dy-3,5,5,shadeHex(c,.9));poly([[dx-1,dy-3],[dx+2,dy-6],[dx+6,dy-3]],shadeHex(roof,.7));rect(dx+1,dy-2,3,3,'#46505a');}}
 const gap=far?6:7,wy=far?4:5;for(let yy=top+6;yy<y-6;yy+=far?8:9){
  if(!far)rect(x+1,yy-3,face-1,1,shadeHex(c,.93));
  for(let xx=x+3;xx<x+face-3;xx+=gap){const glass=v16Scene.night>.5&&rand(i*43+xx-x+yy-top)>.38?'#ffdf8b':'#4b5256';rect(xx-1,yy-1,5,wy+2,shadeHex(c,.78));rect(xx,yy,3,wy,glass);rect(xx,yy,1,wy,'#9a9c8e');rect(xx+1,yy+1,2,1,'#b5b5aa');rect(xx-1,yy+wy,5,1,shadeHex(c,1.1));if(!far&&i%3===1){rect(xx-2,yy,1,wy,'#687d65');rect(xx+3,yy,1,wy,'#687d65');}}
 }
 if(!far){rect(x+face*.35,y-10,5,10,'#65574c');rect(x+face*.35+1,y-9,3,5,'#47413a');rect(x,y-2,w,2,shadeHex(c,.77));if(i%5===0){rect(x+1,y-12,face-2,3,'#8c4d3e');for(let j=2;j<face-2;j+=4)rect(x+j,y-12,2,3,'#e2d0b5');}}
}
function church13(x,y,type,s){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);
 const stone='#d9c6a1',shadow='#a18c72',light='#f0e0bc',roof='#775d51',green='#648d77',glass='#515b59';
 const arch=(x,y,w,h)=>{rect(x-1,y+2,w+2,h-2,shadow);poly([[x,y+h],[x,y+3],[x+w/2,y],[x+w,y+3],[x+w,y+h]],glass);rect(x+w/2,y+3,1,h-3,'#9da298');rect(x-1,y+h,w+2,1,light);};
 const tower=(a,w,h)=>{rect(a,-h,w,h,stone);rect(a+w*.76,-h,w*.24,h,shadow);rect(a,-h,2,h,light);for(let j=6;j<h;j+=7){rect(a,-h+j,w*.76,1,'#c7b393');if(j%2===0)rect(a+w*.4,-h+j-2,1,2,'#c3ad8d');}for(let j=25;j<h-10;j+=19){arch(a+5,-h+j,5,9);if(w>22)arch(a+13,-h+j,5,9);}rect(a-1,-h+20,w+2,2,light);};
 const nave=(a,w,h)=>{rect(a,-h,w,h,stone);poly([[a-3,-h],[a+w*.22,-h-19],[a+w*.77,-h-19],[a+w+3,-h]],roof);for(let j=3;j<18;j+=4)rect(a+w*.22-j*.45,-h-19+j,w*.55+j*.9,1,'#a58167');for(let j=a+6;j<a+w-5;j+=13){arch(j,-h+8,5,h-12);rect(j-3,-h+3,2,h-3,light);}rect(a,-2,w,2,shadow);};
 if(type==='gross'){nave(-44,88,37);for(const a of [-33,12]){tower(a,23,86);arch(a+4,-82,6,15);arch(a+12,-82,6,15);rect(a-2,-88,27,4,light);rect(a-1,-91,25,3,shadow);poly([[a-1,-91],[a+1,-99],[a+5,-107],[a+8,-111],[a+15,-111],[a+20,-105],[a+23,-99],[a+24,-91]],'#777d79');poly([[a+9,-111],[a+15,-111],[a+20,-105],[a+24,-91],[a+14,-91]],'#555e60');rect(a+9,-115,5,4,'#66706f');rect(a+11,-119,1,5,'#524d47');rect(a+9,-117,5,1,'#524d47');}}
 if(type==='frau'){nave(-29,48,30);tower(5,16,72);rect(3,-75,20,3,light);poly([[3,-75],[13,-121],[23,-75]],green);poly([[13,-121],[13,-75],[23,-75]],'#456a5d');line([[13,-119],[8,-77]],'#98aa83');rect(13,-126,1,6,'#716a4f');pixelOval(13,-63,5,5,'#eee2c0');rect(13,-66,1,5,glass);rect(13,-63,3,1,glass);}
 if(type==='peter'){nave(-28,58,29);tower(-13,31,76);poly([[-15,-76],[-7,-90],[2,-97],[12,-90],[20,-76]],'#7c8765');rect(2,-102,1,6,'#726955');pixelOval(2,-59,13,13,shadow);pixelOval(2,-59,11,11,'#f4e7c3');for(let j=0;j<12;j++){let a=j*Math.PI/6;rect(2+Math.sin(a)*9,-59+Math.cos(a)*9,1,1,glass);}line([[2,-59],[2,-67]],glass,2);line([[2,-59],[9,-56]],glass,1);}
 ctx.restore();}
function prime13(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);poly([[-23,0],[-23,-105],[-11,-116],[17,-116],[26,-108],[26,0]],'#6b9490');poly([[9,-116],[26,-108],[26,0],[9,0]],'#4f7778');for(let yy=-105;yy<0;yy+=4){rect(-22,yy,47,1,'#527773');for(let xx=-19;xx<25;xx+=5)rect(xx,yy+1,3,2,rand(xx*7+yy)>.90?'#d6cc9d':'#94b0a8');}rect(-11,-116,2,116,'#b0c3b0');ctx.restore();}
function rail14Wheels(x,L){for(const k of [6,L-12]){rect(x+k,-5,9,4,'#454b4c');for(let j=0;j<2;j++){rect(x+k+j*5,-3,4,3,'#292f34');rect(x+k+1+j*5,-2,2,1,'#7f827e');}}}
function rail14Pantograph(x,y){rect(x-4,y,16,2,'#55595a');line([[x,y],[x+10,y-6],[x+4,y-11],[x+14,y-11]],'#44484b',1);rect(x+1,y-12,16,1,'#41474a');}
function dpz14(x,y,s){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);const blue='#21578c',deep='#18436e',cream='#e5e3d9',red='#d84b42',glass='#263e50';
 // Re 450: locomotive is a single deck, with ribbed dark blue sides, one red cab and roof vents.
 const L=47;poly([[0,-5],[0,-23],[4,-27],[39,-27],[47,-21],[47,-5]],blue);rect(4,-27,36,2,'#8a969b');rect(5,-25,31,4,'#455c70');for(let j=0;j<6;j++)rect(6+j*5,-25,3,3,'#adb6b5');rect(3,-20,37,14,deep);for(let j=0;j<6;j++)rect(4,-19+j*2,33,1,'#a7b8c1');poly([[38,-26],[43,-24],[47,-20],[47,-5],[39,-5]],red);poly([[39,-23],[43,-22],[46,-19],[46,-15],[39,-15]],glass);rect(40,-22,2,5,'#8eafb7');rect(42,-12,4,1,'#a93130');rect(44,-8,2,2,'#ffeab4');rect(0,-5,L,2,'#4d575e');rect(5,-8,5,2,'#d34b40');rect(7,-8,1,2,'#fff6e6');rect(12,-8,12,1,cream);rail14Wheels(0,L);rail14Pantograph(13,-27);
 // Actual DPZ formation: Re 450 plus AB, B and Bt. Middle cars use separate upper/lower rows.
 for(let j=0;j<3;j++){const a=-(j+1)*64,last=j===2,w=61;rect(a+w,-8,3,3,'#4d5455');poly([[a,-5],[a,-23],[a+3,-27],[a+w-3,-27],[a+w,-23],[a+w,-5]],cream);rect(a+3,-27,w-6,2,'#919da3');rect(a+1,-22,w-2,6,blue);rect(a+1,-14,w-2,9,blue);rect(a+1,-15,w-2,1,'#f3f0e6');rect(a+1,-5,w-2,2,'#4e5961');
  for(let k=0;k<7;k++){const xx=a+5+k*7;rect(xx,-22,5,5,v16Scene.night>.5?'#ffdf8b':glass);rect(xx,-22,5,1,'#a1b8c0');rect(xx,-13,5,5,v16Scene.night>.5?'#ffdf8b':glass);rect(xx,-13,5,1,'#7e9da9');if(k%3===0)rect(xx+3,-21,1,4,'#667f8b');}
  for(const q of [a+9,a+46]){rect(q,-17,6,12,red);rect(q+1,-16,2,5,glass);rect(q+4,-16,1,5,glass);rect(q+3,-16,1,10,'#96342e');rect(q,-6,6,1,'#d9946d');}
  if(j===0)rect(a+17,-24,19,1,'#d2a64b');if(last){rect(a,-24,6,19,red);poly([[a,-23],[a+5,-25],[a+5,-16],[a,-16]],glass);rect(a+1,-9,2,2,'#eb6e55');}
  rail14Wheels(a,w);
 }
 ctx.restore();}
function tram2000(x,y,s){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);const white='#f2eee1',blue='#167db5',dark='#263c48';
 // Classic Be 4/6: two bodies, articulated joint, tall glazed cab and blue skirt.
 for(let j=0;j<2;j++){const a=j*35,L=33;poly([[a,-3],[a,-17],[a+2,-20],[a+L-2,-20],[a+L,-17],[a+L,-3]],white);rect(a+2,-21,L-4,2,'#858d8b');rect(a+1,-18,L-2,1,'#66a7c1');rect(a+1,-8,L-2,5,blue);rect(a+1,-3,L-2,1,'#54646a');
  for(let k=0;k<3;k++){const xx=a+4+k*8;rect(xx,-16,6,7,v16Scene.night>.5?'#ffdf8b':dark);rect(xx,-16,5,1,'#80a6ac');rect(xx+1,-14,1,4,'#65848b');}
  const d=a+22;rect(d,-16,7,13,'#e8e6db');rect(d,-8,7,5,blue);for(let k=0;k<2;k++){rect(d+1+k*3,-15,2,6,dark);rect(d+1+k*3,-8,2,3,'#4b9ac2');}rect(d+3,-16,1,12,'#65777b');
  if(j===1){rect(a+27,-18,6,10,white);rect(a+28,-16,5,6,dark);rect(a+28,-19,5,2,'#e7b758');rect(a+30,-7,2,2,'#fff0c9');}else{rect(a,-16,3,7,dark);rect(a+1,-6,2,1,'#c65a45');}
  rect(a+10,-7,4,2,'#dfebe5');rect(a+15,-7,1,2,'#dfebe5');rail14Wheels(a,L);
 }rect(33,-18,2,15,'#626a68');rect(34,-17,1,13,'#323e43');rail14Pantograph(12,-21);ctx.restore();}
function urban10(ground,travel,t,p){
 const s=Math.max(.65,Math.min(1.6,H/350)),d=travel*.55,cycle=1100*s,water=ground+H*.10,quay=water-4*s,road=water+H*.085,railY=water+H*.21;
 // Soft atmospheric hill and terracotta roofscape, far layers move slowly.
 const hill=land10(ground-H*.09,travel*.10,H*.13,78,'#8ca77c');worldSlots(travel*.12,10,981,(x,i,wx)=>{pine(x,hill(wx),7+rand(i)*11,'#769568','#9db288');});
 const rear=land10(ground+H*.03,travel*.25,H*.025,29,'#b5bd9d');worldSlots(travel*.25,30*s,611,(x,i,wx)=>zurichHouse(x,rear(wx)+8*s,22*s,(16+rand(i+4)*17)*s,i,true));
 const start=Math.floor((d-200*s)/cycle),end=Math.ceil((d+W+200*s)/cycle);
 for(let i=start;i<=end;i++){const x=i*cycle-d;prime13(x+61*s,ground+H*.04,s*.70);}
 // opaque street mass; no gaps under houses
 rect(0,ground+H*.075,W,Math.max(1,quay-ground-H*.075),'#c6ac8c');
 worldSlots(d,35*s,33,(x,i)=>zurichHouse(x,quay,(22+rand(i)*8)*s,(20+rand(i+7)*18)*s,i));
 for(let i=start;i<=end;i++){const x=i*cycle-d;church13(x+184*s,quay,'peter',s*.85);church13(x+288*s,quay,'frau',s*.86);church13(x+440*s,quay,'gross',s*.89);}
 // Limmat, river reflections and stone embankment.
 for(let y=Math.max(0,Math.floor(water));y<H;y+=2)rect(0,y,W,2,blendHex('#64a7be','#337b9b',clamp((y-water)/(H*.35))));
 for(let k=0;k<4;k++)worldSlots(travel*(.32+k*.10),27+k*7,333+k*13,(x,i)=>{const yy=water+3+k*H*.035+rand(i+7)*H*.019;rect(x,yy,5+rand(i)*17,1,v16Scene.night>.55&&rand(i+3)>.69?'#ffd998':k%2?'#afd2d5':'#448da7');});
 rect(0,quay,W,4*s,'#a38d76');rect(0,quay,W,1,'#f3ddbb');worldSlots(d,13*s,301,(x)=>rect(x,quay+2*s,1,2*s,'#827566'));
 // A continuous horizontal waterfront road. The bridge spans an actual gap in the bank.
 const bridgeWidth=196*s;const roadD=d;for(let i=start;i<=end;i++){const base=i*cycle-roadD,ax=base+275*s,bx=ax+bridgeWidth;
  // Land banks end at stone abutments; same x endpoints and y road surface for bridge and street.
  const bank=(a,b)=>{if(b<=0||a>=W)return;rect(a,road-6*s,b-a,Math.max(1,railY-road+8*s),'#b5aa91');rect(a,road+4*s,b-a,4*s,'#a18c73');
   const lo=Math.max(a,0),hi=Math.min(b,W);for(let yy=road+9*s,j=0;yy<railY-6*s;yy+=6*s,j++){rect(lo,yy,hi-lo,1,'#a3947e');const step=13*s;for(let xx=a+(j%2)*step*.5+Math.max(0,Math.floor((lo-a)/step)-1)*step;xx<hi;xx+=step){if(xx>=lo){rect(xx,yy+1,1,4*s,'#a89a83');if(rand(xx+d+j)>.64)rect(xx+2,yy+2,4*s,1,'#c7b79d');}}}
  };
  bank(base,ax);bank(bx,base+cycle);
  // bridge arch piers and spandrel wall, actual water visible in the openings
  rect(ax-5*s,road-4*s,8*s,20*s,'#a28d75');rect(bx-3*s,road-4*s,8*s,20*s,'#a28d75');
  const step=bridgeWidth/4;
  for(let j=0;j<4;j++){const xx=ax+j*step;const h=16*s;poly([[xx,road+4*s],[xx+step,road+4*s],[xx+step,road+h],[xx+step-5*s,road+h],[xx+step-5*s,road+10*s],[xx+step-10*s,road+7*s],[xx+10*s,road+7*s],[xx+5*s,road+10*s],[xx+5*s,road+h],[xx,road+h]],'#a79277');rect(xx,road+5*s,3*s,13*s,'#8c7966');rect(xx+1*s,road+6*s,1,11*s,'#d1b797');}
  rect(ax,road+1*s,bridgeWidth,3*s,'#c9b397');rect(ax,road+4*s,bridgeWidth,1,'#87735f');
  // river traffic in the unobstructed upper water band
  const boatX=base+118*s+((t*5)%70)*s,boatY=water+H*.05;poly([[boatX-13*s,boatY],[boatX+15*s,boatY],[boatX+10*s,boatY+3*s],[boatX-9*s,boatY+3*s]],'#f0e5cd');rect(boatX-8*s,boatY-5*s,18*s,5*s,'#f6f1da');rect(boatX-6*s,boatY-4*s,13*s,2*s,'#41677a');rect(boatX-2*s,boatY-7*s,5*s,2*s,'#be5d46');
 }
 // Shared road coordinates: rail and tram base stay at exactly this y across bridge.
 rect(0,road-6*s,W,7*s,'#777875');rect(0,road-7*s,W,1,'#e9d6b9');rect(0,road+1*s,W,1,'#d8c5a6');rect(0,road-1*s,W,1,'#b9b7ab');
 worldSlots(roadD,13*s,99,(x)=>{rect(x,road+1*s,1,3*s,'#827665');rect(x,road+1*s,5*s,1,'#ead7b8');});
 // small lamps, stone railings and street details remain in world coordinates.
 worldSlots(roadD,67*s,554,(x,i)=>{rect(x,road-10*s,1,7*s,'#635f56');rect(x-2*s,road-11*s,5*s,2*s,v16Scene.night>.5?'#ffdf8b':'#c4b58c');if(v16Scene.night>.5){ctx.save();ctx.globalAlpha=.14;pixelOval(x,road-1*s,9*s,2*s,'#ffdf8b');if(v16Scene.wet>.4)rect(x-3*s,road-2*s,7*s,1,'#ffb85f');ctx.restore();}rect(x-1*s,road-12*s,3*s,1,'#665e50');});
 // Small road traffic, separate from the rail corridor; lights are emissive.
 const carRoad=road+H*.045;rect(0,carRoad-5*s,W,7*s,v16Scene.wet>.5?'#535f64':'#777976');worldSlots(roadD,23*s,579,(x)=>rect(x,carRoad-1*s,8*s,1,'#d7d1ad'));
 for(let j=0;j<3;j++){const period=W+180*s,x=((t*(12+j*2)+j*W*.38-roadD)%period+period)%period-60*s,c=['#a65c48','#819ca7','#ded5c2'][j];poly([[x,carRoad-2*s],[x+2*s,carRoad-6*s],[x+5*s,carRoad-8*s],[x+10*s,carRoad-8*s],[x+14*s,carRoad-4*s],[x+16*s,carRoad-4*s],[x+16*s,carRoad-1*s],[x,carRoad-1*s]],c);rect(x+6*s,carRoad-7*s,4*s,2*s,'#536f7c');rect(x+3*s,carRoad-2*s,3*s,2*s,'#333d43');rect(x+11*s,carRoad-2*s,3*s,2*s,'#333d43');if(v16Scene.night>.5){rect(x+15*s,carRoad-4*s,2*s,1,'#ffdf8b');rect(x,carRoad-4*s,1,1,'#c65045');if(v16Scene.wet>.5){ctx.save();ctx.globalAlpha=.3;rect(x+12*s,carRoad+1*s,11*s,1,'#ffdf8b');ctx.restore();}}}
 // wires and poles stand on the exact same route as the tram.
 worldSlots(roadD,125*s,82,(x)=>{rect(x,road-33*s,1,33*s,'#62645b');rect(x,road-32*s,10*s,1,'#62645b');});rect(0,road-32*s,W,1,'#62645b');
 const tramPeriod=W+160*s,tx=((W*.49+t*15-roadD)%tramPeriod+tramPeriod)%tramPeriod-55*s;tram2000(tx,road,s*.72);if(v16Scene.night>.5){rect(tx+50*s,road-7*s,3*s,2*s,'#ffdf8b');}
 // Foreground rail corridor has its own level; never intersects the bridge deck.
 rect(0,railY-5*s,W,7*s,'#b0a38c');rect(0,railY+2*s,W,Math.max(1,H-railY),'#778762');rect(0,railY-1*s,W,1,'#e0d8c6');rect(0,railY+2*s,W,1,'#5a5d55');worldSlots(travel*.82,7*s,616,(x,i)=>{rect(x,railY-4*s,2*s,1,i%2?'#8f8a7c':'#d0c5ae');});
 worldSlots(travel*.82,7*s,311,(x)=>{rect(x,railY,3*s,3*s,'#69675a');rect(x+1,railY+2*s,2*s,1,'#beb29a');});
 worldSlots(travel*.82,139*s,81,(x)=>{rect(x,railY-39*s,2*s,39*s,'#64685e');line([[x,railY-39*s],[x+17*s,railY-39*s],[x+17*s,railY-36*s]],'#64685e',1);rect(x-2*s,railY-2*s,6*s,2*s,'#8a877b');});rect(0,railY-39*s,W,1,'#6d746a');
 const trainPeriod=W+420*s,loco=((W*.80+t*20-travel*.82)%trainPeriod+trainPeriod)%trainPeriod-52*s;dpz14(loco,railY,s*.82);if(v16Scene.night>.5){rect(loco+3*s,railY-8*s,3*s,2*s,'#ffdf8b');}
 worldSlots(travel*1.07,28*s,223,(x,i)=>{const yy=railY+H*.10; if(yy>H+20)return;const h=(12+rand(i)*9)*s;tree10(x,yy,h,'mixed',t,i,'#526f41',2);});
}

function farmland13(ground,travel,t,p,mosaic){
 const unit=Math.max(.65,Math.min(1.4,H/350));
 // Four non-overlapping strips. Rows follow the same surface as the parcel boundary.
 for(let k=0;k<(mosaic?4:3);k++){const d=travel*(mosaic?[.13,.32,.68,1.08]:[.16,.51,1.0])[k], y=ground+H*(mosaic?[-.015,.075,.185,.32]:[.025,.19,.35])[k],amp=H*(mosaic?.055:.075)*(1-k*.13);
 const surface=land10(y,d,amp,21+k*19,p[k+1]);const band=H*(mosaic?[.088,.108,.133,.30]:[.17,.18,.40])[k];const step=(83+k*22)*unit;const first=Math.floor((d-20)/step),last=Math.ceil((d+W+20)/step);
 for(let i=first;i<=last;i++){const a=i*step+2,b=(i+1)*step-2;const color=['#b1a367','#8d9d5a','#a6b477','#bdb279','#728b59'][Math.floor(rand(i*17+k*9)*5)];const c=blendHex(color,p[k+1],.23+(3-k)*.14);const pts=[];for(let wx=a;wx<=b;wx+=3)pts.push([wx-d,surface(wx)+1]);pts.push([b-d,surface(b)+1]);for(let wx=b;wx>=a;wx-=3)pts.push([wx-d,surface(wx)+band]);pts.push([a-d,surface(a)+band]);poly(pts,c);
 for(let r=1;r<6;r++){const row=[];for(let wx=a+2;wx<=b-2;wx+=4)row.push([wx-d,surface(wx)+band*r/6]);line(row,shadeHex(color,.79+(r%2)*.10),1);if(k>=2)for(let wx=a+4;wx<b-3;wx+=7){const yy=surface(wx)+band*r/6;rect(wx-d,yy-1,2,1,shadeHex(color,1.15));}}
 const x=a-d+step*.48,wx=x+d,yy=surface(wx)+band*.72;if(k===2&&i%6===0)barn9(x,yy,.9*unit);if(!mosaic&&i%3===0){for(let j=0;j<3;j++){const cx=x+(j-1)*9*unit,cy=yy;rect(cx,cy-18*unit,1,18*unit,'#64533c');pixelOval(cx,cy-15*unit,2.5*unit,10*unit,'#3f6045');}}if(mosaic&&i%3!==0){for(let j=0;j<5;j++){const xx=a-d+j*5*unit;pixelOval(xx,surface(xx+d)+band*.78,4*unit,2*unit,'#456744');}}if(k===1&&i%7===2)windmill9(x,yy,.8*unit,t);if(mosaic&&i%3===1){for(let j=0;j<3;j++){let xx=x+j*8;tree10(xx,surface(xx+d)+band*.75,(19+rand(i+j)*12)*unit,'mixed',t,i+j,p[k+1],k);}}if(k===3&&mosaic&&i%5===2)v16Animal('cow',x,yy,unit*2,t*.65);
 }
 if(k===2&&!mosaic){const x=((t*12-d)%(W+120)+W+120)%(W+120)-50, yy=surface(x+d)+band*.72;rect(x-12,yy-8,25,7,'#a66d49');rect(x-6,yy-16,10,9,'#d4c5a7');rect(x-4,yy-14,6,5,'#79979b');pixelOval(x-7,yy-3,5,5,'#424d42');pixelOval(x+8,yy-2,3,3,'#424d42');rect(x-8,yy-4,3,3,'#a3a28b');}
 }
}

function water10(ground,travel,t,p){const y=ground-H*.04;if(y>H)return;for(let j=Math.max(0,Math.floor(y));j<H;j+=2){const f=clamp((j-y)/(H*.45));rect(0,j,W,2,blendHex(p[1],p[4],f));}for(let k=0;k<7;k++){const yy=y+H*(.014+k*.063);worldSlots(travel*(.22+k*.1),24+k*8,39+k*23,(x,i)=>{const dy=rand(i*7+k)*H*.035;const w=4+k*3+rand(i+4)*14;rect(x,yy+dy,w,1,shadeHex(p[Math.min(4,1+Math.floor(k/2))],1.22));if(i%4===0)rect(x+2,yy+dy-1,w*.4,1,'#b6d8dc');});}const period=W+220,ax=((W*.7-travel*.57)%period+period)%period-100,by=y+H*.12+Math.sin(t*1.2)*1.8;poly([[ax-19,by],[ax+22,by],[ax+15,by+6],[ax-13,by+6]],'#474d4e');line([[ax,by],[ax,by-39]],'#d7ddd4',1);poly([[ax+2,by-38],[ax+2,by-3],[ax+22,by-3]],'#e9e5d0');poly([[ax-2,by-27],[ax-2,by-3],[ax-18,by-3]],'#b7d2d4');line([[ax-22,by+7],[ax+27,by+7]],'#82b5c5');const dx=((W*.45+t*18-travel*.72)%period+period)%period-100,dy=y+H*.25+Math.sin(t*1.7)*7;ctx.save();ctx.translate(dx,dy);ctx.scale(.16,.16);dolphin13(0,0,t);ctx.restore();}
function renderGroundBiome(biome,ground,nearDrift,midDrift,t){const id=biome.id,kind=biomeStyle().plants,p=ART[id]||ART.enf;const travel=nearDrift,unit=Math.max(.65,Math.min(1.45,H/340));
 if(kind==='pine'){
  // The original V1/V6 forest composition, with the corrected continuous world coordinates.
  ridge(ground+H*.075,H*.23,213,'#91aaa4','#a4bcb3',null,travel*.14);
  ridge(ground+H*.16,H*.16,53,'#6f938a','#8ba99d',null,travel*.23);
  forest(ground+H*.025,42,'#315d55','#47776b',.75,travel*.55,t);forest(ground+H*.15,88,'#204a3e','#356b51',1.25,travel,t);forest(ground+H*.26,124,'#143b32','#285b46',1.65,travel*1.35,t);const ex=((W*.65+t*9-travel*1.35)%(W+200)+W+200)%(W+200)-100;groundedAnimal('elk',ex,ground+H*.40,unit*.68,t*.65);return;
 }
 if(kind==='urban'){urban10(ground,travel,t,p);return;}if(kind==='crop'||kind==='mosaic'){farmland13(ground,travel,t,p,kind==='mosaic');return;}if(kind==='sea'){water10(ground,travel,t,p);return;}
 if(kind==='ice'){ridge(ground+H*.13,H*.34,12,'#9bb4c4','#c3d4de','#eef3f3',travel*.12);ridge(ground+H*.20,H*.23,77,'#809eaf','#b0c9d5','#e7eff0',travel*.25);}
 if(kind==='desert'){const y=ground+H*.04;worldSlots(travel*.15,180,28,(x,i)=>{const w=65+rand(i)*52,h=H*(.10+rand(i+7)*.13);poly([[x-w,y],[x-w*.6,y-h*.45],[x-w*.35,y-h],[x+w*.38,y-h],[x+w*.65,y-h*.34],[x+w,y]],p[0]);poly([[x-w*.35,y-h],[x+w*.38,y-h],[x+w*.65,y-h*.34],[x+w*.2,y-h*.29]],p[1]);for(let j=1;j<5;j++)line([[x-w*.5,y-h+j*h*.16],[x+w*.4+j*2,y-h+j*h*.16]],'#bb967b',1);});}
 const forested=['jungle','larch','autumn','mixed'].includes(kind),sav=['sav','woodsav'].includes(kind),scrub=['dense','scrub'].includes(kind);const relief=kind==='wet'?.025:kind==='ice'?.065:kind==='desert'?.085:kind==='sav'?.027:kind==='woodsav'?.044:forested?.073:.06;
 for(let k=0;k<4;k++){const d=travel*[.19,.39,.73,1.14][k],y=ground+H*[-.015,.075,.175,.30][k],c=p[k+1],surf=land10(y,d,H*relief*(.65+k*.32),11+k*24,c),sc=unit*[.44,.68,1,1.24][k];
  flecks10(surf,d,c,45+k*17,k<2?15:10);
  if(forested){const spacing=(kind==='jungle'?12:kind==='larch'?13:17)*(.72+k*.20);worldSlots(d,spacing,67+k*23,(x,i,wx)=>{const typ=kind==='mixed'?(i%3===0?'pine':'mixed'):kind,h=(23+rand(i*3+29)*31)*sc*(kind==='jungle'?1.35:1);tree10(x,surf(wx)+1,h,typ,t,i+17, p[k+1],k);});}
  if(sav){worldSlots(d,(kind==='sav'?139:64)*(.7+k*.23),71+k*9,(x,i,wx)=>{if(rand(i+79)<.86)acacia10(x,surf(wx)+1,(26+rand(i+16)*29)*sc,t,i,kind==='sav'?'#68713f':'#51663f');});}
  if(scrub||sav||kind==='grass'||kind==='desert'){worldSlots(d,(kind==='dense'?9:kind==='scrub'?23:14)*(.72+k*.14),79+k*13,(x,i,wx)=>{const yy=surf(wx)+2;const j=rand(i*7+12);if(scrub){if(j>(kind==='dense'?.04:.5))for(let n=0;n<3;n++)crown10(x+(n-1)*5*sc,yy-(3+j*4)*sc,(5+j*3)*sc,(3+j*3)*sc,i*5+n,c,shadeHex(c,1.25),shadeHex(c,.70));}else if(kind==='desert'){if(j>.83&&k>0){rect(x,yy-16*sc,3*sc,16*sc,'#697c52');line([[x,yy-7*sc],[x-5*sc,yy-7*sc],[x-5*sc,yy-12*sc]],'#697c52',2*sc);}else if(j>.5)poly([[x-4,yy],[x,yy-3*sc],[x+5,yy]],shadeHex(c,.75));}else grass10(x,yy,(4+j*11)*sc,t,i,shadeHex(c,1.27));});}
  if(kind==='crop'||kind==='mosaic'){worldSlots(d,118,66+k*19,(x,i,wx)=>{let yy=surf(wx)+1;const field=['#b7a86a','#829657','#a7b56d','#c2b279'][Math.floor(rand(i+17)*4)];const fw=60+rand(i+21)*54;const depthBand=H*(.05+rand(i+9)*.02);const curve=4+rand(i+15)*6;const x0=x-30;const x1=x0+fw;poly([[x0,yy],[x1,yy],[x1+3,yy+depthBand],[x0-3,yy+depthBand]],blendHex(field,c,.26));for(let j=0;j<4;j++){const rowY=yy+depthBand*(j+1)/5;line([[x0,rowY+Math.sin((x0+d)*.01+j)*curve*.12],[x1,rowY+Math.sin((x1+d)*.01+j)*curve*.12]],shadeHex(c,.84),1);}if(i%5===0)barn9(x,yy,sc*.9);if(i%7===2)windmill9(x+28,surf(wx+28),sc,t);if(kind==='mosaic'&&i%2===0)tree10(x+42,surf(wx+42),28*sc,'mixed',t,i,p[k+1],k);});}
  if(kind==='wet'){const ry=H*(.038+k*.006);const bank=wx=>surf(wx)+H*.038+Math.sin(wx*.013+k*2)*H*.015;const upper=[],lower=[];for(let x=-8;x<=W+8;x+=3){const yy=bank(x+d),width=ry*(.6+.4*Math.sin((x+d)*.019+k)**2);upper.push([x,yy]);lower.unshift([x,yy+width]);}poly([...upper,...lower],'#50848d');line(upper,'#8cafac',1);worldSlots(d,21,65+k*9,(x,i,wx)=>{const yy=bank(wx);if(rand(i+17)>.25){for(let j=0;j<3;j++)grass10(x+j*2,yy+1,(6+rand(i+j)*5)*sc,t,i+j,shadeHex(c,1.32));}else rect(x,yy+ry*.4,7+rand(i)*6,1,'#a1c1c3');});}
  if(kind==='ice'){worldSlots(d,57,78+k*7,(x,i,wx)=>{const yy=surf(wx)+4,hh=4+rand(i+17)*10;poly([[x-25,yy+5],[x-16,yy-hh*.7],[x-7,yy-hh],[x+15,yy-hh*.8],[x+27,yy+4]],'#a8c7d6');poly([[x-25,yy+5],[x-16,yy-hh*.7],[x-7,yy-hh],[x+15,yy-hh*.8],[x+4,yy-2]],'#e2eef1');line([[x-8,yy+12],[x+10,yy+13],[x+16,yy+17],[x+27,yy+18]],'#789eb5');});}
  if(k===3&&(sav||scrub||kind==='grass'||kind==='desert')){worldSlots(d,23,195,(x,i,wx)=>{const yy=surf(wx)+H*(.04+rand(i+12)*.17);const f=rand(i*7);if(f>.58)grass10(x,yy,(4+f*7)*sc,t,i,shadeHex(c,1.20));else if(f<.24)poly([[x-4,yy],[x-2,yy-2],[x+3,yy-3],[x+6,yy]],shadeHex(c,.85));});}
  if(k===2){const period=W+240,ax=((W*.76+(t*(id==='sav'?34:14)-d)%period+period)%period)-120;const ay=surf(ax+d)+H*.045;const a=biomeStyle().animal;if(kind==='jungle'){flyingBird(ax,ay-H*.17,sc*.83,t,'parrot');}else if(kind==='wet'){for(let j=0;j<2;j++)flyingBird(ax-j*25,ay-H*.07-j*6,sc*.65,t+j*.5,'heron');}else if(kind==='crop'){rect(ax-10,ay-9,20,7,'#b16d46');rect(ax-4,ay-16,9,8,'#d0c4a0');rect(ax-2,ay-15,5,4,'#78969c');pixelOval(ax-7,ay-3,5,5,'#454b40');pixelOval(ax+8,ay-2,3,3,'#454b40');}else{ctx.save();ctx.globalAlpha=.95;groundedAnimal(a,ax,ay,sc*.80,t);if(['grass','woodsav','mosaic'].includes(kind)){groundedAnimal(a,ax-45,surf(ax-45+d)+H*.045,sc*.65,t+.4);}ctx.restore();}}
 }
}

// The camera travels right through fixed world coordinates. Near objects pass faster.
function landscape(t,pitch,wind){
 const style=biomeStyle(),[atop,alow]=skyColors(depth),f=1-ease(depth/3200),top=mix(atop,style.sky,f*.78),low=mix(alow,style.haze,f*.78),shift=pitch*H*.05;
 for(let y=0;y<H;y+=2)rect(0,y,W,2,rgb(mix(top,low,ease(y/H))));
 const sunFade=clamp(1-depth/17000);if(sunFade>0){ctx.save();ctx.globalAlpha=sunFade*.8;pixelOval(W*.84,H*.16,H*.048,H*.048,'#fff0bc');ctx.restore();}
 const starFade=ease((depth-6000)/6500);for(let i=0;i<140;i++){if(starFade<=0)break;ctx.globalAlpha=starFade*(.18+rand(i+9)*.72);rect(rand(i+300)*W,rand(i+210)*H*.86,i%13===0?2:1,1,'#dceaff');}ctx.globalAlpha=1;
 const ground=H*.57+depth/1350*H*.66+shift;
 // Atmospheric clouds are behind opaque ground, never in front of or on it.
 for(let band=0;band<4;band++){
  const a=[500,1800,4800,9800][band],fade=1-ease((Math.abs(depth-a)-500)/2100);if(fade<=0)continue;
  const yy=H*.27+(depth-a)*H/2300+shift,travel=flightDistance*(.34+band*.06),step=W*.38;
  const first=Math.floor((travel-W*.45)/step),last=Math.ceil((travel+W+W*.25)/step);
  for(let i=first;i<=last;i++){const seed=band*197+i*13,wx=i*step+rand(seed+19)*step*.62,x=wx-travel,w=W*(.14+rand(seed+28)*.20),y=yy+(rand(seed+88)-.5)*H*.15;
   if(y>ground-H*.18||x+w*1.3<0||x>W)continue;cloud(x,y,w,H*.065,seed,fade*.85);}
 }
 if(ground-H*.28<H){ctx.globalAlpha=1;renderGroundBiome(activeBiome,ground,flightDistance,flightDistance*.37,t);}
 if(depth>9000){const f=ease((depth-9000)/8500);ctx.globalAlpha=f*.6;for(let y=0;y<14;y++){let yy=H*.88+y*2;poly([[0,yy+H*.09],[W*.3,yy-H*.035],[W*.55,yy-H*.055],[W,yy+H*.07],[W,H],[0,H]],rgb(mix([90,151,217],[13,42,89],y/14)));}ctx.globalAlpha=1;}
}
let puffs=[],previousCloudDepth=0;
function cloudBurst(t,cx,cy,dt){
 if(reduce){previousCloudDepth=depth;return;}
 for(const a of [500,1800,4800,9800])if(previousCloudDepth<a&&depth>=a&&diveDuration){for(let j=0;j<24;j++){puffs.push({x:cx+W*.035+rand(j+91)*20,y:cy+(rand(j+46)-.5)*22,life:0,ttl:.65+rand(j+87)*.7,seed:j+a,vx:-W*(.10+rand(j+112)*.15),vy:(rand(j+15)-.4)*26});}}
 previousCloudDepth=depth;
 for(const p of puffs){p.life+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=p.life/p.ttl;if(f<1)cloud(p.x,p.y,12+24*f,6+9*f,p.seed,.38*Math.sin(Math.PI*f));}
 puffs=puffs.filter(p=>p.life<p.ttl);
}

// Side-on flight projection with independent roll, pitch and yaw.
function paint195(cx,cy,t,pitch,roll,yaw,force,profile,gold){
 const k=Math.min(W*.0032,H*.0057),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 const side=(.075+yaw*.30)*(1-profile),view=Math.sqrt(Math.max(.01,1-side*side));
 const project=(x,y,z)=>{const xx=x*cr-z*sr,zz=x*sr+z*cr,yy=y*cp-zz*sp,h=y*sp+zz*cp;return [cx+k*(yy*view-xx*side),cy+k*(-h+xx*.045*(1-profile))];};
 const tint=c=>{if(gold)c=palette195[c]||c;const s=v16Scene,w=(s.dusk*.23+s.dawn*.12)*s.warm;return rgb(mix(hexRGB(c),[255,178,104],w));};const shape=(p,c)=>poly(p.map(v=>project(...v)),tint(c)),edge=(p,c,w=1)=>line(p.map(v=>project(...v)),tint(c),w);
 const flex206=s=>2.6+Math.sin(t*2.1+s*.65)*.65+force*1.4;
 drawTrails206([-1,1].map(s=>project(s*101,-3,flex206(s))),t,roll,force);
 const wing=s=>{const flex=flex206(s);const tip=s*102;
 const leading=[[s*1,5,0],[s*25,4.5,.7],[s*68,2,flex*.5],[tip,-1,flex]],trailing=[[s*101,-3,flex],[s*68,-4.2,flex*.5],[s*25,-6,.7],[s*1,-6,0]];
 shape([...leading,...trailing],'#d3dfe4');shape([[s*1,-1,.15],[s*25,-1,.8],[s*68,-.6,flex*.5],[tip,-1,flex],...trailing],'#91a7b8');edge(leading,'#fafdf5');edge([[s*24,-5.9,.7],[s*68,-4.1,flex*.5],[s*98,-3,flex]],'#6e899d');shape([[s*96,.1,flex],[tip,-1,flex],[s*101,-3,flex],[s*96,-2.7,flex]],'#d38257');};
 // V20.6.4: preserve side planform, round the cockpit cross-section and rotate its visible glass.
 // Shared body-axis roll is used by every surface, including the canopy.
 // Camera-facing direction is the exact normal of the two screen-projection rows,
 // including pitch, yaw and the original small vertical perspective shear.
 const tilt=.045*(1-profile);
 const camera=(x,y,z)=>{const xx=x*cr-z*sr,zz=x*sr+z*cr,yy=y*cp-zz*sp,h=y*sp+zz*cp;return xx*view+yy*side+h*view*tilt;};
 const mixColor=(a,b,f)=>{const aa=hexRGB(gold?(palette195[a]||a):a),bb=hexRGB(gold?(palette195[b]||b):b),s=v16Scene,w=(s.dusk*.23+s.dawn*.12)*s.warm;return rgb(mix(mix(aa,bb,f),[255,178,104],w));};
 const signed=p=>{const q=p.map(v=>project(...v));let a=0;for(let i=0;i<q.length;i++){const j=(i+1)%q.length;a+=(q[i][0]-cx)*(q[j][1]-cy)-(q[j][0]-cx)*(q[i][1]-cy);}return a;};
 // The T-tail keeps its original outline, with independently lit upper/lower faces.
 const tailHalf=s=>{const end=s<0?-37:-36;const plan=[[0,-33],[s*12,-32],[s*13,end],[0,-38]];
  const upper=plan.map(([x,y])=>[x,y,12.16]),lower=plan.map(([x,y])=>[x,y,11.73]);
  const topFacing=camera(0,0,1)>0,lit=Math.max(0,Math.min(1,.5+camera(0,0,1)*3));
  // Thin perimeter gives the shaded underside its own silhouette against the fin.
  shape(topFacing?lower:upper,'#6e899d');
  for(let i=0;i<4;i++){const j=(i+1)%4;shape([upper[i],upper[j],lower[j],lower[i]],'#91a7b8');}
  poly((topFacing?upper:lower).map(v=>project(...v)),mixColor('#6e899d','#f1f4ed',lit));
  edge([upper[0],upper[1]],topFacing?'#ffffff':'#d3dfe4');
  if(!topFacing)edge([lower[1],lower[2],lower[3]],'#6e899d');
 };
 wing(-1);
 tailHalf(-1);
 shape([[0,-27,1],[0,-34,12],[0,-40,13],[0,-38,1]],'#dbe5e9');shape([[0,-34,12],[0,-40,13],[0,-38,2],[0,-35,2]],'#9bafbe');window.W20?.decal(ctx,project);
 tailHalf(1);
 // V20.6.10: original V20.6 side profile and material bands, on a closed shell.
 const cachedMesh=paint195.mesh||(paint195.mesh=(()=>{
 const top=[[-39,1],[-26,1.7],[-10,3.3],[8,4],[18,5],[27,4],[34,1]];
 const bottom=[[-39,1],[-28,.1],[-9,-1.7],[8,-3.3],[22,-3.4],[31,-2],[34,1]];
 const seam=[[-39,1],[-10,.5],[10,-.6],[26,-.4],[34,1]];
 const widths=[[-39,0],[-28,.42],[-10,1.25],[8,2.8],[11,3.3],[15,4.1],[18,4.5],[23,4.3],[27,3.5],[29,2.7],[31,1.8],[34,0]];
 const glassTop=[[11,4],[17,7],[23,7.1],[29,4.2]],glassBase=[[11,4],[13,2.7],[29,2.6]];
 // The highlight is the ORIGINAL side-view reflection polygon, wrapped across both sides.
 const highlightLo=[[15,4.6],[20,5.2],[25,5.9]],highlightHi=[[15,4.6],[18,6.3],[23,6.6],[25,5.9]];
 const interp=(p,y)=>{if(y<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(y<=p[i][0])return p[i-1][1]+(p[i][1]-p[i-1][1])*(y-p[i-1][0])/(p[i][0]-p[i-1][0]);return p[p.length-1][1];};
 const trim=[[-23,1],[-4,1],[10,.5]];
 const stations=[...new Set([...top,...bottom,...seam,...widths,...glassTop,...glassBase,...highlightLo,...highlightHi,...trim].map(p=>p[0]))].sort((a,b)=>a-b);
 const roof=stations.map(y=>[y,Math.max(interp(top,y),y>=11&&y<=29?interp(glassTop,y):-Infinity)]);
 const materials=['paint','boomTrim','paint','rim','glass','reflection','glass','crown'];
 const counts=[2,1,2,1,2,2,2,1],halfN=counts.reduce((a,b)=>a+b,0),lowerN=12,N=halfN*2+lowerN;
 const material=[];for(let i=0;i<counts.length;i++)for(let j=0;j<counts[i];j++)material.push(materials[i]);
 material.push(...material.slice().reverse());for(let j=0;j<lowerN;j++)material.push('belly');
 const rings=stations.map(y=>{
  const mid=interp(seam,y),hi=interp(roof,y),lo=interp(bottom,y),rx=interp(widths,y),yy=Math.max(11,Math.min(29,y));
  const angle=z=>Math.asin(Math.max(0,Math.min(1,(z-mid)/Math.max(.001,hi-mid))));
  const a=angle(interp(glassBase,yy)),rim=Math.max(0,a-.045),l=Math.max(a,angle(interp(highlightLo,Math.max(15,Math.min(25,y))))),h=Math.max(l,angle(interp(highlightHi,Math.max(15,Math.min(25,y)))));
  const trimZ=interp(trim,y),trimLo=Math.min(rim,angle(trimZ-.11)),trimHi=Math.min(rim,angle(trimZ+.11));
  const cuts=[0,trimLo,trimHi,rim,a,l,h,Math.max(h,Math.PI/2-.12),Math.PI/2];
  const angles=[];for(let i=0;i<counts.length;i++)for(let j=0;j<counts[i];j++)angles.push(cuts[i]+(cuts[i+1]-cuts[i])*j/counts[i]);
  const all=[...angles,...[Math.PI/2,...angles.slice(1).reverse().map(a=>Math.PI-a)]];
  for(let j=0;j<lowerN;j++)all.push(Math.PI+Math.PI*j/lowerN);
  return all.map(th=>{const q=Math.sin(th);return [rx*Math.cos(th),y,mid+q*(q>=0?hi-mid:mid-lo)];});
 });
 const normal=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]);return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];};
 const geometry=[];
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++){
  const m=(j+1)%N,a=rings[i][j],b=rings[i+1][j],c=rings[i+1][m],d=rings[i][m];
  const isCanopy=stations[i]>=11&&stations[i+1]<=29,isReflection=stations[i]>=15&&stations[i+1]<=25,isTrim=stations[i]>=-23&&stations[i+1]<=10;
  const mat=material[j];
  const style=mat==='belly'?'belly':mat==='boomTrim'&&isTrim?'boomTrim':isCanopy&&mat==='rim'?'rim':isCanopy&&mat==='reflection'&&isReflection?'reflection':isCanopy&&['glass','reflection','crown'].includes(mat)?'glass':mat==='crown'?'crown':'paint';
  for(const pts of [[a,b,c],[a,c,d]]){
   const n=normal(...pts),len=Math.hypot(...n);if(len<1e-7)continue;
   geometry.push({pts,n:n.map(v=>v/len),style});
  }
 }
 return geometry;
 })());
 // Quantized original-palette lighting and static geometry: no mesh reconstruction per frame.
 const styleTable={belly:['#91a7b8','#a4b8c4',.52,.48],boomTrim:['#566f85','#708ca1',.15,.35],rim:['#566f85','#708ca1',0,1],reflection:['#708ca1','#8ab7cf',.5,.5],glass:['#274761','#43647c',0,.35],crown:['#e8edea','#fffdf6',.55,.45],paint:['#d3dfe4','#e8edea',.60,.40]};
 const shadeTable={};for(const [style,[a,b,base,gain]] of Object.entries(styleTable))shadeTable[style]=Array.from({length:17},(_,i)=>mixColor(a,b,base+gain*i/16));
 const faces=Airframe2067.forwardMesh(cachedMesh,roll).filter(f=>camera(...f.n)>-1e-8).map(f=>{
  const [x,y,z]=f.n,xx=x*cr-z*sr,zz=x*sr+z*cr,yy=y*cp-zz*sp,h=y*sp+zz*cp;
  const lit=Math.max(0,Math.min(16,Math.round(8+8*(h*.94+xx*.23+yy*.08))));
  return {pts:f.pts,shade:shadeTable[f.style][lit]};
 });
 Airframe2067.draw(ctx,faces,project,camera,v16Shade);
 // The longitudinal trim line of the original tail boom lies on the visible shell.
 // Keep it on the material boundary rather than drawing through the body.
 wing(1);
}
// Ambient airflow, flowing from the nose towards the tail; no directional arrows.
let airflow206=0,airflowLast206=0;