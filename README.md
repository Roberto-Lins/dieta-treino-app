# Dieta e treino

App gratuito e de código aberto, para **Android** e **iPhone**, que monta um plano de treino e um cardápio em gramas a partir de perguntas de toque. Funciona sem internet e sem conta: tudo fica salvo só no celular.

## Instalar

**Um link para todos: https://roberto-lins.github.io/dieta-treino-app/** (ele mostra o passo a passo do seu celular)

### iPhone

1. Abra o link no **Safari**.
2. Toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.
3. Abra pelo ícone e só então responda ao questionário.

Os dados ficam no app instalado. Apagar o ícone apaga os dados: exporte um backup em Configurações > Conta. As atualizações chegam sozinhas, com um aviso para tocar.

### Android

1. Baixe o `.apk` mais recente em [Releases](https://github.com/Roberto-Lins/dieta-treino-app/releases/latest).
2. Abra o arquivo. O Android vai avisar que é de fonte desconhecida: toque em **Configurações** e permita a instalação só para o app que você usou para abrir.
3. Abra **Dieta e treino** e responda ao questionário (uns 3 minutos, mais as medidas com fita).

Atualizar: instale o APK novo por cima. Os dados continuam, porque todas as versões saem assinadas com a mesma chave.

## O que o app faz

- **Triagem de segurança:** gestantes, menores de 18 anos, pessoas com diabetes, doenças do coração, dos rins ou do fígado e quem tem ou teve transtorno alimentar são orientados a procurar um profissional, e o app não gera dieta para eles.
- **Cálculos:** gasto de repouso por Mifflin-St Jeor (e média com Katch-McArdle quando há medidas de fita), gordura corporal pelo método da Marinha dos EUA, gasto total pela rotina, pelos passos e pelo treino.
- **Cardápio em gramas:** alimentos da Tabela Brasileira de Composição de Alimentos (TACO, 4ª ed., NEPA/Unicamp) e medidas caseiras da UFG; respeita o que a pessoa não come, o orçamento e o preparo (marmita congelada, cozinha todo dia ou comida comprada).
- **Treino:** divisões de corpo todo, superior e inferior, empurrar, puxar e pernas ou ABCDE, com séries, repetições, RIR e descanso; corrida para quem escolhe correr. Cada exercício tem animação 3D (atleta e aparelhos feitos no Blender).

## Aviso

Este app dá sugestões educativas e não substitui consulta com nutricionista, médico ou educador físico.

## Estrutura

- `web/`: o que é comum aos dois: telas, contas, gerador do plano, motor 3D e modelos.
- `android/`: o app Android (WebView com `web/` embutido). `android/montar-apk.sh` gera o APK assinado. **A chave de assinatura nunca vai para o repositório.**
- `ios/`: o que é só do iPhone (instalação, uso sem internet, ícones). `ios/publicar.sh` publica no GitHub Pages, pelo ramo `gh-pages`.
- `engine/`: tabela de alimentos e exemplos de plano (`node engine/teste.js`).
- `testes/`: contas, cardápios e telas.

## Licença

Código sob licença MIT. Dados de alimentos: TACO, NEPA/Unicamp, 4ª edição (2011), usados com citação da fonte.
