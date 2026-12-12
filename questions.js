function singleQuestion(q,lang){
 if(typeof q!=='string')return false;q=q.trim().normalize('NFC');const en=lang==='en';
 const openClass=en?/^Name\s+something(?=\s|,|\.)/i:/^Nenne\s+etwas(?=\s|,|\.)/i;
 const prefix=en?/^Name\s+(?:a|an|one)\s+/i:/^Nenne\s+(?:genau\s+)?ein(?:e|en)?\s+/i;
 if(!(prefix.test(q)||openClass.test(q))||/[!?;\n\r]/u.test(q)||/\b(?:jeweils|mindestens|höchstens|mehrere|sowie|zusätzlich|at least|at most|each|as well as|plus|and name|und nenne)\b/iu.test(q))return false;
 const open=openClass.test(q);const body=q.replace(open?openClass:prefix,'').replace(/\.$/,'').trim();if(!body||/\b(?:nenne|name)\b/iu.test(body)||/\b(?:und|and|oder|or)\s+(?:ein(?:e|en|em|er|es)?|a|an|one)\b/iu.test(body))return false;
 if(open){return !/^(?:und|and|oder|or|,?\s*(?:nenne|name))\b/iu.test(body)&&!/\b(?:and|und|or|oder)\s+(?:something|etwas)\b/iu.test(body);}
 // Only the requested noun phrase: conjunctions inside a qualifier can be legitimate.
 const head=body.split(/\b(?:mit|aus|in|im|am|an|auf|bei|für|zwischen|über|unter|der|die|das|welch\w*|dessen|deren|von|ohne|with|from|in|on|at|for|between|that|which|whose|where|containing|having|made|used|without|of)\b/iu)[0].trim().replace(/,$/,'').trim();
 if(!head||/[,/:]|\b(?:und|and|oder|or|plus|Paar|Liste|Gruppe|pair|list|group)\b/iu.test(head))return false;
 const noun=head.split(/\s+/).pop().replace(/["“”«»]/g,'');
 const plural=en?/^(?:cities|capitals|countries|animals|words|colours|colors|shapes|sports|instruments|films|books|people|children|men|women|places|rivers|mountains|islands|foods|objects|characters|specieses)$/i:/^(?:Hauptstädte|Städte|Länder|Tiere|Farben|Formen|Gestaltungen|Sportarten|Wörter|Worte|Begriffe|Instrumente|Filme|Bücher|Personen|Menschen|Kinder|Flüsse|Berge|Inseln|Gerichte|Gegenstände|Figuren|Berufe|Pflanzen|Säugetiere|Vögel|Fische|Reptilien|Amphibien|Sprachen|Nahrungsmittel|Flaggen|Lieder|Komponisten|Erfindungen)$/iu;
 // In German some plural-looking forms are valid singulars (e.g. einen Menschen, ein Nahrungsmittel).
 if(plural.test(noun)&&!( !en&&/^(?:Menschen|Nahrungsmittel|Komponisten)$/i.test(noun)&&(/^(?:Nenne\s+(?:genau\s+)?einen\s)/i.test(q)||/^Nahrungsmittel$/i.test(noun))))return false;
 return true;
}
