const fs=require('fs');
let s=fs.readFileSync('src/components/HeroBanner.jsx','utf8');
const start = s.indexOf("      <div className=\"fixed left-0 right-0 top-[4.5rem]");
const end = s.indexOf("{/* ── Hero ── */}");
if(start===-1||end===-1) throw new Error('not found '+start+' '+end);
s = s.slice(0,start) + "      " + s.slice(end);
s = s.replace("const TOP_BANNER_TEXT = 'Gravure laser & personnalisation sur mesure — cadeaux uniques, faits pour durer — livraison partout au Bénin'\n\n", "");
fs.writeFileSync('src/components/HeroBanner.jsx', s);
console.log('ok');
