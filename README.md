# Dieta e treino

App Android gratuito e de código aberto que monta um plano de treino e um cardápio em gramas a partir de perguntas de toque. Funciona sem internet e sem conta: tudo fica salvo só no celular.

## Instalar

1. Baixe o `.apk` mais recente em **Releases**.
2. Abra o arquivo no celular. O Android vai avisar que é de fonte desconhecida: toque em **Configurações** e permita a instalação só para esse app (ou para o navegador/arquivos que você usou).
3. Abra **Dieta e treino** e responda o questionário (uns 3 minutos, mais as medidas com fita).

Atualizar: instale o APK novo por cima. Os dados continuam, porque todas as versões saem assinadas com a mesma chave.

## O que o app faz

- **Triagem de segurança:** gestantes, menores de 18 anos, pessoas com diabetes, doenças do coração, dos rins ou do fígado e quem tem ou teve transtorno alimentar são orientados a procurar um profissional, e o app não gera dieta para eles.
- **Cálculos:** gasto de repouso por Mifflin-St Jeor (e média com Katch-McArdle quando há medidas de fita), gordura corporal pelo método da Marinha dos EUA, gasto total pela rotina, pelos passos e pelo treino.
- **Cardápio em gramas:** alimentos da Tabela Brasileira de Composição de Alimentos (TACO, 4ª ed., NEPA/Unicamp) e medidas caseiras da UFG; respeita o que a pessoa não come, o orçamento e o preparo (marmita congelada, cozinha todo dia ou comida comprada).
- **Treino:** divisões de corpo todo, superior e inferior, empurrar, puxar e pernas ou ABCDE, com séries, repetições, RIR e descanso; corrida para quem escolhe correr. Cada exercício tem animação 3D (atleta e aparelhos feitos no Blender: repositório `dieta-treino-3d`).

## Aviso

Este app dá sugestões educativas e não substitui consulta com nutricionista, médico ou educador físico.

## Estrutura

- `web/` — as telas (HTML, CSS e JS), o motor 3D e os modelos.
- `engine/` — o gerador de dieta e treino (`gerador.js`) e a tabela de alimentos (`alimentos.json`); `node engine/teste.js` roda 4 perfis de teste.
- `android/` — o app Android (WebView com os arquivos de `web/` embutidos).
- `montar-apk.sh` — gera o APK assinado. **A chave de assinatura nunca vai para o repositório.**

## Licença

Código sob licença MIT. Dados de alimentos: TACO, NEPA/Unicamp, 4ª edição (2011), usados com citação da fonte.
