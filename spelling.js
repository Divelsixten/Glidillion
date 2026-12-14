/* V19.2: server validates a single minor spelling correction; no confirmation popup. */
window.spellingProposal=v=>{const s=v?.suggestion;if(!s||typeof s.answer!=='string'||!s.answer.trim()||s.answer.length>200||s.result?.valid!==true||!Number.isInteger(s.result.score)||s.result.score<5||s.result.score>100||s.result.score%5!==0||typeof s.result.comment!=='string')return null;return {answer:s.answer.trim(),result:s.result};};
window.spellingMessage=()=>"";
window.spellingUI=()=>{const el=document.getElementById("attempt-note"),b=document.getElementById("submit");el?.classList.remove("spelling-proposal");if(b)b.textContent="LIFT"};

window.v17Score=v=>{if(v?.valid===false)return 0;if(v?.valid!==true||!Number.isInteger(v.score)||v.score<5||v.score>100||v.score%5!==0)throw Error('Invalid V17 score / Ungültige V17-Punktzahl');return v.score;};
