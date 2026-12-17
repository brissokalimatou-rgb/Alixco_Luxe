const fs=require('fs');
const s=fs.readFileSync('dist/assets/index-CL_vcTp2.js','utf8');
const start=s.indexOf('id:"gourdes",nom:"Gourdes"');
console.log('start', start);
console.log(s.slice(Math.max(0,start-60), start+120));
