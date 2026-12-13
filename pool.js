window.W19=(()=>{
 const cache=new Map();
 function profile(name=''){
  const key='windillion-id:'+name.trim().toLowerCase();
  if(!cache.has(key)){
   let id;try{id=localStorage.getItem(key)}catch{}
   if(!/^[a-f0-9-]{36}$/.test(id||'')){id=crypto.randomUUID();try{localStorage.setItem(key,id)}catch{}}
   cache.set(key,id)
  }return cache.get(key)
 }
 async function send(body){
  const auth=await ensureGameSession();
  const res=await fetch('https://glidillion-api.lalithahettipathira.workers.dev/api/game',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+auth},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
  const data=await res.json();if(!res.ok)throw Error(data.error||'Pool offline');return data
 }
 async function draw(players,topics,count){
  const room=crypto.randomUUID(),{questions}=await send({action:'pool',players,topics,count,lang:window.gameLanguage?.()||'de'});
  return questions.map(q=>({...q,room}))
 }
 function record(q,players,result,seconds){
  const body={action:result?'result':'shown',players,room:q.room,q:q.id,score:result?.score,seconds,answer:result?.corrected_answer||result?.answer};
  send(body).catch(()=>setTimeout(()=>send(body).catch(e=>console.warn('Windillion Verlauf',e.message)),3500))
 }
 return {profile,draw,record}
})();
