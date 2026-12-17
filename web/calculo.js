/* Contas do plano: mesmas equações e regras de scripts/calculos.py da skill nutricionista.
   testes/paridade.py compara os dois; mudou um, mude o outro. Todas as medidas em centímetros e kg. */
(function (root) {
  'use strict';
  const L = Math.log10, VERSAO = 2;
  /* Hodgdon & Beckett 1984 (Marinha dos EUA), versão MÉTRICA, + Siri. Erro típico ±3,5 pontos.
     Não troque pela versão 86.010/70.041/36.76 (163.205/97.684/78.387): aquela é em POLEGADAS e, com cm, soma 6,5 pontos no homem e 26,5 na mulher. */
  function gordura(sexo, altura, m) {
    const f = sexo === 'f', d = f ? m.cintura + m.quadril - m.pescoco : m.abdome - m.pescoco;
    if (!(d > 0) || !(altura > 0)) return null;
    const dc = f ? 1.29579 - .35004 * L(d) + .22100 * L(altura) : 1.0324 - .19077 * L(d) + .15456 * L(altura);
    return 495 / dc - 450;
  }
  /* medidas que não existem num corpo real costumam ser fita no lugar errado ou número trocado */
  function confere(sexo, altura, m) {
    const bf = gordura(sexo, altura, m);
    return bf == null || bf < (sexo === 'f' ? 8 : 3) || bf > 60 ? 'Estas medidas não combinam entre si. Confira os números e meça de novo.' : '';
  }
  function tmb(A, bf) {
    const { peso: p, altura: h, idade: i } = A.corpo, f = A.sexo === 'f', imc = p / (h / 100) ** 2, treinado = +(A.nivel || 0) >= 3;
    const mlg = bf == null ? null : p * (1 - bf / 100), mif = 9.99 * p + 6.25 * h - 4.92 * i + (f ? -161 : 5);
    if (bf != null ? bf >= (f ? 40 : 30) : imc >= 30) return [mif, 'Mifflin-St Jeor'];
    if (treinado && mlg) {
      if (mlg / (h / 100) ** 2 >= (f ? 18 : 22)) return [25.9 * mlg + 284, 'Tinsley, pela massa magra'];
      return [(500 + 22 * mlg + 22.771 * mlg + 484.264) / 2, 'média de Cunningham e Ten Haaf, pela massa magra'];
    }
    if (treinado) return [11.936 * p + 587.728 * h / 100 - 8.129 * i + (f ? 0 : 191.027) + 29.279, 'Ten Haaf'];
    return [mif, 'Mifflin-St Jeor'];
  }
  const imcDe = A => A.corpo.peso / (A.corpo.altura / 100) ** 2;
  const iniciante = A => +(A.nivel || 0) === 0 || (imcDe(A) >= 30 && +A.nivel < 3);
  /* O que a pessoa faz na semana; o gerador monta o treino com isto e o gasto é calculado com isto.
     MET: musculação 3,5; corrida 8 km/h 8,3; correr e andar alternado 6,0; caminhada rápida 4,3 (Compêndio). */
  function semana(A) {
    const d = +(A.dias || 3), t = +(A.tempo || 45), ini = iniciante(A), soAnda = ini && imcDe(A) >= 35, met = soAnda ? 4.3 : ini ? 6 : 8.3;
    if (A.modal === 'corr') { const c = ini && !soAnda ? Math.min(d, 3) : d; return { musc: 0, tMusc: 0, corr: c, tCorr: t, met, anda: d - c, junto: false }; }
    if (A.modal !== 'ambos') return { musc: d, tMusc: t, corr: 0, tCorr: 0, met, anda: 0, junto: false };
    if (A.obj === 'corrida') { const c = Math.ceil(d / 2); return { musc: d - c, tMusc: t, corr: c, tCorr: t, met, anda: 0, junto: false }; }
    const c = Math.floor(d / 2), tc = t <= 30 ? 10 : t <= 45 ? 15 : 20;   // a corrida cabe dentro do tempo pedido
    return { musc: d, tMusc: t, corr: c, tCorr: tc, met, anda: 0, junto: true };
  }
  function sessoes(A) {
    const w = semana(A), l = [];
    if (w.junto) l.push([3.5, w.musc - w.corr, w.tMusc], [3.5, w.corr, w.tMusc - w.tCorr]); else if (w.musc) l.push([3.5, w.musc, w.tMusc]);
    if (w.corr) l.push([w.met, w.corr, w.tCorr]); if (w.anda) l.push([4.3, w.anda, w.tCorr]);
    return l.filter(x => x[1] > 0);
  }
  /* Fator de atividade da rotina + treino, para conferir o gasto por outros dois caminhos (regra da skill). */
  function naf(A) {
    const min = sessoes(A).reduce((s, x) => s + x[1] * x[2], 0);
    return Math.min(1.9, ({ sent: 1.2, pe: 1.375, bracal: 1.55 }[A.rotina] || 1.2) + (min >= 270 ? .35 : min >= 120 ? .175 : 0) + (+(A.passos || 6) >= 10 ? .1 : 0));
  }
  const EER = { m: [[753.07, 6.50, 14.10], [581.47, 8.30, 14.94], [1004.82, 6.52, 15.91], [-517.88, 15.61, 19.11]], f: [[584.90, 5.72, 11.71], [575.77, 6.60, 12.14], [710.25, 6.54, 12.34], [511.83, 9.07, 12.56]] };
  function cruza(A, t, fat) {
    const c = A.corpo, n = naf(A), k = n < 1.53 ? 0 : n < 1.69 ? 1 : n < 1.85 ? 2 : 3, [a, h, p] = EER[A.sexo === 'f' ? 'f' : 'm'][k];
    const l = [t * n, a - (A.sexo === 'f' ? 7.01 : 10.83) * c.idade + h * c.altura + p * c.peso];
    return l.some(x => Math.abs(x / fat - 1) > .10) ? { get: (fat + l[0] + l[1]) / 3, media: true } : { get: fat, media: false };
  }
  function calcula(A) {
    const c = A.corpo, m = A.med || {}, f = A.sexo === 'f', p = c.peso, imc = p / (c.altura / 100) ** 2;
    const tem = !m.semfita && m.pescoco && (f ? m.cintura && m.quadril : m.abdome), bf = tem && !confere(A.sexo, c.altura, m) ? gordura(A.sexo, c.altura, m) : null;
    const [t, eq] = tmb(A, bf), ocup = t * ({ sent: .10, pe: .20, bracal: .40 }[A.rotina] || .10);
    const passos = Math.max(0, +(A.passos || 6) - 3) * .4 * p, ex = sessoes(A).reduce((s, [met, n, min]) => s + (met - 1) * 3.5 * p / 200 * min * n, 0) / 7;
    const { get, media } = cruza(A, t, (t + ocup + passos + ex) / .9), velho = c.idade >= 60, avisos = [];
    let alvo = { cut: bf != null && bf > (f ? 32 : 25) ? -.22 : -.18, bulk: +(A.nivel || 0) >= 3 ? .07 : .10, recomp: -.08 }[A.obj] || 0;
    const baixo = velho ? 22 : 18.5, magro = imc < baixo || (bf != null && bf < (f ? 16 : 8)), recusa = magro && alvo < 0;   // 60+: baixo peso é IMC < 22 (SISVAN)
    if (recusa) { alvo = 0; avisos.push('Seu peso ou sua gordura já estão baixos, então o app não monta dieta para emagrecer. As metas são de manutenção. Procure um nutricionista.'); }
    else if (imc < baixo) avisos.push('Seu peso está abaixo do recomendado para a sua altura. Converse com um médico ou nutricionista.');
    if (imc >= 40 || (velho && +(A.nivel || 0) === 0)) avisos.push('Antes de começar a treinar, faça uma avaliação médica. Comece leve e aumente aos poucos.');
    if ((A.triagem || []).includes('remedio')) avisos.push('Você toma remédio de uso contínuo: mostre este plano ao seu médico antes de começar.');
    if ((A.triagem || []).includes('sintoma')) avisos.push('Com dor no peito, tontura, pressão alta ou lesão, só comece a treinar depois de falar com um médico.');
    const piso = Math.min(get, Math.max(t, f ? 1200 : 1500));   // nunca abaixo do repouso nem de 1.200/1.500 kcal sem acompanhamento
    const meta = Math.max(Math.round(get * (1 + alvo) / 10) * 10, Math.ceil(piso / 10) * 10), adj = alvo === 0 ? 0 : meta / get - 1;
    const ideal = 25 * (c.altura / 100) ** 2, pref = imc >= 30 ? ideal + .25 * (p - ideal) : p, obj = recusa ? 'saude' : A.obj, cut = obj === 'cut';
    const prot = Math.round(cut && bf != null ? 2.6 * p * (1 - bf / 100) : pref * (cut ? 2.2 : ['bulk', 'recomp'].includes(obj) ? 1.8 : 1.6));
    const g = Math.round(Math.max(meta * (cut ? .22 : .25) / 9, .6 * p)), cb = Math.max(0, Math.round((meta - prot * 4 - g * 9) / 4));
    return { bf, metodo: bf != null ? 'fita, método da Marinha dos EUA' : '', tmb: Math.round(t), eq, get: Math.round(get / 10) * 10, meta, p: prot, g, c: cb, adj, imc, avisos, recusa, media, agua: Math.round(Math.min(4, pref * .035) * 10) / 10, sessoes: sessoes(A) };
  }
  /* Planos automáticos salvos até a 1.0.1 usaram a gordura errada: refaz metas e cardápio com as mesmas respostas; treino fica. */
  function corrige(plano, gera) {
    if (!plano || plano.origem !== 'automatico' || !plano.respostas || !plano.respostas.corpo || +plano.calculo >= VERSAO) return null;
    const A = plano.respostas, r = calcula(A), br = v => v.toFixed(1).replace('.', ',');
    const perfil = Object.assign({}, plano.perfil), antes = perfil['Composição'] || '';
    if (r.bf != null) perfil['Composição'] = br(r.bf) + '% de gordura (fita, método da Marinha dos EUA)';
    const refaz = iniciante(A) || A.modal === 'corr' || A.corpo.idade >= 60;   // nestes casos o treino antigo era puxado demais
    const novo = gera(A, r, Object.assign({ perfil, respostas: A, calculo: VERSAO }, refaz ? {} : { treino: plano.treino }));
    const a = /^([\d,]+)%/.exec(antes);
    novo.corrigido = { gorduraAntes: a ? a[1] : null, gordura: r.bf != null ? br(r.bf) : null, kcalAntes: plano.metas && plano.metas.kcal, kcal: r.meta, treino: refaz };
    return novo;
  }
  const hoje = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const api = { VERSAO, gordura, confere, calcula, semana, sessoes, iniciante, corrige, hoje };
  if (typeof module !== 'undefined') module.exports = api; else root.Calculo = api;
})(typeof window !== 'undefined' ? window : globalThis);
