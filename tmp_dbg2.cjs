const fs=require('fs');
const s=fs.readFileSync('dist/assets/index-CL_vcTp2.js','utf8');
const marker='[{id:\"gourdes\",nom:\"Gourdes\"';
const start=s.indexOf(marker);
let i=start,depth=0,end=start;
for(;i<s.length;i++){const ch=s[i]; if(ch==='[')depth++; else if(ch===']'){depth--; if(depth===0){end=i+1;break;}} }
const arr=s.slice(start,end);
console.log(arr.slice(0,120));
console.log(arr.slice(-120));
