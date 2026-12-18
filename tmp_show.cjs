const fs=require('fs');
const s=fs.readFileSync('src/data/products.js','utf8');
const lines=s.split(/\r?\n/);
function show(rangeStart, rangeEnd){
  for(let i=rangeStart-1;i<Math.min(rangeEnd,lines.length);i++) console.log(String(i+1).padStart(4,' ')+':'+lines[i]);
}
const args=process.argv.slice(2);
show(Number(args[0]), Number(args[1]));
