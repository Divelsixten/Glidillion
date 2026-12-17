/* Ambient aircraft mesh toolkit. Uses the original LAK-12 Airframe2067 Z-buffer.
   Model coordinates: +x forward, +y toward viewer, +z up. Fixed orthographic side camera.
   Meshes and rasterized static poses are cached; moving details use the same coordinates. */
const Aircraft040=(()=>{
 const models=new Map(), cache=new Map();
 const normal=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);return l>1e-8?n.map(x=>x/l):null};
 const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
 function builder(){const faces=[];
  function tri(a,b,c,mat,hint){let n=normal(a,b,c);if(!n)return;if(hint&&n.reduce((s,x,i)=>s+x*hint[i],0)<0){[b,c]=[c,b];n=n.map(x=>-x)}faces.push({pts:[a,b,c],n,mat});}
  function quad(a,b,c,d,mat,hint){tri(a,b,c,mat,hint);tri(a,c,d,mat,hint)}
  function polygon(pts,mat,hint){for(let i=1;i<pts.length-1;i++)tri(pts[0],pts[i],pts[i+1],mat,hint)}
  // Stations: [x,roof,belly,halfWidth]. Squared cargo cross section or round nacelle.
  function tube(stations,mat,{span=0,power=1,segments=36}={}){const rings=stations.map(([x,top,bottom,w])=>Array.from({length:segments},(_,i)=>{let a=i*2*Math.PI/segments,co=Math.cos(a),si=Math.sin(a);return [x,span+w*Math.sign(co)*Math.abs(co)**power,(top+bottom)/2+(top-bottom)/2*Math.sign(si)*Math.abs(si)**power]}));
   for(let i=0;i<rings.length-1;i++)for(let j=0;j<segments;j++){let k=(j+1)%segments,a=rings[i][j],b=rings[i+1][j],c=rings[i+1][k],d=rings[i][k],th=(j+.5)*Math.PI*2/segments;quad(a,b,c,d,mat,[0,Math.cos(th),Math.sin(th)])}
   for(const [i,s] of [[0,-1],[rings.length-1,1]])polygon(rings[i],mat,[s,0,0]);
  }
  // Closed airfoil volume between span stations [span,leadingX,trailingX,z,thickness].
  function wing(stations,mat){const rings=stations.map(([y,le,te,z,h])=>[[le,y,z],[le+(te-le)*.20,y,z+h],[le+(te-le)*.58,y,z+h*.55],[te,y,z],[le+(te-le)*.55,y,z-h*.45],[le+(te-le)*.20,y,z-h*.7]]);for(let i=0;i<rings.length-1;i++)for(let j=0;j<6;j++){let k=(j+1)%6;quad(rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k],mat,[j===0||j===5?1:j===2||j===3?-1:0,0,j<3?1:-1])}for(const i of [0,rings.length-1])polygon(rings[i],mat,[0,i===0?-Math.sign(stations[1][0]-stations[0][0]):Math.sign(stations.at(-1)[0]-stations.at(-2)[0]),0]);}
  function fin(outline,mat,w=.6){for(const s of [-1,1])polygon(outline.map(([x,z])=>[x,s*w,z]),mat,[0,s,0]);for(let i=0;i<outline.length;i++){const [x,z]=outline[i],[xx,zz]=outline[(i+1)%outline.length];quad([x,-w,z],[xx,-w,zz],[xx,w,zz],[x,w,z],mat,[zz-z,0,x-xx])}}
  return {faces,tri,quad,polygon,tube,wing,fin};
 }
 function register(id,definition){if(models.has(id))throw Error('duplicate aircraft '+id);models.set(id,definition);}
 const materials={paint:['#54616a','#c5cdcf'],wing:['#485761','#b4c0c3'],radome:['#505c62','#a5b1b4'],glass:['#102334','#4b728b'],glassLight:['#365a70','#98b6c6'],trim:['#35464e','#87969b'],door:['#15232c','#3c535e'],hub:['#6c7779','#d1d5ce'],tire:['#27343b','#52616a'],panel:['#66767d','#a5b0b3'],white:['#8f9ca1','#e7e9e3']};
 function shade(mat,n){const [lo,hi]=materials[mat]||materials.paint;let v=Math.max(0,Math.min(1,.45+.44*n[2]+.17*n[1]+.11*n[0]));return mix(lo,hi,Math.round(v*24)/24)}
 function c130(door){const b=builder();
  // Short-body Hercules. Rounded blunt nose, nearly constant cargo barrel, upswept ramp.
  const stations=[[-74,4,3,.3],[-71,7,1,2],[-65,9,-1,4.8],[-59,10,-3,6.8],[-52,10.8,-6,8.8],[-44,11,-9,10.1],[-36,11,-11.3,10.9],[-26,11,-11.8,11.2],[25,11,-11.8,11.2],[39,11,-11,10.8],[48,10.7,-10,10],[55,9.6,-9,9],[61,8.0,-8.4,8.0],[66,6.1,-7.2,6.8],[70,4.3,-5.7,5.2],[73,1.7,-3.8,3.0],[74,-.3,-1.8,.15]];
  b.tube(stations,'paint',{power:.82,segments:48});
  // Tailplane, fin and rudder: no projected planform in a true side view.
  b.fin([[-65,6],[-69,18],[-69,35],[-67,40],[-56,40],[-52,36],[-32,10]],'paint',.65);
  b.fin([[-68,15],[-69,35],[-67,39],[-66,39],[-65,17]],'panel',.69);
  for(const s of [-1,1]){
   b.wing([[0,-40,-73,6,1.5],[s*19,-47,-75,6,1.1],[s*32,-60,-77,7,.6]],'wing');
   b.wing([[0,25,-22,10,2.3],[s*25,24,-19,10,2],[s*52,20,-13,11.2,1.5],[s*84,13,-7,12.6,.85],[s*101,8,-3,13,.35]],'wing');
   // Main gear sponsons (gear retracted).
   b.tube([[-34,-7,-10,0.4],[-28,-5.6,-12,1.6],[-19,-5,-14,2.6],[4,-5,-14,2.6],[14,-6,-12.8,1.8],[21,-8,-10,.2]],'paint',{span:s*9.5,power:.85,segments:24});
   for(const e of [{x:18,y:24,z:10},{x:8,y:55,z:11.8}]){let {x,y,z}=e;y*=s;
    b.tube([[x-15,z+.5,z-.8,.3],[x-12,z+2.2,z-2.1,2.2],[x-6,z+3.4,z-3.4,3.4],[x+5,z+3.5,z-3.7,3.7],[x+10,z+2.9,z-3.1,3.1],[x+12,z+1.7,z-1.8,1.7]],'paint',{span:y,segments:32});
    b.tube([[x+9,z+1.6,z-3.6,1.8],[x+11,z+1.3,z-3.4,1.7],[x+12,z+.6,z-2.7,1.1]],'trim',{span:y,segments:20});
    b.tube([[x+12,z+1.5,z-1.5,1.5],[x+14,z+1.2,z-1.2,1.2],[x+15,z+.1,z-.1,.1]],'hub',{span:y,segments:20});
   }
  }
  // Material patches follow the actual fuselage cross section rather than floating over it.
  function surface(x,z,s=1,offset=.14){let i=1;while(i<stations.length-1&&stations[i][0]<x)i++;let a=stations[i-1],d=stations[i],u=(x-a[0])/(d[0]-a[0]),[top,bot,w]=a.slice(1).map((v,j)=>v+(d[j+1]-v)*u),q=Math.min(.998,Math.abs((z-(top+bot)/2)/((top-bot)/2))),p=.82,y=w*Math.max(0,1-q**(2/p))**(p/2);return [x,s*(y+offset),z]}
  function patch(outline,mat,s=1,offset=.15){
   // Subdivide patches in surface coordinates so the panel follows the curved shell.
   const mid=(a,c)=>a.map((x,i)=>(x+c[i])/2);
   function tile(a,c,d,n){if(!n){b.tri(...[a,c,d].map(([x,z])=>surface(x,z,s,offset)),mat,[0,s,0]);return}const ac=mid(a,c),cd=mid(c,d),da=mid(d,a);tile(a,ac,da,n-1);tile(ac,c,cd,n-1);tile(da,cd,d,n-1);tile(ac,cd,da,n-1)}
   for(let i=1;i<outline.length-1;i++)tile(outline[0],outline[i],outline[i+1],Math.max(1,Math.min(4,Math.ceil(Math.log2(Math.max(...outline.map(a=>Math.hypot(a[0]-outline[0][0],a[1]-outline[0][1])))/1.5)))));
  }
  // Window bands, frames, radome seam and paratroop door, both sides.
  for(const s of [-1,1]){
   for(const v of [[[43,4.2],[43,8.0],[50,8.0],[52,4.2]],[[53,4.2],[51,8.0],[56.8,7.7],[59.4,4.2]],[[60.4,4.2],[58,7.5],[62.8,6.3],[65.4,4.2]]]){patch(v,'trim',s,.24);const cx=v.reduce((a,p)=>a+p[0],0)/4,cz=v.reduce((a,p)=>a+p[1],0)/4;patch(v.map(([x,z])=>[cx+(x-cx)*.82,cz+(z-cz)*.76]),'glass',s,.48);}
   // Reflections follow the upper edge of cockpit windows.
   patch([[44,7.2],[49.4,7.2],[49.8,6.7],[44,6.7]],'glassLight',s,.6);
   for(const x of [-29,-10,9,28]){patch([[x-.3,1.9],[x-.3,4.5],[x+2.9,4.5],[x+2.9,1.9]],'trim',s,.24);patch([[x+.2,2.3],[x+.2,4.1],[x+2.4,4.1],[x+2.4,2.3]],'glass',s,.4);}
   // Paratroop exit centre = (-43,-1); same location as simulation anchor.
   patch([[-47,-6],[-47,4],[-39,4],[-39,-6]],'trim',s,.25);patch([[-46.5,-5.5],[-46.5,3.5],[-39.5,3.5],[-39.5,-5.5]],door?'door':'panel',s,.46);
   if(!door)patch([[-44,1.4],[-44,3],[-42.2,3],[-42.2,1.4]],'glass',s,.62);
   patch([[36,-8],[36,2],[41,2],[41,-8]],'panel',s,.25);patch([[37,-7.5],[37,1.5],[40.5,1.5],[40.5,-7.5]],'paint',s,.46);
   for(const x of [-34,19,42])patch([[x,-9],[x,0],[x+.28,0],[x+.28,-9]],'panel',s,.28);
   // Tail loading ramp seam follows the rising lower surface.
   patch([[-65,1.2],[-51,-3.2],[-43,-7.2],[-43,-7.7],[-51,-3.7],[-65,.7]],'trim',s,.24);
  }
  return b.faces;
 }
 register('c130',{mesh:c130,props:[{x:32,z:10,r:10.9},{x:22,z:11.8,r:10.9}],door:[-43,1],exhaust:[[-1,-10],[-11,-11.8]]});
 function staticLayer(id,door){let key=id+':'+Number(door);if(cache.has(key))return cache.get(key);const model=models.get(id),canvas=document.createElement('canvas');canvas.width=320;canvas.height=220;const c=canvas.getContext('2d');const faces=model.mesh(door).filter(f=>f.n[1]>1e-7).map(f=>({pts:f.pts,shade:shade(f.mat,f.n)}));Airframe2067.draw(c,faces,(x,y,z)=>[160+x,110-z],(x,y,z)=>y,s=>s);cache.set(key,canvas);return canvas;}
 function draw(c,id,t,opt={}){const model=models.get(id);if(!model)return null;c.save();c.imageSmoothingEnabled=false;c.drawImage(staticLayer(id,!!opt.door),-160,-110);for(const [i,p] of model.props.entries()){let {x,z,r}=p;const y=-z;c.save();c.globalAlpha*=.25;c.fillStyle='#c7d9dc';c.fillRect(x-.65,y-r,1.3,r*2);c.restore();const phase=t*30+i*.9;for(let j=0;j<2;j++){const v=Math.cos(phase+j*Math.PI/2)*r;c.save();c.globalAlpha*=.65;c.fillStyle=j?'#b5c6ca':'#526570';c.fillRect(Math.round(x-.5),Math.round(y-Math.abs(v)),1,Math.max(1,Math.round(Math.abs(v)*2)));c.restore();}c.fillStyle='#c3c9c4';c.fillRect(Math.round(x-1),Math.round(y-1),3,2);}c.restore();return model.exhaust.map(p=>p.slice());}
 return {has:id=>models.has(id),draw,register,builder,anchor:id=>models.get(id)?.door,version:'0.4.0'};
})();
