/* V17.3: concept-derived, native-resolution scenery planes. No independent tree placement. */
const RF=(()=>{
 const assets={},lights=new Map();let failed=false;
 const names=['panorama','ridge','understory'];
 const ready=Promise.all(names.map(name=>new Promise(resolve=>{const im=new Image();assets[name]=im;im.onload=()=>resolve(true);im.onerror=()=>{failed=true;resolve(false)};im.src='assets/rf-'+name+'.png?v=17.3';}))).then(v=>v.every(Boolean));
 function mod(x,n){return ((x%n)+n)%n;}
 function image(name){const im=assets[name];if(!im.complete||!im.naturalWidth)return null;
  const s=v16Scene,day=Math.round((1-s.night)*12)/12,cover=Math.round((s.cover||0)*8)/8,warm=Math.round(((s.dusk||0)+(s.dawn||0))*(s.warm||0)*5)/5;
  const key=[day,cover,warm].join('|'),old=lights.get(name);if(old&&old.key===key)return old.c;
  const c=old?.c||document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d');g.drawImage(im,0,0);const data=g.getImageData(0,0,c.width,c.height),a=data.data;
  // Concept was painted in overcast lighting. Rebalance rather than darken it a second time.
  const m=[.33+day*(.91-cover*.19)+warm*.18,.43+day*(.81-cover*.17)+warm*.035,.62+day*(.49-cover*.10)-warm*.08],off=[2+day*3,4+day*4,8+day*3];
  for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;for(let j=0;j<3;j++)a[i+j]=Math.max(0,Math.min(255,a[i+j]*m[j]+off[j]));}g.putImageData(data,0,0);lights.set(name,{key,c});return c;}
 function paint(im,sx,sw,x,y,scale,flip=false){if(!im)return;const width=Math.round(sw*scale),height=Math.round(im.height*scale),xx=Math.round(x),yy=Math.round(y);if(xx+width<0||xx>W||yy>H||yy+height<0)return;ctx.save();ctx.imageSmoothingEnabled=false;if(flip){ctx.translate(xx+width,yy);ctx.scale(-1,1);ctx.drawImage(im,sx,0,sw,im.height,0,0,width,height);}else ctx.drawImage(im,sx,0,sw,im.height,xx,yy,width,height);ctx.restore();}
 function tiled(im,travel,y,scale){if(!im)return;const w=Math.round(im.width*scale),first=Math.floor(travel/w);for(let i=first-1;i<=Math.ceil((travel+W)/w);i++)paint(im,0,im.width,i*w-travel,y,scale,false);}
 // Periodic artwork was composited with forest-only overlaps. The waterfall appears once
 // per 2,274-pixel cycle; there are no mirrored pairs or independent tree placements.
 const period=2274,sections=[{w:period,flip:false,fall:true}];
 function visible(travel,scale,fn){const w=Math.round(period*scale),first=Math.floor(travel/w);for(let i=first-1;i<=Math.ceil((travel+W)/w);i++){const x=i*w-travel;if(x+w>=-5&&x<=W+5)fn(sections[0],x,i);}}
 // Water remains part of the scenery plate. Only its moving highlights are painted over it.
 // Pixel positions refer to the approved artwork, not arbitrary screen-space slots.
 const outline=[[623,222],[657,221],[650,243],[646,275],[645,316],[649,345],[657,355],[611,355],[607,347],[610,316],[613,283],[617,250]];
 function water(x,y,s,p,t,seed){const X=a=>Math.round(x+(p.flip?p.w-a:a)*s),Y=a=>Math.round(y+a*s);if(X(632)<-60||X(632)>W+60||Y(222)>H||Y(355)<0)return;
  ctx.save();ctx.beginPath();outline.forEach(([a,b],i)=>i?ctx.lineTo(X(a),Y(b)):ctx.moveTo(X(a),Y(b)));ctx.closePath();ctx.clip();
  for(let j=0;j<42;j++){const f=mod(t*(.55+rand(j+seed*3)*.52)+j*.137,1),yy=223+f*132,xx=631+(rand(j*7+91)-.5)*30+(1-f)*8,hh=4+rand(j+77)*15;ctx.globalAlpha=(.12+rand(j+43)*.37)*Math.sin(Math.PI*f);rect(X(xx),Y(yy),Math.max(1,s*(j%7===0?2:1)),Math.max(1,hh*s),j%3===0?'#e6f8f4':'#9bd2df');}ctx.restore();
  // Fine spray and expanding ripples stay inside the basin, leaving the banks untouched.
  ctx.save();for(let j=0;j<27;j++){const f=mod(t*.53+j/27,1),xx=632+(rand(j*17+seed)-.5)*(24+f*39),yy=353-f*12+Math.sin(j*2)*2;ctx.globalAlpha=.28*(1-f)*Math.sin(Math.PI*f);rect(X(xx),Y(yy),Math.max(1,s*(1+f)),Math.max(1,s*(1+f)),'#d3edf0');}
  for(let j=0;j<13;j++){const f=mod(t*.24+j/13,1),xx=632+(rand(j+9)-.5)*48,yy=359+f*10;ctx.globalAlpha=.28*Math.sin(f*Math.PI);rect(X(xx),Y(yy),Math.max(1,s*(3+f*8)),1,'#c6e5e8');}ctx.restore();
 }
 function macaw(x,y,s,t,seed){const flap=Math.sin(t*9+seed*2.31),dy=flap*6*s,kind=((seed%3)+3)%3,red=kind===1?'#dca343':kind===2?'#4e9db4':'#bd4738',gold=kind===2?'#e3b253':'#e7b34f',blue=kind===2?'#337c9b':'#386e9f';
 poly([[x-2*s,y],[x-10*s,y+3*s],[x-6*s,y-1*s],[x-2*s,y-2*s]],blue);poly([[x-1*s,y-1*s],[x-6*s,y-5*s-dy],[x-10*s,y-4*s-dy],[x-5*s,y+1*s],[x+2*s,y+2*s]],blue);poly([[x-1*s,y-1*s],[x-6*s,y-5*s-dy],[x-4*s,y-3*s-dy],[x+2*s,y+1*s]],gold);poly([[x-2*s,y],[x-5*s,y+4*s+dy],[x-2*s,y+3*s+dy],[x+3*s,y+1*s]],blue);poly([[x-4*s,y-1*s],[x+1*s,y-3*s],[x+4*s,y-2*s],[x+5*s,y],[x+1*s,y+2*s],[x-4*s,y+1*s]],red);rect(x+3*s,y-2*s,s,s,'#f2dfb5');rect(x+5*s,y-1*s,s,s,'#293c38');}
 function toucan(x,y,u,t){const f=Math.sin(t*7)*4*u;poly([[x-4*u,y],[x-8*u,y+3*u],[x-3*u,y+2*u]],'#172e30');poly([[x-3*u,y],[x-5*u,y-5*u-f],[x+1*u,y-2*u],[x+3*u,y+2*u]],'#223b3b');pixelOval(x,y,3*u,2*u,'#223033');rect(x+1*u,y-2*u,2*u,3*u,'#e9dfaa');poly([[x+3*u,y-2*u],[x+8*u,y-2*u],[x+9*u,y],[x+3*u,y+1*u]],'#e6a144');rect(x+8*u,y-1*u,1*u,1*u,'#303c32');}
 function monkey(x,y,u,t){const bob=Math.sin(t*2)*u*.5;pixelOval(x,y+bob,2*u,3*u,'#514331');pixelOval(x+u,y-3*u+bob,2*u,2*u,'#ad9470');rect(x+2*u,y-4*u+bob,u,u,'#433a2e');line([[x-u,y+u],[x-4*u,y+4*u],[x-4*u,y+7*u],[x-u,y+7*u]],'#6e5a3c',Math.max(1,u));line([[x+u,y],[x+4*u,y-3*u]],'#6b543a',Math.max(1,u));}
 function flock(ground,travel,t,u){if(depth>1400||v16Scene.night>.78||v16Scene.kind==='storm')return;const dist=travel*.21-t*6*u-210*u,step=1450*u;worldSlots(dist,step,597,(x,i)=>{if(rand(i+111)<.20)return;const n=7+Math.floor(rand(i+92)*9),y=ground-H*.44+Math.sin(i*2)*H*.025;for(let j=0;j<n;j++){const bx=x+(j-(n-1)/2)*12*u+Math.sin(t*.8+j)*3*u,by=y+Math.sin(j*.89+i)*9*u+Math.sin(t*1.1+j*1.7)*2*u;if(bx<-20||bx>W+20||by<4||by>H)continue;macaw(bx,by,.44*u,t,i*17+j);}});}

 function draw(ground,travel,t){const u=Math.max(.65,H/340),s=H/500;
  // The highest near crown is at 42% of the viewport at zero altitude; the aircraft's
  // nominal in-flight centre is 25%. Terrain moves downward smoothly as altitude increases.
  const y=ground-H*.17-112*s,mainD=travel*.66+16*s;
  const ridge=image('ridge'),main=image('panorama'),fg=image('understory');
  if(!main){if(failed){ctx.save();ctx.globalAlpha=.8;v16Surface(ground+H*.13,travel*.3,H*.08,61,.012,'#284f49');ctx.restore();}return;}
  const rs=H/275,ry=ground-H*.33;tiled(ridge,travel*.17,ry,rs);
  // One continuous midground. All vegetation, cliff and water share a transform.
  visible(mainD,s,(p,x,i)=>{paint(main,0,p.w,x,y,s,p.flip);if(p.fall)water(x,y,s,p,t,i);});
  // Near understory is confined to the very bottom, and clipped out of the entire water corridor.
  // This supplies a third parallax plane without covering the waterfall or cutting any tree trunk.
  if(fg){ctx.save();ctx.beginPath();visible(mainD,s,(p,x)=>{for(const [a,b] of [[0,490],[755,period]]){const l=Math.max(0,x+a*s),r=Math.min(W,x+b*s);if(r>l)ctx.rect(l,H*.90,r-l,H*.1+1);}});ctx.clip();ctx.globalAlpha=.65;tiled(fg,travel*.98,ground+H*.325,H/400);ctx.restore();}
  // Keep the existing V17.2 fauna sprites and animations. Monkeys now use a known branch
  // position in the fixed tree composition; never spawn in mid-air or over a waterfall.
  if(depth<550&&v16Scene.night<.7)visible(mainD,s,(p,x,i)=>{if(rand(i+712)>.48){const a=101,b=184,xx=x+(p.flip?p.w-a:a)*s,yy=y+b*s;if(xx>0&&xx<W&&yy>0&&yy<H)monkey(xx,yy,u*.7,t+i);}});
  flock(ground,travel,t,u);if(depth<550&&v16Scene.night<.7){const xx=((W*.82+t*13*u-travel*.46)%(W+180*u)+W+180*u)%(W+180*u)-80*u,yy=ground-H*.10+Math.sin(t*1.7)*7*u;macaw(xx,yy,.78*u,t,7);toucan(((xx+W*.55)%(W+180*u)+W+180*u)%(W+180*u)-90*u,yy+H*.13,.72*u,t);for(let j=0;j<3;j++){const xx2=((W*.2+j*29*u+t*5*u-travel*.8)%(W+70*u)+W+70*u)%(W+70*u)-35*u,yy2=ground+H*.25+Math.sin(t*2+j)*6*u,fl=Math.abs(Math.sin(t*10+j));rect(xx2,yy2,1*u,2*u,'#372f38');rect(xx2-2*fl*u,yy2-1,Math.max(1,fl*2*u),2*u,'#64b6ca');rect(xx2+u,yy2-1,Math.max(1,fl*2*u),2*u,'#a2dae1');}}
 }
 return {draw,ready,status:()=>({loaded:names.every(n=>assets[n].complete&&assets[n].naturalWidth>0),failed,planes:names.length}),sections};
})();
