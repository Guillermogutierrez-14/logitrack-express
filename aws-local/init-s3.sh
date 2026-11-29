#!/usr/bin/env bash
# Script de arranque de LocalStack (se ejecuta automáticamente al iniciar
# el contenedor, gracias al hook /etc/localstack/init/ready.d/).
#
# Crea el bucket S3 emulado "logitrack-exports" y sube un snapshot de
# ejemplo, simulando la subida de un informe de inspección generado por
# la aplicación LogiTrack Express.
set -euo pipefail

BUCKET_NAME="logitrack-exports"

echo "[init-s3] Creando bucket emulado s3://${BUCKET_NAME} ..."
awslocal s3 mb "s3://${BUCKET_NAME}"

echo "[init-s3] Subiendo snapshot de ejemplo ..."
awslocal s3 cp /export/packages-snapshot.json "s3://${BUCKET_NAME}/packages-snapshot.json"

echo "[init-s3] Contenido actual del bucket:"
awslocal s3 ls "s3://${BUCKET_NAME}"

echo "[init-s3] Emulador AWS (LocalStack) listo."
