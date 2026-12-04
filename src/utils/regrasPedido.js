// Regras puras do ciclo de vida do pedido (sem acesso ao banco).
// Facilitam o teste unitário e mantêm as regras RN03/RN04 em um só lugar.

const { STATUS_PEDIDO: S } = require('./constantes');

// Transições permitidas entre status.
const TRANSICOES = Object.freeze({
    [S.EM_ANALISE]: [S.APROVADO, S.REPROVADO, S.CANCELADO],
    [S.APROVADO]: [S.CONTRATO_EM_EXECUCAO, S.CANCELADO],
    [S.REPROVADO]: [],
    [S.CANCELADO]: [],
    [S.CONTRATO_EM_EXECUCAO]: []
});

function podeTransitar(de, para) {
    return (TRANSICOES[de] || []).includes(para);
}

// HU09: só é possível alterar enquanto o pedido está em análise.
function podeEditar(status) {
    return status === S.EM_ANALISE;
}

// HU10: pedidos já recusados, cancelados ou em execução não podem ser cancelados.
function podeCancelar(status) {
    return podeTransitar(status, S.CANCELADO);
}

// RN04: somente pedidos em análise recebem avaliação financeira.
function podeAvaliar(status) {
    return status === S.EM_ANALISE;
}

// RN03/HU13: somente pedidos aprovados entram em execução.
function podeExecutar(status) {
    return podeTransitar(status, S.CONTRATO_EM_EXECUCAO);
}

// Contrato de crédito só faz sentido para pedido aprovado ou em execução.
function aceitaContrato(status) {
    return status === S.APROVADO || status === S.CONTRATO_EM_EXECUCAO;
}

// Dois períodos [inicioA, fimA] e [inicioB, fimB] (inclusivos) se sobrepõem?
function periodosSeSobrepoem(inicioA, fimA, inicioB, fimB) {
    return new Date(inicioA) <= new Date(fimB) && new Date(inicioB) <= new Date(fimA);
}

// Quantidade de diárias (inclusiva): de 10/01 a 10/01 = 1 diária.
function quantidadeDiarias(inicio, fim) {
    const ms = new Date(fim).getTime() - new Date(inicio).getTime();
    return Math.floor(ms / 86400000) + 1;
}

module.exports = {
    TRANSICOES,
    podeTransitar,
    podeEditar,
    podeCancelar,
    podeAvaliar,
    podeExecutar,
    aceitaContrato,
    periodosSeSobrepoem,
    quantidadeDiarias
};
