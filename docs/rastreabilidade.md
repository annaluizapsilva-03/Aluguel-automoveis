# Matriz de Rastreabilidade — Alugô

Liga cada requisito do enunciado às histórias de usuário, aos casos de uso, ao código e aos testes.

| Requisito do enunciado | Histórias | Casos de uso | Código principal | Testes |
|---|---|---|---|---|
| 3. Perfis e acesso prévio (RN01) | HU01 | UC01, UC02 | `middlewares/autenticacao.js`, `authController`, `Usuario` | `acesso.test.js`, `fluxo.test.js` |
| 4.1 Cadastro de clientes (CRUD) | HU02, HU03 | UC01, UC03 | `Cliente`, `clienteService`, `clienteController` | `modelos.test.js`, `fluxo.test.js` |
| 4.2 Cadastro de automóveis (CRUD) | HU04 | UC05 | `Automovel`, `automovelService`, `automovelController` | `fluxo.test.js` |
| 4.3 Cadastro de agentes | HU05, HU06 | UC01, UC04 | `Agente`, `agenteService`, `agenteController` | `modelos.test.js`, `fluxo.test.js` |
| 4.4 Pedidos de aluguel | HU07, HU08, HU09, HU10 | UC06 a UC09 | `PedidoAluguel`, `pedidoService`, `pedidoController` | `fluxo.test.js` |
| 4.5 Avaliação financeira | HU11, HU12, HU13 | UC10 a UC13 | `AvaliacaoFinanceira`, `pedidoService.avaliar/executar` | `fluxo.test.js` |
| 4.6 Contrato de crédito | HU14 | UC14 | `ContratoCredito`, `contratoService`, `contratoController` | `fluxo.test.js` |
| RN01 a RN08 | — | — | ver [regras-de-negocio.md](regras-de-negocio.md) | ver mesmo arquivo |
| Arquitetura MVC | — | — | `routes`, `controllers`, `services`, `models`, `views` | — |
| MongoDB | — | — | `config/database.js`, `models/*`, sessões em `server.js` | `fluxo.test.js` (banco real) |
| Dados de exemplo | — | — | `src/seed/seed.js` | execução do `npm run seed` |

## Cobertura dos entregáveis por sprint

| Entregável do enunciado | Onde está |
|---|---|
| Sprint 1: casos de uso, histórias, classes, pacotes | `diagramas/sprint1/`, `historias-usuario/` |
| Sprint 2: diagramas revisados, componentes, CRUD de clientes, MongoDB, MVC | `diagramas/sprint2/`, `src/` |
| Sprint 3: diagramas finais, protótipo funcional, avaliação financeira, status | `diagramas/sprint3/`, `src/`, `tests/` |
| Evolução dos diagramas entre as sprints | [historico-de-modelagem.md](historico-de-modelagem.md) |
