const fs=require('fs');
let s=fs.readFileSync('src/data/products.js','utf8');
const start = s.indexOf('[');
const end = s.lastIndexOf(']');
if(start===-1||end===-1) throw new Error('no brackets');
const cats = JSON.parse(s.slice(start, end+1));
const bracelets = cats.find(c=>c.id==='bracelets');
const gourmettes = cats.find(c=>c.id==='gourmettes');
const merged = [...(bracelets?.articles||[]), ...(gourmettes?.articles||[])];
const seen = new Set();
const deduped = [];
for(const a of merged){
  const key = String(a.id||'').trim().toLowerCase();
  const key2 = (String(a.nom||'').trim().toLowerCase() + '|' + String(a.image||'').trim().toLowerCase());
  const k = key || key2;
  if(seen.has(k) || seen.has(key2)) continue;
  seen.add(k); seen.add(key2);
  const name = (a.nom||'').toLowerCase();
  const idl = (a.id||'').toLowerCase();
  const isCorde = idl.includes('corde') || name.includes('corde');
  const isGourmette = idl.includes('gourmette') || name.includes('gourmette');
  const prix = isCorde ? 3000 : (isGourmette ? 8000 : 4000);
  const description = isCorde
    ? 'Bracelet corde personnalisable par gravure laser, sobre et élégant.'
    : isGourmette
      ? 'Gourmette personnalisable par gravure laser, un bijou de caractère.'
      : 'Bracelet personnalisable par gravure laser, sobre et élégant.';
  // ensure subtype visible in name
  let nom = a.nom;
  if (isGourmette && !/gourmette/i.test(nom)) nom = nom.replace(/^Bracelet/i, 'Gourmette');
  deduped.push({...a, nom, prixBase: prix, description, materiau: 'metal'});
}
if(bracelets) { bracelets.articles = deduped; bracelets.nom = 'Bracelets'; }
// dedupe all categories too
for(const c of cats){
  const seenA = new Set();
  c.articles = (c.articles||[]).filter(a=>{
    const k = (String(a.id||'').trim().toLowerCase() || (String(a.nom||'').trim().toLowerCase()+'|'+String(a.image||'').trim().toLowerCase()));
    const k2 = String(a.nom||'').trim().toLowerCase()+'|'+String(a.image||'').trim().toLowerCase();
    if(seenA.has(k) || seenA.has(k2)) return false;
    seenA.add(k); seenA.add(k2); return true;
  });
}
const outCats = cats.filter(c=>c.id !== 'gourmettes');
fs.writeFileSync('src/data/products.js', 'export const categories = ' + JSON.stringify(outCats, null, 2) + '\n');
console.log('ok', outCats.map(c=>c.id+':'+c.articles.length));
