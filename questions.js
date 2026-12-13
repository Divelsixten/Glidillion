function singleQuestion(q,lang){
 if(typeof q!=='string'||!q.trim()||q.length>180||!/[\p{L}]/u.test(q))return false;
 const t=q.trim().toLowerCase();
 if(/\b(?:du|dir|dich|dein(?:e|em|en|er|es)?|euer|eure\w*|you|your|yours|yourself|favou?rite|persönlich|personally)\b|\blieblings/iu.test(t))return false;
 if(/^(?:nenne|nenn|gib|name|give|list|provide)\s+(?:(?:mindestens|genau|at least|exactly)\s+)?(?:zwei|drei|vier|fünf|mehrere|jeweils|two|three|four|five|several|multiple|[2-9]|\d{2,})\b/u.test(t))return false;
 return !/\b(?:und|and)\s+(?:nenne|name|ein(?:e|en)?|a|an|one)\s|\b(?:nenne|name)\s+.+\b(?:nenne|name)\s+(?:ein(?:e|en)?|a|an|one)\s/iu.test(t);
}
