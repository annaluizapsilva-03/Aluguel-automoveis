# Casos de Uso — Alugô

Diagrama: [`diagramas/sprint3/sprint3-casos-de-uso.png`](diagramas/sprint3/sprint3-casos-de-uso.png)

Atores: **Visitante**, **Cliente**, **Agente** (empresa ou banco) e **Agente Banco** (especialização de Agente).

| Código | Caso de uso | Ator | Histórias | Telas/rotas |
|---|---|---|---|---|
| UC01 | Cadastrar-se (cliente ou agente) | Visitante | HU01, HU02, HU03, HU05 | `/cadastro`, `/cadastro/cliente`, `/cadastro/agente` |
| UC02 | Entrar / Sair | Todos | HU01 | `/login`, `/logout` |
| UC03 | Manter dados do cliente | Cliente | HU02, HU03 | `/clientes/:id`, `/clientes/:id/editar` |
| UC04 | Manter dados do agente | Agente | HU05, HU06 | `/agentes/:id`, `/agentes/:id/editar` |
| UC05 | Manter automóveis | Cliente, Agente | HU04 | `/automoveis` |
| UC06 | Criar pedido de aluguel | Cliente | HU07 | `/pedidos/novo` |
| UC07 | Consultar pedidos e status (histórico) | Cliente, Agente | HU08 | `/pedidos`, `/pedidos/:id` |
| UC08 | Editar pedido em análise | Cliente | HU09 | `/pedidos/:id/editar` |
| UC09 | Cancelar pedido | Cliente | HU10 | `POST /pedidos/:id/cancelar` |
| UC10 | Consultar pedidos pendentes | Agente | HU11 | `/pedidos/pendentes` |
| UC11 | Avaliar financeiramente | Agente | HU12 | `POST /pedidos/:id/avaliar` |
| UC12 | Confirmar execução do contrato | Agente | HU13 | `POST /pedidos/:id/executar` |
| UC13 | Consultar clientes | Agente | HU11, HU12 | `/clientes` |
| UC14 | Manter contrato de crédito | Agente Banco | HU14 | `/contratos`, `/pedidos/:id/contrato/novo` |

## Fluxo principal (resumo)

1. O **cliente** se cadastra, informa até três vínculos de renda e cria um pedido para um automóvel.
2. O pedido nasce **Em análise** e aparece em **Pendentes** para os agentes.
3. O **agente** abre o pedido, consulta a renda do cliente e registra o parecer com justificativa.
4. O pedido passa para **Aprovado** ou **Reprovado**, guardando o agente responsável e a data da análise.
5. Se aprovado, um **banco** pode registrar o contrato de crédito e o agente confirma a execução (**Contrato em execução**).
6. O cliente acompanha tudo pelo status e pelo histórico do pedido; antes da execução ele pode cancelar.

Sequência da avaliação: [`diagramas/sprint3/sprint3-sequencia-avaliacao.png`](diagramas/sprint3/sprint3-sequencia-avaliacao.png).
