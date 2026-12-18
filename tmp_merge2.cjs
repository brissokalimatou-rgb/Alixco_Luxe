const fs=require('fs');
let s=fs.readFileSync('src/data/products.js','utf8');
const m = s.match(/export const categories = ([\s\S]*?\n\])\s*$/);
if(!m) throw new Error('no match');
const cats = JSON.parse(m[1]);
const bracelets = cats.find(c=>c.id==='bracelets');
const gourmettes = cats.find(c=>c.id==='gourmettes');
const merged = [...(bracelets?.articles||[]), ...(gourmettes?.articles||[])];
const seen = new Set();
const deduped = [];
for(const a of merged){
  const key = (a.id||'').toLowerCase() || ((a.nom||'')+'|'+(a.image||'')).toLowerCase();
  if(seen.has(key)) continue;
  seen.add(key);
  const name = (a.nom||'').toLowerCase();
  const idl = (a.id||'').toLowerCase();
  let prix = a.prixBase;
  const isCorde = idl.includes('corde') || name.includes('corde');
  const isGourmette = idl.includes('gourmette') || name.includes('gourmette');
  if (isCorde) prix = 3000;
  else if (isGourmette) prix = 8000;
  else prix = 4000;
  const desc = isCorde
    ? 'Bracelet corde personnalisable par gravure laser, sobre et élégant.'
    : isGourmette
      ? 'Gourmette personnalisable par gravure laser, un bijou de caractère.'
      : 'Bracelet personnalisable par gravure laser, sobre et élégant.';
  deduped.push({...a, prixBase: prix, description: desc, materiau: 'metal'});
}
bracelets.articles = deduped;
bracelets.nom = 'Bracelets';
const outCats = cats.filter(c=>c.id !== 'gourmettes');
fs.writeFileSync('src/data/products.js', 'export const categories = ' + JSON.stringify(outCats, null, 2) + '\n');
console.log('bracelets total', deduped.length, 'cats', outCats.map(c=>c.id));
