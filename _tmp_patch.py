path = r"src\pages\admin\AdminDashboard.jsx"
t = open(path, encoding='utf-8').read()
t=t.replace("{ cle: STATUT_CLOTURE, label: 'Cl�tur�es' }", "{ cle: STATUT_CLOTURE, label: 'Clôturées' }")
t=t.replace("'La mise � jour du statut a �chou�. R�essayez.',", "'La mise à jour du statut a échoué. Réessayez.',")
open(path,'w',encoding='utf-8',newline='\n').write(t)
print('ok')
