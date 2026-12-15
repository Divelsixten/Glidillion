/* Windillion 20.6.9 — shared opaque fuselage rasterizer. No backend dependencies. */
const Airframe2067=(()=>{
 const layer=document.createElement('canvas'),lc=layer.getContext('2d',{alpha:true});
 const S=2; let depthBuffer=null;
 const rgbOf=c=>c[0]==='#'?[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]:c.match(/\d+/g).slice(0,3).map(Number);
 function draw(ctx,faces,project,camera,shade){
  if(!faces.length)return;
  const projected=new Map(),colors=new Map();
  const tris=faces.map(f=>({q:f.pts.map(v=>{let q=projected.get(v);if(!q){q=[...project(...v),camera(...v)];projected.set(v,q);}return q;}),color:(()=>{let c=colors.get(f.shade);if(!c){c=rgbOf(shade(f.shade));colors.set(f.shade,c);}return c;})()}));
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const f of tris)for(const [x,y] of f.q){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}
  const ox=Math.floor(minX)-1,oy=Math.floor(minY)-1,w=Math.ceil(maxX)-ox+1,h=Math.ceil(maxY)-oy+1,nx=w*S,ny=h*S;
  if(w<1||h<1||w>4096||h>4096)return;
  if(layer.width!==nx||layer.height!==ny){layer.width=nx;layer.height=ny;}
  const image=lc.createImageData(nx,ny),data=image.data;
  if(!depthBuffer||depthBuffer.length!==nx*ny)depthBuffer=new Float32Array(nx*ny);
  depthBuffer.fill(-Infinity);
  for(const f of tris){
   const [[ax,ay,az],[bx,by,bz],[cx,cy,cz]]=f.q.map(([x,y,z])=>[(x-ox)*S,(y-oy)*S,z]);
   const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<1e-9)continue;
   const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(nx-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(ny-1,Math.ceil(Math.max(ay,by,cy)));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const px=x+.5,py=y+.5,u=((by-cy)*(px-cx)+(cx-bx)*(py-cy))/det,v=((cy-ay)*(px-cx)+(ax-cx)*(py-cy))/det,t=1-u-v;
    if(u< -1e-7||v< -1e-7||t< -1e-7)continue;
    const z=u*az+v*bz+t*cz,i=y*nx+x;if(z<depthBuffer[i])continue;depthBuffer[i]=z;
    const j=i*4;data[j]=f.color[0];data[j+1]=f.color[1];data[j+2]=f.color[2];data[j+3]=255;
   }
  }
  lc.putImageData(image,0,0);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(layer,ox,oy,w,h);ctx.restore();
 }
 return {draw,version:'20.6.9',coverage(){const {width:w,height:h}=layer,a=lc.getImageData(0,0,w,h).data;let holes=0,opaque=0,partial=0;for(let x=0;x<w;x++){let first=-1,last=-1;for(let y=0;y<h;y++){const v=a[(y*w+x)*4+3];if(v){if(first<0)first=y;last=y;opaque+=v===255;partial+=v!==255;}}for(let y=first+1;y<last;y++)if(!a[(y*w+x)*4+3])holes++;}return{holes,opaque,partial,w,h};}};
})();
