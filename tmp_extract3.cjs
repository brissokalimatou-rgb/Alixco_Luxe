const fs=require('fs');
const s=fs.readFileSync('dist/assets/index-CL_vcTp2.js','utf8');
const start=s.indexOf('[{id:\"gourdes\",nom:\"Gourdes\"');
let i=start,depth=0,end=start;
for(;i<s.length;i++){const ch=s[i]; if(ch==='[')depth++; else if(ch===']'){depth--; if(depth===0){end=i+1;break;}} }
const arr=s.slice(start,end);
const data = Function('return ('+arr+')')();
fs.writeFileSync('tmp_products.json', JSON.stringify(data,null,2), 'utf8');
console.log('ok', data.length);
for(const c of data){ console.log('CAT', c.id,'|',c.nom,'|',c.articles.length); }
