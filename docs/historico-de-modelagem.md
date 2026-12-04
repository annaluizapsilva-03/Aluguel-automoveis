# Histórico de Evolução dos Modelos

Registro de como os diagramas mudaram entre as sprints e por quê.

| Sprint | Diagramas | Arquivos |
|---|---|---|
| 1 | Casos de uso, classes e pacotes (visão inicial) | `diagramas/sprint1/` |
| 2 | Classes revisado e componentes (novo) | `diagramas/sprint2/` |
| 3 | Casos de uso, classes, componentes, pacotes, estados do pedido e sequência da avaliação, todos revisados para refletir o código final | `diagramas/sprint3/` (`.puml` + `.png`) |

## Sprint 1 → Sprint 2

- Cliente e Agente passaram a herdar de **Usuario**, que concentra e-mail, hash de senha e perfil (necessário para o acesso prévio).
- O dono do automóvel passou a ser modelado pela interface **Proprietario**, implementada por Cliente e Agente.
- Inclusão do diagrama de **componentes**, com middlewares de sessão, CSRF e autenticação, seed e testes.

## Sprint 2 → Sprint 3

| Mudança | Motivo |
|---|---|
| Classe **HistoricoStatus** e atributo `historico` em `PedidoAluguel` | Atender à consulta do histórico de status pelo cliente (item 4.4). |
| `Rendimento` e `Cliente.rendimentos` com nomes finais (`entidadeEmpregadora`, `valor`) e método `rendaTotal()` | Apoiar a análise financeira do agente. |
| `Automovel` ganhou `cadastradoPor`, `valorDiaria` e `imagem` | Permissões de edição, cálculo do valor estimado e exibição na listagem (adicionais). |
| `PedidoAluguel.agente` explicitado como "analisado por" (0..1) | Registrar o agente responsável assim que o pedido é avaliado. |
| Nomes das coleções definidos (`usuarios`, `automoveis`, `pedidos`, `avaliacoes`, `contratos_credito`, `sessions`) | Clareza no banco e coerência com o diagrama de componentes. |
| Novo diagrama de **estados do pedido** | Documentar as transições permitidas e a regra RN03. |
| Novo diagrama de **sequência** da avaliação financeira | Mostrar RN03, RN04 e RN05 em ação e a atualização do status. |
| Casos de uso renumerados (UC01 a UC14) com **Agente Banco** como especialização de Agente | Representar a regra RN07 (contrato de crédito só por banco). |
| Pacotes reorganizados em View, Controller, Model e Infraestrutura | Refletir a estrutura real de pastas em `src/`. |

## Mudanças de implementação em relação à modelagem da Sprint 2

Na Sprint 2, o diagrama de classes já indicava Usuario, Cliente e Agente como parte do incremento, mas o código entregue
tinha apenas o CRUD de clientes, sem login e sem agentes. Na Sprint 3 esses elementos foram implementados e o modelo e o
código voltaram a ser coerentes. O antigo model `Produto` foi substituído por `Automovel`, alinhando o nome ao domínio.
