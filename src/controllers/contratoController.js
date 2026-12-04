const contratoService = require('../services/contratoService');
const pedidoService = require('../services/pedidoService');
const { mensagemDoErro, ehErroDeFormulario, ErroNegocio } = require('../utils/erros');
const regras = require('../utils/regrasPedido');

function naoEncontrado(mensagem = 'Contrato não encontrado.') {
    return Object.assign(new Error(mensagem), { status: 404 });
}

async function listar(req, res) {
    const contratos = await contratoService.listarParaUsuario(req.usuario);

    res.render('contratos/index', { titulo: 'Contratos de crédito', contratos });
}

async function carregarContratoVisivel(req) {
    const contrato = await contratoService.buscarPorId(req.params.id);

    if (!contrato) {
        return null;
    }

    if (!contratoService.podeVisualizar(contrato, req.usuario)) {
        throw new ErroNegocio('Você não tem permissão para acessar este contrato.', 403);
    }

    return contrato;
}

async function detalhar(req, res, next) {
    const contrato = await carregarContratoVisivel(req);

    if (!contrato) {
        return next(naoEncontrado());
    }

    return res.render('contratos/detalhe', { titulo: 'Contrato de crédito', contrato });
}

async function formularioNovo(req, res, next) {
    const pedido = await pedidoService.buscarPorId(req.params.pedidoId);

    if (!pedido) {
        return next(naoEncontrado('Pedido não encontrado.'));
    }

    if (!regras.aceitaContrato(pedido.status)) {
        req.flash('erro', 'O contrato de crédito só pode ser associado a pedidos aprovados ou em execução.');
        return res.redirect(`/pedidos/${pedido._id}`);
    }

    const existente = await contratoService.buscarPorPedido(pedido._id);

    if (existente) {
        req.flash('erro', 'Este pedido já possui um contrato de crédito.');
        return res.redirect(`/contratos/${existente._id}`);
    }

    return res.render('contratos/form', {
        titulo: 'Registrar contrato de crédito',
        contrato: {},
        pedido,
        acao: `/pedidos/${pedido._id}/contrato`,
        modo: 'novo',
        erro: null
    });
}

async function criar(req, res, next) {
    try {
        const contrato = await contratoService.criar(req.params.pedidoId, req.usuario, req.body);

        if (!contrato) {
            return next(naoEncontrado('Pedido não encontrado.'));
        }

        req.flash('sucesso', 'Contrato de crédito registrado.');

        return res.redirect(`/contratos/${contrato._id}`);
    } catch (erro) {
        if (!ehErroDeFormulario(erro) || erro.status === 403) {
            throw erro;
        }

        const pedido = await pedidoService.buscarPorId(req.params.pedidoId);

        return res.status(400).render('contratos/form', {
            titulo: 'Registrar contrato de crédito',
            contrato: req.body,
            pedido,
            acao: `/pedidos/${req.params.pedidoId}/contrato`,
            modo: 'novo',
            erro: mensagemDoErro(erro)
        });
    }
}

async function formularioEditar(req, res, next) {
    const contrato = await carregarContratoVisivel(req);

    if (!contrato) {
        return next(naoEncontrado());
    }

    return res.render('contratos/form', {
        titulo: 'Alterar contrato de crédito',
        contrato,
        pedido: contrato.pedido,
        acao: `/contratos/${contrato._id}/editar`,
        modo: 'edicao',
        erro: null
    });
}

async function atualizar(req, res, next) {
    try {
        const contrato = await contratoService.atualizar(req.params.id, req.usuario, req.body);

        if (!contrato) {
            return next(naoEncontrado());
        }

        req.flash('sucesso', 'Contrato de crédito atualizado.');

        return res.redirect(`/contratos/${contrato._id}`);
    } catch (erro) {
        if (!ehErroDeFormulario(erro) || erro.status === 403) {
            throw erro;
        }

        const contrato = await contratoService.buscarPorId(req.params.id);

        return res.status(400).render('contratos/form', {
            titulo: 'Alterar contrato de crédito',
            contrato: { ...req.body, _id: req.params.id },
            pedido: contrato.pedido,
            acao: `/contratos/${req.params.id}/editar`,
            modo: 'edicao',
            erro: mensagemDoErro(erro)
        });
    }
}

async function excluir(req, res, next) {
    try {
        const contrato = await contratoService.excluir(req.params.id, req.usuario);

        if (!contrato) {
            return next(naoEncontrado());
        }

        req.flash('sucesso', 'Contrato de crédito excluído.');
    } catch (erro) {
        if (!ehErroDeFormulario(erro) || erro.status === 403) {
            throw erro;
        }

        req.flash('erro', mensagemDoErro(erro));
    }

    return res.redirect('/contratos');
}

module.exports = {
    listar,
    detalhar,
    formularioNovo,
    criar,
    formularioEditar,
    atualizar,
    excluir
};
