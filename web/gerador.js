/* Gerador do plano do app público: dieta em gramas (TACO) e treino pré-programado.
   Mesma lógica da skill nutricionista, em JS, sem internet. Entrada: respostas do questionário (A) e o cálculo (r).
   Saída: objeto no formato app/plano que as telas Hoje, Dieta e Treino já leem. */
(function (root) {
  'use strict';
  const FOODS = root.ALIMENTOS || (typeof require !== 'undefined' ? require('../engine/alimentos.json') : []);
  const Calculo = root.Calculo || require('./calculo.js');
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
    const meia = fem ? 'meia' : 'meio', erro = x / (q || 1) - 1, quase = erro < -.12 ? 'pouco menos de ' : erro > .12 ? 'pouco mais de ' : '';
    if (int === 0) return q ? quase + (r === .5 ? meia + ' ' + sing : r === .25 ? 'um quarto de ' + sing : 'três quartos de ' + sing) : '';
    const fr = r === .5 ? (fem ? ' e meia' : ' e meio') : r === .25 ? ' e um quarto' : r === .75 ? ' e três quartos' : '';
    return quase + (int === 1 ? '1 ' + sing : int + ' ' + plur) + fr;
  }

  /* ---------- escolha de alimentos ---------- */
  function permitido(f, A, ref, slot) {
    const nao = A.naocome || [], orc = { eco: 1, medio: 2, livre: 3 }[A.orcamento] || 2;
    if (f.cu > orc && !(f.k === 'tofu' && nao.includes('veg'))) return false;   // sem carne, o tofu entra mesmo no econômico
    if (nao.includes('veg') && ['frango', 'vermelha', 'peixe'].some(t => f.tg.includes(t))) return false;
    if (f.tg.some(t => nao.includes(t))) return false;
    if (f.tg.includes('whey') && !(A.supl || []).includes('whey')) return false;
    if (f.k === 'pts' && !nao.includes('veg')) return false;
    if (ref.congela && !f.cg && ['base', 'prot', 'veg', 'leg'].includes(slot)) return false;   // só o que vai na marmita precisa congelar
    return true;
  }
  const ops = (slot, A, ref) => FOODS.slice().sort((a, b) => slot === 'lanche_p' ? (b.k === 'whey') - (a.k === 'whey') : 0).filter(f => f.sl.includes(slot) && permitido(f, A, ref, slot));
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
    const it = [], add = (f, g, mn, mx, fixo) => { if (!f) return; const up = v => Math.ceil(v / f.st) * f.st; if (fixo) { g = f.un ? f.un[0] : g; it.push({ f, g, mn: g, mx: g, fixo: true }); return; }
      it.push({ f, g: up(g), mn: up(ref.leve && f.gr !== 'carbo' ? mn / 2 : mn), mx: Math.max(up(mn), Math.floor(mx / f.st) * f.st), fixo: false }); };
    /* opcionais: começam em zero e só entram se faltar caloria ou proteína no dia */
    const extra = (slot, mx, n = 0) => { const f = pick(slot, A, ref, n); if (f && !it.some(x => x.f.k === f.k)) add(f, 0, 0, mx); };
    if (tipo === 'principal') {
      add(pick('base', A, ref, 0), 150, 60, 450);
      const leg = pick('leg', A, ref, 0); add(leg, 140, 60, 240);
      const prot = pick('prot', A, ref, ref.nPrinc++) || pick('cafe_p', A, ref, 0); add(prot, prot && prot.k === 'ovo' ? 150 : 110, prot && prot.k === 'ovo' ? 100 : 70, prot && prot.k === 'ovo' ? 150 : prot && prot.k === 'tofu' ? 250 : prot && prot.k === 'pts' ? 200 : 260);
      if ((A.naocome || []).includes('veg')) { const q = F[prot && prot.k === 'pts' ? 'tofu' : 'pts']; if (!it.some(x => x.f.k === q.k)) add(q, 0, 0, q.k === 'pts' ? 200 : 150); }   // sem carne, duas fontes de proteína no prato
      add(pick('veg', A, ref, idx), 100, 100, 100, true);
      if (!ref.congela) add(pick('salada', A, ref, idx), 60, 60, 60, true);
      add(F.oleo, 5, 3, 20); extra('fruta', 150, idx + 2);
    } else if (tipo === 'cafe') {
      const c = pick('cafe_c', A, ref, 0); add(c, c && c.k === 'aveia' ? 40 : 100, c && c.k === 'aveia' ? 20 : 50, c && c.k === 'aveia' ? 100 : 250);
      const p = pick('cafe_p', A, ref, 0); add(p, p && p.k === 'ovo' ? 150 : 200, p && p.k === 'ovo' ? 50 : 100, p && p.k === 'ovo' ? 150 : 300);
      add(pick('fruta', A, ref, 0), 75, 75, 150);
      if (p && p.k !== 'ovo') { const q = FOODS.find(f => f.k === 'ovo' && permitido(f, A, ref)); if (q) add(q, 100, 0, 100); }
      if (!p) add(pick('x_cafe', A, ref, 0), 80, 40, 120);   // sem ovo nem leite, o café não pode ficar sem proteína
      extra('x_whey', 30);
      extra('x_clara', 105); extra('x_po', 40); extra('x_amend', 30);
    } else if (tipo === 'lanche') {
      const p = pick('lanche_p', A, ref, (A.supl || []).includes('whey') ? 0 : idx);
      if (p) add(p, p.k === 'whey' ? 30 : 170, p.k === 'whey' ? 20 : 100, p.k === 'whey' ? 45 : 300); else add(pick('x_cafe', A, ref, 1), 80, 40, 120);
      add(pick('fruta', A, ref, idx + 1), 100, 75, 150); extra('cafe_c', 100);
      add(pick('lanche_c', A, ref, 0), 30, 0, 120); extra('x_po', 40); extra('x_amend', 45); extra('x_clara', 70);
    } else {
      const p = pick('lanche_p', A, ref, 1) || pick('cafe_p', A, ref, 0); add(p, 170, 100, 300);
      add(pick('lanche_g', A, ref, 0), 15, 0, 20); extra('x_po', 30); extra('x_clara', 70);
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

  /* ---------- fecho do dia: anda de porção em porção, inclusive trocando um alimento por outro, até bater as metas ---------- */
  function fecha(its, r, pesos) {
    const X = its.flatMap((it, m) => it.filter(x => !x.fixo).map(x => ({ x, m, g0: x.g }))), K = its.map(it => it.reduce((a, x) => a + x.f.kc * x.g / 100, 0));
    const t = its.flat().reduce((a, x) => [a[0] + x.f.kc * x.g / 100, a[1] + x.f.p * x.g / 100, a[2] + x.f.c * x.g / 100, a[3] + x.f.l * x.g / 100], [0, 0, 0, 0]);
    const pre = (o, g) => .002 * ((g - o.g0) / (o.x.mx - o.x.mn || 1)) ** 2 + (o.x.mn === 0 && g > 0 && !o.g0 ? (o.x.f.k === 'clara' ? .006 : .003) : 0) + (o.x.f.gr === 'fruta' && g > 100 ? .004 : 0);
    const custo = (t, K) => { const k = t[0] / r.meta - 1, p = t[1] / r.p - 1, c = t[2] / Math.max(r.c, 60) - r.c / Math.max(r.c, 60), g = t[3] / r.g - 1;
      return 60 * k * k + (p < 0 ? 25 : 2.5) * p * p + c * c + (g > 0 ? 2.5 : 1) * g * g + K.reduce((s, v, i) => s + .5 * (v / r.meta - pesos[i]) ** 2, 0); };
    const mexe = (t, K, o, d) => { const q = d / 100; t[0] += o.x.f.kc * q; t[1] += o.x.f.p * q; t[2] += o.x.f.c * q; t[3] += o.x.f.l * q; K[o.m] += o.x.f.kc * q; };
    let at = custo(t, K);
    for (let n = 0; n < 250; n++) {
      let best = null; const mov = [];
      for (const o of X) for (const s of [1, -1, 4, -4]) { const g = o.x.g + s * o.x.f.st; if (g >= o.x.mn && g <= o.x.mx) mov.push([o, s * o.x.f.st]); }
      const tenta = l => { const T = t.slice(), Q = K.slice(); let e = 0; for (const [o, d] of l) { mexe(T, Q, o, d); e += pre(o, o.x.g + d) - pre(o, o.x.g); } const v = custo(T, Q) - at + e; if (v < -1e-6 && (!best || v < best.v)) best = { v, l }; };
      for (const a of mov) tenta([a]);
      if (!best) for (let i = 0; i < mov.length; i++) for (let j = i + 1; j < mov.length; j++) if (mov[i][0] !== mov[j][0]) tenta([mov[i], mov[j]]);
      if (!best) break;
      for (const [o, d] of best.l) { mexe(t, K, o, d); o.x.g += d; } at = custo(t, K);
    }
  }

  function texto(x) {
    const m = medida(x.f, x.g);
    if (x.f.k === 'oleo') return `${x.g} g de ${x.f.n}${m ? ' (' + m + ')' : ''}`;
    if (x.f.un && m) return `${m} (${x.g} g)`;
    return `${x.g} g de ${x.f.n}${m ? ' (' + m + ')' : ''}`;
  }

  function dieta(A, r) {
    const n = +(A.refeicoes || 4), mod = MODELOS[n], hs = HORAS[n], ref = { congela: A.preparo === 'cong', nPrinc: 0, leve: r.meta < 1700 || (r.meta < 2000 && n === 6) };   // dieta leve: porções mínimas menores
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
    fecha(its, r, mod.map(m => m[2] / somaPeso));
    const refeicoes = mod.map(([nome, tipo], i) => {
      const it = its[i];
      const itens = it.filter(x => x.g > 0).map(x => ({ grupo: gr(x.f), kcal: Math.round(x.f.kc * x.g / 100), texto: texto(x), k: x.f.k, g: x.g }));
      const s = it.reduce((a, x) => ({ kcal: a.kcal + x.f.kc * x.g / 100, p: a.p + x.f.p * x.g / 100, c: a.c + x.f.c * x.g / 100, g: a.g + x.f.l * x.g / 100 }), { kcal: 0, p: 0, c: 0, g: 0 });
      const local = tipo === 'principal' ? ({ cong: 'marmita congelada', fresco: 'feito na hora', compra: 'comprado pronto', misto: '' }[A.preparo] || '') : '';
      let obs = '';
      if (tipo === 'principal' && ref.congela) obs = 'Pese depois de pronto e antes de congelar. Salada crua e fruta não vão para o congelador: leve à parte.';
      if (tipo === 'principal' && A.preparo === 'compra') obs = 'No restaurante, use as medidas caseiras: a colher de servir e a concha valem como na lista.';
      return { nome, horario: hs[i], local, itens, kcal: Math.round(s.kcal), p: Math.round(s.p), c: Math.round(s.c), g: Math.round(s.g), obs };
    });
    // substituições por grupo, com gramas equivalentes em proteína ou carboidrato
    const subs = [];
    const princ = refeicoes.filter((x, i) => mod[i][1] === 'principal').flatMap(x => x.itens);   // a troca vale para a carne do almoço e do jantar
    const prot0 = princ.filter(x => F[x.k] && F[x.k].sl.includes('prot')).sort((a, b) => b.g - a.g)[0], TETO = { ovo: 200, tofu: 300, pts: 250 };
    const dk = (f, g, k0) => { const d = Math.round((f.kc * g / 100 - k0) / 10) * 10; return Math.abs(d) >= 50 ? ` · ${d > 0 ? '+' : '−'}${Math.abs(d)} kcal` : ''; };
    if (prot0) { const f0 = F[prot0.k], pg = f0.p * prot0.g / 100;
      const l = ops('prot', A, ref).filter(f => f.k !== f0.k).map(f => ({ f, g: r5(pg / f.p * 100, f.st) })).filter(x => x.g <= (TETO[x.f.k] || 300)).map(x => texto(x) + dk(x.f, x.g, prot0.kcal));
      if (l.length) subs.push({ grupo: 'proteina', titulo: `Proteína (no lugar de ${prot0.g} g de ${f0.n.split(',')[0]})`, opcoes: l }); }
    const carb0 = princ.filter(x => F[x.k] && F[x.k].sl.includes('base')).sort((a, b) => b.g - a.g)[0];
    if (carb0) { const f0 = F[carb0.k], cg = f0.c * carb0.g / 100;
      if (ops('base', A, ref).length > 1) subs.push({ grupo: 'carbo', titulo: `Carboidrato (no lugar de ${carb0.g} g de ${f0.n})`, opcoes: ops('base', A, ref).filter(f => f.k !== f0.k).map(f => ({ f, g: r5(cg / f.c * 100, f.st) })).filter(x => x.g <= 600).map(x => texto(x) + dk(x.f, x.g, carb0.kcal)) }); }
    // lista de compras da semana (7 dias)
    const sem = {}; for (const m of refeicoes) for (const x of m.itens) sem[x.k] = (sem[x.k] || 0) + x.g * 7;
    const kg = g => g >= 1000 ? (Math.ceil(g / 100) / 10).toString().replace('.', ',') + ' kg' : Math.ceil(g / 50) * 50 + ' g';
    const compras = Object.entries(sem).map(([k, g]) => { const f = F[k]; if (f.un) { const n = Math.ceil(g / f.un[0]); return `${n} ${f.un[n === 1 ? 1 : 2]}`; } return `${kg(g / (f.cr || 1))} de ${f.nc || f.n.split(',')[0]}`; });   // peso cru, como se compra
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
    'Corpo todo A': ['agachamento', 'supino', 'remadabaixa', 'flexora', 'desenvolvimento', 'prancha'],
    'Corpo todo B': ['stiff', 'inclinado', 'puxada', 'legpress', 'lateral', 'abdominal'],
    'Superior': ['supino', 'remadabaixa', 'desenvolvimento', 'puxada', 'triceps', 'rosca', 'lateral'],
    'Inferior': ['agachamento', 'stiff', 'legpress', 'panturrilha', 'flexora', 'extensora', 'abdominal'],
    'Empurrar': ['supino', 'inclinado', 'desenvolvimento', 'lateral', 'crucifixo', 'triceps'],
    'Puxar': ['puxada', 'remada', 'remadabaixa', 'facepull', 'rosca', 'roscaAlt'],
    'Pernas': ['agachamento', 'stiff', 'legpress', 'flexora', 'extensora', 'panturrilha', 'prancha'],
    'Peito e ombro': ['supino', 'inclinado', 'crucifixo', 'desenvolvimento', 'lateral'], 'Costas': ['puxada', 'remada', 'remadabaixa', 'facepull', 'barra'],
    'Braços': ['rosca', 'roscaAlt', 'triceps', 'lateral', 'abdominal'], 'Ombro e core': ['desenvolvimento', 'lateral', 'facepull', 'prancha', 'abdominal']
  };
  const BASICOS = ['supino', 'inclinado', 'agachamento', 'stiff', 'remada', 'desenvolvimento', 'legpress', 'puxada', 'hip', 'barra'];
  /* iniciante, obesidade ou 60+: máquina e halter no lugar da barra livre */
  const SEGURO = { agachamento: 'legpress', remada: 'remadabaixa', barra: 'puxada' };
  const NOMESEG = { supino: ['Supino na máquina', 'supino com halteres'], inclinado: ['Supino inclinado com halteres', 'supino na máquina'], desenvolvimento: ['Desenvolvimento com halteres sentado', 'desenvolvimento na máquina'], stiff: ['Stiff com halteres', 'mesa flexora'], legpress: ['Leg press 45°', 'agachamento no smith'] };
  const ehSeguro = A => Calculo.iniciante(A) || (A.corpo.idade >= 60 && +(A.nivel || 0) < 3);
  function prescricao(k, A, nivel, t) {
    const basico = BASICOS.includes(k), m = A.metodo || 'tanto', seg = ehSeguro(A), curto = t <= 45;
    const series = nivel === 0 || t <= 30 ? 2 : 3, rir = nivel === 0 ? '2–3' : basico ? '1–2' : '0–1', descanso = curto ? (basico ? '90 s' : '60 s') : basico ? '2–3 min' : '60–90 s';
    if (k === 'prancha') return { series, reps: '30–45 s', rir: '—', descanso: '45 s' };
    const x = { series, reps: basico ? '8–12' : '10–15', rir, descanso }, miudo = ['panturrilha', 'abdominal', 'lateral', 'facepull'].includes(k);
    if (A.corpo.idade >= 60 && seg) x.reps = '10–15';
    else if (miudo) x.reps = m === 'faixa' ? '10–15' : '12–20';
    else if (m === 'faixa') x.reps = '8–12';
    else if (m === 'forca' && basico && !seg) { x.reps = '4–6'; x.descanso = curto ? '2 min' : '3 min'; }
    else if (m === 'piramide' && basico && !seg) { x.reps = curto ? '10-8-6' : '12-10-8-6'; x.series = curto ? 3 : 4; x.metodo = 'pirâmide: sobe a carga a cada série'; }
    return x;
  }
  const segDesc = d => { const n = (String(d).match(/\d+/g) || [0]).map(Number), v = n.reduce((a, b) => a + b, 0) / n.length; return /min/.test(d) ? v * 60 : v; };
  /* duração: 5 min de aquecimento + 40 s por série + descansos, sem contar o último */
  const duracao = xs => (300 + xs.reduce((s, e) => s + e.series * (40 + segDesc(e.descanso)), 0) - (xs.length ? segDesc(xs[xs.length - 1].descanso) : 0)) / 60;
  function musculacao(nome, A, nivel, t) {
    const seg = ehSeguro(A), vistos = new Set(), xs = [];
    for (const e0 of SESS[nome]) { const e = seg && SEGURO[e0] || e0; if (vistos.has(e)) continue; vistos.add(e);
      const [n, troca] = seg && NOMESEG[e] || EX[e], x = Object.assign({ nome: n, figura: e, troca }, prescricao(e, A, nivel, t));
      if (xs.length >= 2 && duracao([...xs, x]) > t * 1.05) continue; xs.push(x); }
    return xs;
  }
  /* corrida conforme nível, peso e o tempo que a pessoa tem */
  function corridas(A, t) {
    const n = +(A.nivel || 0), util = Math.max(5, t - 5), ex = (nome, reps) => ({ nome, figura: 'corrida', series: 1, reps, rir: '—', descanso: '—', troca: 'bike ou elíptico se doer' });
    const anda = ['Caminhada', ex('Caminhada rápida', `${util} min em ritmo que acelera a respiração`)];
    if (Calculo.semana(A).met === 4.3) return { c: [anda], anda };
    if (Calculo.iniciante(A)) return { c: [['Correr e andar', ex('Corrida e caminhada alternadas', `${util} min: 1 min correndo leve, 1 min e meio andando`)]], anda };
    const leve = ['Corrida leve', ex('Corrida leve', `${util} min em ritmo de conversa`)], longo = ['Longão', ex('Corrida longa e leve', `${util} min em ritmo de conversa; some 5 min por semana quando puder`)];
    if (n === 1) return { c: [leve, longo, leve, leve, leve, leve], anda };
    const tiros = Math.max(4, Math.min(8, Math.floor((t - 12) / 3)));
    return { c: [leve, ['Intervalado', ex('Corrida intervalada', `${tiros} tiros de 1 min forte com 2 min leves`)], longo, leve, ['Ritmo', ex('Corrida em ritmo', `${Math.min(20, Math.max(8, t - 15))} min no limite do confortável, com 5 min leves antes e depois`)], leve], anda };
  }
  function treino(A) {
    const d = +(A.dias || 3), nivel = +(A.nivel || 0), sem = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab'], pickD = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] }[d];
    const t = +(A.tempo || 45), w = Calculo.semana(A), R = corridas(A, t), aqC = '5 min de caminhada rápida', aqM = '5 min de esteira ou bike + 2 séries leves do primeiro exercício';
    const rgC = ['Nenhuma corrida deve passar em mais de 10% a mais longa dos últimos 30 dias.', 'A maior parte do tempo em ritmo leve, em que dá para conversar.', 'Dor que muda seu jeito de correr: pare e procure avaliação.'];
    if (Calculo.iniciante(A)) rgC[1] = 'Quando ficar fácil por uma semana, aumente 1 min de corrida em cada bloco. Sem pressa: o plano clássico leva 9 semanas.';
    if (A.modal === 'corr') { let c = 0, a = 0;
      return { divisao: (w.met === 4.3 ? 'Caminhada · ' : 'Corrida · ') + d + '×', horario: '', cardio: '', regras: rgC,
        dias: pickD.map((s, i) => { const anda = a < w.anda && (i % 2 || c >= w.corr); const x = anda ? (a++, R.anda) : R.c[c++ % R.c.length]; return { dia: sem[s], nome: x[0], aquecimento: aqC, exercicios: [x[1]] }; }) }; }
    const alterna = w.corr && !w.junto;   // quer correr melhor: dias só de corrida e dias só de força
    let k = A.divisao || 'auto'; if (alterna) k = 'fb'; else if (k === 'auto') k = d <= 3 ? 'fb' : d === 4 ? 'ul' : nivel >= 2 ? 'ppl' : 'ul';
    const ordem = { fb: ['Corpo todo A', 'Corpo todo B'], ul: ['Superior', 'Inferior'], ppl: ['Empurrar', 'Puxar', 'Pernas'], abcd: ['Peito e ombro', 'Costas', 'Pernas', 'Braços', 'Ombro e core'] }[k];
    let m = 0, c = 0;
    const dias = pickD.map((s, i) => {
      if (alterna && i % 2 === 0 && c < w.corr) { const x = R.c[c++ % R.c.length]; return { dia: sem[s], nome: x[0], aquecimento: aqC, exercicios: [x[1]] }; }
      const nome = ordem[m++ % ordem.length], corre = w.junto && i % 2 === 1, ex = musculacao(nome, A, nivel, corre ? t - w.tCorr : t);
      if (corre) ex.push({ nome: w.met === 4.3 ? 'Caminhada rápida depois do treino' : Calculo.iniciante(A) ? 'Corrida e caminhada depois do treino' : 'Corrida leve depois do treino', figura: 'corrida', series: 1, reps: `${w.tCorr} min ${w.met === 6 ? 'alternando 1 min correndo e 1 min e meio andando' : 'em ritmo de conversa'}`, rir: '—', descanso: '—', troca: 'bike' });
      return { dia: sem[s], nome, aquecimento: aqM, exercicios: ex }; });
    const nomeDiv = { fb: 'Corpo todo', ul: 'Superior e inferior', ppl: 'Empurrar, puxar e pernas', abcd: 'ABCDE'.slice(0, Math.min(5, d)) }[k];
    const regras = ['Dupla progressão: quando todas as séries chegarem no topo da faixa, suba 2–5% de carga.', 'RIR é quantas repetições ainda sobrariam. Respeite o número pedido.', nivel === 0 ? 'Primeiras 2 semanas: aprenda o movimento com carga leve.' : 'A cada 6–8 semanas, ou se a força cair 2 semanas seguidas, faça uma semana com metade das séries.'];
    if (A.corpo.idade >= 60) regras.push('Equilíbrio, 3 vezes por semana: fique num pé só por 20 a 30 s de cada lado, perto de um apoio.');
    if (w.corr) regras.push(rgC[0]);
    return { divisao: nomeDiv + (alterna ? ' + corrida' : '') + ' · ' + d + '×', horario: '', cardio: w.junto ? 'Nos dias marcados, a corrida vem depois da musculação, nunca antes.' : alterna ? 'Dias de corrida e de força alternados, para um não atrapalhar o outro.' : 'Bata a meta de passos todos os dias.', regras, dias };
  }

  function gera(A, r, extra) {
    const d = dieta(A, r), D = new Date(), hoje = D.getFullYear() + '-' + String(D.getMonth() + 1).padStart(2, '0') + '-' + String(D.getDate()).padStart(2, '0');   // data local: em UTC, depois das 21h virava amanhã
    const regras = ['Pese os alimentos prontos nas primeiras semanas. Depois as medidas caseiras bastam.', 'Beba água ao longo do dia: a meta do dia está na tela Hoje.', 'Pese-se 3 a 4 vezes por semana, de manhã, em jejum. Depois de 2 semanas, refaça o questionário com o peso médio novo.'];
    if (A.preparo === 'cong') regras.push('Congela bem: arroz, feijão, carnes, frango, legumes refogados. Não congela: salada crua, batata cozida, ovo cozido.');
    const nao = A.naocome || [], tem = x => (A.supl || []).includes(x), noCard = d.refeicoes.some(m => m.itens.some(x => x.k === 'whey')), kgP = A.corpo.peso;
    if (nao.includes('veg')) regras.push('Vegetariano: converse com médico ou nutricionista sobre vitamina B12' + (nao.includes('ovo') && nao.includes('leite') ? '. Sem ovo e sem leite, suplementar é obrigatório.' : '.'));
    const tot = d.refeicoes.reduce((a, m) => ({ k: a.k + m.kcal, p: a.p + m.p }), { k: 0, p: 0 }), avisos = (r.avisos || []).slice();
    if (tot.k < r.meta * .95 || tot.p < r.p * .9) avisos.push(`Com ${d.refeicoes.length} refeições e as suas restrições, o cardápio chega a ${tot.k} kcal e ${tot.p} g de proteína, abaixo da meta. ${d.refeicoes.length < 6 ? 'Aumente o número de refeições' : 'Procure um nutricionista'} para fechar a conta.`);
    const supl = []; if (tem('creatina')) supl.push({ nome: 'Creatina monoidratada', dose: '3–5 g por dia, em qualquer horário' });
    if (tem('whey')) supl.push({ nome: 'Whey', dose: noCard ? 'já está no cardápio' : nao.includes('leite') ? 'é feito de leite, que você marcou como não come: ficou fora do cardápio' : 'a comida já fecha a proteína; guarde para o dia em que faltar' });
    if (tem('cafeina')) supl.push({ nome: 'Cafeína', dose: (A.triagem || []).some(x => ['remedio', 'sintoma'].includes(x)) ? 'só com liberação do seu médico' : `opcional: até ${Math.min(400, Math.round(kgP * 3 / 10) * 10)} mg, 30 a 60 min antes do treino; evite depois das 14 h. Não use se tem pressão alta, arritmia ou ansiedade` });
    return Object.assign({
      fase: r.recusa ? 'Manutenção' : { cut: 'Perda de gordura', bulk: 'Ganho de massa', recomp: 'Recomposição', corrida: 'Desempenho na corrida', saude: 'Saúde e disposição' }[A.obj] || 'Plano inicial',
      atualizado: hoje, origem: 'automatico',
      metas: { kcal: r.meta, p: r.p, c: r.c, g: r.g, agua: r.agua || Math.round(A.corpo.peso * .035 * 10) / 10, passos: { 3: 5000, 6: 7000, 10: 10000, 13: 13000 }[A.passos] || 7000, base: `gasto ≈ ${r.get} kcal (${r.eq}), ${r.adj < 0 ? 'déficit ' + Math.round(-r.adj * 100) + '%' : r.adj > 0 ? 'superávit ' + Math.round(r.adj * 100) + '%' : 'manutenção'}` },
      refeicoes: d.refeicoes, substituicoes: d.substituicoes, compras: d.compras, regras_dieta: regras, suplementos: supl, avisos, treino: treino(A)
    }, extra || {});
  }
  const api = { gera, dieta, treino, medida, duracao, FOODS };
  if (typeof module !== 'undefined') module.exports = api; else root.Gerador = api;
})(typeof window !== 'undefined' ? window : globalThis);
