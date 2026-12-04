const produtoService = require('../services/produtoService');

async function listar(req, res) {
    try {
        const produtos = await produtoService.listar();

        res.render('produtos/index', {
            produtos,
            erro: null
        });

    } catch (erro) {
        res.status(500).send('Erro ao listar automóveis.');
    }
}

function novo(req, res) {
    res.render('produtos/form', {
        produto: {},
        acao: '/produtos',
        titulo: 'Cadastrar automóvel',
        erro: null
    });
}

async function criar(req, res) {
    try {
        await produtoService.criar(req.body);
        res.redirect('/produtos');

    } catch (erro) {
        res.status(400).render('produtos/form', {
            produto: req.body,
            acao: '/produtos',
            titulo: 'Cadastrar automóvel',
            erro: 'Não foi possível cadastrar. Verifique os dados e a placa.'
        });
    }
}

async function editar(req, res) {
    try {
        const produto = await produtoService.buscarPorId(req.params.id);

        if (!produto) {
            return res.status(404).send('Automóvel não encontrado.');
        }

        res.render('produtos/form', {
            produto,
            acao: `/produtos/${produto._id}/editar`,
            titulo: 'Editar automóvel',
            erro: null
        });

    } catch (erro) {
        res.status(500).send('Erro ao buscar automóvel.');
    }
}

async function atualizar(req, res) {
    try {
        const produto = await produtoService.atualizar(
            req.params.id,
            req.body
        );

        if (!produto) {
            return res.status(404).send('Automóvel não encontrado.');
        }

        res.redirect('/produtos');

    } catch (erro) {
        res.status(400).send('Erro ao atualizar automóvel.');
    }
}

async function excluir(req, res) {
    try {
        await produtoService.excluir(req.params.id);
        res.redirect('/produtos');

    } catch (erro) {
        res.status(500).send('Erro ao excluir automóvel.');
    }
}

module.exports = {
    listar,
    novo,
    criar,
    editar,
    atualizar,
    excluir
};