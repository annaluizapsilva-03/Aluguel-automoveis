# Arquitetura — Alugô

Diagramas: [componentes](diagramas/sprint3/sprint3-componentes.png) · [pacotes](diagramas/sprint3/sprint3-pacotes.png) · [estados do pedido](diagramas/sprint3/sprint3-estados-pedido.png)

## Padrão MVC

A aplicação é um servidor **Node.js + Express** com páginas renderizadas no servidor (**EJS**) e banco **MongoDB** acessado via **Mongoose**.

| Camada | Pastas (`src/`) | Responsabilidade |
|---|---|---|
| View | `views`, `public` | Templates EJS e arquivos estáticos. Não acessa o banco. |
| Controller | `routes`, `middlewares`, `controllers` | Recebe a requisição, autentica, confere o perfil, chama os services e escolhe a view. |
| Model | `services`, `models`, `utils` | Regras de negócio, schemas Mongoose e validações. |
| Infraestrutura | `config` | Conexão com o MongoDB e variáveis de ambiente. |

Fluxo de uma requisição: **rota → middlewares (sessão, CSRF, autenticação, perfil) → controller → service → model → MongoDB**, e a resposta é renderizada em uma view.

`app.js` exporta uma fábrica (`criarApp`) e `server.js` conecta ao banco, cria o store de sessões e inicia o servidor. Isso permite testar a aplicação sem subir a porta.

## Segurança

- Senhas com **bcrypt**; o hash nunca é retornado nas consultas (`select: false`).
- Sessões no MongoDB (`connect-mongo`), cookie `httpOnly` e `sameSite=lax`; a sessão é regenerada no login.
- **CSRF**: todo formulário envia o token `_csrf`, verificado em todo método diferente de GET.
- Autorização por perfil (`exigirPerfil`, `exigirBanco`) e verificação de propriedade nos services.
- Texto exibido nas views é escapado pelo EJS (`<%= %>`).
- Segredos ficam no `.env` (não versionado). Em produção, `SESSION_SECRET` é obrigatório.

## Decisões técnicas

- **Cliente e Agente herdam de Usuário** com *discriminators* do Mongoose, na mesma coleção `usuarios`. Assim o login é único e o proprietário de um automóvel pode ser cliente, empresa ou banco com uma única referência.
- **Rendimentos** são subdocumentos do cliente (máximo de 3).
- **Histórico do pedido** é uma lista de subdocumentos no próprio pedido, o que atende à consulta do histórico de status.
- **Avaliação e contrato** ficam em coleções próprias, com índice único por pedido.
- **Mudanças de status atômicas**: `findOneAndUpdate` com o status esperado no filtro, para que duas ações concorrentes não corrompam o pedido. Não usa transações, então funciona também em MongoDB local sem *replica set*.
- **Regras do ciclo de vida** ficam em `utils/regrasPedido.js`, funções puras e fáceis de testar.
- **`bcryptjs`** (JavaScript puro) foi escolhido no lugar do `bcrypt` nativo para evitar problemas de compilação em Windows.

## Estrutura do código

```
src/
├── app.js            # fábrica da aplicação Express
├── server.js         # conexão, sessões e inicialização
├── config/           # conexão com o MongoDB
├── routes/           # mapa de URLs
├── middlewares/      # sessão, CSRF, flash, autenticação, erros
├── controllers/      # orquestração HTTP
├── services/         # regras de negócio
├── models/           # schemas Mongoose
├── utils/            # validações, formatação, regras do pedido
├── views/            # templates EJS
├── public/css/       # estilos
└── seed/             # dados de exemplo
tests/                # unitários e de integração (Jest + Supertest)
```
