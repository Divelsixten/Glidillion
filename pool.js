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
  const body={action:result?'result':'shown',players,room:q.room,q:q.id,score:result?.score,attempts:result?.attempts,skipped:result?.reason==="skip",seconds,answer:result?.corrected_answer||result?.answer};
  send(body).catch(()=>setTimeout(()=>send(body).catch(e=>console.warn('Windillion Verlauf',e.message)),3500))
 }
  async function vote(q,uid,vote,reason){
  const body={action:'vote',room:q.room,q:q.id,players:[uid],vote,reason};
  try{return await send(body)}catch{await new Promise(r=>setTimeout(r,1100));return send(body)}
 }
 function feedback(q,uid,hide,remote){
  const box=document.getElementById('vote'),key=q.room+':'+q.id+uid;
  if(box.dataset.key===key)return;
  box.dataset.key=key;box.replaceChildren();if(hide)return;
  const en=window.gameLanguage?.()==='en';
  const status=document.createElement('span'),good=document.createElement('button'),bad=document.createElement('button'),why=document.createElement('select');
  status.textContent=en?'Question?':'Frage bewerten';
  for(const [b,t] of [[good,'👍'],[bad,'👎']]){b.type='button';b.textContent=t}
  const labels=en?['Optional reason','Too easy','Too difficult','Too narrow','Repetitive','Unclear','Factually wrong','Scoring error']:['Grund (optional)','Zu einfach','Zu schwierig','Zu spezifisch','Repetitiv','Unklar','Sachfehler','Bewertungsfehler'];
  ['','easy','hard','narrow','repeat','unclear','fact','scoring'].forEach((v,i)=>why.add(new Option(labels[i],v)));
  why.hidden=true;why.style.display="none";box.append(status,good,bad,why);
  async function save(value,reason=''){
   good.disabled=bad.disabled=why.disabled=true;
   try{await (remote?remote(value,reason):vote(q,uid,value,reason));status.textContent=en?'Thanks!':'Danke!';
   good.setAttribute('aria-pressed',value===1);bad.setAttribute('aria-pressed',value===-1);why.hidden=value===1;why.style.display=value===1?"none":"inline-block";why.value=reason}
   catch{status.textContent=en?'Retry':'Erneut versuchen'}
   finally{good.disabled=bad.disabled=why.disabled=false}
  }
  good.onclick=()=>save(1);bad.onclick=()=>save(-1);why.onchange=()=>save(-1,why.value)
 }
 return {profile,draw,record,vote,feedback}

})();
