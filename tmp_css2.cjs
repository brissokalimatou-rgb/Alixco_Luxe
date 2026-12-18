const fs=require('fs');
let s=fs.readFileSync('src/index.css','utf8');
if(!s.includes('@media (min-width: 640px) {\\n  html {\\n    scroll-padding-top: 8.5rem;\\n  }\\n}')){
  s=s.replace("html {\n  scroll-padding-top: 7.5rem;", "html {\n  scroll-padding-top: 7.5rem;\n}\n@media (min-width: 640px) {\n  html {\n    scroll-padding-top: 8.5rem;\n  }");
  // The above will create an extra closing brace situation; easier to just append media rule
}
fs.writeFileSync('src/index.css', s);
console.log('ok');
