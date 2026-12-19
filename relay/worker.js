import { DurableObject } from "cloudflare:workers";
const MP044_PROTOCOL="windillion-044";
class LegacyRoom044 extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))}
 active(tag){return this.ctx.getWebSockets(tag).filter(s=>s.readyState===1&&s.deserializeAttachment()?.accepted===true)}
 send(ws,value){try{if(ws.readyState===1)ws.send(JSON.stringify(value))}catch{}}
 close(ws,code=1000,reason='Closed'){try{ws.close(code,reason)}catch{}}
 reject(ws,code,message){this.send(ws,{type:'error',code,message});this.close(ws,4000+code,message.slice(0,100))}
 async fetch(request){
  const role=request.headers.get('X-MP-Role'),nonce=request.headers.get('X-MP-Nonce');
  if(!['host','guest'].includes(role)||!nonce)return new Response('Forbidden',{status:403});
  const [client,server]=Object.values(new WebSocketPair());
  const host=this.active('host')[0];
  this.ctx.acceptWebSocket(server,[role]);
  const id=crypto.randomUUID();
  server.serializeAttachment({role,id,nonce,joined:false,accepted:false,windowStart:0,count:0});
  if(this.active(role).some(s=>s!==server&&s.deserializeAttachment()?.nonce===nonce))this.reject(server,409,'Verbindungsticket bereits verwendet.');
  else if(role==='host'&&host)this.reject(server,409,'Lobby-Code bereits vergeben.');
  else if(role==='guest'&&!host)this.reject(server,404,'Lobby nicht mehr erreichbar.');
  else if(role==='guest'&&this.active('guest').length>=7)this.reject(server,409,'Lobby ist voll.');
  else{server.serializeAttachment({role,id,nonce,joined:false,accepted:true,windowStart:0,count:0});this.send(server,{type:'ready',id})}
  return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':MP044_PROTOCOL}});
 }
 async webSocketMessage(ws,raw){
  const a=ws.deserializeAttachment();if(!a?.accepted||typeof raw!=='string'||raw.length>524288){this.close(ws,1009,'Message too large');return}
  const now=Date.now();if(now-a.windowStart>10000){a.windowStart=now;a.count=0}
  if(++a.count>(a.role==='host'?240:60)){this.reject(ws,429,'Zu viele Nachrichten.');return}
  ws.serializeAttachment(a);
  let m;try{m=JSON.parse(raw)}catch{return}
  if(a.role==='guest'){
   const host=this.active('host')[0];
   if(!host){this.reject(ws,404,'Host nicht erreichbar.');return}
   if(m?.type!=='rpc'||!Number.isSafeInteger(m.seq)||m.seq<1||!['join','state','answer','skip','vote','preview'].includes(m.path)||raw.length>12000)return;
   if(!a.joined&&m.path!=='join')return;
   // Source identity is assigned by the relay, not accepted from clients.
   this.send(host,{type:'rpc',from:a.id,seq:m.seq,path:m.path,data:m.data});
  }else if(a.role==='host'){
   if(m?.type!=='reply'||typeof m.to!=='string'||!Number.isSafeInteger(m.seq))return;
   const guest=this.active('guest').find(s=>s.deserializeAttachment()?.id===m.to);
   if(!guest)return;
   const g=guest.deserializeAttachment();
   if(m.joined===true&&!m.error){g.joined=true;guest.serializeAttachment(g)}
   this.send(guest,{type:'reply',seq:m.seq,value:m.value,error:m.error,status:m.status});
  }
 }
 webSocketClose(ws,code,reason){
  const a=ws.deserializeAttachment();if(a?.accepted&&a.role==='host'){
   // A rejected competing host must never disconnect the incumbent room.
   if(!this.active('host').some(s=>s!==ws))for(const g of this.active('guest'))this.reject(g,401,'Host hat die Lobby verlassen.');
  }else if(a?.accepted&&a.role==='guest'){
   const host=this.active('host')[0];if(host)this.send(host,{type:'leave',id:a.id});
  }
  this.close(ws,code===1000?1000:1001,'Closed');
 }
 webSocketError(ws){this.close(ws,1011,'Connection error')}
}

// V0.4.5 uses a separate DO name prefix. Existing V0.4.4 rooms stay compatible.
const GRACE=12000, RESERVE=120000, EMPTY_TTL=600000;
const token045=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
class Room045 {
 constructor(ctx){this.ctx=ctx;this.queue=Promise.resolve()}
 run(fn){const p=this.queue.then(async()=>{this.r=await this.ctx.storage.get('room045');return fn()});this.queue=p.catch(()=>{});return p}
 sockets(){return this.ctx.getWebSockets().filter(w=>w.readyState===1&&w.deserializeAttachment()?.v===45)}
 attach(w){return w.deserializeAttachment()||{}}
 ws(id){if(!id)return;return this.sockets().find(w=>this.attach(w).id===id)}
 send(w,m){if(w?.readyState===1)try{w.send(JSON.stringify(m))}catch{}}
 error(w,code,message,close=false){this.send(w,{type:'error',code,message});if(close)try{w.close(4000+code,message.slice(0,100))}catch{}}
 async save(){await this.ctx.storage.put('room045',this.r)}
 async alarmAt(){
  if(!this.r)return;
  const times=Object.values(this.r.members).filter(m=>m.lost).map(m=>m.lost+RESERVE);for(const m of Object.values(this.r.members))if(!m.joined&&m.created)times.push(m.created+25000);
  if(this.r.hostLost)times.push(this.r.hostLost+GRACE);
  if(this.r.emptySince)times.push(this.r.emptySince+EMPTY_TTL);
  // Also expire handshakes/unused reservations. No periodic polling on live healthy rooms.
  if(times.length)await this.ctx.storage.setAlarm(Math.max(Date.now()+50,Math.min(...times)));
  else await this.ctx.storage.deleteAlarm();
 }
 async fetch(req){return this.run(async()=>{
  const role=req.headers.get('X-MP-Role'),nonce=req.headers.get('X-MP-Nonce');
  if(!['host','guest','resume'].includes(role)||!nonce)return new Response('Forbidden',{status:403});
  const [client,server]=Object.values(new WebSocketPair());
  this.ctx.acceptWebSocket(server,['v045']);
  server.serializeAttachment({v:45,role,nonce,opened:Date.now(),count:0,window:Date.now()});
  if(this.sockets().some(w=>w!==server&&this.attach(w).nonce===nonce))this.error(server,409,'Verbindungsticket bereits verwendet.',true);
  else this.send(server,{type:'hello'});
  return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':'windillion-045'}});
 })}
 async hello(w,a,m){
  const t=Date.now();let id,member;
  if(a.role==='resume'){
   if(!this.r||typeof m.token!=='string'||!/^([a-f0-9]{64})$/.test(m.token))return this.error(w,404,'Lobby nicht mehr erreichbar.',true);
   id=Object.keys(this.r.members).find(k=>this.r.members[k].token===m.token);
   if(!id)return this.error(w,401,'Wiederbeitritt abgelaufen.',true);
   member=this.r.members[id];if(member.lost&&t-member.lost>RESERVE)return this.error(w,401,'Wiederbeitritt abgelaufen.',true);
   const old=this.ws(id);if(old&&old!==w){old.serializeAttachment({...this.attach(old),id:null});try{old.close(4001,'Replaced')}catch{}}
   member.lost=0;
  }else{
   if(a.role==='host'){
    if(this.r)return this.error(w,409,'Lobby-Code bereits vergeben.',true);
    this.r={host:null,epoch:0,revision:0,members:{},checkpoint:null,secret:token045(),hostLost:0,emptySince:0};
   }
   if(!this.r||(!this.r.host&&a.role==='guest'))return this.error(w,404,'Lobby nicht mehr erreichbar.',true);
   if(a.role==='guest'&&(!this.ws(this.r.host)||this.r.checkpoint?.game?.phase!=='lobby'))return this.error(w,409,'Lobby geschlossen oder Host nicht erreichbar.',true);
   if(Object.keys(this.r.members).length>=8)return this.error(w,409,'Lobby ist voll.',true);
   id=crypto.randomUUID();member=this.r.members[id]={token:token045(),joined:false,lost:0,created:t};
   if(a.role==='host'){this.r.host=id;this.r.epoch++}
  }
  w.serializeAttachment({...a,id});this.r.emptySince=0;
  const host=id===this.r.host;if(host)this.r.hostLost=0;
  await this.save();await this.alarmAt();
  this.send(w,{type:'ready',id,token:member.token,joined:member.joined,host,epoch:this.r.epoch});
  if(host)this.role(w);else if(!this.ws(this.r.host)&&!this.r.hostLost)await this.elect();else this.send(this.ws(this.r.host),{type:'refresh'});
 }
 role(w){
  this.send(w,{type:'role',host:true,epoch:this.r.epoch,secret:this.r.secret,checkpoint:this.r.checkpoint,roster:Object.keys(this.r.members)});
 }
 async elect(){
  const r=this.r;if(!r||this.ws(r.host))return;
  const next=Object.keys(r.members).find(id=>r.members[id].joined&&this.ws(id));
  if(!next)return;
  r.host=next;r.hostLost=0;r.epoch++;
  await this.save();await this.alarmAt();this.role(this.ws(next));
 }
 async drop(id,explicit){
  const r=this.r,m=r?.members[id];if(!m)return;
  if(explicit||!m.joined){delete r.members[id];this.send(this.ws(r.host),{type:'remove',id});}
  else m.lost=Date.now();
  if(id===r.host){r.hostLost=Date.now();if(explicit){r.host=null;await this.elect()}else for(const w of this.sockets())this.send(w,{type:'waiting'})}
  if(!Object.keys(r.members).some(k=>this.ws(k)))r.emptySince=Date.now();
  // If no membership remains, expire the room promptly, including its stored game.
  if(!Object.keys(r.members).length){await this.ctx.storage.delete('room045');await this.ctx.storage.deleteAlarm();this.r=null;return;}
  await this.save();await this.alarmAt();
 }
 async message(w,raw){return this.run(async()=>{
  const a=this.attach(w);if(a.v!==45||typeof raw!=='string'||raw.length>1600000)return this.error(w,413,'Nachricht zu gross.',true);
  let m;try{m=JSON.parse(raw)}catch{return}
  if(Date.now()-a.window>10000){a.window=Date.now();a.count=0}
  if(++a.count>(a.id===this.r?.host?180:60))return this.error(w,429,'Zu viele Nachrichten.',true);
  w.serializeAttachment(a);
  if(!a.id){if(m.type==='hello')await this.hello(w,a,m);return}
  if(!this.r?.members[a.id])return this.error(w,401,'Sitzung abgelaufen.',true);
  const r=this.r,host=this.ws(r.host);
  if(m.type==='leave'){w.serializeAttachment({...a,id:null});await this.drop(a.id,true);try{w.close(1000,'Leave')}catch{}return}
  if(m.type==='rpc'){
   if(!Number.isSafeInteger(m.seq)||m.seq<1||raw.length>12000)return;
   const allowed=['join','state','answer','skip','vote','preview'];
   if(a.id===r.host)allowed.push('start','next','reset','kick','retry-generation','retry-batch');
   if(!allowed.includes(m.path)||(!r.members[a.id].joined&&m.path!=='join'))return this.send(w,{type:'reply',seq:m.seq,error:'Aktion nicht erlaubt.',status:403});
   if(!host)return this.send(w,{type:'reply',seq:m.seq,error:'Host wird wiederhergestellt. Bitte erneut versuchen.',status:503});
   this.send(host,{type:'rpc',from:a.id,seq:m.seq,path:m.path,data:m.data});return;
  }
  if(a.id!==r.host||m.epoch!==r.epoch)return;
  if(m.type==='commit'){
   const cp=m.checkpoint,views=m.views;
   if(!cp||!cp.game||!Array.isArray(cp.players)||cp.players.length>8||!views||typeof views!=='object')return;
   if(cp.players.some(p=>!Array.isArray(p)||!r.members[p[0]])||!cp.players.some(p=>p[0]===r.host))return;
   const ids=new Set(cp.players.map(p=>p[0]));
   for(const id of ids)r.members[id].joined=true;
   // A removed/kicked player loses the resume capability.
   for(const [id,mem] of Object.entries(r.members))if(mem.joined&&!ids.has(id)){delete r.members[id];const w2=this.ws(id);if(w2){this.error(w2,401,'Du wurdest aus der Lobby entfernt.',true)}}
   r.checkpoint=cp;r.revision++;await this.save();await this.alarmAt();
   for(const [id,v] of Object.entries(views))if(ids.has(id))this.send(this.ws(id),{type:'state',revision:r.revision,value:v});
   if(m.reply&&typeof m.reply.to==='string'&&Number.isSafeInteger(m.reply.seq))this.send(this.ws(m.reply.to),{type:'reply',seq:m.reply.seq,value:m.reply.value,error:m.reply.error,status:m.reply.status});
   this.send(w,{type:'committed',revision:r.revision});
  }else if(m.type==='reply'&&Number.isSafeInteger(m.seq))this.send(this.ws(m.to),{type:'reply',seq:m.seq,value:m.value,error:m.error,status:m.status});
 })}
 async close(w){return this.run(async()=>{const a=this.attach(w);if(a.id&&!this.ws(a.id))await this.drop(a.id,false)})}
 async alarm(){return this.run(async()=>{
  const r=this.r;if(!r)return;
  const t=Date.now();
  if(r.emptySince&&t-r.emptySince>=EMPTY_TTL){await this.ctx.storage.delete('room045');await this.ctx.storage.deleteAlarm();this.r=null;return}
  if(r.hostLost&&t-r.hostLost>=GRACE){await this.elect();if(r.hostLost)r.hostLost=0}
  for(const [id,m] of Object.entries(r.members))if((m.lost&&t-m.lost>=RESERVE)||(!m.joined&&m.created&&t-m.created>=25000)){const w=this.ws(id);if(w)this.error(w,401,'Beitrittszeit abgelaufen.',true);delete r.members[id];this.send(this.ws(r.host),{type:'remove',id});}
  if(!Object.keys(r.members).length){await this.ctx.storage.delete('room045');await this.ctx.storage.deleteAlarm();this.r=null;return}
  await this.save();await this.alarmAt();
 })}
}
export class WindillionRoom044 extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.ctx=ctx;this.legacy=new LegacyRoom044(ctx,env);this.v45=new Room045(ctx)}
 fetch(req){return new URL(req.url).pathname==='/connect045'?this.v45.fetch(req):this.legacy.fetch(req)}
 webSocketMessage(w,m){return w.deserializeAttachment()?.v===45?this.v45.message(w,m):this.legacy.webSocketMessage(w,m)}
 webSocketClose(w,c,r){return w.deserializeAttachment()?.v===45?this.v45.close(w):this.legacy.webSocketClose(w,c,r)}
 webSocketError(w){try{w.close(1011,'Connection error')}catch{};if(w.deserializeAttachment()?.v===45)return this.v45.close(w)}
 alarm(){return this.v45.alarm()}
}

// The public Worker never exposes the room namespace. Only the Game Worker binding does.
export default {fetch(){return new Response("Windillion multiplayer relay",{status:404})}};
