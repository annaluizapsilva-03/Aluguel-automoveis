# Modelo de Domínio e Dicionário de Dados — Alugô

Diagrama de classes: [`diagramas/sprint3/sprint3-classes.png`](diagramas/sprint3/sprint3-classes.png)

## Coleções do MongoDB

| Coleção | Model (Mongoose) | Conteúdo |
|---|---|---|
| `usuarios` | `Usuario` com discriminadores `Cliente` e `Agente` (campo `perfil`) | Clientes e agentes |
| `automoveis` | `Automovel` | Veículos |
| `pedidos` | `PedidoAluguel` | Pedidos de aluguel e histórico de status |
| `avaliacoes` | `AvaliacaoFinanceira` | Avaliações financeiras (uma por pedido) |
| `contratos_credito` | `ContratoCredito` | Contratos de crédito (um por pedido) |
| `sessions` | gerenciada pelo `connect-mongo` | Sessões de login |

## Usuario (base de Cliente e Agente)

| Campo | Tipo | Regras |
|---|---|---|
| `nome` | String | obrigatório, mínimo 3 caracteres |
| `email` | String | obrigatório, único, normalizado em minúsculas |
| `senhaHash` | String | obrigatório, hash bcrypt, nunca retornado nas consultas |
| `perfil` | `CLIENTE` \| `AGENTE` | discriminador do Mongoose |
| `criadoEm`, `atualizadoEm` | Date | automáticos |

## Cliente (`perfil = CLIENTE`)

| Campo | Tipo | Regras |
|---|---|---|
| `cpf` | String | obrigatório, único, 11 dígitos válidos |
| `rg` | String | obrigatório |
| `endereco` | String | obrigatório |
| `profissao` | String | obrigatória |
| `rendimentos` | lista de `{ entidadeEmpregadora, valor }` | **no máximo 3** (RN06); `valor` ≥ 0 |

## Agente (`perfil = AGENTE`)

| Campo | Tipo | Regras |
|---|---|---|
| `cnpj` | String | obrigatório, único, 14 dígitos válidos |
| `endereco` | String | obrigatório |
| `tipo` | `EMPRESA` \| `BANCO` | obrigatório, imutável após o cadastro |

> Dados mínimos do agente definidos para o projeto (item 4.3 do enunciado): nome, e-mail de acesso, CNPJ, endereço e tipo.

## Automovel

| Campo | Tipo | Regras |
|---|---|---|
| `marca`, `modelo` | String | obrigatórios |
| `ano` | Number | inteiro entre 1950 e (ano atual + 1) |
| `placa` | String | obrigatória, única, padrão antigo ou Mercosul |
| `matricula` | String | obrigatória, única (matrícula/identificador, ex.: RENAVAM) |
| `proprietario` | ObjectId → `usuarios` | obrigatório (RN08): cliente, empresa ou banco |
| `cadastradoPor` | ObjectId → `usuarios` | obrigatório; quem pode editar/excluir junto com o proprietário |
| `valorDiaria` | Number | opcional (funcionalidade adicional) |
| `imagem` | String (URL) | opcional (funcionalidade adicional) |

## PedidoAluguel

| Campo | Tipo | Regras |
|---|---|---|
| `cliente` | ObjectId → `usuarios` | obrigatório |
| `automovel` | ObjectId → `automoveis` | obrigatório |
| `dataInicio`, `dataFim` | Date | obrigatórias; `dataFim` ≥ `dataInicio` |
| `dataCriacao` | Date | automática (data de criação) |
| `status` | `StatusPedido` | padrão `EM_ANALISE` |
| `agente` | ObjectId → `usuarios` | agente responsável; preenchido na avaliação |
| `historico` | lista de `{ status, data, autor, observacao }` | registra cada mudança de status |

## AvaliacaoFinanceira

| Campo | Tipo | Regras |
|---|---|---|
| `pedido` | ObjectId → `pedidos` | obrigatório, único |
| `agente` | ObjectId → `usuarios` | obrigatório (RN05) |
| `dataAnalise` | Date | automática |
| `parecer` | `APROVADO` \| `REPROVADO` | obrigatório |
| `observacao` | String | obrigatória (justificativa), mínimo 3 caracteres |

## ContratoCredito

| Campo | Tipo | Regras |
|---|---|---|
| `pedido` | ObjectId → `pedidos` | obrigatório, único |
| `banco` | ObjectId → `usuarios` | obrigatório; deve ser agente do tipo `BANCO` (RN07) |
| `valorFinanciado` | Number | maior que zero |
| `prazoMeses` | Number | inteiro entre 1 e 120 |
| `situacao` | `SOLICITADO` \| `APROVADO` \| `ATIVO` \| `QUITADO` \| `CANCELADO` | padrão `SOLICITADO` |
