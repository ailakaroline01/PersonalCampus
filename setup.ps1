$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $RootDir "backend"
Set-Location $BackendDir

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js nao encontrado. Instale o Node.js primeiro."
    exit 1
}

if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Warning "Arquivo backend/.env criado. Preencha as credenciais do PostgreSQL nele e rode .\setup.ps1 novamente."
        exit 0
    } else {
        Write-Error "backend/.env nao encontrado."
        exit 1
    }
}

Write-Host "==> Instalando dependencias do backend..."
if (Test-Path "package-lock.json") { npm ci } else { npm install }

# Carrega variaveis do .env
Get-Content ".env" | ForEach-Object {
    if ($_ -match "^\s*([^#][^=]+)=(.*)$") {
        [System.Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
    }
}

$Candidates = @(
    (Join-Path $RootDir "database\schema.sql"),
    (Join-Path $RootDir "schema.sql")
)
$SchemaFile = $Candidates | Where-Object { Test-Path $_ } | Select-Object -First 1

if ($SchemaFile -and (Get-Command psql -ErrorAction SilentlyContinue) -and $env:DB_NAME) {
    Write-Host "==> Aplicando $SchemaFile no PostgreSQL ($env:DB_NAME)..."
    $env:PGPASSWORD = $env:DB_PASSWORD
    $DbHost = if ($env:DB_HOST) { $env:DB_HOST } else { "localhost" }
    $DbPort = if ($env:DB_PORT) { $env:DB_PORT } else { "5432" }
    $DbUser = if ($env:DB_USER) { $env:DB_USER } else { "postgres" }
    try {
        psql -h $DbHost -p $DbPort -U $DbUser -d $env:DB_NAME -f $SchemaFile
    } catch {
        Write-Warning "Nao foi possivel aplicar o schema automaticamente (verifique se o banco '$env:DB_NAME' ja foi criado)."
    }
}

Write-Host "==> Iniciando servidor..."
$Pkg = Get-Content "package.json" -Raw | ConvertFrom-Json
if ($Pkg.scripts.dev) {
    npm run dev
} elseif ($Pkg.scripts.start) {
    npm start
} else {
    node server.js
}