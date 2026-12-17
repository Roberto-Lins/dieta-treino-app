/* Banco local: mesma interface do banco do artefato (doc().get/set/onSnapshot, collection().get),
   guardado no localStorage do WebView. O plano embutido no APK entra na primeira abertura e
   sempre que um APK novo trouxer um plano mais recente. */
(function () {
  const K = 'dt:', subs = {};
  let ls; try { ls = window.localStorage; ls.setItem('dt_t', '1'); ls.removeItem('dt_t') } catch { const m = new Map(); ls = { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), key: i => [...m.keys()][i], get length() { return m.size } } }
  const rd = p => { try { const v = ls.getItem(K + p); return v ? JSON.parse(v) : null } catch { return null } };
  const snap = p => { const d = rd(p); return { exists: d != null, id: p.split('/').pop(), data: () => d } };
  const wr = (p, d) => { ls.setItem(K + p, JSON.stringify(d)); (subs[p] || []).forEach(f => { try { f(snap(p)) } catch {} }) };
  const keys = () => { const out = []; for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k.startsWith(K)) out.push(k.slice(K.length)) } return out };

  function aplicarPlano(novo, origem) {
    const atual = rd('app/plano');
    if (atual && String(novo.atualizado || '') < String(atual.atualizado || '') && origem === 'apk') return false;
    if (atual && origem !== 'apk') wr('historico_planos/' + (atual.atualizado || 'antigo') + '-' + Date.now(), atual);
    wr('app/plano', novo); return true;
  }

  // semente do APK
  const seed = window.SEED || {};
  const assinatura = JSON.stringify(seed['app/plano'] || {}).length + '|' + ((seed['app/plano'] || {}).atualizado || '');
  if (seed['app/plano'] && ls.getItem('dt_seed') !== assinatura) { aplicarPlano(seed['app/plano'], 'apk'); ls.setItem('dt_seed', assinatura) }
  for (const [p, d] of Object.entries(seed)) if (p !== 'app/plano' && rd(p) == null) wr(p, d);

  const db = {
    doc: p => ({ get: async () => snap(p), set: async d => wr(p, d), onSnapshot: f => { (subs[p] = subs[p] || []).push(f); return () => {} } }),
    collection: c => ({ get: async () => ({ docs: keys().filter(k => k.startsWith(c + '/') && k.split('/').length === 2).map(snap) }) })
  };
  window.claude = { use: async () => db };

  // ===== backup / importação =====
  function exportar() {
    const tudo = {}; keys().forEach(k => tudo[k] = rd(k));
    return JSON.stringify({ tipo: 'backup-dieta-treino', em: new Date().toISOString(), dados: tudo }, null, 1);
  }
  function importar(txt) {
    let o; try { o = JSON.parse(txt) } catch { throw new Error('arquivo não é JSON válido') }
    if (o && o.tipo === 'backup-dieta-treino' && o.dados) { for (const [k, v] of Object.entries(o.dados)) wr(k, v); return 'Backup restaurado' }
    const plano = o && (o['app/plano'] || (o.metas && o.refeicoes ? o : null) || (o.plano && o.plano.metas ? o.plano : null));
    if (plano) { aplicarPlano(plano, 'import'); return 'Plano novo importado' }
    if (o && typeof o === 'object' && Object.keys(o).some(k => k.includes('/'))) { for (const [k, v] of Object.entries(o)) wr(k, v); return 'Dados importados' }
    throw new Error('não reconheci este arquivo');
  }
  window.DTBackup = { exportar, importar };

  document.addEventListener('DOMContentLoaded', () => {
    const $ = s => document.querySelector(s), info = t => { const e = $('#bkInfo'); if (e) e.textContent = t };
    const ult = ls.getItem('dt_ultbackup'); if (ult) info('Último backup: ' + new Date(ult).toLocaleString('pt-BR'));
    $('#bkExp') && $('#bkExp').addEventListener('click', async () => {
      const j = exportar(), nome = 'backup-dieta-' + new Date().toISOString().slice(0, 10) + '.json';
      if (window.Android && Android.share) Android.share(j, nome);
      else {
        const f = new File([j], nome, { type: 'application/json' });
        let enviado = false;   // no iPhone, a folha de compartilhar salva em Arquivos; o download comum falha no app instalado
        if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); enviado = true } catch (e) { if (e.name === 'AbortError') return info('Backup cancelado.') } }
        if (!enviado) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nome; a.click() }
      }
      const agora = new Date().toISOString(); ls.setItem('dt_ultbackup', agora); info('Último backup: ' + new Date(agora).toLocaleString('pt-BR'));
    });
    $('#bkImp') && $('#bkImp').addEventListener('click', () => $('#bkFile').click());
    $('#bkFile') && $('#bkFile').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const msg = importar(await f.text()); info(msg + '. Recarregando…'); setTimeout(() => location.reload(), 700) }
      catch (err) { info('Não importado: ' + err.message) }
      e.target.value = '';
    });
  });
})();
