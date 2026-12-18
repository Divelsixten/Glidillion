/* Host-authoritative room; guests never load the model. */
(()=>{let socket,keepalive,hostMode=false,room,seq=0;const pending=new Map(),players=new Map(),history=[];try{const h=JSON.parse(localStorage.getItem('glidillion-history')||'[]');if(Array.isArray(h))history.push(...h.filter(x=>typeof x==='string').slice(-500));}catch{}let game={phase:'lobby',id:0,round:0,rounds:10,categories:[],prepared_count:0};const now=()=>Date.now()/1000,fail=(m,status=409)=>{throw Object.assign(Error(m),{status})};const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();function altitudeDelta(s){const v=[0,100,200,300,400,525,650,825,1000,1200,1400,1650,1900,2200,2500,2900,3300,3800,4300,4900,5500];const k=Math.max(0,Math.min(20,(Number(s)||0)/5));return Math.round(v[Math.floor(k)]+(v[Math.ceil(k)]-v[Math.floor(k)])*(k%1));}const delta=altitudeDelta;const alt=p=>Math.min(100000,p.results.reduce((a,r)=>a+delta(r.score),0));
function scoreFor(v){return window.v17Score(v);}
function result(p,valid=false,score=0,answer='',corrected_answer=null,comment='Zeit abgelaufen. Abwind.',assessment=null){const before=alt(p),r={attempts:p.attempts,reason:p.reason||"",valid,score,answer,corrected_answer,comment,assessment,review_attempts:(p.reviewAttempts||[]).slice(),category:game.categories[game.round].category};W19.record(game.categories[game.round],[p.uid],r,game.limit-(p.status==="answering"?Math.max(0,p.deadline-now()):p.remaining));p.results.push(r);r.altitude_delta=alt(p)-before;p.total=alt(p);Object.assign(p,{status:'done',remaining:0,result:r,note:'',proposal:null});}

async function verify197(p,a){
 const id=game.id,r=game.round;
 Object.assign(p,{status:'verifying',remaining:Math.max(0,p.deadline-now()),proposal:null,note:''});
 const live=()=>game.id===id&&game.round===r&&game.phase==='playing'&&[...players.values()].includes(p);
 try{
  const v=await window.checkAnswer197(game.categories[r].category,a,game.language);
  if(!live())return;
  if(v.valid){p.inputAnswer=a;submit196(p,v.correction||a);tick();return}
  else{
   p.attempts++;
   if(p.reviewAttempts.length<20)p.reviewAttempts.push({answer:a,valid:false,score:0,comment:v.comment||""});
   p.note=game.language==='en'?'Incorrect. Try again!':'Nicht richtig – nochmals versuchen!'
  }
 }catch(e){if(!live())return;p.note=game.language==='en'?'Check failed. Submit again.':'Prüfung fehlgeschlagen. Nochmals absenden.'}
 p.status='answering';p.deadline=now()+p.remaining
}
function submit196(p,answer='',reason=''){
 Object.assign(p,{remaining:p.status==='verifying'?p.remaining:Math.max(0,p.deadline-now()),proposal:null,status:'submitted',answer,reason,note:answer?(game.language==='en'?'Correct! Waiting for others …':'Richtig! Warte auf die anderen …'):game.language==='en'?'Waiting for the other players …':'Warte auf die anderen Spieler …'})
}
function tick(){
 if(game.phase!=='playing')return;
 const all=[...players.values()];
 for(const p of all)if(p.status==='answering'&&now()>=p.deadline)submit196(p,'','timeout');
 if(all.length&&all.every(p=>p.status==='submitted'))grade196(all)
}
async function grade196(all){
 const id=game.id,r=game.round;
 for(const p of all)Object.assign(p,{status:'checking',note:''});
 try{
  const scores=await window.judgeRound196(game.categories[r].category,all,game.language);
  if(game.id!==id||game.round!==r||game.phase!=='playing')return;
  const live=new Set(players.values());
  all.forEach((p,i)=>{
   if(!live.has(p))return;
   const v=scores[i];
   if(p.answer)p.reviewAttempts.push({answer:p.answer,valid:v.valid,score:v.score,assessment:v.assessment});
   result(p,v.valid,v.score,p.inputAnswer||p.answer,v.corrected_answer||(p.inputAnswer&&p.inputAnswer!==p.answer?p.answer:null),v.comment,v.assessment)
  });
  game.phase='round-end'
 }catch(e){
  for(const p of all)Object.assign(p,{status:'batch-error',note:(game.language==='en'?'Answers saved. Host can retry. ':'Antworten gespeichert. Host kann erneut prüfen. ')+e.message})
 }
}
function state(p){tick();return {...game,environment:V16env.snapshot(),game:game.id,categories:undefined,plan:undefined,prepared:undefined,host:p.host,name:p.name,total:p.total,scores:p.results.map(r=>r.score),altitude:alt(p),status:p.status,remaining:p.status==='answering'?Math.max(0,p.deadline-now()):p.remaining,note:p.note,suggestion:p.proposal?.answer||null,attempts:p.attempts,result:p.result,category:['playing','round-end'].includes(game.phase)?game.categories[game.round]:null,players:[...players.values()].map(v=>({name:v.name,design:v.design,total:v.total,status:v.status,result:game.phase==='round-end'?v.result:null,results:game.phase==='finish'?v.results:[]}))};}
function round(){W19.record(game.categories[game.round],[...players.values()].map(p=>p.uid));game.phase='playing';for(const p of players.values())Object.assign(p,{status:'answering',deadline:now()+game.limit,remaining:game.limit,note:'',attempts:0,result:null,proposal:null,inputAnswer:null,reviewAttempts:[]});}
async function generate(repeat=false){game.phase='generating';try{game.categories=await W19.draw([...players.values()].map(p=>p.uid),game.topics,game.rounds,{repeat});round()}catch(e){game.phase='generation-error';game.generation_error=e.message;game.generation_code=e.code||''}}
async function dispatch(path,d={},id,local=false){tick();if(path==='join'){if(players.has(id))return {token:id,state:state(players.get(id))};if(game.phase!=='lobby'||players.size>=8)fail('Lobby geschlossen oder voll.');const name=String(d.name||'').trim().slice(0,24);if(!name||[...players.values()].some(p=>norm(p.name)===norm(name)))fail('Name bereits vergeben oder leer.');const design=typeof d.design==='string'&&(/^(?:flag:[a-z]{2}|icon:(?:star|mountain|bird|heart|moon|sun|bolt|tree))$/.test(d.design)||/^pixels:(?:[0-9a-f]{8}){256}$/.test(d.design))?d.design:'';const p={uid:d.uid,name,design,host:local,total:0,results:[],status:'lobby',remaining:25,note:'',attempts:0,result:null};players.set(id,p);return {token:id,state:state(p)};}const p=players.get(id);if(!p)fail('Bitte erneut beitreten.',401);if(path==='state')return state(p);
if(path==='preview'){if(game.phase==='playing'&&p.status==='answering'&&d.game===game.id&&d.round===game.round&&typeof d.answer==='string'&&d.answer.length<=200&&(d.answer.match(/\p{L}/gu)||[]).length>=4&&now()<p.deadline&&now()-(p.previewAt||0)>=900){p.previewAt=now();await W19.previewNow(game.categories[game.round].category,d.answer).catch(()=>{})}return {ok:true}};
if(path==='vote'){
 if(d.game!==game.id||!Number.isInteger(d.round)||d.round<0||!p.results[d.round])fail('Runde fehlt');
 return W19.vote(game.categories[d.round],p.uid,d.vote,d.reason)
}if(['start','next','reset','kick','retry-generation'].includes(path)&&!p.host)fail('Nur Host.',403);
if(path==='start'){if(game.phase!=='lobby'||!Number.isInteger(d.rounds)||d.rounds<1||d.rounds>100||!Array.isArray(d.topics)||!d.topics.length)fail('Ungültiger Start.');const biome=d.biome==='random'?['enf','ebf','dnf','dbf','mix','csh','osh','wsav','sav','grass','wet','crop','urban','mosaic','snow','barren','water'][Math.floor(Math.random()*17)]:d.biome;Object.assign(game,{language:window.gameLanguage?.()||'de',id:game.id+1,round:0,limit:[10,15,20,25,30].includes(d.limit)?d.limit:25,rounds:d.rounds,topics:d.topics,play_mode:d.topics.length<100?'focused':'general',biome,prepared:{},prepared_count:0,plan:Array.from({length:d.rounds},()=>d.topics[Math.floor(Math.random()*d.topics.length)])});await generate();}
else if(path==='retry-generation'){if(game.phase!=='generation-error')fail('Keine ausstehende Generierung.');await generate(d.repeat===true);}else if(path==='next'){if(game.phase!=='round-end')fail('Runde läuft.');if(game.round+1>=game.rounds)game.phase='finish';else{game.round++;round();}}else if(path==='reset'){if(game.phase!=='finish')fail('Spiel läuft.');game.phase='lobby';for(const v of players.values())Object.assign(v,{total:0,results:[],status:'lobby',remaining:25,result:null,note:'',attempts:0});}else if(path==='kick'){for(const [k,v] of players)if(!v.host&&v.name===d.name)players.delete(k);}else if(path==='skip'||path==='answer'){if(game.phase!=='playing'||p.status!=='answering'||d.game!==game.id||d.round!==game.round)fail('Runde nicht aktiv.');const a=path==='skip'?'':typeof d.answer==='string'?d.answer.trim():'';
 if(path==='answer'&&(!a||a.length>200))fail('Ungültige Antwort.');
 if(path==='skip')submit196(p,'','skip');
 else if(d.confirm===true&&p.proposal?.answer===a)submit196(p,a);
 else verify197(p,a)
}else if(path==='retry-batch'&&p.host&&game.phase==='playing'&&p.status==='batch-error'){
 grade196([...players.values()])
}else fail('Unbekannte Aktion.',404);return state(p);}
// Public directory uses a separate capability; never disclose peer or account tokens.
const relayEndpoint='https://glidillion-api.lalithahettipathira.workers.dev',directory=relayEndpoint+'/api/lobbies044';
let roomSecret='',heartbeat=null,listed=false,publication=null,publicRoom=true;
const randomHex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
function message(de,en){return window.gameLanguage?.()==='en'?en:de}
async function directoryRequest(data,auth='',keepalive=false){const r=await fetch(directory,{method:'POST',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:JSON.stringify(data),keepalive,signal:keepalive?undefined:AbortSignal.timeout(10000)});const j=await r.json();if(!r.ok)throw Object.assign(Error(j.error||'Lobby directory unavailable'),{status:r.status});return j}
function directoryNotice(text){const el=document.getElementById('lobby-directory-status');if(el)el.textContent=text}
// New lobbies need an authenticated publication; existing lobbies can renew with their room capability.
// A failed directory request must never invalidate the direct PeerJS room.
async function publishRoom(){
 if(!publicRoom||!hostMode||socket?.readyState!==1||!roomSecret||!players.has('host'))return;
 if(publication?.secret===roomSecret)return publication.promise;
 const code=room,secret=roomSecret,p=players.get('host'),data={action:'publish',code,secret,host:p.name,n:players.size,phase:game.phase==='lobby'?'lobby':'playing'};
 const live=()=>hostMode&&socket?.readyState===1&&roomSecret===secret&&room===code;
 const task={secret,promise:null};publication=task;
 task.promise=(async()=>{
  try{
   let auth=listed?'':await window.ensureGameSession();
   if(!live())return;
   try{await directoryRequest(data,auth)}catch(e){
    if(e.status!==401)throw e;
    // The room may have expired, or an apparently valid cached session was rejected.
    if(!live())return;
    auth=auth?await window.refreshGameSession(auth):await window.ensureGameSession();
    if(!live())return;
    try{await directoryRequest(data,auth)}catch(retry){
     if(retry.status!==401||listed===false)throw retry;
     // Heartbeat was unauthenticated, followed by a rejected cached token. Refresh once.
     if(!live())return;
     auth=await window.refreshGameSession(auth);
     if(!live())return;
     await directoryRequest(data,auth);
    }
   }
   if(live()){listed=true;directoryNotice(message('Öffentlich gelistet','Publicly listed'))}
  }catch(e){
   if(live()){
    listed=false;
    const detail=Number.isInteger(e.status)?' (HTTP '+e.status+')':'';
    directoryNotice(message('Lobby-Liste nicht verfügbar'+detail+' · Beitritt per Code weiterhin möglich','Directory unavailable'+detail+' · Joining by code still possible'));
    console.warn('Windillion lobby directory',Number.isInteger(e.status)?'HTTP '+e.status:'request/session failed');
   }
  }
 })().finally(()=>{if(publication===task)publication=null});
 return task.promise;
}
function startHeartbeat(){clearInterval(heartbeat);heartbeat=null;if(!publicRoom){directoryNotice(message('Private Lobby · Beitritt per Code','Private lobby · join by code'));return;}directoryNotice(message('Lobby wird veröffentlicht …','Publishing lobby …'));heartbeat=setInterval(publishRoom,25000);void publishRoom()}

function clearPending(error){
 for(const v of pending.values()){clearTimeout(v.timer);v.reject(error)}pending.clear();
}
function cleanConnection(){
 clearInterval(heartbeat);heartbeat=null;clearInterval(keepalive);keepalive=null;
 const closing=hostMode&&publicRoom&&roomSecret?{action:'close',code:room,secret:roomSecret}:null;
 const previous=publication?.promise;publication=null;roomSecret='';listed=false;
 if(closing)Promise.resolve(previous).catch(()=>{}).then(()=>directoryRequest(closing,'',true)).catch(()=>{});
 const old=socket;socket=null;
 if(hostMode){players.clear();game={phase:'lobby',id:0,round:0,rounds:10,categories:[],prepared_count:0}}
 hostMode=false;clearPending(Error(message('Verbindung getrennt.','Connection closed.')));
 try{old?.close(1000,'Leave')}catch{}
}
const progress=(de,en)=>window.onlineJoinProgress?.(message(de,en));
function connectionError(code,detail){
 const map={401:['Verbindung beendet. Bitte erneut beitreten.','Connection ended. Please join again.'],404:['Lobby nicht mehr erreichbar.','Room is no longer available.'],409:['Lobby voll oder Code bereits vergeben.','Room full or code already in use.'],429:['Zu viele Verbindungsversuche. Bitte kurz warten.','Too many connection attempts. Please wait.']};
 return Object.assign(Error(window.gameLanguage?.()==='en'?(map[code]?.[1]||detail||'Room connection failed.'):(detail||map[code]?.[0]||'Lobby-Verbindung fehlgeschlagen.')),{status:code});
}
async function relayTicket(code,role){
 progress('Browserprüfung …','Verifying browser …');
 let auth=await window.ensureGameSession();
 for(let i=0;i<2;i++){
  const r=await fetch(relayEndpoint+'/api/mp044/ticket',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+auth},body:JSON.stringify({room:code,role}),signal:AbortSignal.timeout(12000)});
  const j=await r.json().catch(()=>({}));
  if(r.status===401&&i===0){auth=await window.refreshGameSession(auth);continue}
  if(!r.ok||typeof j.ticket!=='string')throw connectionError(r.status,r.status===404?message('Multiplayer-Update auf dem Game-Worker fehlt.','The Game Worker multiplayer update is missing.'):j.error||message('Relay nicht verfügbar (HTTP '+r.status+').','Relay unavailable (HTTP '+r.status+').'));
  return j.ticket;
 }
 throw connectionError(401);
}
// Send only gameplay fields across the relay. Internal AI diagnostics are not displayed.
function compactResult(r){if(!r)return r;const {assessment,review_attempts,...rest}=r;return rest}
function compactState(s){if(!s||typeof s!=='object'||!Array.isArray(s.players))return s;
 return {...s,result:compactResult(s.result),players:s.players.map(p=>({...p,result:compactResult(p.result),results:p.results?.map(compactResult)}))};
}
function compactValue(v){return v?.state?{...v,state:compactState(v.state)}:compactState(v)}
function sendSocket(ws,m){if(ws!==socket||ws.readyState!==1)throw connectionError(401);ws.send(JSON.stringify(m))}
async function hostMessage(ws,m){
 if(m.type==='leave'&&typeof m.id==='string'){players.delete(m.id);tick();void publishRoom();return}
 if(m.type!=='rpc'||typeof m.from!=='string'||!Number.isSafeInteger(m.seq)||!['join','state','answer','skip','vote','preview'].includes(m.path))return;
 try{
  const value=await dispatch(m.path,m.data,m.from,false);
  sendSocket(ws,{type:'reply',to:m.from,seq:m.seq,value:compactValue(value),joined:m.path==='join'});
  if(m.path==='join')void publishRoom();
 }catch(e){try{sendSocket(ws,{type:'reply',to:m.from,seq:m.seq,error:e.message,status:e.status||500})}catch{}}
}
async function setup(input,visibility=true){
 hostMode=!input;publicRoom=visibility!==false;room=input||randomHex(4).toUpperCase();window.roomCode=room;
 if(hostMode)game.publicRoom=publicRoom;
 const ticket=await relayTicket(room,hostMode?'host':'guest');
 progress(hostMode?'Lobby-Verbindung wird geöffnet …':'Verbindung zur Lobby wird aufgebaut …',hostMode?'Opening room connection …':'Connecting to room …');
 const url=relayEndpoint.replace(/^https:/,'wss:')+'/api/mp044/socket?room='+encodeURIComponent(room)+'&role='+(hostMode?'host':'guest');
 const ws=new WebSocket(url,['windillion-044',ticket]);socket=ws;
 await new Promise((resolve,reject)=>{
  let done=false;
  const finish=e=>{if(done)return;done=true;clearTimeout(timer);e?reject(e):resolve()};
  const timer=setTimeout(()=>finish(Error(message('Multiplayer-Server antwortet nicht.','Multiplayer server not responding.'))),12000);
  ws.addEventListener('message',event=>{
   if(ws!==socket||event.data==='pong')return;
   let m;try{m=JSON.parse(event.data)}catch{return}
   if(m.type==='ready'){finish();return}
   if(m.type==='error'){const error=connectionError(m.code,m.message);if(!done)finish(error);else clearPending(error);return}
   if(hostMode){void hostMessage(ws,m);return}
   if(m.type!=='reply')return;
   const v=pending.get(m.seq);if(!v)return;pending.delete(m.seq);clearTimeout(v.timer);
   m.error?v.reject(Object.assign(Error(m.error),{status:m.status})):v.resolve(m.value);
  });
  ws.addEventListener('error',()=>finish(Error(message('WebSocket-Verbindung fehlgeschlagen.','WebSocket connection failed.'))));
  ws.addEventListener('close',event=>{
   const code=[4401,4404,4409,4429].includes(event.code)?event.code-4000:401;
   const e=connectionError(code,code!==401?event.reason:undefined);finish(e);
   if(ws===socket){clearInterval(keepalive);keepalive=null;clearPending(e)}
  });
 });
 if(ws!==socket||ws.readyState!==1)throw connectionError(401);
 keepalive=setInterval(()=>{try{if(ws===socket&&ws.readyState===1)ws.send('ping')}catch{}},20000);
 if(hostMode)roomSecret=randomHex(32);
}
window.onlineLeave=cleanConnection;
window.addEventListener('pagehide',cleanConnection);
window.listOnlineRooms=async()=>{let after='',all=[];do{const r=await fetch(directory+(after?'?after='+encodeURIComponent(after):''),{cache:'no-store',signal:AbortSignal.timeout(10000)});const j=await r.json();if(!r.ok)throw Error(j.error||'Lobby directory unavailable');all.push(...j.items);after=j.next||''}while(after);return all};
window.onlineCall=async(path,data,token)=>{
 if(path==='join'){
  const input=document.getElementById('room').value.trim().toUpperCase();
  data={...data,uid:W19.profile(),design:window.W20?.design()||''};
  if(socket)cleanConnection();
  try{await setup(input,data.publicRoom)}catch(e){cleanConnection();throw e}
 }
 if(socket?.readyState!==1)fail(message('Lobby-Verbindung getrennt. Bitte erneut beitreten.','Room disconnected. Please join again.'),401);
 if(hostMode){
  try{const value=await dispatch(path,data,'host',true);
   if(path==='join')startHeartbeat();else if(['start','next','reset','kick','retry-generation'].includes(path))void publishRoom();
   return value;
  }catch(e){if(path==='join')cleanConnection();throw e}
 }
 if(!['join','state','answer','skip','vote','preview'].includes(path))fail(message('Nur Host.','Host only.'),403);
 if(path==='join')progress('Warte auf Bestätigung des Hosts …','Waiting for host confirmation …');
 try{return await new Promise((resolve,reject)=>{
  const n=++seq,timer=setTimeout(()=>{pending.delete(n);reject(Error(message('Host antwortet nicht.','Host not responding.')))},path==='answer'?180000:15000);
  pending.set(n,{resolve,reject,timer});
  try{sendSocket(socket,{type:'rpc',seq:n,path,data})}catch(e){clearTimeout(timer);pending.delete(n);reject(e)}
 })}catch(e){if(path==='join')cleanConnection();throw e}
};
})();
