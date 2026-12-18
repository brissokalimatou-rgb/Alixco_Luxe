const fs=require('fs');
let s=fs.readFileSync('src/pages/Personnaliser.jsx','utf8');
const target = "                    <div className=\"flex items-center gap-3\">";
const needle = "Couleur :</span> {couleurEffective}</p>";
// find the block around second match
let pos = s.indexOf(needle);
pos = s.indexOf(needle, pos+1); // second
// go backwards to target
let start = s.lastIndexOf(target, pos);
let end = s.indexOf('</div>', s.indexOf('</div>', pos) ) + 6; // end of inner+outer? need to be careful
// simpler: replace the exact string block by reconstructing
const old = `                    <div className="flex items-center gap-3">
                      <img src={article.image} alt={article.nom} className="h-14 w-14 rounded-lg object-cover" />
                      <div>
                        <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Article :</span> {article.nom}</p>
                        <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Couleur :</span> {couleurEffective}</p>
                      </div>
                    </div>`;
const neu = old.replace(
`                        <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Couleur :</span> {couleurEffective}</p>`,
`                        {isGourde && <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Type :</span> {typeGourdeEffectif}</p>}
                        <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Couleur :</span> {couleurEffective}</p>`
);
// replace both remaining occurrences? we already replaced first manually? first was replaced? Let's check
const count = s.split(old).length - 1;
console.log('count', count);
if(count>0){
  s = s.replace(old, neu); // first remaining (which is the recap in form)
}
fs.writeFileSync('src/pages/Personnaliser.jsx', s);
console.log('ok');
