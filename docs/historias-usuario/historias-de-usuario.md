
# Histórias de Usuário — Alugô

**Projeto:** Sistema Web de Aluguel de Automóveis  
**Responsável:** Anna Luiza Pereira Silva  
**Curso:** Engenharia de Software — PUC Minas  
**Sprint:** 1 (situação de implementação atualizada na Sprint 3)

## Situação de implementação (Sprint 3)

| História | Situação | Telas/rotas principais | Casos de uso |
|---|---|---|---|
| HU01 — Acesso ao sistema | ✅ Implementada | `/login`, `/logout`, `/cadastro` | UC01, UC02 |
| HU02 — Cadastro de dados pessoais | ✅ Implementada | `/cadastro/cliente`, `/clientes/:id/editar` | UC01, UC03 |
| HU03 — Vínculos e rendimentos | ✅ Implementada (máximo de 3) | formulário do cliente | UC03 |
| HU04 — Cadastro de automóveis | ✅ Implementada | `/automoveis` | UC05 |
| HU05 — Cadastro de empresa ou banco | ✅ Implementada | `/cadastro/agente` | UC01, UC04 |
| HU06 — Atualização dos dados do agente | ✅ Implementada | `/agentes/:id/editar` | UC04 |
| HU07 — Solicitação de aluguel | ✅ Implementada | `/pedidos/novo` | UC06 |
| HU08 — Acompanhamento das solicitações | ✅ Implementada (status e histórico) | `/pedidos`, `/pedidos/:id` | UC07 |
| HU09 — Alteração de solicitação | ✅ Implementada (somente em análise) | `/pedidos/:id/editar` | UC08 |
| HU10 — Cancelamento de solicitação | ✅ Implementada | `POST /pedidos/:id/cancelar` | UC09 |
| HU11 — Solicitações pendentes | ✅ Implementada | `/pedidos/pendentes` | UC10, UC13 |
| HU12 — Avaliação financeira | ✅ Implementada | `POST /pedidos/:id/avaliar` | UC11 |
| HU13 — Execução do contrato | ✅ Implementada | `POST /pedidos/:id/executar` | UC12 |
| HU14 — Contrato de crédito | ✅ Implementada (somente banco) | `/contratos`, `/pedidos/:id/contrato/novo` | UC14 |

---

## HU01 — Acesso ao sistema

**Como** cliente ou agente,  
**quero** entrar no sistema usando minhas credenciais,  
**para** acessar as funcionalidades disponíveis ao meu perfil.

### Critérios de aceitação

- Somente usuários cadastrados podem acessar as áreas restritas.
- Caso os dados estejam incorretos, o sistema deve informar que não foi possível realizar o acesso.
- Após o login, o sistema deve identificar o perfil do usuário e liberar as funcionalidades correspondentes.

## HU02 — Cadastro de dados pessoais

**Como** cliente,  
**quero** cadastrar e atualizar meus dados pessoais,  
**para** manter minhas informações corretas no sistema.

### Critérios de aceitação

- O cadastro deve solicitar nome, CPF, RG, endereço e profissão.
- Os campos obrigatórios devem ser preenchidos.
- O cliente só poderá consultar e alterar seus próprios dados.

## HU03 — Cadastro de vínculos e rendimentos

**Como** cliente,  
**quero** informar meus vínculos de trabalho e rendimentos,  
**para** que essas informações sejam utilizadas na avaliação financeira.

### Critérios de aceitação

- Cada vínculo deve conter a entidade empregadora e o rendimento correspondente.
- O cliente poderá cadastrar até três vínculos.
- O sistema não deverá permitir o cadastro de um quarto vínculo.

## HU04 — Cadastro de automóveis

**Como** cliente ou agente,  
**quero** cadastrar e manter os dados dos automóveis,  
**para** que os veículos sejam identificados no sistema.

### Critérios de aceitação

- O cadastro deve conter marca, modelo, ano, placa, matrícula ou identificador e proprietário.
- O proprietário poderá ser um cliente, uma empresa ou um banco.
- Os campos obrigatórios deverão ser validados antes de salvar.

## HU05 — Cadastro de empresa ou banco

**Como** agente,  
**quero** cadastrar os dados da empresa ou do banco que represento,  
**para** identificar a instituição no sistema.

### Critérios de aceitação

- O cadastro deve conter nome, CNPJ, endereço e tipo de instituição.
- O tipo deverá ser identificado como Empresa ou Banco.
- Os campos obrigatórios deverão ser preenchidos corretamente.

## HU06 — Atualização dos dados do agente

**Como** agente,  
**quero** consultar e atualizar os dados da instituição que represento,  
**para** manter as informações sempre atualizadas.

### Critérios de aceitação

- Somente agentes autenticados poderão realizar essas operações.
- O tipo da instituição deverá permanecer identificado.
- As alterações não deverão apagar os registros históricos relacionados ao agente.

## HU07 — Solicitação de aluguel

**Como** cliente,  
**quero** escolher um automóvel e informar o período desejado,  
**para** enviar uma solicitação de aluguel.

### Critérios de aceitação

- A solicitação deverá estar vinculada ao cliente e ao automóvel escolhido.
- O sistema deverá registrar a data de criação.
- Toda nova solicitação deverá começar com o status **Em análise**.
- O período informado deverá ser válido.

## HU08 — Acompanhamento das solicitações

**Como** cliente,  
**quero** consultar minhas solicitações e seus respectivos status,  
**para** acompanhar o andamento dos meus pedidos.

### Critérios de aceitação

- O cliente deverá visualizar somente suas próprias solicitações.
- A consulta deverá apresentar o automóvel, o período solicitado, a data de criação e o status.
- Quando houver uma avaliação, o cliente poderá consultar o resultado e sua justificativa.

## HU09 — Alteração de solicitação

**Como** cliente,  
**quero** alterar uma solicitação que ainda esteja em análise,  
**para** corrigir informações antes da avaliação.

### Critérios de aceitação

- O cliente só poderá alterar solicitações feitas por ele.
- A alteração será permitida somente enquanto o pedido estiver com status **Em análise**.
- Após a alteração, os dados deverão ser validados novamente.

## HU10 — Cancelamento de solicitação

**Como** cliente,  
**quero** cancelar uma solicitação de aluguel,  
**para** desistir do pedido quando não tiver mais interesse.

### Critérios de aceitação

- O cliente só poderá cancelar suas próprias solicitações.
- O sistema deverá solicitar a confirmação antes de concluir o cancelamento.
- Uma solicitação cancelada não poderá ser aprovada nem passar para a etapa de execução do contrato.

## HU11 — Consulta de solicitações pendentes

**Como** agente,  
**quero** visualizar as solicitações que aguardam avaliação,  
**para** organizar os pedidos que precisam ser analisados.

### Critérios de aceitação

- O sistema deverá apresentar as solicitações com status **Em análise**.
- O agente poderá consultar os dados do cliente, seus rendimentos, o automóvel e o período solicitado.
- Essa funcionalidade deverá estar disponível somente para agentes.

## HU12 — Avaliação financeira

**Como** agente,  
**quero** registrar o resultado da avaliação financeira de uma solicitação,  
**para** informar ao cliente se o pedido foi aprovado ou reprovado.

### Critérios de aceitação

- O resultado deverá ser registrado como **Aprovado** ou **Reprovado**.
- A avaliação deverá armazenar a justificativa da decisão.
- O sistema deverá registrar a data e o agente responsável pela avaliação.
- O status da solicitação deverá ser atualizado conforme o resultado.

## HU13 — Execução do contrato

**Como** agente,  
**quero** confirmar a execução de uma solicitação aprovada,  
**para** registrar o início do aluguel do automóvel.

### Critérios de aceitação

- Somente solicitações aprovadas poderão passar para o status **Contrato em execução**.
- Solicitações canceladas não poderão entrar em execução.
- O sistema deverá registrar a alteração do status.

## HU14 — Registro de contrato de crédito

**Como** agente de um banco,  
**quero** associar um contrato de crédito a uma solicitação,  
**para** registrar as condições do crédito concedido.

### Critérios de aceitação

- O contrato deverá estar vinculado a uma solicitação de aluguel.
- O registro deverá conter o banco responsável, o valor financiado, o prazo e a situação do contrato.
- Somente agentes vinculados a bancos poderão realizar esse registro.

---

## Observação

As histórias de usuário foram definidas na Sprint 1 e **todas foram implementadas** na Sprint 3. Os critérios de aceitação
foram mantidos; as regras adicionais adotadas durante o desenvolvimento estão em
[regras-de-negocio.md](../regras-de-negocio.md) e a rastreabilidade completa em [rastreabilidade.md](../rastreabilidade.md).
