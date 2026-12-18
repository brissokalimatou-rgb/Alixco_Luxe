const fs=require('fs');
const s=fs.readFileSync('src/data/products.js','utf8');
const imgs=[...s.matchAll(/"image": "([^"]+)"/g)].map(m=>m[1]);
const seen=new Set(); const dup=new Set();
for(const im of imgs){ if(seen.has(im)) dup.add(im); seen.add(im); }
console.log('dups:', [...dup].join(' | '));
