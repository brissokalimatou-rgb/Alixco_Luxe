const fs=require('fs');
let s=fs.readFileSync('src/pages/Personnaliser.jsx','utf8');
const old=`                    <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Couleur :</span> {couleurEffective}</p>`;
const neu=`                    {isGourde && <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Type / matière :</span> {typeGourdeEffectif}</p>}
                    <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Couleur :</span> {couleurEffective}</p>`;
const count=s.split(old).length-1;
console.log('count',count);
if(count>0) s=s.replaceAll(old, neu);
fs.writeFileSync('src/pages/Personnaliser.jsx',s);
