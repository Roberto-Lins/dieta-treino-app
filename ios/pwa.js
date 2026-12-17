/* Só na versão de iPhone: instalação, uso sem internet, atualização e lembrete de backup. Não entra no APK. */
(function () {
  const instalado = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const le = k => { try { return localStorage.getItem(k); } catch { return null; } }, grava = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const ehInstalar = /instalar\.html$/.test(location.pathname), ehApp = !/(instalar|inicio)\.html$/.test(location.pathname);
  /* O app da Tela de Início não enxerga os dados do Safari: primeiro instala, depois responde. */
  if (ehInstalar && instalado) return location.replace('index.html');
  if (!ehInstalar && !instalado && !le('dt_navegador')) return location.replace('instalar.html');

  const DIA = 864e5, SITE = new URL('./', location.href).href;
  const barra = (texto, acao, faz, depois) => {
    if (document.querySelector('.pwa-barra')) return;
    const b = document.createElement('div'); b.className = 'pwa-barra'; b.setAttribute('role', 'status');
    b.innerHTML = '<span></span><button class="btn"></button><button class="pwa-x" aria-label="Agora não">✕</button>';
    b.children[0].textContent = texto; b.children[1].textContent = acao; b.children[1].onclick = () => { b.remove(); faz(); }; b.children[2].onclick = () => { b.remove(); depois && depois(); };
    document.body.append(b);
  };
  const pronto = new Promise(ok => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', ok) : ok());

  if ('serviceWorker' in navigator) (async () => {
    const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await pronto;
    let troca = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (troca) location.reload(); });
    const avisa = () => { if (ehApp && reg.waiting && navigator.serviceWorker.controller) barra('Nova versão pronta.', 'Atualizar', () => { troca = true; reg.waiting.postMessage('trocar'); }); };
    avisa(); reg.addEventListener('updatefound', () => { const n = reg.installing; n && n.addEventListener('statechange', () => { if (n.state === 'installed') avisa(); }); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    if (!ehApp) return;
    /* Bonecos 3D: baixam aos poucos, depois que a tela já abriu. Se a internet cair, continua na próxima vez. */
    await navigator.serviceWorker.ready; const sw = reg.active, info = document.querySelector('#pwa3d');
    const faltam = () => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = e => ok(e.data); sw.postMessage('faltam', [c.port2]); });
    if (!navigator.serviceWorker.controller) await new Promise(ok => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
    const f = await faltam(), n = f.length;
    try { for (let i = 0; i < n; i++) { if (info) info.textContent = `Guardando os bonecos 3D: ${i} de ${n}.`; await (await fetch(f[i])).arrayBuffer(); } } catch {}
    if (info) info.textContent = (await faltam()).length ? 'Alguns bonecos 3D ainda não foram guardados. Abra o app com internet para terminar.' : 'Tudo guardado: o app funciona sem internet, com os bonecos 3D.';
  })().catch(e => console.warn('pwa', e));

  if (ehInstalar) return;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (!le('dt_desde')) grava('dt_desde', Date.now());
  pronto.then(() => {
    const cfg = document.querySelector('#v-config .body'); if (!cfg) return;
    const m = document.createElement('div'); m.className = 'mod';
    m.innerHTML = '<h3>App no iPhone</h3><p class="small muted" id="pwa3d">Preparando o uso sem internet.</p><p class="small muted">Seus dados ficam só neste aparelho. Se você apagar o ícone, eles somem: exporte um backup de vez em quando, em Conta.</p><button class="btn" id="pwaAmigo" style="--c:var(--evol);color:#04160f">Enviar para um amigo</button>';
    cfg.append(m);
    m.querySelector('#pwaAmigo').onclick = async e => {
      const b = e.currentTarget;
      try { if (navigator.share) await navigator.share({ title: 'Dieta e treino', text: 'Monta treino e dieta de graça, no iPhone e no Android.', url: SITE }); else { await navigator.clipboard.writeText(SITE); b.textContent = 'Link copiado'; } } catch {}
    };
    const ultimo = Math.max(+new Date(le('dt_ultbackup') || 0), +(le('dt_desde') || 0), +(le('dt_soneca') || 0));
    if (le('dt:app/plano') && Date.now() - ultimo > 14 * DIA) barra('Guarde um backup dos seus dados.', 'Fazer backup', () => document.querySelector('#bkExp').click(), () => grava('dt_soneca', Date.now()));
  });
})();
