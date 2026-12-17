"""Compara web/calculo.js com scripts/calculos.py da skill nutricionista, em pessoas sorteadas.
Uso: python3 testes/paridade.py [pasta da skill]"""
import sys,os,json,random,subprocess,re,io,contextlib,types
sys.path.insert(0,os.path.join(sys.argv[1] if len(sys.argv)>1 else os.path.expanduser('~/.claude/skills/nutricionista'),'scripts'))
sys.dont_write_bytecode=True
import calculos as K
random.seed(11);P=[]
for _ in range(2000):
    s=random.choice('mf');h=random.randint(150,200) if s=='m' else random.randint(142,185);imc=random.uniform(17,48);w=round(imc*(h/100)**2,1)
    c=round((.5+(imc-25)*.013)*h*2)/2;nk=round((38 if s=='m' else 32)+(imc-25)*.35)
    med={'pescoco':nk,'abdome':c} if s=='m' else {'pescoco':nk,'cintura':c*.92//.5*.5,'quadril':round(95+(imc-25)*2.2)}
    P.append(dict(sexo=s,corpo=dict(idade=random.randint(18,80),altura=h,peso=w),med=med if random.random()<.7 else {'semfita':True},obj=random.choice(['cut','bulk','recomp','corrida','saude']),nivel=random.choice('0123'),modal=random.choice(['acad','corr','ambos']),dias=random.choice('23456'),tempo=random.choice(['30','45','60','75']),rotina=random.choice(['sent','pe','bracal']),passos=random.choice(['3','6','10','13'])))
js=json.loads(subprocess.run(['node','-e',"const C=require('./web/calculo.js');const P=JSON.parse(require('fs').readFileSync(0));console.log(JSON.stringify(P.map(A=>C.calcula(A))))"],input=json.dumps(P),capture_output=True,text=True,check=True,cwd=os.path.dirname(os.path.abspath(__file__))+'/..').stdout)
err=[]
def roda(f,**k):
    b=io.StringIO()
    with contextlib.redirect_stdout(b):f(types.SimpleNamespace(**k))
    return b.getvalue()
for A,r in zip(P,js):
    c=A['corpo'];m=A['med'];s=A['sexo'];w=c['peso'];h=c['altura']
    def dif(n,a,b,tol):
        if (a is None)!=(b is None) or (a is not None and abs(a-b)>tol):err.append((n,a,b,A))
    g=None if 'semfita' in m else K.navy(s,h,m['pescoco'],m['abdome'] if s=='m' else m['cintura'],m.get('quadril'))
    if g is not None and not (3 if s=='m' else 8)<=g<=60:g=None
    dif('gordura',r['bf'],g,.01);mlg=None if g is None else w*(1-g/100)
    _,t=K.tmb_recomendada(s,c['idade'],w,h,mlg,int(A['nivel'])>=3);dif('tmb',r['tmb'],t,.6)
    ex=[f"{ {3.5:'musculacao',8.3:'corrida_8kmh',6:'corrida_caminhada',4.3:'caminhada_6kmh'}[x[0]]}:{x[1]}:{x[2]}" for x in r['sessoes']];mi=sum(x[1]*x[2] for x in r['sessoes'])
    naf=round(min(1.9,{'sent':1.2,'pe':1.375,'bracal':1.55}[A['rotina']]+(.35 if mi>=270 else .175 if mi>=120 else 0)+(.1 if int(A['passos'])>=10 else 0)),6)
    out=roda(K.cmd_get,sexo=s,idade=c['idade'],peso=w,altura=h,mlg=mlg,treinado=int(A['nivel'])>=3,eer=None,fatorial=True,passos=int(A['passos'])*1000,ocupacao={'sent':'sentado','pe':'em_pe','bracal':'bracal'}[A['rotina']],exercicio=ex,naf=None,cruzar=naf)
    get=int(re.search(r'use (\d+) kcal',out).group(1));dif('gasto',r['get'],get,6)
    if r['meta']<t-1:err.append(('meta abaixo do repouso',r['meta'],t,A))
    if r['meta']<min(get,1200 if s=='f' else 1500)-10:err.append(('abaixo do piso',r['meta'],get,A))
    if r['meta']<get*.70-10:err.append(('déficit acima de 30%',r['meta'],get,A))
    o='manutencao' if r['recusa'] else {'cut':'cutting','bulk':'bulking','recomp':'recomposicao'}.get(A['obj'],'manutencao')
    out=roda(K.cmd_macros,peso=w,kcal=r['meta'],mlg=mlg,objetivo=o,peso_referencia=None,altura=h,treino_h_dia=1)
    v={k:int(re.search(k+r'\s+(-?\d+) g',out).group(1)) for k in('proteína','gordura','carboidrato')}
    dif('proteína',r['p'],v['proteína'],1);dif('gordura da dieta',r['g'],v['gordura'],1);dif('carboidrato',r['c'],max(0,v['carboidrato']),3)
print(f'{len(P)} pessoas, {len(err)} diferenças entre o app e a skill')
for e in err[:8]:print(e)
sys.exit(bool(err))
