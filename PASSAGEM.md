# Passagem: dieta-treino-app

Atualizado em 2026-12-16. App Android "Dieta e treino", código na versão 1.0.1 (`com.invisia.dietatreino`, versionCode 2); APK publicado ainda é o 1.0.0.

## Estado

- Código completo da 1.0.0 neste repositório: questionário de toque, cardápio em gramas (TACO), treino de academia e corrida com 3D, tudo offline.
- Release [v1.0.0](https://github.com/Roberto-Lins/dieta-treino-app/releases/tag/v1.0.0) publicada; o conteúdo web do APK é idêntico ao de `web/`.
- `node engine/teste.js` roda os 4 perfis sem erro:

| Perfil | Alvo (kcal/P/C/G) | Obtido | Desvio kcal | Desvio proteína |
|---|---|---|---|---|
| Homem recomposição | 2500/176/311/61 | 2490/178/318/56 | -0,4% | 1,1% |
| Mulher vegetariana | 1650/120/180/50 | 1773/111/196/67 | 7,5% | -7,5% |
| Corredor sem glúten | 2700/120/420/60 | 2586/126/401/51 | -4,2% | 5,0% |
| Ganho de massa, 6 refeições | 3100/122/524/54 | 3010/131/495/55 | -2,9% | 7,4% |

**Novo na 1.0.1:**
- Questionário: peso, idade, altura e medidas em roda vertical que rola (antes, botão de 0,1 em 0,1).
- Treino: carrossel horizontal, um exercício por vez; salvar marca como feito e passa ao próximo que falta. Carga digitada e não salva sobrevive a recarregar.
- "Como fazer" em cada cartão: `web/comofazer.js`. Exercício do plano pode trazer `como` e `cuidado`, que têm prioridade.
- `python3 testes/telas.py` testa as telas no Brave do Windows (perfil temporário).

**Falta:**
- testar no celular o APK 1.0.1 (já gerado com `./montar-apk.sh`, mesma assinatura da 1.0.0) e então publicar a release v1.0.1;
- testar a instalação e o 3D em celular (não há registro de teste neste repositório).

**Problemas conhecidos:**
- Perfil vegetariano: em um plano de emagrecimento, a dieta sai 7,5% acima das calorias, 34% acima da gordura e 7,5% abaixo da proteína. `teste.js` só imprime os números, não reprova desvio.
- `android:allowBackup="true"` no manifesto permite que o Android copie os dados para a conta Google da pessoa, enquanto o README diz que tudo fica só no celular. Decidir: desligar ou corrigir o texto.

## Estrutura

- `web/`: telas, motor 3D já compilado (`gym3d.js`), modelos e miniaturas.
- `engine/`: gerador de dieta e treino. `engine/gerador.js` e `web/gerador.js` são **cópias idênticas**: mude os dois juntos.
- `web/comofazer.js`: passo a passo dos exercícios, usado também no artefato e na skill `nutricionista`. Mudou aqui, copie para lá.
- `android/`: WebView com `web/` embutido. `montar-apk.sh` gera o APK assinado.

## Modelos 3D

Feitos no repositório [dieta-treino-3d](https://github.com/Roberto-Lins/dieta-treino-3d). Cada `web/glb/<nome>.json` é `{"glb": base64}` e tem o mesmo conteúdo do `.glb` de lá. Para atualizar, rode `app/monta.sh` naquele projeto e copie `app/dist/gym3d.js`, `glb/` e `thumbs/` para `web/`.

## Chave de assinatura

Fica fora do repositório, sempre. Todas as versões precisam sair com a **mesma** chave: sem ela, ninguém consegue atualizar por cima. `montar-apk.sh` lê `DT_KEYSTORE` e `DT_KEY_PASS` do ambiente ou de `~/chaves/dieta-treino/dieta-treino.env`.

## Enviar

`./subir.sh "mensagem"` ou `.\subir.ps1 "mensagem"`. Para nova versão: aumente `versionCode` e `versionName` em `android/app/build.gradle`, gere o APK e use `gh release create`.
