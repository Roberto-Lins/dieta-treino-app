# Passagem: dieta-treino-app

Atualizado em 2026-12-16. App Android "Dieta e treino", código na versão 1.0.2 (`com.invisia.dietatreino`, versionCode 3).

## Estado

**Versão publicada: Android 1.0.2 (APK); iPhone 1.1.0 (GitHub Pages, em teste).** A 1.0.0 e a 1.0.1 calculam a gordura corporal errada; a página da 1.0.0 avisa.

**Corrigido na 1.0.2:**
- Gordura corporal: a equação da Marinha usava coeficientes de polegadas com medidas em centímetros (+6,5 pontos no homem, +26,5 na mulher). Agora usa a versão métrica.
- Contas em `web/calculo.js`, iguais às de `calculos.py` da skill `nutricionista` (metabolismo, gasto com conferência cruzada, meta, macros, água).
- Plano automático antigo é refeito uma vez ao abrir (`Calculo.corrige`); o antigo fica em `historico_planos/`.
- Cardápio fecha com a meta (antes, 26% dos perfis simulados ficavam fora). Quando não dá, o app avisa.
- Sem déficit para quem está magro; piso de calorias; avisos de saúde salvos no plano.
- Treino cabe no tempo pedido; corrida e exercícios conforme nível, peso e idade.
- Lista de compras em peso cru; data local (depois das 21h gravava no dia seguinte).

**Testes (rodar antes de publicar):**
- `python3 testes/paridade.py`: app x skill em 2.000 pessoas.
- `node testes/varre.js 4000`: cardápio, treino e todos os defeitos já encontrados.
- `python3 testes/telas.py`: telas no Brave do Windows, incluindo a correção do plano antigo.
- `python3 testes/ios.py`: versão de iPhone no Brave: instalação, sem internet, 3D, atualização e fotos.
- `python3 testes/pessoa.py pessoa.json`: responde ao questionário real como uma pessoa e devolve o plano.

**Limites conhecidos:**
- Vegano (sem ovo e sem leite) com meta alta: o cardápio repete muito tofu e soja e pode não fechar a proteína; o app avisa.
- Gasto acima de uns 4.200 kcal com 3 refeições não fecha; o app sugere mais refeições.
- O gasto não se recalcula sozinho pelo peso registrado; é preciso refazer o questionário.

**Novo na 1.0.1:**
- Questionário: peso, idade, altura e medidas em roda vertical que rola (antes, botão de 0,1 em 0,1).
- Treino: carrossel horizontal, um exercício por vez; salvar marca como feito e passa ao próximo que falta. Carga digitada e não salva sobrevive a recarregar.
- "Como fazer" em cada cartão: `web/comofazer.js`. Exercício do plano pode trazer `como` e `cuidado`, que têm prioridade.
- `python3 testes/telas.py` testa as telas no Brave do Windows (perfil temporário).

**Falta:**
- testar a versão de iPhone em um iPhone: instalar, responder, abrir o 3D, modo avião, fechar e reabrir, exportar backup;
- testar a instalação e o 3D em celular (não há registro de teste neste repositório).

**Problemas conhecidos:**
- `android:allowBackup="true"` no manifesto permite que o Android copie os dados para a conta Google da pessoa, enquanto o README diz que tudo fica só no celular. Decidir: desligar ou corrigir o texto.

## Estrutura

- `web/`: telas, motor 3D já compilado (`gym3d.js`), modelos e miniaturas.
- `web/calculo.js` (contas) e `web/gerador.js` (cardápio e treino). `engine/gerador.js` é só um atalho. `engine/alimentos.json` e `web/alimentos.js` têm o mesmo conteúdo: mude os dois juntos.
- `web/comofazer.js`: passo a passo dos exercícios, usado também no artefato e na skill `nutricionista`. Mudou aqui, copie para lá.
- `ios/`: só o que é do iPhone. `montar.py` junta `web/` + `ios/`; `publicar.sh` envia ao ramo `gh-pages` (grátis, sem GitHub Actions); `publicar.sh --voltar` desfaz. Mudou `web/`? Rode `./subir.sh` e depois `ios/publicar.sh`.
  - O app da Tela de Início não enxerga os dados do Safari: por isso a instalação vem antes do questionário.
  - `sw.js` guarda cada arquivo pelo hash; versão nova baixa só o que mudou e só entra quando a pessoa toca em Atualizar.
- `android/`: WebView com `web/` embutido. `android/montar-apk.sh` gera o APK assinado.

## Modelos 3D

Feitos no projeto `dieta-treino-3d` (repositório privado). Cada `web/glb/<nome>.json` é `{"glb": base64}` e tem o mesmo conteúdo do `.glb` de lá. Para atualizar, rode `app/monta.sh` naquele projeto e copie `app/dist/gym3d.js`, `glb/` e `thumbs/` para `web/`.

## Chave de assinatura

Fica fora do repositório, sempre. Todas as versões precisam sair com a **mesma** chave: sem ela, ninguém consegue atualizar por cima. `android/montar-apk.sh` lê `DT_KEYSTORE` e `DT_KEY_PASS` do ambiente ou de `~/chaves/dieta-treino/dieta-treino.env`.

## Enviar

`./subir.sh "mensagem"` ou `.\subir.ps1 "mensagem"`. Para nova versão: aumente `versionCode` e `versionName` em `android/app/build.gradle`, registre no `CHANGELOG.md` o que mudou e qual bug foi corrigido, gere o APK e use `gh release create`. Nunca apague versão antiga: ela é o caminho de volta. O Android não instala versão menor por cima da maior; para voltar, gere uma nova com `versionCode` maior.
