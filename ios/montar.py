"""Monta o site do iPhone: web/ (telas e contas, iguais às do Android) + ios/ (o que é só do iPhone).
Uso: python3 ios/montar.py PASTA_DE_SAIDA [link do APK]"""
import sys,os,shutil,hashlib,json
A=os.path.dirname(os.path.abspath(__file__));S=os.path.abspath(sys.argv[1])
APK=sys.argv[2] if len(sys.argv)>2 else 'https://github.com/Roberto-Lins/dieta-treino-app/releases/latest'
if os.path.exists(S) and os.listdir(S):sys.exit('a pasta de saída precisa estar vazia: '+S)
shutil.copytree(A+'/../web',S,dirs_exist_ok=True);shutil.copytree(A+'/icones',S+'/icones')
for f in ('manifest.webmanifest','pwa.js','pwa.css','instalar.html','sw.js'):shutil.copy(A+'/'+f,S)
CAB='''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icones/180.png"><link rel="icon" href="icones/192.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Dieta e treino"><meta name="apple-mobile-web-app-status-bar-style" content="black">
<link rel="stylesheet" href="pwa.css"><script src="pwa.js"></script>
</head>'''
for f in ('index.html','inicio.html','instalar.html'):
    s=open(f'{S}/{f}',encoding='utf8').read();assert s.count('</head>')==1 and s.count('name="viewport"')==1,f
    if 'viewport-fit' not in s:s=s.replace('initial-scale=1"','initial-scale=1,viewport-fit=cover"',1)
    assert 'viewport-fit=cover' in s,f
    s=s.replace('</head>',CAB).replace('__APK__',APK);open(f'{S}/{f}','w',encoding='utf8').write(s)
arq={}
for d,_,fs in os.walk(S):
    for f in fs:
        p=os.path.relpath(os.path.join(d,f),S)
        if p!='sw.js':arq[p]=hashlib.sha256(open(os.path.join(d,f),'rb').read()).hexdigest()[:16]
s=open(S+'/sw.js',encoding='utf8').read();assert s.count('{}/*ARQ*/')==1
open(S+'/sw.js','w',encoding='utf8').write(s.replace('{}/*ARQ*/',json.dumps(dict(sorted(arq.items())))))
open(S+'/.nojekyll','w').close();print(len(arq),'arquivos em',S)
