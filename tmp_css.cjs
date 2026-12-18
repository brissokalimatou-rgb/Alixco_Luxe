const fs=require('fs');
let s=fs.readFileSync('src/index.css','utf8');
if(!s.includes('scroll-padding-top')){
  s=s.replace('html {', "html {\n  scroll-padding-top: 7.5rem;");
  fs.writeFileSync('src/index.css', s);
  console.log('added');
} else console.log('exists');
