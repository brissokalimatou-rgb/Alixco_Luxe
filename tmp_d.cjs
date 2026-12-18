const fs=require('fs');
const s=fs.readFileSync('src/data/products.js','utf8');
const lines=s.split(/\r?\n/);
lines.forEach((l,i)=>{ if(l.includes('21.40.14.jpeg')) console.log((i+1)+':'+l.trim()); });
