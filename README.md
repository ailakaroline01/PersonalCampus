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

## ⚙️ Tecnologias utilizadas

| Tecnologia | Aplicação |
| :--- | :--- |
| HTML | Estruturação semântica das páginas |
| CSS3 | Estilização e responsividade da interface |
| Bootstrap | Utilização de componentes e recursos visuais para agilizar o desenvolvimento |
| JavaScript | Implementação das interações e funcionalidades do frontend |
| Node.js | Ambiente de execução do backend |
| Express.js | Criação e gerenciamento das rotas da API |
| PostgreSQL | Armazenamento e gerenciamento dos dados relacionais |
| Thunder Client | Testes e validação das rotas da API |
| Git e Github | Controle de versão e gerenciamento do código-fonte |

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
└── setup.sh                  # Script de automação e configuração inicial
```

## ⚡ Como executar o código

Na raiz do repositório há um arquivo `setup.sh` responsável por automatizar a instalação de todas as dependências necessárias no backend para que o servidor funcione corretamente.
Para executá-lo, abra o terminal na raiz do projeto e rode os seguintes comandos:

```bash
chmod +x setup.sh
./setup.sh
```

### Desenvolvedores
Aila Karoline Santana Moreira<br>
Heloíse Vitória Cruz Brito
