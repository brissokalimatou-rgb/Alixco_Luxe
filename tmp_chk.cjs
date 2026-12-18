const fs=require('fs');
const s=fs.readFileSync('src/data/products.js','utf8');
const gourdes=s.match(/"id": "gourdes"[\s\S]*?"id": "colliers"/)[0];
const count=(gourdes.match(/typeGourde/g)||[]).length;
console.log('typeGourde count', count);
// list per item
const items = gourdes.split(/\n      \{/).slice(1);
for(const it of items){
  const id=(it.match(/"id": "([^"]+)"/)||[])[1];
  const t=(it.match(/"typeGourde": "([^"]+)"/)||[])[1];
  console.log(id,'=>',t);
}
