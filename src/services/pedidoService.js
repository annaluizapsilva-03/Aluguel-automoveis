const {
    PedidoAluguel,
    Automovel,
    AvaliacaoFinanceira,
    ContratoCredito
} = require('../models');
const { ErroNegocio } = require('../utils/erros');
const { STATUS_PEDIDO: S, PARECER, PERFIL, SITUACAO_CREDITO } = require('../utils/constantes');
const { texto, parseData, hojeUTC } = require('../utils/validacao');
const regras = require('../utils/regrasPedido');

const POPULAR_PEDIDO = [
    { path: 'cliente' },
    { path: 'automovel', populate: { path: 'proprietario', select: 'nome perfil tipo' } },
    { path: 'agente', select: 'nome tipo cnpj' }
];

// Status que ocupam o automóvel no período.
const STATUS_QUE_RESERVAM = [S.APROVADO, S.CONTRATO_EM_EXECUCAO];

function validarPeriodo(dados) {
    const inicio = parseData(dados.dataInicio);
    const fim = parseData(dados.dataFim);

    if (!inicio || !fim) {
        throw new ErroNegocio('Informe as datas de início e de término do aluguel.');
    }

    if (inicio < hojeUTC()) {
        throw new ErroNegocio('A data de início não pode estar no passado.');
    }

    if (fim < inicio) {
        throw new ErroNegocio('A data de término não pode ser anterior à data de início.');
    }

    return { dataInicio: inicio, dataFim: fim };
}

// O automóvel não pode ter outro pedido aprovado/em execução no mesmo período.
async function verificarDisponibilidade(automovelId, periodo, ignorarPedidoId = null) {
    const filtro = {
        automovel: automovelId,
        status: { $in: STATUS_QUE_RESERVAM },
        dataInicio: { $lte: periodo.dataFim },
        dataFim: { $gte: periodo.dataInicio }
    };

    if (ignorarPedidoId) {
        filtro._id = { $ne: ignorarPedidoId };
    }

    const conflito = await PedidoAluguel.exists(filtro);

    if (conflito) {
        throw new ErroNegocio('O automóvel já está reservado para o período informado.');
    }
}

async function carregarAutomovelAlugavel(automovelId, clienteId) {
    const automovel = automovelId ? await Automovel.findById(automovelId) : null;

    if (!automovel) {
        throw new ErroNegocio('Selecione um automóvel válido.');
    }

    if (String(automovel.proprietario) === String(clienteId)) {
        throw new ErroNegocio('Você não pode alugar um automóvel de sua propriedade.');
    }

    return automovel;
}

// HU07: o pedido nasce "Em análise", vinculado ao cliente e ao automóvel.
async function criar(clienteId, dados) {
    const automovel = await carregarAutomovelAlugavel(dados.automovel, clienteId);
    const periodo = validarPeriodo(dados);

    await verificarDisponibilidade(automovel._id, periodo);

    return PedidoAluguel.create({
        cliente: clienteId,
        automovel: automovel._id,
        ...periodo,
        status: S.EM_ANALISE,
        historico: [{
            status: S.EM_ANALISE,
            autor: clienteId,
            observacao: 'Pedido criado pelo cliente.'
        }]
    });
}

async function listarDoCliente(clienteId) {
    return PedidoAluguel.find({ cliente: clienteId })
        .populate(POPULAR_PEDIDO)
        .sort({ dataCriacao: -1 });
}

// HU11: pedidos aguardando avaliação (mais antigos primeiro).
async function listarPendentes() {
    return PedidoAluguel.find({ status: S.EM_ANALISE })
        .populate(POPULAR_PEDIDO)
        .sort({ dataCriacao: 1 });
}

async function listarTodos(status) {
    const filtro = {};

    if (status && Object.values(S).includes(status)) {
        filtro.status = status;
    }

    return PedidoAluguel.find(filtro)
        .populate(POPULAR_PEDIDO)
        .sort({ dataCriacao: -1 });
}

async function buscarPorId(id) {
    return PedidoAluguel.findById(id).populate(POPULAR_PEDIDO);
}

// RN02/HU08: o cliente só enxerga os próprios pedidos; agentes veem todos.
async function obterParaUsuario(id, usuario) {
    const pedido = await buscarPorId(id);

    if (!pedido) {
        return null;
    }

    if (usuario.perfil === PERFIL.CLIENTE
        && String(pedido.cliente._id) !== String(usuario._id)) {
        throw new ErroNegocio('Você só pode acessar os seus próprios pedidos.', 403);
    }

    return pedido;
}

async function detalhes(id, usuario) {
    const pedido = await obterParaUsuario(id, usuario);

    if (!pedido) {
        return null;
    }

    const [avaliacao, contrato] = await Promise.all([
        AvaliacaoFinanceira.findOne({ pedido: pedido._id }).populate('agente', 'nome tipo cnpj'),
        ContratoCredito.findOne({ pedido: pedido._id }).populate('banco', 'nome cnpj')
    ]);

    return { pedido, avaliacao, contrato };
}

async function obterDoCliente(id, clienteId) {
    const pedido = await PedidoAluguel.findById(id);

    if (!pedido) {
        return null;
    }

    if (String(pedido.cliente) !== String(clienteId)) {
        throw new ErroNegocio('Você só pode alterar os seus próprios pedidos.', 403);
    }

    return pedido;
}

// HU09: alteração permitida somente enquanto o pedido está "Em análise".
async function atualizar(id, clienteId, dados) {
    const pedido = await obterDoCliente(id, clienteId);

    if (!pedido) {
        return null;
    }

    if (!regras.podeEditar(pedido.status)) {
        throw new ErroNegocio('Somente pedidos em análise podem ser alterados.');
    }

    const automovel = await carregarAutomovelAlugavel(dados.automovel, clienteId);
    const periodo = validarPeriodo(dados);

    await verificarDisponibilidade(automovel._id, periodo, pedido._id);

    const atualizado = await PedidoAluguel.findOneAndUpdate(
        { _id: pedido._id, cliente: clienteId, status: S.EM_ANALISE },
        { $set: { automovel: automovel._id, ...periodo } },
        { new: true, runValidators: true }
    );

    if (!atualizado) {
        throw new ErroNegocio('O pedido não está mais em análise e não pode ser alterado.');
    }

    return atualizado;
}

// HU10/RN03: cancelamento pelo próprio cliente; pedido cancelado é terminal.
async function cancelar(id, clienteId) {
    const pedido = await obterDoCliente(id, clienteId);

    if (!pedido) {
        return null;
    }

    if (!regras.podeCancelar(pedido.status)) {
        throw new ErroNegocio('Este pedido não pode mais ser cancelado.');
    }

    const cancelado = await PedidoAluguel.findOneAndUpdate(
        {
            _id: pedido._id,
            cliente: clienteId,
            status: { $in: [S.EM_ANALISE, S.APROVADO] }
        },
        {
            $set: { status: S.CANCELADO },
            $push: {
                historico: {
                    status: S.CANCELADO,
                    autor: clienteId,
                    observacao: 'Pedido cancelado pelo cliente.'
                }
            }
        },
        { new: true }
    );

    if (!cancelado) {
        throw new ErroNegocio('Este pedido não pode mais ser cancelado.');
    }

    // Crédito vinculado a um pedido cancelado também é cancelado.
    await ContratoCredito.updateOne(
        { pedido: cancelado._id },
        { $set: { situacao: SITUACAO_CREDITO.CANCELADO } }
    );

    return cancelado;
}

function exigirAgente(agente) {
    // RN04: apenas agentes realizam avaliações financeiras e execuções.
    if (!agente || agente.perfil !== PERFIL.AGENTE) {
        throw new ErroNegocio('Apenas agentes podem realizar esta operação.', 403);
    }
}

// HU12/RN04/RN05: registra a avaliação, o agente responsável e atualiza o status.
async function avaliar(id, agente, dados) {
    exigirAgente(agente);

    const pedido = await PedidoAluguel.findById(id);

    if (!pedido) {
        return null;
    }

    if (!regras.podeAvaliar(pedido.status)) {
        // Cobre, entre outros, o caso de pedido cancelado (RN03).
        throw new ErroNegocio('Somente pedidos em análise podem ser avaliados.');
    }

    const parecer = texto(dados.parecer).toUpperCase();

    if (!Object.values(PARECER).includes(parecer)) {
        throw new ErroNegocio('Informe o parecer: aprovado ou reprovado.');
    }

    if (parecer === PARECER.APROVADO) {
        await verificarDisponibilidade(pedido.automovel, {
            dataInicio: pedido.dataInicio,
            dataFim: pedido.dataFim
        }, pedido._id);
    }

    const avaliacao = new AvaliacaoFinanceira({
        pedido: pedido._id,
        agente: agente._id,
        parecer,
        observacao: texto(dados.observacao)
    });

    await avaliacao.validate();

    const novoStatus = parecer === PARECER.APROVADO ? S.APROVADO : S.REPROVADO;

    // Atualização atômica: só avança se o pedido ainda estiver em análise.
    const atualizado = await PedidoAluguel.findOneAndUpdate(
        { _id: pedido._id, status: S.EM_ANALISE },
        {
            $set: { status: novoStatus, agente: agente._id },
            $push: {
                historico: {
                    status: novoStatus,
                    autor: agente._id,
                    observacao: avaliacao.observacao
                }
            }
        },
        { new: true }
    );

    if (!atualizado) {
        throw new ErroNegocio('O pedido não está mais em análise.');
    }

    try {
        await avaliacao.save();
    } catch (erro) {
        // Desfaz a mudança de status para manter o dado consistente.
        await PedidoAluguel.updateOne(
            { _id: pedido._id },
            {
                $set: { status: S.EM_ANALISE, agente: null },
                $pop: { historico: 1 }
            }
        );
        throw erro;
    }

    return atualizado;
}

// HU13/RN03: somente pedidos aprovados entram em execução.
async function executar(id, agente) {
    exigirAgente(agente);

    const pedido = await PedidoAluguel.findById(id);

    if (!pedido) {
        return null;
    }

    if (!regras.podeExecutar(pedido.status)) {
        throw new ErroNegocio(
            'Somente pedidos aprovados podem entrar em execução. '
            + 'Pedidos cancelados ou reprovados não podem ser executados.'
        );
    }

    const atualizado = await PedidoAluguel.findOneAndUpdate(
        { _id: pedido._id, status: S.APROVADO },
        {
            $set: { status: S.CONTRATO_EM_EXECUCAO },
            $push: {
                historico: {
                    status: S.CONTRATO_EM_EXECUCAO,
                    autor: agente._id,
                    observacao: 'Execução do contrato confirmada pelo agente.'
                }
            }
        },
        { new: true }
    );

    if (!atualizado) {
        throw new ErroNegocio('O pedido não está mais aprovado.');
    }

    return atualizado;
}

async function contarPorStatus(filtro = {}) {
    const linhas = await PedidoAluguel.aggregate([
        { $match: filtro },
        { $group: { _id: '$status', total: { $sum: 1 } } }
    ]);

    const resumo = Object.fromEntries(Object.values(S).map(s => [s, 0]));

    linhas.forEach(l => {
        resumo[l._id] = l.total;
    });

    return resumo;
}

module.exports = {
    criar,
    listarDoCliente,
    listarPendentes,
    listarTodos,
    buscarPorId,
    obterParaUsuario,
    detalhes,
    atualizar,
    cancelar,
    avaliar,
    executar,
    contarPorStatus,
    validarPeriodo
};
