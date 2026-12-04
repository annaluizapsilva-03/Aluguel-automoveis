const mongoose = require('mongoose');

const { ContratoCredito, PedidoAluguel } = require('../models');
const { ErroNegocio } = require('../utils/erros');
const { PERFIL, TIPO_AGENTE, SITUACAO_CREDITO } = require('../utils/constantes');
const { texto, numeroDecimal } = require('../utils/validacao');
const regras = require('../utils/regrasPedido');

const POPULAR = [
    { path: 'banco', select: 'nome cnpj' },
    {
        path: 'pedido',
        populate: [
            { path: 'cliente', select: 'nome cpf' },
            { path: 'automovel', select: 'marca modelo placa' }
        ]
    }
];

// RN07: somente agentes do tipo Banco concedem crédito.
function exigirBanco(agente) {
    if (!agente || agente.perfil !== PERFIL.AGENTE || agente.tipo !== TIPO_AGENTE.BANCO) {
        throw new ErroNegocio(
            'Somente agentes do tipo Banco podem registrar contratos de crédito.',
            403
        );
    }
}

function dadosContrato(dados) {
    const valor = numeroDecimal(dados.valorFinanciado);
    const prazo = Number(texto(dados.prazoMeses));

    if (Number.isNaN(valor)) {
        throw new ErroNegocio('Informe um valor financiado válido.');
    }

    if (texto(dados.prazoMeses) === '' || Number.isNaN(prazo)) {
        throw new ErroNegocio('Informe o prazo em meses.');
    }

    const resultado = { valorFinanciado: valor, prazoMeses: prazo };

    if (texto(dados.situacao) !== '') {
        const situacao = texto(dados.situacao).toUpperCase();

        if (!Object.values(SITUACAO_CREDITO).includes(situacao)) {
            throw new ErroNegocio('Situação do crédito inválida.');
        }

        resultado.situacao = situacao;
    }

    return resultado;
}

async function criar(pedidoId, banco, dados) {
    exigirBanco(banco);

    if (!mongoose.isValidObjectId(pedidoId)) {
        return null;
    }

    const pedido = await PedidoAluguel.findById(pedidoId);

    if (!pedido) {
        return null;
    }

    if (!regras.aceitaContrato(pedido.status)) {
        throw new ErroNegocio(
            'O contrato de crédito só pode ser associado a pedidos aprovados ou em execução.'
        );
    }

    if (await ContratoCredito.exists({ pedido: pedido._id })) {
        throw new ErroNegocio('Este pedido já possui um contrato de crédito.');
    }

    return ContratoCredito.create({
        pedido: pedido._id,
        banco: banco._id,
        ...dadosContrato(dados)
    });
}

async function buscarPorId(id) {
    return ContratoCredito.findById(id).populate(POPULAR);
}

async function buscarPorPedido(pedidoId) {
    return ContratoCredito.findOne({ pedido: pedidoId }).populate(POPULAR);
}

async function listarParaUsuario(usuario) {
    if (usuario.perfil === PERFIL.AGENTE) {
        return ContratoCredito.find({ banco: usuario._id })
            .populate(POPULAR)
            .sort({ criadoEm: -1 });
    }

    const pedidos = await PedidoAluguel.find({ cliente: usuario._id }).select('_id');

    return ContratoCredito.find({ pedido: { $in: pedidos.map(p => p._id) } })
        .populate(POPULAR)
        .sort({ criadoEm: -1 });
}

// Cliente vê contratos dos próprios pedidos; banco vê os que concedeu.
function podeVisualizar(contrato, usuario) {
    if (usuario.perfil === PERFIL.AGENTE) {
        return String(contrato.banco._id || contrato.banco) === String(usuario._id);
    }

    const cliente = contrato.pedido.cliente;

    return String(cliente._id || cliente) === String(usuario._id);
}

async function atualizar(id, banco, dados) {
    exigirBanco(banco);

    const contrato = await ContratoCredito.findById(id);

    if (!contrato) {
        return null;
    }

    if (String(contrato.banco) !== String(banco._id)) {
        throw new ErroNegocio('Somente o banco responsável pode alterar este contrato.', 403);
    }

    Object.assign(contrato, dadosContrato(dados));

    return contrato.save();
}

async function excluir(id, banco) {
    exigirBanco(banco);

    const contrato = await ContratoCredito.findById(id);

    if (!contrato) {
        return null;
    }

    if (String(contrato.banco) !== String(banco._id)) {
        throw new ErroNegocio('Somente o banco responsável pode excluir este contrato.', 403);
    }

    await contrato.deleteOne();

    return contrato;
}

module.exports = {
    criar,
    buscarPorId,
    buscarPorPedido,
    listarParaUsuario,
    podeVisualizar,
    atualizar,
    excluir,
    exigirBanco
};
