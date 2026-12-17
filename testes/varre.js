// Gera pessoas variadas e mede quanto o cardápio desvia das metas. Uso: node testes/varre.js [quantas]
const C = require('../web/calculo.js'), G = require('../engine/gerador.js'), CF = require('../web/comofazer.js'), N = +process.argv[2] || 3000;
let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647, de = a => a[Math.floor(R() * a.length)], ent = (a, b) => a + R() * (b - a);
const defeitos = {}, anota = (q, A, x) => (defeitos[q] = defeitos[q] || []).push([x, A]);
const NAO = ['vermelha', 'frango', 'peixe', 'mar', 'ovo', 'leite', 'gluten', 'feijao', 'veg'], ruins = [], cau = {};
for (let i = 0; i < N; i++) {
  const sexo = de(['m', 'f']), altura = Math.round(sexo === 'm' ? ent(155, 200) : ent(145, 185)), imc = ent(17.5, 45), peso = Math.round(imc * (altura / 100) ** 2 * 10) / 10;
  const A = { sexo, corpo: { idade: Math.round(ent(18, 75)), altura, peso }, med: { semfita: true }, obj: de(['cut', 'bulk', 'recomp', 'corrida', 'saude']), nivel: de('0123'.split('')), modal: de(['acad', 'corr', 'ambos']), dias: de('23456'.split('')), tempo: de(['30', '45', '60', '75']), divisao: 'auto', metodo: 'faixa', rotina: de(['sent', 'pe', 'bracal']), passos: de(['3', '6', '10', '13']), refeicoes: de('3456'.split('')), preparo: de(['cong', 'fresco', 'compra', 'misto']), naocome: R() < .5 ? ['nenhum'] : R() < .3 ? ['veg', 'ovo', 'leite'] : [de(NAO)], orcamento: de(['eco', 'medio', 'livre']), supl: de([['whey', 'cafeina'], ['nada']]) };
  const r = C.calcula(A), p = G.gera(A, r), t = p.refeicoes.reduce((a, m) => ({ k: a.k + m.kcal, p: a.p + m.p, c: a.c + m.c, g: a.g + m.g }), { k: 0, p: 0, c: 0, g: 0 });
  // defeitos que a auditoria de 16/12/2026 achou: nenhum pode voltar
  const its = p.refeicoes.flatMap(m => m.itens), bmi = peso / (altura / 100) ** 2;
  for (const x of its) { if (!/[a-zç]{3}.*\(|g de /i.test(x.texto) || /^\s*\(/.test(x.texto)) anota('alimento sem nome', A, x.texto); if (x.k === 'tofu' && x.g > 250 || x.k === 'ovo' && x.g > 150) anota('porção exagerada', A, x.texto); }
  const w = p.suplementos.find(x => x.nome === 'Whey'); if (w && /já está/.test(w.dose) !== its.some(x => x.k === 'whey')) anota('texto do whey falso', A, w.dose);
  if (A.supl.includes('cafeina') && !p.suplementos.some(x => x.nome === 'Cafeína')) anota('cafeína ignorada', A, '');
  if (p.compras.some(x => /cozid|grelhad|assad/.test(x) && !/clara/.test(x))) anota('compra em peso pronto', A, p.compras.find(x => /cozido|grelhado|assad/.test(x)));
  if (p.refeicoes[0].p < 8) anota('café com menos de 8 g de proteína', A, p.refeicoes[0].p);
  if (p.treino.dias.length !== +A.dias) anota('dias errados', A, p.treino.dias.length);
  for (const D of p.treino.dias) { const mus = D.exercicios.filter(e => e.figura !== 'corrida'), co = D.exercicios.filter(e => e.figura === 'corrida'), min = (mus.length ? G.duracao(mus) : 5) + co.reduce((s, e) => s + +(/(\d+) min/.exec(e.reps)[1]), 0);
    if (min > +A.tempo * 1.1 + 2 && !/tiros|limite/.test(co[0]?.reps || '')) anota('treino passa do tempo', A, Math.round(min) + ' de ' + A.tempo); if (mus.length === 1) anota('um exercício só', A, D.nome);
    if (A.nivel === '0' && (co.some(e => /tiros|limite|longa/.test(e.reps + e.nome)) || mus.some(e => /livre|(Supino|inclinado|Desenvolvimento|Stiff|curvada).* com barra/.test(e.nome) || e.reps === '4–6'))) anota('puxado para iniciante', A, D.exercicios.map(e => e.nome).join());
    for (const e of D.exercicios) if (!CF.achar(e)) anota('sem passo a passo', A, e.nome); }
  if (A.modal !== 'corr') { const g = new Set(p.treino.dias.flatMap(D => D.exercicios.map(e => e.figura))), um = l => l.some(x => g.has(x)); if (!um(['agachamento', 'legpress', 'extensora']) || !um(['stiff', 'flexora', 'hip']) || !um(['supino', 'inclinado']) || !um(['puxada', 'remada', 'remadabaixa'])) anota('músculo grande sem treino na semana', A, p.treino.divisao + ' ' + A.tempo); }
  if ((bmi < 18.5 || (A.corpo.idade >= 60 && bmi < 22)) && (r.adj < 0 || !p.avisos.length)) anota('déficit para quem está magro', A, r.meta);
  if ((t.k < r.meta * .95 || t.p < r.p * .9) && !p.avisos.some(x => /abaixo da meta/.test(x))) anota('cardápio abaixo da meta sem aviso', A, t.k);
  const dk = t.k / r.meta - 1, dp = t.p / r.p - 1, dg = t.g / r.g - 1;
  if (Math.abs(dk) > .05 || dp < -.1) { ruins.push({ dk, dp, dg, r, A }); for (const c of [A.naocome[0], 'obj ' + A.obj, 'ref ' + A.refeicoes, 'orc ' + A.orcamento, 'kcal ' + Math.round(r.meta / 500) * 500]) cau[c] = (cau[c] || 0) + 1; }
}
console.log(`${ruins.length} de ${N} (${(100 * ruins.length / N).toFixed(1)}%) com kcal fora de 5% ou proteína mais de 10% abaixo`);
if (ruins.length) { console.log(Object.entries(cau).sort((a, b) => b[1] - a[1]).slice(0, 24).map(x => x.join(': ')).join(' | ')); for (const x of ruins.sort((a, b) => Math.abs(b.dk) - Math.abs(a.dk)).slice(0, 6)) console.log((100 * x.dk).toFixed(0) + '% kcal', (100 * x.dp).toFixed(0) + '% prot', (100 * x.dg).toFixed(0) + '% gord', x.r.meta, x.r.p, x.A.sexo, x.A.corpo.peso, x.A.obj, x.A.refeicoes + ' ref', x.A.naocome[0], x.A.orcamento, x.A.preparo, x.A.supl[0]); }
for (const [q, l] of Object.entries(defeitos)) console.log('DEFEITO', q + ':', l.length, '| ex.:', l[0][0], '|', JSON.stringify(l[0][1]).slice(0, 330));
if (!Object.keys(defeitos).length) console.log('nenhum dos defeitos conhecidos');
process.exit(Object.keys(defeitos).length || ruins.length / N > .02 ? 1 : 0);
