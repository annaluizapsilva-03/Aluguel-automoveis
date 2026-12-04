const agenteService = require('../services/agenteService');
const { mensagemDoErro, ErroNegocio, ehErroDeFormulario } = require('../utils/erros');

function exigirProprio(req) {
    if (String(req.usuario._id) !== String(req.params.id)) {
        throw new ErroNegocio('Você só pode alterar os dados da instituição que representa.', 403);
    }
}

async function listar(req, res) {
    const agentes = await agenteService.listar();

    res.render('agentes/index', { titulo: 'Agentes', agentes });
}

async function detalhar(req, res, next) {
    const agente = await agenteService.buscarPorId(req.params.id);

    if (!agente) {
        return next(Object.assign(new Error('Agente não encontrado.'), { status: 404 }));
    }

    return res.render('agentes/detalhe', { titulo: agente.nome, agente });
}

async function formularioEditar(req, res, next) {
    exigirProprio(req);

    const agente = await agenteService.buscarPorId(req.params.id);

    if (!agente) {
        return next(Object.assign(new Error('Agente não encontrado.'), { status: 404 }));
    }

    return res.render('agentes/form', {
        titulo: 'Dados da instituição',
        agente,
        acao: `/agentes/${agente._id}/editar`,
        modo: 'edicao',
        erro: null
    });
}

async function atualizar(req, res, next) {
    exigirProprio(req);

    try {
        const agente = await agenteService.atualizar(req.params.id, req.body);

        if (!agente) {
            return next(Object.assign(new Error('Agente não encontrado.'), { status: 404 }));
        }

        req.flash('sucesso', 'Dados da instituição atualizados com sucesso.');

        return res.redirect(`/agentes/${agente._id}`);
    } catch (erro) {
        if (!ehErroDeFormulario(erro)) {
            throw erro;
        }

        return res.status(400).render('agentes/form', {
            titulo: 'Dados da instituição',
            agente: { ...req.body, _id: req.params.id, tipo: req.usuario.tipo },
            acao: `/agentes/${req.params.id}/editar`,
            modo: 'edicao',
            erro: mensagemDoErro(erro)
        });
    }
}

async function excluir(req, res, next) {
    exigirProprio(req);

    try {
        const agente = await agenteService.excluir(req.params.id);

        if (!agente) {
            return next(Object.assign(new Error('Agente não encontrado.'), { status: 404 }));
        }

        return req.session.destroy(() => {
            res.clearCookie('alugo.sid');
            res.redirect('/login');
        });
    } catch (erro) {
        if (!ehErroDeFormulario(erro)) {
            throw erro;
        }

        req.flash('erro', mensagemDoErro(erro));

        return res.redirect(`/agentes/${req.params.id}`);
    }
}

module.exports = { listar, detalhar, formularioEditar, atualizar, excluir };
