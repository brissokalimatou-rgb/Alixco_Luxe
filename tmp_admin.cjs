const fs=require('fs');
let s=fs.readFileSync('src/pages/admin/AdminDashboard.jsx','utf8');
s = s.replace("  ['gourmettes', 'Gourmettes'],\n  ['bracelets', 'Bracelets'],","  ['bracelets', 'Bracelets (gourmettes, acier/corde)'],");
s = s.replace("  gourmettes: ['Sur la plaque (extérieur)', 'Sur la plaque (intérieur)', 'Sur le fermoir'],\n  bracelets: ['Sur la plaque (extérieur)', 'Sur la plaque (intérieur)', 'Sur le fermoir'],","  bracelets: ['Sur la plaque (extérieur)', 'Sur la plaque (intérieur)', 'Sur le fermoir'],\n  gourmettes: ['Sur la plaque (extérieur)', 'Sur la plaque (intérieur)', 'Sur le fermoir'],");
fs.writeFileSync('src/pages/admin/AdminDashboard.jsx', s);
console.log('ok');
