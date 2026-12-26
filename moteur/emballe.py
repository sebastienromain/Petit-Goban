# Assemble cerveau.js : les deux versions du programme et le réseau, en base64. python3 moteur/emballe.py reseau.bin
import base64,sys,os
D=os.path.dirname(os.path.abspath(__file__));b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
open(D+'/../cerveau.js','w').write('/* Réseau de neurones : KataGo g170e-b10c128, par David J Wu (lightvector) avec Jane Street ; domaine public CC0, https://katagoarchive.org/g170/ ; poids réduits à 8 bits. Programme : moteur/goban.c, d\'après KataGo (LICENCES.txt). */\nself.CERVEAU={w:["'+b(D+'/rapide.wasm')+'","'+b(D+'/simple.wasm')+'"],net:"'+b(sys.argv[1])+'"};\n')
print(os.path.getsize(D+'/../cerveau.js'))
