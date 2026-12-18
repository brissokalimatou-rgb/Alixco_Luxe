const fs=require('fs');
let s=fs.readFileSync('src/pages/Personnaliser.jsx','utf8');
const old = `                    <div className="flex items-center gap-3">
                      <img src={article.image} alt={article.nom} className="h-14 w-14 rounded-lg object-cover" />
                      <div>
                        <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Article :</span> {article.nom}</p>
                        <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Couleur :</span> {couleurEffective}</p>
                      </div>
                    </div>`;
const neu = `                    <div className="flex items-center gap-3">
                      <img src={article.image} alt={article.nom} className="h-14 w-14 rounded-lg object-cover" />
                      <div>
                        <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Article :</span> {article.nom}</p>
                        {isGourde && <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Type :</span> {typeGourdeEffectif}</p>}
                        <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Couleur :</span> {couleurEffective}</p>
                      </div>
                    </div>`;
if(!s.includes(old)) throw new Error('not found');
// replace only first occurrence (confirmation modal recap has same block)
s = s.replace(old, neu);
fs.writeFileSync('src/pages/Personnaliser.jsx', s);
console.log('ok');
