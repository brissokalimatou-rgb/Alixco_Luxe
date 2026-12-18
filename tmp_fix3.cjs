const fs=require('fs');
let s=fs.readFileSync('src/data/products.js','utf8');
const old=`        "id": "portefeuille-cuir-personnalise-5",
        "nom": "Portefeuille Cuir Personnalisé — Variante 5",
        "image": "/images/produits/WhatsApp Image 2026-12-05 at 21.40.14.jpeg",`;
const neu=`        "id": "portefeuille-cuir-personnalise-5",
        "nom": "Portefeuille Cuir Personnalisé — Variante 5",
        "image": "/images/produits/portefeuille-noir-love.jpg",`;
if(!s.includes(old)) throw new Error('not found');
s=s.replace(old, neu);
fs.writeFileSync('src/data/products.js',s); console.log('ok');
