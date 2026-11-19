#!/usr/bin/env bash

#esse arquivo tem como objetivo instalar as dependencias do backend e iniciar o servidor

set -e

BACKEND_DIR="backend"

echo "Verificando Node.js e npm..."
command -v node >/dev/null 2>&1 || { echo "Erro: Node.js nao encontrado."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "Erro: npm nao encontrado."; exit 1; }

if [ ! -d "$BACKEND_DIR" ]; then
  echo "Erro: pasta '$BACKEND_DIR' nao encontrada."
  exit 1
fi

cd "$BACKEND_DIR"

if [ ! -f ".env" ] && [ -f ".env.example" ]; then
  echo "Copiando .env.example para .env..."
  cp .env.example .env
elif [ ! -f ".env" ]; then
  echo "Aviso: nenhum .env ou .env.example encontrado em $BACKEND_DIR."
fi

echo "Instalando dependencias do backend..."
if [ -f "package-lock.json" ]; then
  npm ci
else
  npm install
fi

echo "Iniciando o servidor..."
if node -e "const p=require('./package.json'); process.exit(p.scripts && p.scripts.dev ? 0 : 1)" 2>/dev/null; then
  npm run dev
elif node -e "const p=require('./package.json'); process.exit(p.scripts && p.scripts.start ? 0 : 1)" 2>/dev/null; then
  npm start
else
  node server.js
fi