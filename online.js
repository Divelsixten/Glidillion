/* Host-authoritative room; guests never load the model. */
(()=>{let peer,conn,hostMode=false,room,seq=0;const pending=new Map(),players=new Map(),history=[];try{const h=JSON.parse(localStorage.getItem('glidillion-history')||'[]');if(Array.isArray(h))history.push(...h.filter(x=>typeof x==='string').slice(-500));}catch{}let game={phase:'lobby',id:0,round:0,rounds:10,categories:[],prepared_count:0};const now=()=>Date.now()/1000,fail=(m,status=409)=>{throw Object.assign(Error(m),{status})};const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();function altitudeDelta(s){const v=[0,100,200,300,400,525,650,825,1000,1250,1500,1850,2200,2650,3100,3700,4300,5050,5800,6700,7800];const k=Math.max(0,Math.min(20,(Number(s)||0)/5));return Math.round(v[Math.floor(k)]+(v[Math.ceil(k)]-v[Math.floor(k)])*(k%1));}const delta=altitudeDelta;const alt=p=>Math.min(32000,p.results.reduce((a,r)=>a+delta(r.score),0));
function scoreFor(v){return window.v17Score(v);}
function result(p,valid=false,score=0,answer='',corrected_answer=null,comment='Zeit abgelaufen. Abwind.',assessment=null){const before=alt(p),r={attempts:p.attempts,reason:comment.startsWith("Übersprungen")?"skip":"",valid,score,answer,corrected_answer,comment,assessment,review_attempts:(p.reviewAttempts||[]).slice(),category:game.categories[game.round].category};W19.record(game.categories[game.round],[p.uid],r,game.limit-(p.status==="answering"?Math.max(0,p.deadline-now()):p.remaining));p.results.push(r);r.altitude_delta=alt(p)-before;p.total=alt(p);Object.assign(p,{status:'done',remaining:0,result:r,note:'',proposal:null});}

async function verify197(p,a){
 const id=game.id,r=game.round;
 Object.assign(p,{status:'verifying',remaining:Math.max(0,p.deadline-now()),proposal:null,note:''});
 const live=()=>game.id===id&&game.round===r&&game.phase==='playing'&&[...players.values()].includes(p);
 try{
  const v=await window.checkAnswer197(game.categories[r].category,a,game.language);
  if(!live())return;
  if(v.valid){submit196(p,v.correction||a);tick();return}
  else{
   p.attempts++;
   if(p.reviewAttempts.length<20)p.reviewAttempts.push({answer:a,valid:false,score:0});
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
   result(p,v.valid,v.score,p.answer,v.corrected_answer,v.comment,v.assessment)
  });
  game.phase='round-end'
 }catch(e){
  for(const p of all)Object.assign(p,{status:'batch-error',note:(game.language==='en'?'Answers saved. Host can retry. ':'Antworten gespeichert. Host kann erneut prüfen. ')+e.message})
 }
}
function state(p){tick();return {...game,environment:V16env.snapshot(),game:game.id,categories:undefined,plan:undefined,prepared:undefined,host:p.host,name:p.name,total:p.total,scores:p.results.map(r=>r.score),altitude:alt(p),status:p.status,remaining:p.status==='answering'?Math.max(0,p.deadline-now()):p.remaining,note:p.note,suggestion:p.proposal?.answer||null,attempts:p.attempts,result:p.result,category:['playing','round-end'].includes(game.phase)?game.categories[game.round]:null,players:[...players.values()].map(v=>({name:v.name,design:v.design,total:v.total,status:v.status,result:game.phase==='round-end'?v.result:null,results:game.phase==='finish'?v.results:[]}))};}
function round(){W19.record(game.categories[game.round],[...players.values()].map(p=>p.uid));game.phase='playing';for(const p of players.values())Object.assign(p,{status:'answering',deadline:now()+game.limit,remaining:game.limit,note:'',attempts:0,result:null,proposal:null,reviewAttempts:[]});}
async function generate(repeat=false){game.phase='generating';try{game.categories=await W19.draw([...players.values()].map(p=>p.uid),game.topics,game.rounds,{repeat});round()}catch(e){game.phase='generation-error';game.generation_error=e.message;game.generation_code=e.code||''}}
async function dispatch(path,d={},id,local=false){tick();if(path==='join'){if(game.phase!=='lobby'||players.size>=8)fail('Lobby geschlossen oder voll.');const name=String(d.name||'').trim().slice(0,24);if(!name||[...players.values()].some(p=>norm(p.name)===norm(name)))fail('Name bereits vergeben oder leer.');const design=typeof d.design==='string'&&(/^(?:flag:[a-z]{2}|icon:(?:star|mountain|bird|heart|moon|sun|bolt|tree))$/.test(d.design)||/^pixels:(?:[0-9a-f]{8}){256}$/.test(d.design))?d.design:'';const p={uid:d.uid,name,design,host:local,total:0,results:[],status:'lobby',remaining:25,note:'',attempts:0,result:null};players.set(id,p);return {token:id,state:state(p)};}const p=players.get(id);if(!p)fail('Bitte erneut beitreten.',401);if(path==='state')return state(p);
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
function openPeer(id){return new Promise((resolve,reject)=>{peer=new Peer(id);const t=setTimeout(()=>reject(Error('Signalisierungsserver nicht erreichbar.')),15000);peer.on('open',()=>{clearTimeout(t);resolve();});peer.on('error',e=>{clearTimeout(t);reject(e);});});}
function accept(c){c.on('data',async m=>{if(!m||!['join','state','answer','skip','vote','preview'].includes(m.path)||typeof m.seq!=='number')return;try{const value=await dispatch(m.path,m.data,c.peer,false);c.send({seq:m.seq,value});}catch(e){c.send({seq:m.seq,error:e.message,status:e.status||500});}});c.on('close',()=>{players.delete(c.peer);tick();});}
async function setup(){const input=document.getElementById('room').value.trim().toUpperCase();hostMode=!input;room=input||Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();window.roomCode=room;if(hostMode){await openPeer('glidillion-v17-'+room);peer.on('connection',accept);}else{await openPeer(undefined);conn=peer.connect('glidillion-v17-'+room,{reliable:true});await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Lobby nicht erreichbar.')),15000);conn.on('open',()=>{clearTimeout(t);resolve();});conn.on('error',e=>{clearTimeout(t);reject(e);});});conn.on('close',()=>{for(const v of pending.values()){clearTimeout(v.timer);v.reject(Error('Host-Verbindung getrennt.'));}pending.clear();});conn.on('data',m=>{const p=pending.get(m.seq);if(!p)return;pending.delete(m.seq);clearTimeout(p.timer);m.error?p.reject(Object.assign(Error(m.error),{status:m.status})):p.resolve(m.value);});}}
window.onlineLeave=()=>{try{conn?.close();peer?.destroy()}catch{}};window.onlineCall=async(path,data,token)=>{if(path==='join')data={...data,uid:W19.profile(),design:window.W20?.design()||''};if(path==='join'&&peer&&!hostMode&&!conn?.open){peer.destroy();peer=null;}if(path==='join'&&!peer){try{await setup();}catch(e){peer?.destroy();peer=null;throw e;}}if(hostMode)return dispatch(path,data,'host',true);if(!conn?.open)fail('Host nicht erreichbar.',503);return new Promise((resolve,reject)=>{const n=++seq,timer=setTimeout(()=>{pending.delete(n);reject(Error('Host antwortet nicht.'));},path==='answer'?180000:15000);pending.set(n,{resolve,reject,timer});conn.send({seq:n,path,data});});};
})();
