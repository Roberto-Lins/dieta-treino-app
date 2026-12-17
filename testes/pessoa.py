"""Responde ao questionário REAL do app, no Brave do Windows, como se fosse uma pessoa, e imprime o resultado em JSON.
Uso: python3 testes/pessoa.py pessoa.json [saida.json] [--web PASTA]
pessoa.json: {"sexo":"m|f","idade":31,"altura":180,"peso":95,"med":{"pescoco":40,"abdome":100} ou {"pescoco","cintura","quadril"} ou null,
 "triagem":"nenhuma|gest|menor|doenca|ta|remedio","obj":"cut|bulk|recomp|corrida|saude","nivel":"0|1|2|3","modal":"acad|corr|ambos","dias":"2-6","tempo":"30|45|60|75",
 "divisao":"auto|fb|ul|ppl|abcd","metodo":"faixa|piramide|forca|tanto","rotina":"sent|pe|bracal","passos":"3|6|10|13","refeicoes":"3-6","preparo":"cong|fresco|compra|misto",
 "naocome":["nenhum"] ou lista de vermelha|frango|peixe|mar|ovo|leite|gluten|feijao|veg,"orcamento":"eco|medio|livre","supl":["nada"] ou lista de whey|creatina|cafeina}"""
import http.server,json,threading,os,subprocess,functools,sys,shutil
A=os.path.dirname(os.path.abspath(__file__));a=sys.argv[1:];R=A+'/../web'
if '--web' in a:i=a.index('--web');R=a[i+1];del a[i:i+2]
P=open(a[0],encoding='utf8').read();json.loads(P);fim=threading.Event();out={}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*x):pass
    def manda(s,b,t):s.send_response(200);s.send_header('Content-Type',t+'; charset=utf-8');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
    def do_GET(s):
        if s.path=='/pessoa':s.manda(open(A+'/pessoa.html','rb').read(),'text/html')
        elif s.path=='/dados':s.manda(P.encode(),'application/json')
        else:super().do_GET()
    def do_POST(s):out.update(json.loads(s.rfile.read(int(s.headers['Content-Length']))));s.send_response(204);s.end_headers();fim.set()
http.server.ThreadingHTTPServer.handle_error=lambda *x:None
v=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));v.daemon_threads=True;threading.Thread(target=v.serve_forever,daemon=True).start()
nome=f'claude-brave-pessoa-{os.getpid()}'
subprocess.Popen(['/mnt/c/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe','--headless=new',rf'--user-data-dir=C:\Users\HOME\AppData\Local\Temp\{nome}','--no-first-run','--disable-gpu','--window-size=420,900',f'http://localhost:{v.server_address[1]}/pessoa'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,cwd='/mnt/c')
ok=fim.wait(120)
subprocess.run(['powershell.exe','-NoProfile','-Command',f"Get-CimInstance Win32_Process -Filter \"Name='brave.exe'\" | Where-Object {{$_.CommandLine -like '*{nome}*'}} | ForEach-Object {{ Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }}"],cwd='/mnt/c')
shutil.rmtree('/mnt/c/Users/HOME/AppData/Local/Temp/'+nome,ignore_errors=True)
if not ok:out['erros']=['o navegador não terminou em 120 s']
t=json.dumps(out,ensure_ascii=False,indent=1)
if len(a)>1:open(a[1],'w',encoding='utf8').write(t)
else:print(t)
sys.exit(1 if out.get('erros') else 0)
