# Assemble l'application installable à partir des fichiers de la page : python3 pwa/build.py
import hashlib,json,os,re,shutil,subprocess,zipfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=R+'/pwa';D=R+'/petit-goban-pwa'
shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
for f in ['style.css','engine.js','langue.js','diagram.js','problems.js','lessons.js','valeur.js','liens.js','voie.js','esprit.js','livre.js','livre-couverture.jpg','livre-fin.jpg','lexique.js','coach.js','parole.js','sensei.js','maitre.js','cerveau-lien.js','cerveau.js','musique.js','duel.js','reseau.js','jardin.mp3','estampe.jpg','LICENCES.txt','meteo.js','grue.js','ciel.js','clarte.js','air.js','nature.js','paysage.js','heure.js','jardin.js','lumiere.js','piece.js','photo.js','poussiere.js','scene.js','regles.js','scan.js','compte.js','app.js']:shutil.copy(R+'/'+f,D)
for f in ['fonts','lib','icons','captures']:shutil.copytree(P+'/'+f,D+'/'+f)
shutil.copytree(R+'/nature',D+'/nature')
subprocess.run(['node',R+'/langues/outil.js'],check=True);shutil.copytree(R+'/l',D+'/l')
for f in ['pwa.js','manifest.webmanifest','LISEZMOI.txt','_headers']:shutil.copy(P+'/'+f,D)
faces=[('Zen Kaku Gothic New','zen',(500,700,900)),('Nunito','nunito',(600,700,800)),('Fredoka','fredoka',(500,600))]
open(D+'/fonts.css','w').write('\n'.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url(fonts/{f}-{w}.woff2) format("woff2")}}' for n,f,W in faces for w in W)
+'\n/* polices livrées sans cyrillique : tout le russe prend celle de l\'appareil */\n:root:root:lang(ru){--f:system-ui,Roboto,"Segoe UI",sans-serif;--h:var(--f)}\n')
h=open(R+'/index.html').read()
h=re.sub(r'<link rel="preconnect"[^\n]*\n','',h);h,a=re.subn(r'<link href="https://fonts.googleapis[^>]*>','<link rel="stylesheet" href="fonts.css">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#212426">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Petit Goban">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">\n<meta name="format-detection" content="telephone=no">\n<link rel="icon" href="icons/192.png">\n<link rel="apple-touch-icon" href="icons/180.png">',h)
h,b=re.subn(r'https://cdn.jsdelivr.net/npm/three@[^"]*','lib/three.min.js',h);h=h.replace('initial-scale=1"','initial-scale=1,viewport-fit=cover"').replace('</body>','<script>charge(\'pwa.js\')</script>\n</body>')
assert a==1 and b==1 and 'https://' not in re.sub(r'http://www.w3.org','',h)
open(D+'/index.html','w').write(h)
F=sorted(os.path.relpath(os.path.join(d,f),D) for d,_,fs in os.walk(D) for f in fs if f not in('LISEZMOI.txt','_headers','index.html') and not d.endswith('captures'))
v=hashlib.sha256(open(P+'/sw.js','rb').read()+b''.join(open(D+'/'+f,'rb').read() for f in F+['index.html'])).hexdigest()[:10]
E=lambda L:{('./' if f=='index.html' else f if not f.startswith('l/') else './'+f):hashlib.sha256(open(D+'/'+f,'rb').read()).hexdigest()[:12] for f in L}
open(D+'/sw.js','w').write(open(P+'/sw.js').read().replace('__V__',v).replace('__F__',json.dumps(E(['index.html']+[f for f in F if not f.startswith('l/')]))).replace('__G__',json.dumps(E([f for f in F if f.startswith('l/')]))))
with zipfile.ZipFile(D+'.zip','w',zipfile.ZIP_DEFLATED) as z:
    for d,_,fs in os.walk(D):
        for f in fs:p=os.path.join(d,f);z.write(p,os.path.relpath(p,D))
print(v,len(F),'fichiers',os.path.getsize(D+'.zip')//1024,'Ko')
