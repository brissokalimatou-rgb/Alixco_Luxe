const fs=require('fs');
const s=fs.readFileSync('dist/assets/index-CL_vcTp2.js','utf8');
const start=s.indexOf('[{id:\"gourdes\",nom:\"Gourdes\"');
let i=start,depth=0,end=start;
for(;i<s.length;i++){const ch=s[i]; if(ch==='[')depth++; else if(ch===']'){depth--; if(depth===0){end=i+1;break;}} }
let arr=s.slice(start,end);
// convert JS-ish to JSON
let json = arr
  .replace(/([{,])([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '"":')
  .replace(/:\s*([0-9]+)e([0-9]+)/g, (m,a,b)=> ':' + (Number(a)*Math.pow(10,Number(b))))
  .replace(/:\s*([0-9]+)e\+([0-9]+)/g, (m,a,b)=> ':' + (Number(a)*Math.pow(10,Number(b))));
// handle cases like 6e3 already covered
try {
  const data = JSON.parse(json);
  fs.writeFileSync('tmp_products.json', JSON.stringify(data,null,2), 'utf8');
  console.log('ok cats', data.length, 'articles', data.reduce((n,c)=>n+c.articles.length,0));
} catch(e) {
  console.log('err', e.message);
  fs.writeFileSync('tmp_products_bad.json', json, 'utf8');
  // show around error pos
  const m = e.message.match(/position (\d+)/);
  if(m){ const p=+m[1]; console.log(json.slice(Math.max(0,p-120), p+120)); }
}
