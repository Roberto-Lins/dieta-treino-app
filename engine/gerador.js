/* Gerador do plano do app público: dieta em gramas (TACO) e treino pré-programado.
   Mesma lógica da skill nutricionista, em JS, sem internet. Entrada: respostas do questionário (A) e o cálculo (r).
   Saída: objeto no formato app/plano que as telas Hoje, Dieta e Treino já leem. */
(function (root) {
  'use strict';
  const FOODS = root.ALIMENTOS || (typeof require !== 'undefined' ? require('./alimentos.json') : []);
  const F = Object.fromEntries(FOODS.map(f => [f.k, f]));
  const GRUPO = { leite: 'laticinio' };
  const gr = f => GRUPO[f.gr] || f.gr;
  const r5 = (v, s) => Math.max(0, Math.round(v / s) * s);

  /* ---------- medida caseira ---------- */
  function medida(f, g) {
    if (f.un) { const n = Math.round(g / f.un[0] * 2) / 2; if (n <= 0) return ''; const int = Math.floor(n), half = n - int >= .5, fem = f.un[3];
      if (int === 0) return (fem ? 'meia ' : 'meio ') + f.un[1];
      return (int === 1 ? (fem ? '1 ' : '1 ') + f.un[1] : int + ' ' + f.un[2]) + (half ? (fem ? ' e meia' : ' e meio') : ''); }
    if (!f.med) return ''; const [sing, plur, fem, gm] = f.med, x = g / gm; if (x < .2) return '';
    const q = Math.round(x * 4) / 4, int = Math.floor(q), r = q - int;
    const meia = fem ? 'meia' : 'meio';
    if (int === 0) return r === .5 ? meia + ' ' + sing : r === .25 ? 'um quarto de ' + sing : 'três quartos de ' + sing;
    const fr = r === .5 ? (fem ? ' e meia' : ' e meio') : r === .25 ? ' e um quarto' : r === .75 ? ' e três quartos' : '';
    return (int === 1 ? (fem ? '1 ' : '1 ') + sing : int + ' ' + plur) + fr;
  }

  /* ---------- escolha de alimentos ---------- */
  function permitido(f, A, ref) {
    const nao = A.naocome || [], orc = { eco: 1, medio: 2, livre: 3 }[A.orcamento] || 2;
    if (f.cu > orc) return false;
    if (nao.includes('veg') && ['frango', 'vermelha', 'peixe'].some(t => f.tg.includes(t))) return false;
    if (f.tg.some(t => nao.includes(t))) return false;
    if (f.tg.includes('whey') && !(A.supl || []).includes('whey')) return false;
    if (ref.congela && !f.cg && ['base', 'prot', 'veg', 'leg'].some(s => f.sl.includes(s))) return false;
    return true;
  }
  const ops = (slot, A, ref) => FOODS.filter(f => f.sl.includes(slot) && permitido(f, A, ref));
  const pick = (slot, A, ref, n = 0) => { const o = ops(slot, A, ref); return o.length ? o[n % o.length] : null; };

  /* ---------- refeições ---------- */
  const MODELOS = {
    3: [['Café da manhã', 'cafe', .27], ['Almoço', 'principal', .40], ['Jantar', 'principal', .33]],
    4: [['Café da manhã', 'cafe', .24], ['Almoço', 'principal', .33], ['Lanche da tarde', 'lanche', .15], ['Jantar', 'principal', .28]],
    5: [['Café da manhã', 'cafe', .22], ['Lanche da manhã', 'lanche', .10], ['Almoço', 'principal', .30], ['Lanche da tarde', 'lanche', .13], ['Jantar', 'principal', .25]],
    6: [['Café da manhã', 'cafe', .20], ['Lanche da manhã', 'lanche', .09], ['Almoço', 'principal', .28], ['Lanche da tarde', 'lanche', .12], ['Jantar', 'principal', .23], ['Ceia', 'ceia', .08]]
  };
  const HORAS = { 3: ['07:00', '12:30', '19:30'], 4: ['07:00', '12:30', '16:30', '20:00'], 5: ['07:00', '10:00', '12:30', '16:30', '20:00'], 6: ['06:30', '09:30', '12:30', '16:00', '19:30', '22:00'] };

  /* itens: [alimento, gramas iniciais, min, max, fixo?] */
  function montaRefeicao(tipo, A, ref, idx) {
    const it = [], add = (f, g, mn, mx, fixo) => f && it.push({ f, g, mn, mx, fixo: !!fixo });
    if (tipo === 'principal') {
      add(pick('base', A, ref, 0), 150, 50, 560);
      const leg = pick('leg', A, ref, 0); add(leg, 140, 80, 240);
      const prot = pick('prot', A, ref, ref.nPrinc++) || pick('cafe_p', A, ref, 0); add(prot, prot && prot.k === 'ovo' ? 150 : 110, prot && prot.k === 'ovo' ? 100 : 70, prot && prot.k === 'ovo' ? 150 : prot && prot.k === 'tofu' ? 400 : 260);
      add(pick('veg', A, ref, idx), 100, 100, 100, true);
      if (!ref.congela) add(pick('salada', A, ref, idx), 60, 60, 60, true);
      add(F.oleo, 5, 3, 12);
    } else if (tipo === 'cafe') {
      const c = pick('cafe_c', A, ref, 0); add(c, c && c.k === 'aveia' ? 40 : 100, c && c.k === 'aveia' ? 20 : 50, c && c.k === 'aveia' ? 100 : 250);
      const p = pick('cafe_p', A, ref, 0); add(p, p && p.k === 'ovo' ? 150 : 200, p && p.k === 'ovo' ? 50 : 100, p && p.k === 'ovo' ? 150 : 300);
      add(pick('fruta', A, ref, 0), 75, 75, 150);
      if (p && p.k !== 'ovo') { const q = FOODS.find(f => f.k === 'ovo' && permitido(f, A, ref)); if (q) add(q, 100, 0, 100); }
    } else if (tipo === 'lanche') {
      const p = pick('lanche_p', A, ref, idx); add(p, p && p.k === 'whey' ? 30 : 170, p && p.k === 'whey' ? 20 : 100, p && p.k === 'whey' ? 45 : 300);
      add(pick('fruta', A, ref, idx + 1), 100, 75, 200);
      add(pick('lanche_c', A, ref, 0), 30, 0, 120);
    } else {
      const p = pick('lanche_p', A, ref, 1) || pick('cafe_p', A, ref, 0); add(p, 170, 100, 300);
      add(pick('lanche_g', A, ref, 0), 15, 0, 20);
    }
    return it;
  }

  /* ---------- ajuste das gramas (mínimos quadrados com limites, como o plano.py) ---------- */
  function ajusta(it, alvo) {
    const W = { p: 1 / Math.max(alvo.p, 10) ** 2 * 4, c: 1 / Math.max(alvo.c, 10) ** 2, g: 1 / Math.max(alvo.g, 5) ** 2 * .7 };
    const tot = () => it.reduce((s, x) => ({ p: s.p + x.f.p * x.g / 100, c: s.c + x.f.c * x.g / 100, g: s.g + x.f.l * x.g / 100 }), { p: 0, c: 0, g: 0 });
    for (let k = 0; k < 4000; k++) {
      const t = tot(); let mud = 0;
      for (const x of it) { if (x.fixo) continue;
        const wp = t.p > alvo.p ? W.p * .12 : W.p;
        const grad = 2 * ((t.p - alvo.p) * wp * x.f.p + (t.c - alvo.c) * W.c * x.f.c + (t.g - alvo.g) * W.g * x.f.l) / 100 + 2e-6 * (x.g - (x.mn + x.mx) / 2);
        const h = 2 * (wp * x.f.p ** 2 + W.c * x.f.c ** 2 + W.g * x.f.l ** 2) / 1e4 + 4e-6;
        const ng = Math.min(x.mx, Math.max(x.mn, x.g - grad / h * .5)); mud += Math.abs(ng - x.g); x.g = ng; }
      if (mud < .01) break;
    }
    for (const x of it) x.g = Math.max(x.mn, r5(x.g, x.f.st));
    return it;
  }

  function texto(x) {
    const m = medida(x.f, x.g);
    if (x.f.k === 'oleo') return `${x.g} g de ${x.f.n}${m ? ' (' + m + ')' : ''}`;
    if (x.f.un) return `${m} (${x.g} g)`.replace(/^1 /, '1 ');
    return `${x.g} g de ${x.f.n}${m ? ' (' + m + ')' : ''}`;
  }

  function dieta(A, r) {
    const n = +(A.refeicoes || 4), mod = MODELOS[n], hs = HORAS[n], ref = { congela: A.preparo === 'cong', nPrinc: 0 };
    const somaPeso = mod.reduce((s, m) => s + m[2], 0);
    const metas = mod.map(([nome, tipo, w]) => { const share = w / somaPeso, protShare = tipo === 'principal' ? share * .95 + .02 : tipo === 'ceia' ? Math.max(share, .1) : share;
      return { p: r.p * protShare, c: r.c * share, g: r.g * share }; });
    const its = mod.map(([nome, tipo], i) => ajusta(montaRefeicao(tipo, A, ref, i), metas[i]));
    const soma = () => its.flat().reduce((a, x) => ({ p: a.p + x.f.p * x.g / 100, c: a.c + x.f.c * x.g / 100, g: a.g + x.f.l * x.g / 100 }), { p: 0, c: 0, g: 0 });
    const flex = mod.map((m, i) => i).filter(i => mod[i][1] !== 'ceia');
    for (let rodada = 0; rodada < 14; rodada++) {
      const t = soma(), res = { p: r.p - t.p, c: r.c - t.c, g: r.g - t.g };
      if (Math.abs(res.p) < r.p * .03 && Math.abs(res.c) < r.c * .04 && Math.abs(res.g) < r.g * .1) break;
      for (const i of flex) { const sh = mod[i][1] === 'principal' ? .7 / mod.filter(m => m[1] === 'principal').length : .3 / Math.max(1, flex.length - mod.filter(m => m[1] === 'principal').length);
        const cur = its[i].reduce((a, x) => ({ p: a.p + x.f.p * x.g / 100, c: a.c + x.f.c * x.g / 100, g: a.g + x.f.l * x.g / 100 }), { p: 0, c: 0, g: 0 });
        ajusta(its[i], { p: Math.max(0, cur.p + res.p * sh), c: Math.max(0, cur.c + res.c * sh), g: Math.max(0, cur.g + res.g * sh) }); }
    }
    const refeicoes = mod.map(([nome, tipo], i) => {
      const it = its[i];
      const itens = it.filter(x => x.g > 0).map(x => ({ grupo: gr(x.f), kcal: Math.round(x.f.kc * x.g / 100), texto: texto(x), k: x.f.k, g: x.g }));
      const s = it.reduce((a, x) => ({ kcal: a.kcal + x.f.kc * x.g / 100, p: a.p + x.f.p * x.g / 100, c: a.c + x.f.c * x.g / 100, g: a.g + x.f.l * x.g / 100 }), { kcal: 0, p: 0, c: 0, g: 0 });
      const local = tipo === 'principal' ? ({ cong: 'marmita congelada', fresco: 'feito na hora', compra: 'comprado pronto', misto: '' }[A.preparo] || '') : '';
      let obs = '';
      if (tipo === 'principal' && ref.congela) obs = 'Pese depois de pronto e antes de congelar. Salada crua e ovo não vão para o congelador: monte na hora.';
      if (tipo === 'principal' && A.preparo === 'compra') obs = 'No restaurante, use as medidas caseiras: a colher de servir e a concha valem como na lista.';
      return { nome, horario: hs[i], local, itens, kcal: Math.round(s.kcal), p: Math.round(s.p), c: Math.round(s.c), g: Math.round(s.g), obs };
    });
    // substituições por grupo, com gramas equivalentes em proteína ou carboidrato
    const subs = [];
    const prot0 = refeicoes.flatMap(x => x.itens).filter(x => F[x.k] && F[x.k].sl.includes('prot')).sort((a, b) => b.g - a.g)[0];
    if (prot0 && ops('prot', A, ref).length > 1) { const f0 = F[prot0.k], pg = f0.p * prot0.g / 100;
      subs.push({ grupo: 'proteina', titulo: `Proteína (no lugar de ${prot0.g} g de ${f0.n.split(',')[0]})`, opcoes: ops('prot', A, ref).filter(f => f.k !== f0.k).map(f => { const g = r5(pg / f.p * 100, f.st); return texto({ f, g }) }) }); }
    const carb0 = refeicoes.flatMap(x => x.itens).filter(x => F[x.k] && F[x.k].sl.includes('base')).sort((a, b) => b.g - a.g)[0];
    if (carb0) { const f0 = F[carb0.k], cg = f0.c * carb0.g / 100;
      if (ops('base', A, ref).length > 1) subs.push({ grupo: 'carbo', titulo: `Carboidrato (no lugar de ${carb0.g} g de ${f0.n})`, opcoes: ops('base', A, ref).filter(f => f.k !== f0.k).map(f => texto({ f, g: r5(cg / f.c * 100, f.st) })) }); }
    // lista de compras da semana (7 dias)
    const sem = {}; for (const m of refeicoes) for (const x of m.itens) sem[x.k] = (sem[x.k] || 0) + x.g * 7;
    const compras = Object.entries(sem).map(([k, g]) => { const f = F[k]; if (f.un) return `${Math.ceil(g / f.un[0])} ${f.un[2]}`; return `${g >= 1000 ? (Math.ceil(g / 100) / 10).toString().replace('.', ',') + ' kg' : Math.ceil(g / 50) * 50 + ' g'} de ${f.n.split(',')[0]}`; });
    return { refeicoes, substituicoes: subs, compras };
  }

  /* ---------- treino pré-programado ---------- */
  const EX = { // nome exibido, troca
    supino: ['Supino reto com barra', 'supino com halteres ou máquina'], inclinado: ['Supino inclinado com barra', 'supino inclinado com halteres'], crucifixo: ['Crucifixo com halteres', 'voador (peck deck)'],
    desenvolvimento: ['Desenvolvimento com barra', 'desenvolvimento com halteres sentado'], lateral: ['Elevação lateral com halteres', 'elevação lateral no cabo'], triceps: ['Tríceps na polia', 'tríceps francês com halter'],
    puxada: ['Puxada alta', 'barra fixa assistida'], remada: ['Remada curvada com barra', 'remada serrote com halter'], remadabaixa: ['Remada baixa no cabo', 'remada na máquina'], facepull: ['Face pull na polia', 'crucifixo inverso'],
    rosca: ['Rosca direta com barra', 'rosca no cabo'], roscaAlt: ['Rosca alternada com halteres', 'rosca martelo'], barra: ['Barra fixa', 'puxada alta'],
    agachamento: ['Agachamento livre', 'agachamento no smith ou hack'], legpress: ['Leg press 45°', 'agachamento búlgaro'], stiff: ['Stiff com barra', 'stiff com halteres'], extensora: ['Cadeira extensora', 'afundo'],
    flexora: ['Mesa flexora', 'flexora sentada'], hip: ['Hip thrust com barra', 'elevação pélvica na máquina'], panturrilha: ['Panturrilha em pé', 'panturrilha no leg press'], prancha: ['Prancha', 'prancha nos joelhos'], abdominal: ['Abdominal curto', 'abdominal na polia']
  };
  const SESS = {
    'Corpo todo A': ['agachamento', 'supino', 'remadabaixa', 'desenvolvimento', 'flexora', 'prancha'],
    'Corpo todo B': ['legpress', 'inclinado', 'puxada', 'lateral', 'stiff', 'abdominal'],
    'Superior': ['supino', 'remadabaixa', 'desenvolvimento', 'puxada', 'lateral', 'rosca', 'triceps'],
    'Inferior': ['agachamento', 'stiff', 'legpress', 'flexora', 'extensora', 'panturrilha', 'abdominal'],
    'Empurrar': ['supino', 'inclinado', 'desenvolvimento', 'lateral', 'crucifixo', 'triceps'],
    'Puxar': ['puxada', 'remada', 'remadabaixa', 'facepull', 'rosca', 'roscaAlt'],
    'Pernas': ['agachamento', 'stiff', 'legpress', 'flexora', 'extensora', 'panturrilha', 'prancha'],
    'Peito e ombro': ['supino', 'inclinado', 'crucifixo', 'desenvolvimento', 'lateral'], 'Costas': ['puxada', 'remada', 'remadabaixa', 'facepull', 'barra'],
    'Braços': ['rosca', 'roscaAlt', 'triceps', 'lateral', 'abdominal'], 'Ombro e core': ['desenvolvimento', 'lateral', 'facepull', 'prancha', 'abdominal']
  };
  const BASICOS = ['supino', 'inclinado', 'agachamento', 'stiff', 'remada', 'desenvolvimento', 'legpress', 'puxada', 'hip', 'barra'];
  function prescricao(k, A, nivel) {
    const basico = BASICOS.includes(k), m = A.metodo || 'tanto';
    let reps, metodo = '', series = nivel === 0 ? 2 : 3, rir = nivel === 0 ? '2–3' : basico ? '1–2' : '0–1', desc = basico ? '2–3 min' : '60–90 s';
    if (k === 'prancha') return { series, reps: '30–45 s', rir: '—', descanso: '45 s' };
    if (k === 'panturrilha' || k === 'abdominal' || k === 'lateral' || k === 'facepull') reps = '12–20';
    else if (m === 'forca' && basico) { reps = '4–6'; desc = '3 min'; }
    else if (m === 'piramide' && basico && nivel > 0) { reps = '12-10-8-6'; series = 4; metodo = 'pirâmide: sobe a carga a cada série'; }
    else if (m === 'faixa' || m === 'tanto') reps = basico ? (nivel >= 2 ? '6–10' : '8–12') : '10–15';
    else reps = basico ? '8–12' : '10–15';
    return Object.assign({ series, reps, rir, descanso: desc }, metodo ? { metodo } : {});
  }
  function treino(A) {
    const d = +(A.dias || 3), nivel = +(A.nivel || 0), sem = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab'], pickD = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] }[d];
    const tempo = +(A.tempo || 45), maxEx = tempo <= 30 ? 4 : tempo <= 45 ? 5 : tempo <= 60 ? 6 : 7;
    if (A.modal === 'corr') {
      const c = [['Corrida leve', '30–40 min em ritmo de conversa'], ['Intervalado', '6 a 8 tiros de 1 min forte com 2 min leves'], ['Longão', '45–70 min leve, aumentando 10% por semana'], ['Corrida leve', '30 min + 6 acelerações de 20 s'], ['Tempo run', '20 min no limite do confortável'], ['Regenerativo', '25 min bem leve']];
      return { divisao: 'Corrida · ' + d + '×', horario: '', cardio: '', regras: ['Regra dos 10%: não aumente o volume semanal mais que isso.', 'Pelo menos 80% do tempo em ritmo leve.', 'Dor que muda seu jeito de correr: pare e procure avaliação.'],
        dias: pickD.map((s, i) => ({ dia: sem[s], nome: c[i % c.length][0], aquecimento: '5 min de caminhada rápida', exercicios: [{ nome: 'Corrida na esteira ou na rua', series: 1, reps: c[i % c.length][1], rir: '—', descanso: '—', troca: 'bike ou elíptico se doer' }] })) };
    }
    let k = A.divisao || 'auto'; if (k === 'auto') k = d <= 3 ? 'fb' : d === 4 ? 'ul' : nivel >= 2 ? 'ppl' : 'ul';
    const ordem = { fb: ['Corpo todo A', 'Corpo todo B'], ul: ['Superior', 'Inferior'], ppl: ['Empurrar', 'Puxar', 'Pernas'], abcd: ['Peito e ombro', 'Costas', 'Pernas', 'Braços', 'Ombro e core'] }[k];
    const dias = pickD.map((s, i) => { const nome = ordem[i % ordem.length];
      const ex = SESS[nome].slice(0, maxEx).map(e => Object.assign({ nome: EX[e][0], figura: e, troca: EX[e][1] }, prescricao(e, A, nivel)));
      return { dia: sem[s], nome, aquecimento: '5 min de esteira ou bike + 2 séries leves do primeiro exercício', exercicios: ex }; });
    if (A.modal === 'ambos') dias.forEach((x, i) => { if (i % 2) x.exercicios.push({ nome: 'Corrida leve depois do treino', figura: 'corrida', series: 1, reps: '20–25 min em ritmo de conversa', rir: '—', descanso: '—', troca: 'bike' }); });
    const nomeDiv = { fb: 'Corpo todo', ul: 'Superior e inferior', ppl: 'Empurrar, puxar e pernas', abcd: 'ABCDE' }[k];
    return { divisao: nomeDiv + ' · ' + d + '×', horario: '', cardio: A.modal === 'ambos' ? 'Corrida leve depois dos treinos marcados, nunca antes do treino de pernas.' : 'Bata a meta de passos todos os dias.',
      regras: ['Dupla progressão: quando todas as séries chegarem no topo da faixa, suba 2–5% de carga.', 'RIR é quantas repetições ainda sobrariam. Respeite o número pedido.', nivel === 0 ? 'Primeiras 2 semanas: aprenda o movimento com carga leve.' : 'A cada 6–8 semanas, ou se a força cair 2 semanas seguidas, faça uma semana com metade das séries.'], dias };
  }

  function gera(A, r, extra) {
    const d = dieta(A, r), hoje = new Date().toISOString().slice(0, 10);
    const regras = ['Pese os alimentos prontos nas primeiras semanas. Depois as medidas caseiras bastam.', 'Beba água ao longo do dia: cerca de 35 ml por kg de peso.', 'Pese-se 3 a 4 vezes por semana, de manhã, em jejum. O app ajusta a meta pela média.'];
    if (A.preparo === 'cong') regras.push('Congela bem: arroz, feijão, carnes, frango, legumes refogados. Não congela: salada crua, batata cozida, ovo cozido.');
    const supl = []; if ((A.supl || []).includes('creatina')) supl.push({ nome: 'Creatina monoidratada', dose: '3–5 g por dia, em qualquer horário' }); if ((A.supl || []).includes('whey')) supl.push({ nome: 'Whey', dose: 'já está no cardápio; é comida, não obrigatório' });
    return Object.assign({
      fase: { cut: 'Perda de gordura', bulk: 'Ganho de massa', recomp: 'Recomposição', corrida: 'Desempenho na corrida', saude: 'Saúde e disposição' }[A.obj] || 'Plano inicial',
      atualizado: hoje, origem: 'automatico',
      metas: { kcal: r.meta, p: r.p, c: r.c, g: r.g, agua: Math.round(A.corpo.peso * .035 * 10) / 10, passos: Math.max(7000, (+(A.passos || 6)) * 1000 + 1000), base: `gasto ≈ ${r.get} kcal (${r.eq}), ${r.adj < 0 ? 'déficit ' + Math.round(-r.adj * 100) + '%' : r.adj > 0 ? 'superávit ' + Math.round(r.adj * 100) + '%' : 'manutenção'}` },
      refeicoes: d.refeicoes, substituicoes: d.substituicoes, compras: d.compras, regras_dieta: regras, suplementos: supl, treino: treino(A)
    }, extra || {});
  }
  const api = { gera, dieta, treino, medida, FOODS };
  if (typeof module !== 'undefined') module.exports = api; else root.Gerador = api;
})(typeof window !== 'undefined' ? window : globalThis);
