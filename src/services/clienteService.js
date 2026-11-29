const Cliente = require('../models/Cliente');

function prepararDados(dados) {
    const vinculos = Array.isArray(dados.vinculos)
        ? dados.vinculos
        : [];

    const preenchidos = vinculos.filter(v =>
        v && String(v.entidadeEmpregadora || '').trim() !== ''
    );

    if (preenchidos.length > 3) {
        throw new Error('O cliente pode ter no máximo três vínculos.');
    }

    return {
        nome: String(dados.nome || '').trim(),
        cpf: String(dados.cpf || '').replace(/\D/g, ''),
        rg: String(dados.rg || '').trim(),
        endereco: String(dados.endereco || '').trim(),
        profissao: String(dados.profissao || '').trim(),

        vinculos: preenchidos.map(v => ({
            entidadeEmpregadora: String(v.entidadeEmpregadora).trim(),
            rendimento: Number(v.rendimento)
        }))
    };
}

async function listar() {
    return Cliente.find().sort({ nome: 1 });
}

async function buscarPorId(id) {
    return Cliente.findById(id);
}

async function criar(dados) {
    return Cliente.create(prepararDados(dados));
}

async function atualizar(id, dados) {
    const cliente = await Cliente.findById(id);

    if (!cliente) {
        return null;
    }

    Object.assign(cliente, prepararDados(dados));

    await cliente.save();

    return cliente;
}

async function excluir(id) {
    return Cliente.findByIdAndDelete(id);
}

module.exports = {
    listar,
    buscarPorId,
    criar,
    atualizar,
    excluir
};