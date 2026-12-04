# 🚗 Alugô - Sistema Web de Aluguel de Automóveis 👨‍💻

> Plataforma web que conecta **clientes** a **agentes (empresas e bancos)**, organizando todo o fluxo de um pedido de aluguel: solicitação, análise financeira, aprovação e contrato.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/img/logo-horizontal-dark.svg">
    <img src="docs/img/logo-horizontal-light.svg" alt="Logo do Alugô - aluguel de automóveis" width="420">
  </picture>
</p>

---

## 🚧 Status do Projeto

![Sprint 1](https://img.shields.io/badge/Sprint%201-Modelagem%20conclu%C3%ADda-brightgreen?style=for-the-badge)
![Sprint 2](https://img.shields.io/badge/Sprint%202-CRUD%20de%20clientes%20conclu%C3%ADdo-brightgreen?style=for-the-badge)
![Sprint 3](https://img.shields.io/badge/Sprint%203-Prot%C3%B3tipo%20funcional%20conclu%C3%ADdo-brightgreen?style=for-the-badge)
![Node](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Testes](https://img.shields.io/badge/Testes-43%20passando-brightgreen?style=for-the-badge)
![Licença](https://img.shields.io/badge/Licen%C3%A7a-MIT-blue?style=for-the-badge)

| Sprint | Entrega | Situação |
|---|---|---|
| 1 | Modelagem UML (casos de uso, classes, pacotes), histórias de usuário e documentação | ✅ Concluída |
| 2 | Diagramas revisados, diagrama de componentes, CRUD de clientes, persistência no MongoDB e estrutura MVC | ✅ Concluída |
| 3 | Protótipo funcional completo: login por perfil, agentes, automóveis, pedidos, avaliação financeira, contratos de crédito, diagramas finais | ✅ Concluída |

---

## 📚 Índice

- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
- [Instalação e Execução](#-instalação-e-execução)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Testes](#-testes)
- [Registro de Funcionalidades e Pendências](#-registro-de-funcionalidades-e-pendências)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Contribuição](#-contribuição)
- [Agradecimentos](#-agradecimentos)
- [Licença](#-licença)

---

## 🔗 Links Úteis

- 💻 **Repositório:** [github.com/annaluizapsilva-03/Aluguel-automoveis](https://github.com/annaluizapsilva-03/Aluguel-automoveis)
- 🌐 **Demo Online:** não publicada (veja [Deploy](#-deploy))
- 📖 **Documentação do projeto:** [docs/README.md](docs/README.md)
  - [Regras de negócio](docs/regras-de-negocio.md)
  - [Histórias de usuário](docs/historias-usuario/historias-de-usuario.md)
  - [Casos de uso](docs/casos-de-uso.md)
  - [Modelo de domínio e dicionário de dados](docs/modelo-de-dominio.md)
  - [Arquitetura e ciclo de vida do pedido](docs/arquitetura.md)
  - [Matriz de rastreabilidade](docs/rastreabilidade.md)
  - [Histórico de evolução dos modelos](docs/historico-de-modelagem.md)

---

## 📝 Sobre o Projeto

O **Alugô** apoia a gestão de pedidos de aluguel de automóveis. Hoje esse processo costuma depender de planilhas e contatos manuais, o que dificulta saber em que etapa está cada pedido e quem o analisou.

O sistema resolve isso centralizando o fluxo em dois perfis:

- **Cliente:** cadastra-se, informa seus vínculos de renda, cadastra automóveis, cria pedidos de aluguel e acompanha o status e o histórico de cada um.
- **Agente (empresa ou banco):** consulta os pedidos pendentes, registra a avaliação financeira (aprovado ou reprovado, com justificativa), confirma a execução do contrato e, quando é banco, registra o contrato de crédito.

O projeto foi desenvolvido como **Trabalho Prático 2 - Aplicação Final** da disciplina de Desenvolvimento e Integração de Aplicações Web (PUC Minas), em três sprints que combinam modelagem UML e implementação de um protótipo funcional.

---

## ✨ Funcionalidades Principais

- 🔐 **Autenticação por perfil:** cadastro prévio obrigatório; o menu e as permissões mudam para Cliente, Agente (empresa) e Agente (banco).
- 👤 **CRUD de clientes:** nome, CPF, RG, endereço, profissão e até 3 empregadores com o rendimento de cada um.
- 🚘 **CRUD de automóveis:** marca, modelo, ano, placa, matrícula e proprietário (cliente, empresa ou banco).
- 🏢 **CRUD de agentes:** empresa ou banco, com CNPJ, endereço e tipo.
- 📝 **Pedidos de aluguel:** criar, consultar, editar (em análise) e cancelar os próprios pedidos, com status atualizado e histórico.
- 💰 **Avaliação financeira:** o agente vê a renda do cliente e registra parecer, justificativa e data, ficando registrado como responsável; o status do pedido é atualizado automaticamente.
- ✅ **Execução do contrato:** pedidos aprovados passam para "Contrato em execução".
- 📄 **Contrato de crédito (opcional):** CRUD vinculado ao pedido e concedido apenas por agente do tipo banco.

> As regras de negócio completas estão em [docs/regras-de-negocio.md](docs/regras-de-negocio.md).

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end (View)
- **Templates:** EJS 3, renderizado no servidor (mantém o padrão MVC)
- **Linguagem:** HTML5, CSS3 (sem frameworks) e JavaScript ES6+

### 🖥️ Back-end
- **Runtime:** Node.js 18 ou superior
- **Framework:** Express 4
- **Banco de Dados:** MongoDB
- **ODM:** Mongoose 8
- **Autenticação:** `express-session` com sessões no MongoDB (`connect-mongo`) e senhas com hash `bcryptjs`
- **Segurança:** token CSRF em todos os formulários, cookies `httpOnly`, validação no servidor

### ⚙️ Infraestrutura & Ferramentas
- **Containerização:** Docker Compose (MongoDB local)
- **Testes:** Jest e Supertest
- **Versionamento:** Git e GitHub
- **Modelagem:** UML com draw.io (Sprints 1 e 2) e PlantUML (Sprint 3)

---

## 🏗 Arquitetura

O sistema segue o padrão **MVC** em quatro camadas lógicas:

| Camada | Pastas | Responsabilidade |
|---|---|---|
| View | `views`, `public` | Telas e arquivos estáticos. Não acessa o banco. |
| Controller | `routes`, `middlewares`, `controllers` | Recebe requisições, autentica, verifica o perfil e chama os serviços. |
| Model | `services`, `models`, `utils` | Regras de negócio (RN) e schemas Mongoose. |
| Infraestrutura | `config` | Conexão com o MongoDB e variáveis de ambiente. |

**Decisões importantes:**
- Cliente e Agente herdam de Usuário (*discriminators* do Mongoose, coleção `usuarios`), e ambos implementam a interface Proprietário, para que o dono de um automóvel possa ser cliente, empresa ou banco.
- Os rendimentos do cliente ficam em subdocumentos (máximo de 3).
- As regras de negócio ficam nos `services`; os controllers apenas orquestram.
- Mudanças de status do pedido são atômicas (`findOneAndUpdate` com o status esperado), evitando que duas ações simultâneas corrompam o pedido.

### Diagramas (versão final, Sprint 3)

| Diagrama de Casos de Uso | Diagrama de Classes |
|---|---|
| [![Casos de uso](docs/diagramas/sprint3/sprint3-casos-de-uso.png)](docs/diagramas/sprint3/sprint3-casos-de-uso.png) | [![Classes](docs/diagramas/sprint3/sprint3-classes.png)](docs/diagramas/sprint3/sprint3-classes.png) |
| **Diagrama de Pacotes** | **Diagrama de Componentes** |
| [![Pacotes](docs/diagramas/sprint3/sprint3-pacotes.png)](docs/diagramas/sprint3/sprint3-pacotes.png) | [![Componentes](docs/diagramas/sprint3/sprint3-componentes.png)](docs/diagramas/sprint3/sprint3-componentes.png) |
| **Estados do Pedido** | **Sequência: avaliação financeira** |
| [![Estados](docs/diagramas/sprint3/sprint3-estados-pedido.png)](docs/diagramas/sprint3/sprint3-estados-pedido.png) | [![Sequência](docs/diagramas/sprint3/sprint3-sequencia-avaliacao.png)](docs/diagramas/sprint3/sprint3-sequencia-avaliacao.png) |

### Evolução dos diagramas entre as sprints

| Sprint | Diagramas | Pasta |
|---|---|---|
| 1 | Casos de uso, classes e pacotes iniciais | [`docs/diagramas/sprint1`](docs/diagramas/sprint1) |
| 2 | Classes revisado e componentes | [`docs/diagramas/sprint2`](docs/diagramas/sprint2) |
| 3 | Todos revisados + estados do pedido + sequência (fontes `.puml`) | [`docs/diagramas/sprint3`](docs/diagramas/sprint3) |

O que mudou e por quê está em [docs/historico-de-modelagem.md](docs/historico-de-modelagem.md).

---

## 🔧 Instalação e Execução

### Pré-requisitos

- **Node.js:** versão 18 ou superior (desenvolvido com Node 22)
- **npm**
- **MongoDB:** via Docker (recomendado) **ou** conta gratuita no [MongoDB Atlas](https://www.mongodb.com/atlas)
- **Git**

### 1. Clonar e instalar as dependências

```bash
git clone https://github.com/annaluizapsilva-03/Aluguel-automoveis.git
cd Aluguel-automoveis
npm install
```

### 2. 🔑 Configurar as variáveis de ambiente

```bash
cp .env.example .env        # no Windows (PowerShell): Copy-Item .env.example .env
```

| Variável | Descrição | Exemplo |
|---|---|---|
| `PORT` | Porta onde a aplicação será executada | `3000` |
| `MONGODB_URI` | URL de conexão com o MongoDB | `mongodb://127.0.0.1:27017/aluguel_automoveis` |
| `SESSION_SECRET` | Chave usada para assinar as sessões (obrigatória em produção) | `troque-por-uma-chave-longa` |
| `NODE_ENV` | Ambiente de execução | `development` |
| `MONGODB_URI_TEST` | (opcional) banco dos testes de integração, **apagado a cada execução** | `mongodb://127.0.0.1:27017/aluguel_automoveis_teste` |

> ⚠️ Nunca versione o arquivo `.env`. Ele já está no `.gitignore`.

### 3. 💾 Banco de Dados (MongoDB)

**Opção A: Docker (MongoDB local)**

```bash
docker compose up -d
```

Sobe um MongoDB em `localhost:27017`, conforme o `docker-compose.yml`. Para parar: `docker compose down`. O `.env.example` já aponta para ele.

**Opção B: MongoDB Atlas (nuvem)**

1. Crie um cluster gratuito (M0), um usuário de banco e libere o seu IP em *Network Access*.
2. Em *Connect → Drivers*, copie a string de conexão e coloque no `.env`, incluindo o nome do banco (`/aluguel_automoveis`) antes do `?`.
3. Se a senha tiver caracteres especiais (`@`, `:`, `/`...), codifique-os (ex.: `@` vira `%40`).
4. Se aparecer `querySrv ECONNREFUSED`, a rede bloqueia o formato `mongodb+srv://`: ative **String de URI legada** no Atlas e use a string `mongodb://` com os três hosts.

### 4. 🌱 Popular o banco com dados de exemplo

```bash
npm run seed                 # só popula se o banco estiver vazio
npm run seed -- --limpar     # apaga os dados do sistema e popula novamente
```

Cria 2 agentes, 2 clientes, 4 automóveis e 5 pedidos em situações diferentes (em análise, aprovado com contrato de crédito, em execução, reprovado e cancelado).

| Perfil | E-mail | Senha |
|---|---|---|
| Cliente | `maria@alugo.com` | `senha1234` |
| Cliente | `joao@alugo.com` | `senha1234` |
| Agente (Banco) | `banco@alugo.com` | `senha1234` |
| Agente (Empresa) | `empresa@alugo.com` | `senha1234` |

> Sem rodar o seed, o sistema também funciona: basta criar contas em **Criar conta**. Use CPFs e CNPJs válidos (são validados pelos dígitos verificadores).

### 5. ▶️ Executar a aplicação

```bash
npm run dev      # desenvolvimento, reinicia ao salvar (nodemon)
npm start        # execução normal
```

Quando aparecer `Conectado ao MongoDB (...)!` e `Servidor iniciado em http://localhost:3000`, abra [http://localhost:3000](http://localhost:3000).

### Roteiro rápido para testar o fluxo completo

1. Entre como **Maria** (`maria@alugo.com`) → **Automóveis** → **Alugar** → escolha o período e envie. O pedido nasce **Em análise**.
2. Saia e entre como **Banco** (`banco@alugo.com`) → **Pendentes** → abra o pedido → veja a renda da cliente → registre **Aprovado** com justificativa.
3. No mesmo pedido, em **Contrato de crédito**, registre o contrato; depois use **Confirmar execução do contrato**.
4. Volte como Maria e veja o status **Contrato em execução**, a justificativa e o histórico do pedido.

### Rotas principais

| Rota | Quem acessa | O que faz |
|---|---|---|
| `/login`, `/cadastro`, `/cadastro/cliente`, `/cadastro/agente` | Visitante | Entrar e criar conta |
| `/` | Logado | Painel com resumo por status |
| `/clientes`, `/clientes/:id` | Agente (lista); cliente (o próprio) | Consulta e edição de clientes |
| `/agentes`, `/agentes/:id` | Agente | Consulta e edição de agentes |
| `/automoveis` | Logado | CRUD de automóveis |
| `/pedidos`, `/pedidos/novo`, `/pedidos/:id` | Cliente (próprios); agente (todos) | Pedidos de aluguel |
| `/pedidos/pendentes` | Agente | Pedidos aguardando avaliação |
| `/contratos`, `/pedidos/:id/contrato/novo` | Cliente (consulta); banco (CRUD) | Contratos de crédito |

---

## 🚀 Deploy

A aplicação **não foi publicada** nesta entrega. Para publicar em um serviço como Render ou Railway:

1. Use um cluster do **MongoDB Atlas** e defina `MONGODB_URI`.
2. Defina `NODE_ENV=production` e um `SESSION_SECRET` longo e aleatório (obrigatório em produção).
3. Comando de build: `npm install`; comando de início: `npm start`.
4. Rode `npm run seed` uma vez, se quiser os dados de exemplo.

---

## 📂 Estrutura de Pastas

```
.
├── .env.example                 # 🧩 Exemplo das variáveis necessárias
├── .gitignore                   # 🧹 Arquivos ignorados pelo Git
├── README.md                    # 📘 Documentação principal
├── CONTRIBUTING.md              # 🤝 Guia de contribuição
├── LICENSE                      # ⚖️ Licença MIT
├── docker-compose.yml           # 🐳 MongoDB para desenvolvimento
├── package.json                 # 📦 Dependências e scripts
│
├── /src                         # 💻 Código-fonte
│   ├── app.js                   # Fábrica da aplicação Express
│   ├── server.js                # Conexão, sessões e inicialização
│   ├── /config                  # Conexão com o MongoDB
│   ├── /routes                  # Mapa de URLs
│   ├── /middlewares             # Sessão, CSRF, flash, autenticação, erros
│   ├── /controllers             # Orquestração HTTP
│   ├── /services                # Regras de negócio
│   ├── /models                  # Schemas Mongoose
│   ├── /utils                   # Validações, formatação e regras do pedido
│   ├── /views                   # Templates EJS (auth, clientes, agentes, automóveis, pedidos, contratos)
│   ├── /public/css              # Estilos
│   └── /seed                    # Dados de exemplo
│
├── /tests                       # 🧪 Testes
│   ├── /unit                    # Sem banco: validações, regras e controle de acesso
│   └── /integracao              # Fluxo completo com MongoDB real
│
└── /docs                        # 📚 Documentação e modelagem UML
    ├── README.md                # 🗂️ Índice da documentação
    ├── regras-de-negocio.md
    ├── casos-de-uso.md
    ├── modelo-de-dominio.md
    ├── arquitetura.md
    ├── rastreabilidade.md
    ├── historico-de-modelagem.md
    ├── /historias-usuario       # Histórias de usuário (HU01 a HU14)
    ├── /diagramas               # 📐 sprint1, sprint2 (draw.io) e sprint3 (.puml + .png)
    └── /img                     # 🖼️ Logo e capturas de tela
```

---

## 🎥 Demonstração

| Login | Painel do cliente |
|---|---|
| ![Login](docs/img/tela-login.png) | ![Painel do cliente](docs/img/cliente-painel.png) |

| Automóveis | Pedidos do cliente |
|---|---|
| ![Automóveis](docs/img/automoveis.png) | ![Pedidos do cliente](docs/img/cliente-pedidos.png) |

| Pedido aprovado, com contrato e histórico (cliente) | Dados e rendimentos do cliente |
|---|---|
| ![Detalhe do pedido](docs/img/cliente-pedido-detalhe.png) | ![Dados do cliente](docs/img/cliente-dados.png) |

| Pedidos pendentes (agente) | Avaliação financeira (agente) |
|---|---|
| ![Pendentes](docs/img/agente-pendentes.png) | ![Avaliação](docs/img/agente-avaliacao.png) |

| Contratos de crédito (banco) |
|---|
| ![Contratos](docs/img/banco-contratos.png) |

---

## 🧪 Testes

São **43 testes automatizados** (Jest + Supertest):

- **30 unitários** (não precisam de banco): validação de CPF/CNPJ/placa, ciclo de vida do pedido, regras dos models (RN05, RN06, RN08) e controle de acesso (RN01, CSRF, 404).
- **13 de integração** (precisam de MongoDB): fluxo completo contra um banco real, incluindo cadastro, login, automóveis, pedidos, avaliação financeira, contrato de crédito, cancelamento, execução e exclusões.

```bash
npm test                                                                    # só os unitários (integração é ignorada)
MONGODB_URI_TEST=mongodb://127.0.0.1:27017/aluguel_automoveis_teste npm test   # tudo
```

No PowerShell:

```powershell
$env:MONGODB_URI_TEST="mongodb://127.0.0.1:27017/aluguel_automoveis_teste"; npm test
```

> ⚠️ O banco apontado em `MONGODB_URI_TEST` é **apagado** no início e no fim dos testes. Use um banco exclusivo para isso.

---

## 📋 Registro de Funcionalidades e Pendências

### ✅ Implementado

| Item do enunciado | Situação |
|---|---|
| Aplicação web em Node.js, arquitetura MVC, MongoDB | ✅ |
| Perfis Cliente e Agente com acesso prévio | ✅ |
| 4.1 CRUD de clientes (até 3 vínculos de rendimento) | ✅ |
| 4.2 CRUD de automóveis (proprietário cliente, empresa ou banco) | ✅ |
| 4.3 CRUD de agentes (empresa ou banco) | ✅ |
| 4.4 Pedidos: criar, consultar, editar, cancelar, status e histórico | ✅ |
| 4.5 Avaliação financeira com agente, data, parecer e justificativa; status atualizado | ✅ |
| 4.6 Contrato de crédito (CRUD, somente banco) | ✅ |
| Regras de negócio RN01 a RN08 | ✅ (ver [regras](docs/regras-de-negocio.md)) |
| Dados de exemplo (`npm run seed`) | ✅ |
| Diagramas finais, coerentes com o código | ✅ |

### ➕ Funcionalidades adicionais

- Histórico de status em cada pedido e painel com contagem por status.
- Valor estimado do aluguel (diária × dias), com `valorDiaria` e imagem opcionais no automóvel.
- Bloqueio de pedidos com período sobreposto a um pedido já aprovado no mesmo automóvel.
- Validação de CPF, CNPJ e placa; proteção CSRF; sessões persistidas no MongoDB.
- Cancelamento automático do contrato de crédito quando o pedido aprovado é cancelado.

Os status do pedido são os cinco sugeridos pelo enunciado; **nenhum status adicional foi criado**.

### ⚠️ Pendências e limitações conhecidas

- **Deploy online:** não realizado.
- **Painel administrativo:** não implementado (opcional no enunciado). Agentes se cadastram pela própria tela de cadastro.
- **Recuperação de senha e confirmação de e-mail:** não implementadas.
- **Listagens sem paginação** e sem busca por texto.
- **Imagem do automóvel:** apenas por URL (sem upload).
- **Contrato de crédito:** valor, prazo e situação são informados manualmente pelo banco; não há cálculo de parcelas.
- **Limite de tentativas de login:** não implementado.
- **Migração de dados da Sprint 2:** a coleção antiga `clientes` não é migrada. Os clientes agora ficam na coleção `usuarios`.
- **Teste de integração:** depende de um MongoDB acessível (sem ele, só os testes unitários rodam).

---

## 🔗 Documentações utilizadas

- 📖 **Node.js:** [nodejs.org/docs](https://nodejs.org/docs/latest/api/)
- 📖 **Express:** [expressjs.com](https://expressjs.com/)
- 📖 **Mongoose:** [mongoosejs.com/docs](https://mongoosejs.com/docs/)
- 📖 **MongoDB:** [mongodb.com/docs](https://www.mongodb.com/docs/)
- 📖 **EJS:** [ejs.co](https://ejs.co/)
- 📖 **express-session** e **connect-mongo:** [github.com/expressjs/session](https://github.com/expressjs/session) · [github.com/jdesboeufs/connect-mongo](https://github.com/jdesboeufs/connect-mongo)
- 📖 **Jest** e **Supertest:** [jestjs.io](https://jestjs.io/) · [github.com/ladjs/supertest](https://github.com/ladjs/supertest)
- 📖 **PlantUML:** [plantuml.com](https://plantuml.com/)
- 📖 **Conventional Commits:** [conventionalcommits.org](https://www.conventionalcommits.org/en/v1.0.0/)

---

## 👥 Autores

| 👤 Nome | 🖼️ Foto | 🎓 Matrícula | 🐙 GitHub | 💼 LinkedIn | 📤 E-mail |
|---|---|---|---|---|---|
| Anna Luiza Pereira Silva | <img src="https://github.com/annaluizapsilva-03.png" width="60" alt="Foto de Anna Luiza"> | 1656540 | [@annaluizapsilva-03](https://github.com/annaluizapsilva-03) | [annaluizapereira03](https://www.linkedin.com/in/annaluizapereira03/) | [annalumodascolonial@gmail.com](mailto:annalumodascolonial@gmail.com) |

---

## 🤝 Contribuição

1. Faça um `fork` do projeto.
2. Crie uma branch para sua feature (`git checkout -b feature/minha-feature`).
3. Faça commit das mudanças (`git commit -m 'feat: adiciona nova funcionalidade'`), usando [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
4. Faça o `push` da branch (`git push origin feature/minha-feature`).
5. Abra um **Pull Request**.

> 📝 Veja o [`CONTRIBUTING.md`](CONTRIBUTING.md) para detalhes.

---

## 🙏 Agradecimentos

- Ao professor **João Paulo Aramuni** e à **PUC Minas**, pela orientação e pelo template do projeto.
- À comunidade open source das bibliotecas utilizadas.

---

## 📄 Licença

Este projeto é distribuído sob a **[Licença MIT](LICENSE)**.
