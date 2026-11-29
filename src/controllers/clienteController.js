const mongoose = require('mongoose');
const clienteService = require('../services/clienteService');

function mensagemErro(erro) {
    if (erro.code === 11000) {
        return 'Já existe um cliente cadastrado com esse CPF.';
    }

    return erro.message || 'Não foi possível concluir a operação.';
}

async function listar(req, res) {
    try {
        const clientes = await clienteService.listar();

        res.render('clientes/index', {
            clientes,
            erro: null
        });
    } catch (erro) {
        res.status(500).send(mensagemErro(erro));
    }
}

function formularioNovo(req, res) {
    res.render('clientes/form', {
        cliente: {},
        acao: '/clientes',
        titulo: 'Cadastrar cliente',
        erro: null
    });
}

async function criar(req, res) {
    try {
        await clienteService.criar(req.body);

        res.redirect('/clientes');
    } catch (erro) {
        res.status(400).render('clientes/form', {
            cliente: req.body,
            acao: '/clientes',
            titulo: 'Cadastrar cliente',
            erro: mensagemErro(erro)
        });
    }
}

async function formularioEditar(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send('Identificador inválido.');
        }

        const cliente = await clienteService.buscarPorId(req.params.id);

        if (!cliente) {
            return res.status(404).send('Cliente não encontrado.');
        }

        res.render('clientes/form', {
            cliente,
            acao: `/clientes/${cliente._id}/editar`,
            titulo: 'Editar cliente',
            erro: null
        });
    } catch (erro) {
        res.status(500).send(mensagemErro(erro));
    }
}

async function atualizar(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send('Identificador inválido.');
        }

        const cliente = await clienteService.atualizar(
            req.params.id,
            req.body
        );

        if (!cliente) {
            return res.status(404).send('Cliente não encontrado.');
        }

        res.redirect('/clientes');
    } catch (erro) {
        res.status(400).render('clientes/form', {
            cliente: { ...req.body, _id: req.params.id },
            acao: `/clientes/${req.params.id}/editar`,
            titulo: 'Editar cliente',
            erro: mensagemErro(erro)
        });
    }
}

async function excluir(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send('Identificador inválido.');
        }

        const cliente = await clienteService.excluir(req.params.id);

        if (!cliente) {
            return res.status(404).send('Cliente não encontrado.');
        }

        res.redirect('/clientes');
    } catch (erro) {
        res.status(500).send(mensagemErro(erro));
    }
}

module.exports = {
    listar,
    formularioNovo,
    criar,
    formularioEditar,
    atualizar,
    excluir
};