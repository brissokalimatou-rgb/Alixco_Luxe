const fs=require('fs');
let s=fs.readFileSync('src/index.css','utf8');
// clean up potential mess
s = s.replace("html {\n  scroll-padding-top: 7.5rem;\n}\n@media (min-width: 640px) {\n  html {\n    scroll-padding-top: 8.5rem;\n  }", "html {\n  scroll-padding-top: 8.25rem;\n}\n@media (min-width: 640px) {\n  html {\n    scroll-padding-top: 9rem;\n  }");
// if not replaced (different shape), do simpler
if(!s.includes('scroll-padding-top: 8.25rem')){
  s=fs.readFileSync('src/index.css','utf8');
  s=s.replace(/html \{\n  scroll-padding-top:[^}]+\}/,'html {\n  scroll-padding-top: 8.25rem;\n}\n@media (min-width: 640px) {\n  html {\n    scroll-padding-top: 9rem;\n  }\n}');
}
fs.writeFileSync('src/index.css', s);
console.log('ok');
