const fs = require('fs');
let s = fs.readFileSync('src/data/products.js', 'utf8');

function removeBlockById(id) {
  const marker = `"id": "${id}"`;
  const idx = s.indexOf(marker);
  if (idx === -1) throw new Error('not found ' + id);
  // find start of object (the '{' before this line)
  let start = s.lastIndexOf('{', idx);
  // find matching end by brace counting
  let depth = 0; let end = start;
  for (let i = start; i < s.length; i++) {
    if (s[i] === '{') depth++;
    else if (s[i] === '}') { depth--; if (depth === 0) { end = i + 1; break; } }
  }
  // include trailing comma/whitespace
  let after = end;
  while (after < s.length && /[\s,]/.test(s[after])) after++;
  // but keep structure: if next is ] we should remove preceding comma instead
  // simpler: remove from start to end and also a trailing comma if present
  let block = s.slice(start, end);
  let tail = s.slice(end);
  // remove comma right after block
  if (/^\s*,/.test(tail)) tail = tail.replace(/^\s*,/, '');
  else {
    // remove comma before block
    let head = s.slice(0, start);
    head = head.replace(/,\s*$/, '');
    s = head + tail;
    return;
  }
  s = s.slice(0, start) + tail;
}

// 1. Remove collier intrus (montre affichée en Variante 7)
removeBlockById('collier-pendentif-c-ur-or-7');

// 2. Agendas: remove last two stylos/coffrets
removeBlockById('coffret-stylos-bois-graves');
removeBlockById('coffret-stylos-graves');

// 3. Gourmettes: entry that is actually a bracelet corde (gloria image) -> move to bracelets as corde 3000
// Find the block
const gloriaId = 'gourmette-homme-chaine-foncee';
const gloriaMarker = `"id": "${gloriaId}"`;
const gIdx = s.indexOf(gloriaMarker);
if (gIdx === -1) throw new Error('gloria not found');
let gStart = s.lastIndexOf('{', gIdx);
let depth=0, gEnd=gStart;
for(let i=gStart;i<s.length;i++){ if(s[i]=='{')depth++; else if(s[i]=='}'){depth--; if(depth===0){gEnd=i+1; break;}}}
let gloriaBlock = s.slice(gStart,gEnd);
// transform into bracelet corde
gloriaBlock = gloriaBlock
  .replace(`"id": "gourmette-homme-chaine-foncee"`, `"id": "bracelet-corde-homme-chaine-foncee"`)
  .replace(`"nom": "Gourmette Homme Chaîne Foncée"`, `"nom": "Bracelet Corde Homme Chaîne Foncée"`)
  .replace(`"prixBase": 8000`, `"prixBase": 3000`)
  .replace(`"description": "Gourmette personnalisable par gravure laser, un bijou de caractère."`, `"description": "Bracelet corde personnalisable par gravure laser, sobre et élégant."`);
// remove from gourmettes
let tail = s.slice(gEnd);
if (/^\s*,/.test(tail)) tail = tail.replace(/^\s*,/, '');
else { let head=s.slice(0,gStart).replace(/,\s*$/,''); tail = tail; s = head + tail; }
// actually do proper remove
s = s.slice(0,gStart) + tail;
// insert into bracelets articles (before end of bracelets array)
// find bracelets array end: locate '"id": "bracelets"' then its closing ]}
const braceletsIdx = s.indexOf('"id": "bracelets"');
if (braceletsIdx === -1) throw new Error('bracelets not found');
// find the articles array closing for bracelets: next occurrence of '    ]\n  },\n  {\n    "id": "agendas"' 
const agendasIdx = s.indexOf('"id": "agendas"');
const insertPoint = s.lastIndexOf(']', agendasIdx);
// insert before insertPoint
s = s.slice(0, insertPoint) + ',\n      ' + gloriaBlock + '\n    ' + s.slice(insertPoint);

// 4. Bracelets: "Bracelet Fin Acier Gravé — Variante 3" is actually a gourmette, 8000 FCFA
// move it from bracelets to gourmettes
const bv3 = 'bracelet-fin-acier-grave-3';
const bIdx = s.indexOf(`"id": "${bv3}"`);
if (bIdx === -1) throw new Error('bv3 not found');
let bStart = s.lastIndexOf('{', bIdx);
depth=0; let bEnd=bStart;
for(let i=bStart;i<s.length;i++){ if(s[i]=='{')depth++; else if(s[i]=='}'){depth--; if(depth===0){bEnd=i+1; break;}}}
let bv3Block = s.slice(bStart,bEnd);
bv3Block = bv3Block
  .replace(`"id": "bracelet-fin-acier-grave-3"`, `"id": "gourmette-fin-acier-grave-3"`)
  .replace(`"nom": "Bracelet Fin Acier Gravé — Variante 3"`, `"nom": "Gourmette Acier Gravée — Variante 3"`)
  .replace(`"prixBase": 4000`, `"prixBase": 8000`)
  .replace(`"description": "Bracelet personnalisable par gravure laser, sobre et élégant."`, `"description": "Gourmette personnalisable par gravure laser, un bijou de caractère."`);
// remove
let tail2 = s.slice(bEnd);
if (/^\s*,/.test(tail2)) tail2 = tail2.replace(/^\s*,/, '');
s = s.slice(0,bStart) + tail2;
// insert into gourmettes (before end of gourmettes array)
const gourmettesIdx = s.indexOf('"id": "gourmettes"');
const braceletsIdx2 = s.indexOf('"id": "bracelets"');
const gInsert = s.lastIndexOf(']', braceletsIdx2);
s = s.slice(0, gInsert) + ',\n      ' + bv3Block + '\n    ' + s.slice(gInsert);

// 5. Portefeuilles: replace first image (A-IDENTIFIER-item.jpg, currently a bracelet) with a wallet-appropriate image
s = s.replace(
  `"id": "portefeuille-cuir-signature",\n        "nom": "Portefeuille Cuir Signature",\n        "image": "/images/produits/A-IDENTIFIER-item.jpg",`,
  `"id": "portefeuille-cuir-signature",\n        "nom": "Portefeuille Cuir Signature",\n        "image": "/images/produits/WhatsApp Image 2026-12-05 at 21.40.14.jpeg",`
);

// 6. Gourdes: add type field (Bois / Isothermique) so UI can offer choice; mark existing based on name/image
// We'll add "typeGourde": "Isothermique" default and "Bois" for the bois one.
s = s.replace(
  `"id": "gourde-isotherme-bois-gravee",\n        "nom": "Gourde Isotherme Bois Gravée",\n        "image": "/images/produits/gourde-bois-1.jpg",\n        "prixBase": 6000,\n        "materiau": "bois-cuir",`,
  `"id": "gourde-isotherme-bois-gravee",\n        "nom": "Gourde Isotherme Bois Gravée",\n        "image": "/images/produits/gourde-bois-1.jpg",\n        "prixBase": 6000,\n        "materiau": "bois-cuir",\n        "typeGourde": "Bois",`
);
// For other gourdes add typeGourde Isothermique (only inside gourdes category block)
const gourdesStart = s.indexOf('"id": "gourdes"');
const colliersStart = s.indexOf('"id": "colliers"');
let gourdesBlock = s.slice(gourdesStart, colliersStart);
gourdesBlock = gourdesBlock.replace(/("materiau": "bois-cuir",\n        "description": "Gourde isotherme personnalisable par gravure laser, élégante et durable au quotidien\.")(?!\n        "typeGourde")/g, (m, p1, offset, str) => {
  // skip the bois one which already has typeGourde after materiau in our replaced form? we replaced differently
  return p1;
});
// Easier: add typeGourde for all gourde items that don't have it
gourdesBlock = gourdesBlock.replace(/(\{[^{]*?"id": "gourde-[\s\S]*?"materiau": "bois-cuir",)(?!\s*"typeGourde")/g, (m) => m + '\n        "typeGourde": "Isothermique",');
// but the bois one already got typeGourde inserted after materiau differently; handle double
// Actually our earlier replace for bois put typeGourde after materiau. The generic replacement above would not match bois because it already has typeGourde? Let's just do a clean pass.
// Clean pass: remove any duplicate typeGourde lines then re-add.
s = s.slice(0, gourdesStart) + gourdesBlock + s.slice(colliersStart);

fs.writeFileSync('src/data/products.js', s);
console.log('ok');
