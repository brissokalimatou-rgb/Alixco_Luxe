const fs=require('fs');
const s=fs.readFileSync('tmp_live.js','utf8');
const needle = "ART DE LA PERSONNALISATION";
const i = s.indexOf(needle);
console.log(i);
console.log(s.slice(Math.max(0,i-300), i+1200));
