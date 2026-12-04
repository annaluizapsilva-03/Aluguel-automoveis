# Regras de Negócio — Alugô

Regras mínimas do enunciado (RN01 a RN08) e regras adicionais adotadas na implementação (RA01 a RA11).
A coluna **Onde é garantida** aponta os pontos do código; todas possuem teste automatizado.

## Regras do enunciado

| Código | Regra | Onde é garantida | Teste |
|---|---|---|---|
| RN01 | Apenas usuários cadastrados podem utilizar o sistema. | `middlewares/autenticacao.js` (`exigirLogin`), sessão em `app.js` | `tests/unit/acesso.test.js`, `tests/integracao/fluxo.test.js` |
| RN02 | O cliente cria, edita, consulta e cancela apenas os seus próprios pedidos. | `services/pedidoService.js` (`obterParaUsuario`, `obterDoCliente`) | integração: "isolamento entre clientes" |
| RN03 | Pedido cancelado não pode ser aprovado nem colocado em execução. | `utils/regrasPedido.js`, `pedidoService.avaliar` e `executar` | `regrasPedido.test.js`, integração: "cancelamento (RN03)" |
| RN04 | Apenas agentes realizam avaliações financeiras. | `exigirPerfil(AGENTE)` nas rotas e `exigirAgente` no service | integração: "avaliação financeira" |
| RN05 | A avaliação registra qual agente a realizou. | campo obrigatório `agente` em `AvaliacaoFinanceira` | `modelos.test.js`, integração |
| RN06 | Um cliente possui no máximo três vínculos de empregador/rendimento. | schema de `Cliente` e `clienteService.prepararRendimentos` | `modelos.test.js` |
| RN07 | O contrato de crédito é concedido por agente do tipo Banco. | validador de `ContratoCredito.banco`, `contratoService.exigirBanco`, middleware `exigirBanco` | integração: "contrato de crédito" |
| RN08 | Todo automóvel possui proprietário identificado (cliente, empresa ou banco). | campo obrigatório `proprietario` em `Automovel` e `automovelService.resolverProprietario` | `modelos.test.js`, integração |

> A regra "alterações relevantes devem ser refletidas nos diagramas e no código" é atendida pelo
> [histórico de modelagem](historico-de-modelagem.md).

## Regras adicionais

| Código | Regra |
|---|---|
| RA01 | O período do pedido deve ter início hoje ou depois, e o término não pode ser anterior ao início. |
| RA02 | O cliente não pode alugar um automóvel de sua propriedade. |
| RA03 | Um automóvel não pode ter dois pedidos aprovados/em execução com períodos sobrepostos (verificado na criação, na edição e na aprovação). |
| RA04 | Somente pedidos **Em análise** podem ser editados pelo cliente (HU09). |
| RA05 | O cliente pode cancelar pedidos **Em análise** ou **Aprovado**. Ao cancelar um pedido aprovado, o contrato de crédito vinculado passa para **Cancelado**. Pedidos reprovados, cancelados ou em execução não podem ser cancelados. |
| RA06 | Um pedido recebe no máximo uma avaliação (índice único) e só é avaliado enquanto estiver **Em análise**. A atualização de status é atômica, evitando que dois agentes avaliem ao mesmo tempo. |
| RA07 | Contrato de crédito só é associado a pedido **Aprovado** ou **Em execução**, e cada pedido tem no máximo um contrato. |
| RA08 | Senhas têm no mínimo 8 caracteres e são armazenadas com hash bcrypt. A mensagem de falha de login não revela se o e-mail existe. |
| RA09 | CPF e CNPJ são validados pelos dígitos verificadores; a placa aceita o padrão antigo e o Mercosul; CPF, CNPJ, e-mail, placa e matrícula são únicos. |
| RA10 | O tipo do agente (Empresa ou Banco) é definido no cadastro e não pode ser alterado. |
| RA11 | Exclusões preservam o histórico: não se exclui cliente com pedidos ou automóveis, agente com avaliações/pedidos/contratos ou automóvel com pedidos. |

## Permissões por perfil

| Recurso | Visitante | Cliente | Agente (empresa) | Agente (banco) |
|---|---|---|---|---|
| Cadastro e login | ✅ | — | — | — |
| Dados do cliente | — | próprios (CRUD) | consulta | consulta |
| Dados do agente | — | — | próprios (CRUD) | próprios (CRUD) |
| Automóveis | — | consulta; CRUD dos que possui | consulta; CRUD dos que possui ou cadastrou | idem |
| Pedidos | — | CRUD próprios (criar, consultar, editar, cancelar) | consulta todos, avalia, confirma execução | idem |
| Contratos de crédito | — | consulta os dos seus pedidos | — | CRUD dos que concedeu |

## Status do pedido

Os cinco status sugeridos pelo enunciado foram mantidos; **nenhum status adicional foi criado**.
O diagrama está em [`diagramas/sprint3/sprint3-estados-pedido.png`](diagramas/sprint3/sprint3-estados-pedido.png).

| Status | Significado | Transições possíveis |
|---|---|---|
| Em análise | Criado pelo cliente, aguardando avaliação | Aprovado, Reprovado, Cancelado |
| Aprovado | Aprovado financeiramente pelo agente | Contrato em execução, Cancelado |
| Reprovado | Recusado na análise financeira | — |
| Cancelado | Cancelado pelo cliente | — |
| Contrato em execução | Aprovado e confirmado para execução | — |
