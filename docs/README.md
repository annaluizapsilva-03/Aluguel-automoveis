# Documentação do Alugô

Índice dos documentos de análise, modelagem e arquitetura.

| Documento | Conteúdo |
|---|---|
| [Regras de negócio](regras-de-negocio.md) | RN01 a RN08, regras adicionais, permissões e status do pedido |
| [Histórias de usuário](historias-usuario/historias-de-usuario.md) | HU01 a HU14 e situação de implementação |
| [Casos de uso](casos-de-uso.md) | UC01 a UC14 e fluxo principal |
| [Modelo de domínio](modelo-de-dominio.md) | Dicionário de dados e coleções do MongoDB |
| [Arquitetura](arquitetura.md) | MVC, segurança e decisões técnicas |
| [Rastreabilidade](rastreabilidade.md) | Requisito → história → caso de uso → código → teste |
| [Histórico de modelagem](historico-de-modelagem.md) | Evolução dos diagramas entre as sprints |

## Diagramas

| Sprint | Pasta | Formato |
|---|---|---|
| 1 | [`diagramas/sprint1`](diagramas/sprint1) | draw.io (`.drawio`) e PNG |
| 2 | [`diagramas/sprint2`](diagramas/sprint2) | draw.io (`.drawio`) e PNG |
| 3 | [`diagramas/sprint3`](diagramas/sprint3) | PlantUML (`.puml`) e PNG |

Para regenerar os PNG da Sprint 3: `java -jar plantuml.jar -tpng docs/diagramas/sprint3/*.puml`.
