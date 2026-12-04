// Enumerações do domínio (espelham as enumerações do diagrama de classes).

const PERFIL = Object.freeze({
    CLIENTE: 'CLIENTE',
    AGENTE: 'AGENTE'
});

const TIPO_AGENTE = Object.freeze({
    EMPRESA: 'EMPRESA',
    BANCO: 'BANCO'
});

const STATUS_PEDIDO = Object.freeze({
    EM_ANALISE: 'EM_ANALISE',
    APROVADO: 'APROVADO',
    REPROVADO: 'REPROVADO',
    CANCELADO: 'CANCELADO',
    CONTRATO_EM_EXECUCAO: 'CONTRATO_EM_EXECUCAO'
});

const PARECER = Object.freeze({
    APROVADO: 'APROVADO',
    REPROVADO: 'REPROVADO'
});

const SITUACAO_CREDITO = Object.freeze({
    SOLICITADO: 'SOLICITADO',
    APROVADO: 'APROVADO',
    ATIVO: 'ATIVO',
    QUITADO: 'QUITADO',
    CANCELADO: 'CANCELADO'
});

const ROTULOS = Object.freeze({
    perfil: { CLIENTE: 'Cliente', AGENTE: 'Agente' },
    tipoAgente: { EMPRESA: 'Empresa', BANCO: 'Banco' },
    statusPedido: {
        EM_ANALISE: 'Em análise',
        APROVADO: 'Aprovado',
        REPROVADO: 'Reprovado',
        CANCELADO: 'Cancelado',
        CONTRATO_EM_EXECUCAO: 'Contrato em execução'
    },
    parecer: { APROVADO: 'Aprovado', REPROVADO: 'Reprovado' },
    situacaoCredito: {
        SOLICITADO: 'Solicitado',
        APROVADO: 'Aprovado',
        ATIVO: 'Ativo',
        QUITADO: 'Quitado',
        CANCELADO: 'Cancelado'
    }
});

const MAX_VINCULOS = 3;

module.exports = {
    PERFIL,
    TIPO_AGENTE,
    STATUS_PEDIDO,
    PARECER,
    SITUACAO_CREDITO,
    ROTULOS,
    MAX_VINCULOS
};
