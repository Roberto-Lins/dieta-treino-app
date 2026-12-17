// Mostra quatro cardápios para leitura. As contas são testadas em testes/paridade.py e testes/varre.js.
const G=require('./gerador.js');
const casos=[
 ['Homem recomposição',{sexo:'m',corpo:{idade:31,altura:180,peso:95},obj:'recomp',nivel:'2',modal:'ambos',dias:'5',tempo:'60',divisao:'auto',metodo:'faixa',rotina:'sent',passos:'6',refeicoes:'5',preparo:'cong',naocome:['mar'],orcamento:'eco',supl:['whey','creatina']},{meta:2500,p:176,c:311,g:61,get:3100,eq:'x',adj:-.18}],
 ['Mulher veg',{sexo:'f',corpo:{idade:30,altura:162,peso:60},obj:'cut',nivel:'0',modal:'acad',dias:'3',tempo:'45',metodo:'tanto',rotina:'pe',passos:'10',refeicoes:'4',preparo:'fresco',naocome:['veg'],orcamento:'medio',supl:['nada']},{meta:1650,p:120,c:180,g:50,get:2000,eq:'x',adj:-.18}],
 ['Corredor sem gluten',{sexo:'m',corpo:{idade:35,altura:180,peso:75},obj:'corrida',nivel:'1',modal:'corr',dias:'4',tempo:'45',rotina:'sent',passos:'6',refeicoes:'3',preparo:'compra',naocome:['gluten','leite'],orcamento:'livre',supl:[]},{meta:2700,p:120,c:420,g:60,get:2700,eq:'x',adj:0}],
 ['Bulk 6 ref',{sexo:'m',corpo:{idade:20,altura:178,peso:68},obj:'bulk',nivel:'3',modal:'acad',dias:'6',tempo:'75',divisao:'ppl',metodo:'piramide',rotina:'sent',passos:'6',refeicoes:'6',preparo:'misto',naocome:['nenhum'],orcamento:'livre',supl:['whey']},{meta:3100,p:122,c:524,g:54,get:2870,eq:'x',adj:.08}],
];
for(const [n,A,r] of casos){const p=G.gera(A,r);const t=p.refeicoes.reduce((a,m)=>({k:a.k+m.kcal,p:a.p+m.p,c:a.c+m.c,g:a.g+m.g}),{k:0,p:0,c:0,g:0});
 console.log(`\n=== ${n}: alvo ${r.meta}/${r.p}/${r.c}/${r.g}  obtido ${t.k}/${t.p}/${t.c}/${t.g}  (${((t.k/r.meta-1)*100).toFixed(1)}% kcal, ${((t.p/r.p-1)*100).toFixed(1)}% prot)`);
 for(const m of p.refeicoes){console.log(` ${m.horario} ${m.nome} ${m.kcal}kcal P${m.p}`);for(const i of m.itens)console.log('   - '+i.texto)}
 console.log(' treino:',p.treino.divisao,p.treino.dias.map(d=>d.nome+'('+d.exercicios.length+')').join(', '));console.log(' subs:',p.substituicoes.map(s=>s.opcoes.slice(0,2).join(' | ')).join(' // '));}
