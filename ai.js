/* Cloud Edition: only game data, no provider credentials. */
(()=>{
 const endpoint='https://glidillion-api.lalithahettipathira.workers.dev';
 let code='';try{code=sessionStorage.getItem('glidillion-access')||'';}catch{}
 const status=t=>{const e=document.getElementById('ai-progress');if(e)e.textContent=t;};
 window.ensureGameCode=()=>{if(code)return true;const v=window.prompt('GLIDILLION – Spiel-Zugangscode (vom Organisator, kein API-Key):');if(!v?.trim())return false;code=v.trim();try{sessionStorage.setItem('glidillion-access',code);}catch{}return true;};
 window.aiComplete=async(_system,user,_temp,_max)=>{
  if(!window.ensureGameCode())throw Error('Spiel-Zugangscode fehlt.');
  const payload=Array.isArray(user.slots)?{action:'generate',slots:user.slots,avoid:(user.avoid||[]).slice(-60)}:{action:'judge',category:user.category,answer:user.answer};
  status('Cloud-KI · '+(payload.action==='generate'?'generiert Fragen …':'prüft Antwort …'));
  try{const r=await fetch(endpoint+'/api/game',{method:'POST',headers:{'Content-Type':'application/json','X-Game-Code':code},body:JSON.stringify(payload),signal:AbortSignal.timeout(65000)});const j=await r.json();if(!r.ok){if(r.status===401){code='';try{sessionStorage.removeItem('glidillion-access');}catch{}}throw Error(j.error||'KI nicht erreichbar.');}status('Cloud-KI · '+j.provider+' / '+j.model);return j.result;}catch(e){status('Cloud-KI · Anfrage fehlgeschlagen');throw e;}
 };
})();
