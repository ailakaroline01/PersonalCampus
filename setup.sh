#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR/backend"

command -v node >/dev/null 2>&1 || { echo "Erro: Node.js nao encontrado."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "Erro: npm nao encontrado."; exit 1; }

if [ ! -f ".env" ]; then
  if [ -f ".env.example" ]; then
    cp .env.example .env
    echo "==> Arquivo backend/.env criado a partir do .env.example."
    echo "    Preencha as credenciais do PostgreSQL em backend/.env e rode ./setup.sh novamente."
    exit 0
  else
    echo "Erro: backend/.env nao encontrado."
    exit 1
  fi
fi

echo "==> Instalando dependencias do backend..."
if [ -f "package-lock.json" ]; then npm ci; else npm install; fi

# Carrega variaveis do .env
set -a
source .env
set +a

SCHEMA_FILE=""
for candidate in \
  "$ROOT_DIR/database/schema.sql" \
  "$ROOT_DIR/schema.sql"; do
  if [ -f "$candidate" ]; then
    SCHEMA_FILE="$candidate"
    break
  fi
done

if [ -n "$SCHEMA_FILE" ] && command -v psql >/dev/null 2>&1 && [ -n "$DB_NAME" ]; then
  echo "==> Aplicando $SCHEMA_FILE no PostgreSQL ($DB_NAME)..."
  PGPASSWORD="$DB_PASSWORD" psql -h "${DB_HOST:-localhost}" -p "${DB_PORT:-5432}" -U "${DB_USER:-postgres}" -d "$DB_NAME" -f "$SCHEMA_FILE" || echo "Aviso: nao foi possivel aplicar o schema automaticamente (verifique se o banco '$DB_NAME' ja foi criado)."
fi

echo "==> Iniciando servidor..."
if node -e "const p=require('./package.json'); process.exit(p.scripts && p.scripts.dev ? 0 : 1)" 2>/dev/null; then
  npm run dev
elif node -e "const p=require('./package.json'); process.exit(p.scripts && p.scripts.start ? 0 : 1)" 2>/dev/null; then
  npm start
else
  node server.js
fi