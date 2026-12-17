"""Testa as telas no Brave do Windows, em tamanho de celular e perfil temporário.
Uso: python3 testes/telas.py [pasta web]  -> resultado na tela e foto em testes/saida/telas.png"""
import http.server,json,threading,os,subprocess,functools,sys,time
A=os.path.dirname(os.path.abspath(__file__));R=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else A+'/../web'
SAIDA=A+'/saida';os.makedirs(SAIDA,exist_ok=True);fim=threading.Event();PORTA=8143;dados={}
PAG=open(A+'/telas.html',encoding='utf8').read()
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
    def do_GET(s):
        if s.path=='/telas':
            b=PAG.encode();s.send_response(200);s.send_header('Content-Type','text/html; charset=utf-8');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
        elif s.path=='/velho':
            b=open(A+'/plano-1.0.1.json','rb').read();s.send_response(200);s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
        elif s.path=='/espera':fim.wait(100);time.sleep(.3);s.send_response(204);s.end_headers()   # segura o load (e a foto) até o teste acabar
        else:super().do_GET()
    def do_POST(s):dados.update(json.loads(s.rfile.read(int(s.headers['Content-Length']))));s.send_response(204);s.end_headers();fim.set()
http.server.ThreadingHTTPServer.handle_error=lambda *a:None   # o navegador cancela downloads ao fechar telas
v=http.server.ThreadingHTTPServer(('127.0.0.1',PORTA),functools.partial(H,directory=R));v.daemon_threads=True;threading.Thread(target=v.serve_forever,daemon=True).start()
W=r'C:\Users\HOME\AppData\Local\Temp\claude-brave-telas';L='/mnt/c/Users/HOME/AppData/Local/Temp/claude-brave-telas';os.makedirs(L,exist_ok=True)
foto=L+'/telas.png'
if os.path.exists(foto):os.remove(foto)
p=subprocess.Popen(['/mnt/c/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe','--headless=new','--user-data-dir='+W+rf'\perfil{os.getpid()}','--no-first-run','--hide-scrollbars','--window-size=1640,1760','--screenshot='+W+r'\telas.png',f'http://localhost:{PORTA}/telas'],stdout=open(SAIDA+'/brave.log','w'),stderr=subprocess.STDOUT,cwd='/mnt/c')
fim.wait(110)
for _ in range(60):
    if os.path.exists(foto) and os.path.getsize(foto)>1000:break
    time.sleep(.5)
time.sleep(1)
if os.path.exists(foto):open(SAIDA+'/telas.png','wb').write(open(foto,'rb').read())
for n,ok in dados.get('testes',[]):print('OK   ' if ok is True else 'FALHA',n,'' if ok is True else ok)
if dados.get('erro'):print('ERRO',dados['erro'])
subprocess.run(['powershell.exe','-NoProfile','-Command',"Get-CimInstance Win32_Process -Filter \"Name='brave.exe'\" | Where-Object {$_.CommandLine -like '*claude-brave-telas*'} | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"],cwd='/mnt/c')
sys.exit(0 if dados.get('testes') and all(x[1] is True for x in dados['testes']) and not dados.get('erro') else 1)
