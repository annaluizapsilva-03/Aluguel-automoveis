const mongoose = require('mongoose');

const { Automovel, Cliente, PedidoAluguel } = require('../models');
const { ErroNegocio } = require('../utils/erros');
const { PERFIL } = require('../utils/constantes');
const { texto, numeroDecimal, normalizarPlaca } = require('../utils/validacao');

function eDono(automovel, usuario) {
    const id = String(usuario._id);
    return String(automovel.proprietario && (automovel.proprietario._id || automovel.proprietario)) === id
        || String(automovel.cadastradoPor && (automovel.cadastradoPor._id || automovel.cadastradoPor)) === id;
}

function podeGerenciar(automovel, usuario) {
    return Boolean(usuario) && eDono(automovel, usuario);
}

// Quem pode ser proprietário:
//  - cliente: apenas ele mesmo;
//  - agente (empresa ou banco): a própria instituição ou um cliente cadastrado.
async function resolverProprietario(proprietarioId, usuario) {
    if (usuario.perfil === PERFIL.CLIENTE) {
        return usuario._id;
    }

    const id = texto(proprietarioId) || String(usuario._id);

    if (!mongoose.isValidObjectId(id)) {
        throw new ErroNegocio('Proprietário inválido.');
    }

    if (id === String(usuario._id)) {
        return usuario._id;
    }

    const cliente = await Cliente.findById(id).select('_id');

    if (!cliente) {
        throw new ErroNegocio(
            'O proprietário deve ser um cliente cadastrado ou a sua própria instituição.'
        );
    }

    return cliente._id;
}

function dadosAutomovel(dados) {
    const ano = Number(texto(dados.ano));
    const diaria = texto(dados.valorDiaria) === '' ? 0 : numeroDecimal(dados.valorDiaria);

    if (Number.isNaN(diaria)) {
        throw new ErroNegocio('Informe um valor de diária válido.');
    }

    return {
        marca: texto(dados.marca),
        modelo: texto(dados.modelo),
        ano: texto(dados.ano) === '' ? undefined : ano,
        placa: normalizarPlaca(dados.placa),
        matricula: texto(dados.matricula),
        valorDiaria: diaria,
        imagem: texto(dados.imagem)
    };
}

async function listar() {
    return Automovel.find()
        .populate('proprietario', 'nome perfil tipo')
        .sort({ marca: 1, modelo: 1 });
}

// Automóveis que o cliente pode alugar (não pode alugar o próprio carro).
async function listarDisponiveisPara(clienteId) {
    return Automovel.find({ proprietario: { $ne: clienteId } })
        .populate('proprietario', 'nome perfil tipo')
        .sort({ marca: 1, modelo: 1 });
}

async function buscarPorId(id) {
    return Automovel.findById(id).populate('proprietario', 'nome perfil tipo');
}

async function criar(dados, usuario) {
    const proprietario = await resolverProprietario(dados.proprietario, usuario);

    const automovel = new Automovel({
        ...dadosAutomovel(dados),
        proprietario,
        cadastradoPor: usuario._id
    });

    return automovel.save();
}

async function atualizar(id, dados, usuario) {
    const automovel = await Automovel.findById(id);

    if (!automovel) {
        return null;
    }

    if (!podeGerenciar(automovel, usuario)) {
        throw new ErroNegocio('Você não tem permissão para alterar este automóvel.', 403);
    }

    Object.assign(automovel, dadosAutomovel(dados));
    automovel.proprietario = await resolverProprietario(
        dados.proprietario || String(automovel.proprietario),
        usuario
    );

    return automovel.save();
}

async function excluir(id, usuario) {
    const automovel = await Automovel.findById(id);

    if (!automovel) {
        return null;
    }

    if (!podeGerenciar(automovel, usuario)) {
        throw new ErroNegocio('Você não tem permissão para excluir este automóvel.', 403);
    }

    const pedidos = await PedidoAluguel.countDocuments({ automovel: id });

    if (pedidos > 0) {
        throw new ErroNegocio(
            'Não é possível excluir o automóvel porque existem pedidos de aluguel associados a ele.'
        );
    }

    await automovel.deleteOne();

    return automovel;
}

// Opções de proprietário exibidas no formulário.
async function opcoesProprietario(usuario) {
    if (usuario.perfil === PERFIL.CLIENTE) {
        return [{ _id: usuario._id, nome: usuario.nome, rotulo: 'Cliente (você)' }];
    }

    const clientes = await Cliente.find().select('nome').sort({ nome: 1 });

    return [
        {
            _id: usuario._id,
            nome: usuario.nome,
            rotulo: `${usuario.tipo === 'BANCO' ? 'Banco' : 'Empresa'} (sua instituição)`
        },
        ...clientes.map(c => ({ _id: c._id, nome: c.nome, rotulo: 'Cliente' }))
    ];
}

module.exports = {
    listar,
    listarDisponiveisPara,
    buscarPorId,
    criar,
    atualizar,
    excluir,
    opcoesProprietario,
    podeGerenciar
};
