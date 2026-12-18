const fs=require('fs');
let s=fs.readFileSync('src/pages/NosArticles.jsx','utf8');
s = s.replace(
  "const ORDRE_CATEGORIES = ['Gourdes', 'Colliers', 'Montres', 'Gourmettes', 'Bracelets', 'Agendas']",
  "const ORDRE_CATEGORIES = ['Gourdes', 'Colliers', 'Montres', 'Bracelets', 'Agendas', 'Portefeuilles']"
);
fs.writeFileSync('src/pages/NosArticles.jsx', s);
console.log('ok');
