const automovelService = require('../services/automovelService');
const { mensagemDoErro, ehErroDeFormulario } = require('../utils/erros');

function naoEncontrado() {
    return Object.assign(new Error('Automóvel não encontrado.'), { status: 404 });
}

async function listar(req, res) {
    const automoveis = await automovelService.listar();

    res.render('automoveis/index', {
        titulo: 'Automóveis',
        automoveis,
        podeGerenciar: automovelService.podeGerenciar
    });
}

async function formularioNovo(req, res) {
    res.render('automoveis/form', {
        titulo: 'Cadastrar automóvel',
        automovel: {},
        acao: '/automoveis',
        opcoes: await automovelService.opcoesProprietario(req.usuario),
        erro: null
    });
}

async function criar(req, res) {
    try {
        await automovelService.criar(req.body, req.usuario);

        req.flash('sucesso', 'Automóvel cadastrado com sucesso.');

        return res.redirect('/automoveis');
    } catch (erro) {
        if (!ehErroDeFormulario(erro)) {
            throw erro;
        }

        return res.status(400).render('automoveis/form', {
            titulo: 'Cadastrar automóvel',
            automovel: req.body,
            acao: '/automoveis',
            opcoes: await automovelService.opcoesProprietario(req.usuario),
            erro: mensagemDoErro(erro)
        });
    }
}

async function formularioEditar(req, res, next) {
    const automovel = await automovelService.buscarPorId(req.params.id);

    if (!automovel) {
        return next(naoEncontrado());
    }

    if (!automovelService.podeGerenciar(automovel, req.usuario)) {
        return next(Object.assign(new Error('Você não tem permissão para alterar este automóvel.'), { status: 403 }));
    }

    return res.render('automoveis/form', {
        titulo: 'Editar automóvel',
        automovel: { ...automovel.toObject(), proprietario: String(automovel.proprietario._id) },
        acao: `/automoveis/${automovel._id}/editar`,
        opcoes: await automovelService.opcoesProprietario(req.usuario),
        erro: null
    });
}

async function atualizar(req, res, next) {
    try {
        const automovel = await automovelService.atualizar(req.params.id, req.body, req.usuario);

        if (!automovel) {
            return next(naoEncontrado());
        }

        req.flash('sucesso', 'Automóvel atualizado com sucesso.');

        return res.redirect('/automoveis');
    } catch (erro) {
        if (!ehErroDeFormulario(erro) || erro.status === 403) {
            throw erro;
        }

        return res.status(400).render('automoveis/form', {
            titulo: 'Editar automóvel',
            automovel: { ...req.body, _id: req.params.id },
            acao: `/automoveis/${req.params.id}/editar`,
            opcoes: await automovelService.opcoesProprietario(req.usuario),
            erro: mensagemDoErro(erro)
        });
    }
}

async function excluir(req, res, next) {
    try {
        const automovel = await automovelService.excluir(req.params.id, req.usuario);

        if (!automovel) {
            return next(naoEncontrado());
        }

        req.flash('sucesso', 'Automóvel excluído.');
    } catch (erro) {
        if (!ehErroDeFormulario(erro) || erro.status === 403) {
            throw erro;
        }

        req.flash('erro', mensagemDoErro(erro));
    }

    return res.redirect('/automoveis');
}

module.exports = { listar, formularioNovo, criar, formularioEditar, atualizar, excluir };
