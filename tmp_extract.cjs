const fs=require('fs');
const s=fs.readFileSync('dist/assets/index-CL_vcTp2.js','utf8');
const start=s.indexOf('[{id:\"gourdes\",nom:\"Gourdes\"');
let i=start,depth=0,end=start;
for(;i<s.length;i++){const ch=s[i]; if(ch==='[')depth++; else if(ch===']'){depth--; if(depth===0){end=i+1;break;}} }
const arr=s.slice(start,end);
function splitTopLevelObjects(str){
  let depth=0, cur='', inS=false, esc=false; const items=[];
  for(let i=0;i<str.length;i++){
    const ch=str[i]; cur+=ch;
    if(inS){ if(esc){esc=false;} else if(ch==='\\'){esc=true;} else if(ch==='\"'){inS=false;} continue; }
    if(ch==='\"'){inS=true; continue;}
    if(ch==='{'||ch==='[') depth++;
    if(ch==='}'||ch===']') depth--;
    if(depth===0 && (ch===']' || ch==='}')) {
      // end of object maybe
    }
    if(depth===0 && ch===','){ items.push(cur.slice(0,-1).trim()); cur=''; }
  }
  if(cur.trim()) items.push(cur.trim());
  return items;
}
// get categories
const inner = arr.slice(1,-1).trim();
const cats = splitTopLevelObjects(inner);
const out=[];
for(const c of cats){
  const id=(c.match(/id:"([^"]+)"/)||[])[1];
  const nom=(c.match(/nom:"([^"]+)"/)||[])[1];
  const artIdx=c.indexOf('articles:[');
  const ainner=c.slice(artIdx+'articles:['.length, c.lastIndexOf(']}'.length? c.lastIndexOf(']') : c.length));
  // find articles array bounds
  let ai=artIdx+'articles:['.length-1; let d=0, aend=ai;
  for(let k=ai;k<c.length;k++){const ch=c[k]; if(ch==='[')d++; if(ch===']'){d--; if(d===0){aend=k; break;}}}
  const artsStr=c.slice(ai+1,aend);
  // split articles
  let depth2=0, cur='', inS=false, esc=false; const items=[];
  for(let j=0;j<artsStr.length;j++){
    const ch=artsStr[j]; cur+=ch;
    if(inS){ if(esc){esc=false;} else if(ch==='\\'){esc=true;} else if(ch==='\"'){inS=false;} continue; }
    if(ch==='\"'){inS=true; continue;}
    if(ch==='{') depth2++; if(ch==='}') depth2--;
    if(depth2===0 && ch===','){ items.push(cur.slice(0,-1).trim()); cur=''; }
  }
  if(cur.trim()) items.push(cur.trim());
  const articles=items.map(it=>({
    id:(it.match(/id:"([^"]+)"/)||[])[1],
    nom:(it.match(/nom:"([^"]+)"/)||[])[1],
    image:(it.match(/image:"([^"]+)"/)||[])[1],
    prixBase:(it.match(/prixBase:([^,}]+)/)||[])[1],
    materiau:(it.match(/materiau:"([^"]+)"/)||[])[1],
    description:(it.match(/description:"((?:[^"\\]|\\.)*)"/)||[])[1],
  }));
  out.push({id,nom,articles});
}
fs.writeFileSync('tmp_products.json', JSON.stringify(out,null,2),'utf8');
console.log('cats', out.length);
for(const c of out){ console.log('CAT', c.id,'|',c.nom,'|',c.articles.length); }
