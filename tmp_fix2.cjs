const fs=require('fs');
let s=fs.readFileSync('src/data/products.js','utf8');
const old=`        "id": "mug-isotherme-bleu-avec-paille",
        "nom": "Mug Isotherme Bleu avec Paille",
        "image": "/images/produits/gourde-mug-bleu.jpg",
        "prixBase": 6000,
        "materiau": "bois-cuir",
        "description": "Gourde isotherme personnalisable par gravure laser, élégante et durable au quotidien."`;
const neu=`        "id": "mug-isotherme-bleu-avec-paille",
        "nom": "Mug Isotherme Bleu avec Paille",
        "image": "/images/produits/gourde-mug-bleu.jpg",
        "prixBase": 6000,
        "materiau": "bois-cuir",
        "typeGourde": "Isothermique",
        "description": "Gourde isotherme personnalisable par gravure laser, élégante et durable au quotidien."`;
if(!s.includes(old)) throw new Error('not found');
s=s.replace(old, neu);
fs.writeFileSync('src/data/products.js',s);
console.log('ok');
