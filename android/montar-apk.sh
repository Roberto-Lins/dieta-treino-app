#!/usr/bin/env bash
# Gera o APK assinado. Precisa do Android SDK (ANDROID_HOME), JDK 17+ e Gradle 8.7.
# A chave fica FORA do repositório: export DT_KEYSTORE=/caminho/dieta-treino.jks DT_KEY_PASS=senha
set -e; cd "$(dirname "$(readlink -f "$0")")/.."
# Se existir, carrega DT_KEYSTORE e DT_KEY_PASS deste arquivo, que fica fora do repositório.
VARS="${DT_ENV:-$HOME/chaves/dieta-treino/dieta-treino.env}"; if [ -f "$VARS" ]; then set -a; . "$VARS"; set +a; fi
# Usa as ferramentas em ~/apps e ~/Android quando não houver outras configuradas.
[ -n "$JAVA_HOME" ] || { [ -d "$HOME/apps/jdk-17" ] && export JAVA_HOME="$HOME/apps/jdk-17"; }
[ -n "$JAVA_HOME" ] && export PATH="$JAVA_HOME/bin:$PATH"
command -v gradle >/dev/null || export PATH="$HOME/apps/gradle-8.7/bin:$PATH"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
rm -rf android/app/src/main/assets/www && mkdir -p android/app/src/main/assets && cp -r web android/app/src/main/assets/www
echo "sdk.dir=${ANDROID_HOME:-$HOME/Android/Sdk}" > android/local.properties
cd android && gradle --no-daemon assembleRelease && ls -la app/build/outputs/apk/release/
