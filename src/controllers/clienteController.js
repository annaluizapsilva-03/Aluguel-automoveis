const clienteService = require('../services/clienteService');
const pedidoService = require('../services/pedidoService');
const { mensagemDoErro, ErroNegocio, ehErroDeFormulario } = require('../utils/erros');
const { PERFIL } = require('../utils/constantes');

function ehProprio(req) {
    return String(req.usuario._id) === String(req.params.id);
}

// Apenas o próprio cliente altera/exclui seus dados (HU02).
function exigirProprio(req) {
    if (req.usuario.perfil !== PERFIL.CLIENTE || !ehProprio(req)) {
        throw new ErroNegocio('Você só pode alterar os seus próprios dados.', 403);
    }
}

async function listar(req, res) {
    const clientes = await clienteService.listar();

    res.render('clientes/index', { titulo: 'Clientes', clientes });
}

async function detalhar(req, res, next) {
    // Agentes consultam qualquer cliente (análise financeira); o cliente, só a si mesmo.
    if (req.usuario.perfil === PERFIL.CLIENTE && !ehProprio(req)) {
        return next(new ErroNegocio('Você só pode consultar os seus próprios dados.', 403));
    }

    const cliente = await clienteService.buscarPorId(req.params.id);

    if (!cliente) {
        return next(Object.assign(new Error('Cliente não encontrado.'), { status: 404 }));
    }

    const pedidos = req.usuario.perfil === PERFIL.CLIENTE
        ? await pedidoService.listarDoCliente(cliente._id)
        : [];

    return res.render('clientes/detalhe', {
        titulo: cliente.nome,
        cliente,
        pedidos
    });
}

async function formularioEditar(req, res, next) {
    exigirProprio(req);

    const cliente = await clienteService.buscarPorId(req.params.id);

    if (!cliente) {
        return next(Object.assign(new Error('Cliente não encontrado.'), { status: 404 }));
    }

    return res.render('clientes/form', {
        titulo: 'Meus dados',
        cliente,
        acao: `/clientes/${cliente._id}/editar`,
        modo: 'edicao',
        erro: null
    });
}

async function atualizar(req, res, next) {
    exigirProprio(req);

    try {
        const cliente = await clienteService.atualizar(req.params.id, req.body);

        if (!cliente) {
            return next(Object.assign(new Error('Cliente não encontrado.'), { status: 404 }));
        }

        req.flash('sucesso', 'Dados atualizados com sucesso.');

        return res.redirect(`/clientes/${cliente._id}`);
    } catch (erro) {
        if (!ehErroDeFormulario(erro)) {
            throw erro;
        }

        return res.status(400).render('clientes/form', {
            titulo: 'Meus dados',
            cliente: { ...req.body, _id: req.params.id },
            acao: `/clientes/${req.params.id}/editar`,
            modo: 'edicao',
            erro: mensagemDoErro(erro)
        });
    }
}

async function excluir(req, res, next) {
    exigirProprio(req);

    try {
        const cliente = await clienteService.excluir(req.params.id);

        if (!cliente) {
            return next(Object.assign(new Error('Cliente não encontrado.'), { status: 404 }));
        }

        // A conta foi removida: encerra a sessão.
        return req.session.destroy(() => {
            res.clearCookie('alugo.sid');
            res.redirect('/login');
        });
    } catch (erro) {
        if (!ehErroDeFormulario(erro)) {
            throw erro;
        }

        req.flash('erro', mensagemDoErro(erro));

        return res.redirect(`/clientes/${req.params.id}`);
    }
}

module.exports = { listar, detalhar, formularioEditar, atualizar, excluir };
