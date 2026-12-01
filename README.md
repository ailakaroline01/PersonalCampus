# 🎓 PersonalCampus

O PersonalCampus é uma plataforma web desenvolvida com o objetivo de auxiliar estudantes na organização e no gerenciamento de sua rotina acadêmica.
O sistema permitirá que o estudante cadastre suas disciplinas, organize os respectivos horários de aula e registre eventos e compromissos relacionados ou não às atividades acadêmicas, é basicamente uma forma
de o discente se organizar e ter controle da sua rotina.

<hr>

## 👥 Público-alvo
O público-alvo do PersonalCampus são estudantes de escolas e universidades que desejam organizar sua rotina acadêmica de maneira simples e centralizada, reunindo em uma única plataforma informações
sobre disciplinas, horários de aula e compromissos.
A plataforma será especialmente útil para estudantes que possuem diferentes disciplinas e horários ao longo da semana e precisam visualizar sua grade de aulas, acompanhar datas importantes e
organizar atividades que acontecem fora do período regular de aulas.

## 🧩 Funcionalidades do PersonalCampus
### Cadastro e autenticação de usuários
- Cadastro de estudantes na plataforma.
- Login e logout.
- Gerenciamento básico dos dados pessoais.
- Acesso individual às informações de cada usuário.
  
### Gerenciamento de Disciplinas
- Cadastro de disciplinas cursadas no semestre.
- Registro do nome da disciplina, professor e identificação por cores.
- Consulta das disciplinas cadastradas.
- Edição e exclusão de disciplinas.
- Associação dos horários de aula às respectivas disciplinas.

### Calendário acadêmico
- Visualização mensal dos dias e eventos cadastrados.
- Identificação visual dos compromissos conforme suas datas.
- Cadastro de eventos em datas específicas.
- Registro de título, descrição, data e horário dos eventos.
- Possibilidade de associar eventos a disciplinas cadastradas.
- Consulta e organização dos compromissos acadêmicos e pessoais.

### Gerenciamento de Eventos
- Cadastro de provas, trabalhos, entregas e outros compromissos.
- Definição de categorias para os eventos.
- Associação opcional dos eventos às disciplinas.
- Edição e exclusão de eventos.
- Marcação de atividades como concluídas.
- Consulta dos eventos cadastrados.

### Dashboard de acompanhamento
- Exibição de um resumo da rotina acadêmica.
- Apresentação das aulas programadas para o dia.
- Visualização dos próximos eventos e compromissos.
- Exibição da quantidade de disciplinas cadastradas.
- Acesso rápido às funcionalidades principais.
- Apresentação de informações relevantes para o planejamento da rotina.

### Bloco de notas
- Exibição de todas as notas criadas pelo usuário.
- Pode vincular com a disciplina ou não.
- Pode salvar, salvar e exportar com PDF; cancelar edição e criação.
- Pode excluir ou editar.
- Escolher a cor que deseja.

## ⚙️ Tecnologias utilizadas

| Tecnologia | Aplicação |
| :--- | :--- |
| **HTML5** | Estruturação semântica das páginas |
| **CSS3** | Estilização, layout com Grid e Flexbox e responsividade |
| **JavaScript** | Interações, renderização dinâmica e consumo da API no navegador |
| **jsPDF** | Exportação das notas em PDF diretamente no navegador |
| **Google Fonts (Inter)** | Tipografia da interface |
| **Node.js** | Ambiente de execução do servidor |
| **Express.js** | Criação das rotas e dos middlewares da API |
| **PostgreSQL e módulo pg** | Armazenamento relacional e acesso ao banco |
| **bcryptjs** | Criptografia das senhas |
| **JSON Web Token (jsonwebtoken)** | Autenticação das sessões |
| **dotenv** | Gerenciamento das variáveis de ambiente |
| **Thunder Client** | Testes e validação das rotas da API |
| **Git e Github** | Controle de versão e hospedagem do código-fonte |

## 🗂️ Organização do repositório
```text
PersonalCampus/
├── backend/                  # API e lógica do servidor (Node.js + Express)
│   ├── src/
│   │   ├── config/           # Configurações e conexão com o banco de dados
│   │   ├── controllers/      # Controladores e regras de negócio
│   │   ├── middlewares/      # Interceptadores, validações e autenticação
│   │   └── routes/           # Definição das rotas da API
│   ├── .env.example          # Modelo das variáveis de ambiente
│   ├── package-lock.json     # Registro exato das versões das dependências
│   ├── package.json          # Dependências e scripts do backend
│   └── server.js             # Arquivo principal de inicialização do servidor
│
├── database/                 # Scripts de banco de dados
│   └── schema.sql            # Estrutura de criação das tabelas (PostgreSQL)
│
├── frontend/                 # Interface do usuário (HTML, CSS3, Bootstrap, JS)
│   ├── assets/               # Imagens, ícones e arquivos estáticos
│   ├── css/                  # Arquivos de estilização
│   ├── js/                   # Scripts de interação e consumo da API
│   └── pages/                # Páginas HTML da aplicação
│
├── .gitignore                # Arquivos e pastas ignorados pelo Git
├── README.md                 # Documentação principal do projeto
├── setup.ps1                 # Script de automação e configuração inicial para windows
└── setup.sh                  # Script de automação e configuração inicial para linux
```

## ⚡ Como executar o código

### Pré-requisitos

Antes de começar, certifique-se de ter instalado na máquina:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (inclui o `npm`)
- [PostgreSQL](https://www.postgresql.org/) (com o serviço em execução)

---

### 1. Clonar o repositório

```bash
git clone -b main https://github.com/ailakaroline01/PersonalCampus.git
```

### 2. Criar o banco de dados no PostgreSQL

Crie um banco de dados vazio pelo **pgAdmin** ou via terminal (`psql`):

```bash
psql -U postgres -c "CREATE DATABASE personalcampus;"
```

Caso não funcione, ajuste o path de Variaveis do Sistema em Ambiente de Variáveis.

### 3. Configurar as variáveis de ambiente

Na primeira execução do script, o arquivo `backend/.env` será gerado automaticamente a partir de `backend/.env.example` (ou crie manualmente copiando o arquivo).

Abra `backend/.env` e preencha com as credenciais do seu PostgreSQL:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=
DB_NAME=personalcampus
JWT_SECRET=
```

### 4. Instalar dependências, aplicar o schema e iniciar o backend

Na raiz do projeto, execute o script correspondente ao seu sistema operacional:

#### Windows (PowerShell)

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\setup.ps1
```

#### Linux / macOS

```bash
chmod +x setup.sh
./setup.sh
```

Após instalar as dependências, você deve só realizar a conexão com o banco de dados:
<img width="800" alt="image" src="https://github.com/user-attachments/assets/601344af-be01-4c0d-942c-6ce447d55e14" />


> **Nota:** O script instala as dependências do `backend`, aplica automaticamente o `schema.sql` no PostgreSQL (caso o `psql` esteja disponível no terminal) e inicia o servidor.
> Caso o `psql` não esteja no PATH do sistema, você pode aplicar o schema manualmente pela raiz do projeto:
> ```bash
> psql -U postgres -d nome_do_banco -f database/backend/schema.sql
> ```

### 5. Abrir o Frontend

Com o backend em execução:
* **Via servidor integrado (se configurado no Express):** acesse `http://localhost:3000/login.html` diretamente no navegador.

---

### Devs responsáveis:
Aila Karoline Santana Moreira<br>
Heloíse Vitória Cruz Brito<br>
Karen Vitória Rodrigues Pereira
