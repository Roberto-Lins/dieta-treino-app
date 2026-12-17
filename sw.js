/* Guarda o app no aparelho. ios/montar.py troca a linha abaixo por {arquivo: hash}. Cada arquivo é guardado com o hash:
   uma versão nova baixa só o que mudou, e a versão em uso continua inteira até a pessoa tocar em Atualizar. */
const ARQ = {"alimentos.js": "37beade1c619db0c", "app.css": "51d7fdc711206290", "archivo.woff2": "e3a28eade21a900c", "calculo.js": "6e321ba4987cd6c5", "comofazer.js": "e027cece3847204b", "gerador.js": "3046c016cbdf533c", "glb/academia.json": "a5536b4ff99c3c30", "glb/alavanca_extensora.json": "36db6c9cecdd1790", "glb/alavanca_flexora.json": "02fb9b15efbcaa76", "glb/atleta.json": "e484bb7e448cfb2a", "glb/banco_hip.json": "d0717541820eb701", "glb/banco_inclinado.json": "afc9a8a07452f3b8", "glb/banco_puxada.json": "5a6c098d300a25c7", "glb/banco_reto.json": "69241d01bebbd3c9", "glb/banco_supino.json": "d421a7c8b010877a", "glb/barra_curta.json": "1d854e0e46d80e90", "glb/barra_fixa.json": "fc396a72e5ab7fe1", "glb/barra_olimpica.json": "34125f5bda13cb49", "glb/barra_puxada.json": "c2a2a1682e4cbe7b", "glb/barra_triceps.json": "7ab22c90a6bd572e", "glb/cabos.json": "1c14c52fd5ee5327", "glb/colchonete.json": "d2db114c53b37230", "glb/coluna_polia.json": "acf2f015f106689a", "glb/corda.json": "5b99c3962cf10eb9", "glb/estacao_polia.json": "e9530a8eb2693929", "glb/esteira.json": "354a1441ab28eb8b", "glb/faixas.json": "142b53b1fca13c18", "glb/halteres.json": "12d22e201407aec8", "glb/maquina_extensora.json": "7b1090f036b3e98d", "glb/maquina_flexora.json": "8b5deb1d66e7d0fe", "glb/maquina_legpress.json": "bcf38679a1c38fdf", "glb/maquina_panturrilha.json": "eba5d56725944a9e", "glb/maquina_remada_baixa.json": "7401d7a362c2b353", "glb/ombreiras.json": "6a9e51e3ffa2cbc7", "glb/plataforma_legpress.json": "8dc91cb169164370", "glb/protetor.json": "ce5029a5a2d68c39", "glb/suporte_agachamento.json": "ebe5892f27203883", "glb/triangulo.json": "123d5eda60024591", "gym3d.js": "29f61393dc95cfb8", "icones/180.png": "d57861246549890a", "icones/192.png": "70d619df9c6eea52", "icones/512.png": "bfcc4ae0adf7d677", "index.html": "c9a6d1017dd1557b", "inicio.html": "4607cb28812d56d4", "instalar.html": "861ba6c6e9d743cf", "localdb.js": "1a312e04cef53f36", "manifest.webmanifest": "d2f6711b3fdee72a", "pwa.css": "7bb7d9ca3f368cd0", "pwa.js": "af62ceaaf2d09ad4", "thumbs/abdominal.webp": "a82294123a5bade1", "thumbs/agachamento.webp": "390052cc164579b3", "thumbs/barra.webp": "e61b13e842050a59", "thumbs/corrida.webp": "18b0ded9de44e415", "thumbs/crucifixo.webp": "4aba558b866ab077", "thumbs/desenvolvimento.webp": "79354c1687a3eb3e", "thumbs/extensora.webp": "663ab8093b47c830", "thumbs/facepull.webp": "7cf1a207644d006e", "thumbs/flexao.webp": "672386eb08169a8b", "thumbs/flexora.webp": "9990bddd1e22d209", "thumbs/hip.webp": "a0189dc794eb6909", "thumbs/inclinado.webp": "9afc6bc82ec5ae57", "thumbs/lateral.webp": "236dd49732ac4f0f", "thumbs/legpress.webp": "7b8cef8610bab046", "thumbs/panturrilha.webp": "b459258eadf8fdc0", "thumbs/prancha.webp": "500c014bce412863", "thumbs/puxada.webp": "9eafec0a3c78a263", "thumbs/remada.webp": "511a4bda2f709378", "thumbs/remadabaixa.webp": "b205cb96a1513e33", "thumbs/rosca.webp": "160ccf48130eb6a7", "thumbs/roscaAlt.webp": "03ec90ee7675e48e", "thumbs/stiff.webp": "62b00d0c1627920f", "thumbs/supino.webp": "6c82648e42811f4c", "thumbs/triceps.webp": "581b75288af5cfd0"};
const CACHE = 'dieta-treino', raiz = self.registration.scope, chave = p => raiz + p + '?h=' + ARQ[p], pesado = p => p.startsWith('glb/');
const hash = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');

/* Só guarda se o conteúdo for exatamente o desta versão (o servidor pode estar no meio de uma troca). */
async function baixa(p) {
  const r = await fetch(raiz + p, { cache: 'no-cache' }); if (!r.ok) return { r, certo: false };
  const certo = await hash(await r.clone().arrayBuffer()) === ARQ[p];
  if (certo) await (await caches.open(CACHE)).put(chave(p), r.clone());
  return { r, certo };
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all(Object.keys(ARQ).filter(p => !pesado(p)).map(async p => { if (!await c.match(chave(p)) && !(await baixa(p)).certo) throw new Error('não baixei ' + p); }));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), vale = new Set(Object.keys(ARQ).map(chave));
  for (const k of await c.keys()) if (!vale.has(k.url)) await c.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(raiz)) return;
  const p = decodeURIComponent((u.origin + u.pathname).slice(raiz.length)) || 'index.html'; if (!(p in ARQ)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(chave(p))).then(r => r || baixa(p).then(x => x.r)));
});
self.addEventListener('message', e => {
  if (e.data === 'trocar') self.skipWaiting();
  if (e.data === 'faltam') e.waitUntil((async () => { const c = await caches.open(CACHE), f = []; for (const p of Object.keys(ARQ)) if (!await c.match(chave(p))) f.push(p); e.ports[0].postMessage(f); })());
});
