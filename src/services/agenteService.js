const {
    Agente,
    Automovel,
    PedidoAluguel,
    AvaliacaoFinanceira,
    ContratoCredito
} = require('../models');
const { ErroNegocio } = require('../utils/erros');
const { texto, somenteDigitos, normalizarEmail } = require('../utils/validacao');
const { validarSenha } = require('./clienteService');

async function listar() {
    return Agente.find().sort({ nome: 1 });
}

async function buscarPorId(id) {
    return Agente.findById(id);
}

async function criar(dados) {
    validarSenha(dados.senha, dados.confirmacaoSenha);

    const agente = new Agente({
        nome: texto(dados.nome),
        email: normalizarEmail(dados.email),
        cnpj: somenteDigitos(dados.cnpj),
        endereco: texto(dados.endereco),
        tipo: texto(dados.tipo).toUpperCase(),
        senhaHash: await Agente.gerarHash(dados.senha)
    });

    return agente.save();
}

// HU06: o tipo da instituição é definido no cadastro e permanece identificado;
// por isso não é alterado na atualização.
async function atualizar(id, dados) {
    const agente = await Agente.findById(id);

    if (!agente) {
        return null;
    }

    agente.nome = texto(dados.nome);
    agente.email = normalizarEmail(dados.email);
    agente.cnpj = somenteDigitos(dados.cnpj);
    agente.endereco = texto(dados.endereco);

    if (texto(dados.senha) !== '') {
        validarSenha(dados.senha, dados.confirmacaoSenha);
        agente.senhaHash = await Agente.gerarHash(dados.senha);
    }

    return agente.save();
}

async function excluir(id) {
    const agente = await Agente.findById(id);

    if (!agente) {
        return null;
    }

    const [avaliacoes, contratos, pedidos, automoveis] = await Promise.all([
        AvaliacaoFinanceira.countDocuments({ agente: id }),
        ContratoCredito.countDocuments({ banco: id }),
        PedidoAluguel.countDocuments({ agente: id }),
        Automovel.countDocuments({ $or: [{ proprietario: id }, { cadastradoPor: id }] })
    ]);

    // HU06: alterações não devem apagar os registros históricos do agente.
    if (avaliacoes > 0 || contratos > 0 || pedidos > 0) {
        throw new ErroNegocio(
            'Não é possível excluir o agente porque ele possui avaliações, pedidos ou contratos '
            + 'registrados. Esses registros históricos precisam ser preservados.'
        );
    }

    if (automoveis > 0) {
        throw new ErroNegocio(
            'Não é possível excluir o agente porque existem automóveis associados a ele. '
            + 'Exclua os automóveis antes.'
        );
    }

    await agente.deleteOne();

    return agente;
}

module.exports = {
    listar,
    buscarPorId,
    criar,
    atualizar,
    excluir
};
