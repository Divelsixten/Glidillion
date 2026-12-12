/* A correction is only a proposal; the original is never scored. */
window.spellingProposal=v=>{const s=v?.suggestion;if(!s||typeof s.answer!=='string'||!s.answer.trim()||s.answer.length>200||s.result?.valid!==true||!Number.isInteger(s.result.score)||s.result.score<5||s.result.score>100||s.result.score%5!==0||typeof s.result.comment!=='string')return null;return {answer:s.answer.trim(),result:s.result};};
window.spellingMessage=a=>window.gameLanguage?.()==='en'?`Did you mean “${a}”? Press Enter to confirm or edit your answer.`:`Meinst du «${a}»? Enter zum Bestätigen oder Antwort ändern.`;
window.spellingUI=(a)=>{const el=document.getElementById('attempt-note'),b=document.getElementById('submit');el.classList.toggle('spelling-proposal',!!a);if(a)el.textContent=spellingMessage(a);b.textContent=a?(window.gameLanguage?.()==='en'?'CONFIRM':'BESTÄTIGEN'):'LIFT';};

window.v17Score=v=>{if(v?.valid===false)return 0;if(v?.valid!==true||!Number.isInteger(v.score)||v.score<5||v.score>100||v.score%5!==0)throw Error('Invalid V17 score / Ungültige V17-Punktzahl');return v.score;};
