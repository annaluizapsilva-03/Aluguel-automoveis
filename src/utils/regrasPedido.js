
const { STATUS_PEDIDO: S } = require('./constantes');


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


function podeEditar(status) {
    return status === S.EM_ANALISE;
}


function podeCancelar(status) {
    return podeTransitar(status, S.CANCELADO);
}

function podeAvaliar(status) {
    return status === S.EM_ANALISE;
}

function podeExecutar(status) {
    return podeTransitar(status, S.CONTRATO_EM_EXECUCAO);
}

function aceitaContrato(status) {
    return status === S.APROVADO || status === S.CONTRATO_EM_EXECUCAO;
}

function periodosSeSobrepoem(inicioA, fimA, inicioB, fimB) {
    return new Date(inicioA) <= new Date(fimB) && new Date(inicioB) <= new Date(fimA);
}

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
