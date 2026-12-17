"""Testa a versão de iPhone no Brave do Windows (perfil temporário): instalação, uso sem internet, 3D e atualização.
Não substitui um iPhone: o Safari não roda aqui. Uso: python3 testes/ios.py  -> fotos em testes/saida/ios-*.png"""
import http.server,json,threading,os,subprocess,functools,sys,time,tempfile,shutil
A=os.path.dirname(os.path.abspath(__file__));SAIDA=A+'/saida';os.makedirs(SAIDA,exist_ok=True);PORTA=8144
T=tempfile.mkdtemp();V1,V2=T+'/1',T+'/2';B='/dieta-treino-app/'
subprocess.run([sys.executable,A+'/../ios/montar.py',V1],check=True)
# segunda versão: muda uma tela e monta de novo, a partir de uma cópia do projeto
shutil.copytree(A+'/../web',T+'/p/web');shutil.copytree(A+'/../ios',T+'/p/ios')
s=open(T+'/p/web/index.html',encoding='utf8').read();open(T+'/p/web/index.html','w',encoding='utf8').write(s.replace('<h1>Ajustes</h1>','<h1>Ajustes 2</h1>'))
subprocess.run([sys.executable,T+'/p/ios/montar.py',V2],check=True)
E={'raiz':V1,'fora':False,'pedidos':[],'nega':0};fim=threading.Event();dados={}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def translate_path(s,p):return E['raiz']+'/'+p.split('?')[0][len(B):]
    def resp(s,b,tipo='text/html; charset=utf-8'):s.send_response(200);s.send_header('Content-Type',tipo);s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
    def do_GET(s):
        p=s.path
        if p=='/testes':return s.resp(open(A+'/ios.html','rb').read())
        if p=='/espera':fim.wait(100);time.sleep(.3);return s.resp(b'')
        if p=='/plano':return s.resp(open(A+'/plano-1.0.1.json','rb').read())
        if p=='/pedidos':r=json.dumps(E['pedidos']).encode();E['pedidos']=[];return s.resp(r)
        if p=='/cai':E['fora']=True;return s.resp(b'')
        if p=='/volta2':E.update(fora=False,raiz=V2);return s.resp(b'')
        if not p.startswith(B):s.send_response(404);s.end_headers();return
        if E['fora']:E['nega']+=1;s.close_connection=True;s.connection.close();return
        if p==B:s.path=B+'index.html'
        E['pedidos'].append(p[len(B):]);super().do_GET()
    def do_POST(s):dados.update(json.loads(s.rfile.read(int(s.headers['Content-Length']))));s.resp(b'');fim.set()
http.server.ThreadingHTTPServer.handle_error=lambda *a:None
v=http.server.ThreadingHTTPServer(('127.0.0.1',PORTA),H);v.daemon_threads=True;threading.Thread(target=v.serve_forever,daemon=True).start()
W=r'C:\Users\HOME\AppData\Local\Temp\claude-brave-ios';L='/mnt/c/Users/HOME/AppData/Local/Temp/claude-brave-ios';os.makedirs(L,exist_ok=True)
shutil.copy(A+'/foto.ps1',L)
def foto(nome,url,ua='',js=''):
    subprocess.run(['powershell.exe','-NoProfile','-ExecutionPolicy','Bypass','-File',W+r'\foto.ps1','-Url',f'http://localhost:{PORTA}{url}','-Saida',f'{W}\\{nome}.png']+(['-UA',ua] if ua else [])+(['-Js',js] if js else []),cwd='/mnt/c',timeout=90)
    shutil.copy(f'{L}/{nome}.png',f'{SAIDA}/ios-{nome}.png')
IP='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) '
SAF=IP+'Version/18.5 Mobile/15E148 Safari/604.1'
foto('safari',B,SAF);foto('instagram',B,IP+'Mobile/15E148 Instagram 390.0.0')
foto('android',B,'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
ENTRA="localStorage.setItem('dt_navegador','1');fetch('/plano').then(r=>r.json()).then(p=>{for(const k in p)localStorage.setItem(k,p[k]);location.href='"+B+"index.html#%s'})"
foto('hoje',B,SAF,ENTRA%'hoje');foto('ajustes',B,SAF,ENTRA%'config')
subprocess.Popen(['/mnt/c/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe','--headless=new','--user-data-dir='+W+rf'\app{os.getpid()}','--no-first-run','--window-size=1240,900','--screenshot='+W+r'\app.png',f'http://localhost:{PORTA}/testes'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,cwd='/mnt/c')
fim.wait(150)
for n,ok in dados.get('testes',[]):print('OK   ' if ok is True else 'FALHA',n,'' if ok is True else ok)
if dados.get('erro'):print('ERRO',dados['erro'])
if not dados:print('ERRO: o teste não respondeu')
subprocess.run(['powershell.exe','-NoProfile','-Command',"Get-CimInstance Win32_Process -Filter \"Name='brave.exe'\" | Where-Object {$_.CommandLine -like '*claude-brave-ios*'} | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"],cwd='/mnt/c')
shutil.rmtree(T,ignore_errors=True)
sys.exit(0 if dados.get('testes') and all(x[1] is True for x in dados['testes']) and not dados.get('erro') else 1)
