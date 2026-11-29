const Produto = require('../models/Produto');

async function listar() {
    return Produto.find().sort({ marca: 1 });
}

async function buscarPorId(id) {
    return Produto.findById(id);
}

async function criar(dados) {
    return Produto.create(dados);
}

async function atualizar(id, dados) {
    return Produto.findByIdAndUpdate(id, dados, {
        new: true,
        runValidators: true
    });
}

async function excluir(id) {
    return Produto.findByIdAndDelete(id);
}

module.exports = {
    listar,
    buscarPorId,
    criar,
    atualizar,
    excluir
};