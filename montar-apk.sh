#!/usr/bin/env bash
# Gera o APK assinado. Precisa do Android SDK (ANDROID_HOME), JDK 17+ e Gradle 8.7.
# A chave fica FORA do repositório: export DT_KEYSTORE=/caminho/dieta-treino.jks DT_KEY_PASS=senha
set -e; cd "$(dirname "$0")"
# Se existir, carrega DT_KEYSTORE e DT_KEY_PASS deste arquivo, que fica fora do repositório.
VARS="${DT_ENV:-$HOME/chaves/dieta-treino/dieta-treino.env}"; if [ -f "$VARS" ]; then set -a; . "$VARS"; set +a; fi
rm -rf android/app/src/main/assets/www && mkdir -p android/app/src/main/assets && cp -r web android/app/src/main/assets/www
echo "sdk.dir=${ANDROID_HOME:-$HOME/Android/Sdk}" > android/local.properties
cd android && gradle --no-daemon assembleRelease && ls -la app/build/outputs/apk/release/
