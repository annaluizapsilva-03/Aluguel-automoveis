const pedidoService = require('../services/pedidoService');
const automovelService = require('../services/automovelService');
const contratoService = require('../services/contratoService');
const { mensagemDoErro, ehErroDeFormulario } = require('../utils/erros');
const { PERFIL, STATUS_PEDIDO } = require('../utils/constantes');

function naoEncontrado() {
    return Object.assign(new Error('Pedido não encontrado.'), { status: 404 });
}

// Cliente: seus pedidos. Agente: todos os pedidos, com filtro por status.
async function listar(req, res) {
    if (req.usuario.perfil === PERFIL.CLIENTE) {
        const pedidos = await pedidoService.listarDoCliente(req.usuario._id);

        return res.render('pedidos/index', {
            titulo: 'Meus pedidos',
            pedidos,
            filtro: null,
            modoAgente: false
        });
    }

    const filtro = Object.values(STATUS_PEDIDO).includes(req.query.status)
        ? req.query.status
        : null;

    const pedidos = await pedidoService.listarTodos(filtro);

    return res.render('pedidos/index', {
        titulo: 'Pedidos de aluguel',
        pedidos,
        filtro,
        modoAgente: true
    });
}

// HU11: pedidos aguardando avaliação.
async function pendentes(req, res) {
    const pedidos = await pedidoService.listarPendentes();

    res.render('pedidos/index', {
        titulo: 'Pedidos pendentes de avaliação',
        pedidos,
        filtro: STATUS_PEDIDO.EM_ANALISE,
        modoAgente: true
    });
}

async function renderizarForm(res, dados) {
    const automoveis = await automovelService.listarDisponiveisPara(dados.clienteId);

    return res.status(dados.status || 200).render('pedidos/form', {
        titulo: dados.titulo,
        pedido: dados.pedido,
        acao: dados.acao,
        automoveis,
        erro: dados.erro || null
    });
}

async function formularioNovo(req, res) {
    await renderizarForm(res, {
        clienteId: req.usuario._id,
        titulo: 'Novo pedido de aluguel',
        pedido: { automovel: req.query.automovel || '' },
        acao: '/pedidos'
    });
}

async function criar(req, res) {
    try {
        const pedido = await pedidoService.criar(req.usuario._id, req.body);

        req.flash('sucesso', 'Pedido criado. Ele está em análise.');

        return res.redirect(`/pedidos/${pedido._id}`);
    } catch (erro) {
        if (!ehErroDeFormulario(erro)) {
            throw erro;
        }

        return renderizarForm(res, {
            clienteId: req.usuario._id,
            titulo: 'Novo pedido de aluguel',
            pedido: req.body,
            acao: '/pedidos',
            erro: mensagemDoErro(erro),
            status: 400
        });
    }
}

async function detalhar(req, res, next) {
    const resultado = await pedidoService.detalhes(req.params.id, req.usuario);

    if (!resultado) {
        return next(naoEncontrado());
    }

    const contrato = resultado.contrato
        ? await contratoService.buscarPorId(resultado.contrato._id)
        : null;

    return res.render('pedidos/detalhe', {
        titulo: 'Pedido de aluguel',
        pedido: resultado.pedido,
        avaliacao: resultado.avaliacao,
        contrato,
        erro: null
    });
}

async function formularioEditar(req, res, next) {
    const pedido = await pedidoService.obterParaUsuario(req.params.id, req.usuario);

    if (!pedido) {
        return next(naoEncontrado());
    }

    if (String(pedido.cliente._id) !== String(req.usuario._id)) {
        return next(Object.assign(new Error('Você só pode alterar os seus próprios pedidos.'), { status: 403 }));
    }

    if (!pedido.status || pedido.status !== STATUS_PEDIDO.EM_ANALISE) {
        req.flash('erro', 'Somente pedidos em análise podem ser alterados.');
        return res.redirect(`/pedidos/${pedido._id}`);
    }

    return renderizarForm(res, {
        clienteId: req.usuario._id,
        titulo: 'Alterar pedido',
        pedido: {
            _id: pedido._id,
            automovel: String(pedido.automovel._id),
            dataInicio: pedido.dataInicio,
            dataFim: pedido.dataFim
        },
        acao: `/pedidos/${pedido._id}/editar`
    });
}

async function atualizar(req, res, next) {
    try {
        const pedido = await pedidoService.atualizar(req.params.id, req.usuario._id, req.body);

        if (!pedido) {
            return next(naoEncontrado());
        }

        req.flash('sucesso', 'Pedido atualizado com sucesso.');

        return res.redirect(`/pedidos/${pedido._id}`);
    } catch (erro) {
        if (!ehErroDeFormulario(erro) || erro.status === 403) {
            throw erro;
        }

        return renderizarForm(res, {
            clienteId: req.usuario._id,
            titulo: 'Alterar pedido',
            pedido: { ...req.body, _id: req.params.id },
            acao: `/pedidos/${req.params.id}/editar`,
            erro: mensagemDoErro(erro),
            status: 400
        });
    }
}

async function cancelar(req, res, next) {
    try {
        const pedido = await pedidoService.cancelar(req.params.id, req.usuario._id);

        if (!pedido) {
            return next(naoEncontrado());
        }

        req.flash('sucesso', 'Pedido cancelado.');
    } catch (erro) {
        if (!ehErroDeFormulario(erro) || erro.status === 403) {
            throw erro;
        }

        req.flash('erro', mensagemDoErro(erro));
    }

    return res.redirect(`/pedidos/${req.params.id}`);
}

async function avaliar(req, res, next) {
    try {
        const pedido = await pedidoService.avaliar(req.params.id, req.usuario, req.body);

        if (!pedido) {
            return next(naoEncontrado());
        }

        req.flash('sucesso', 'Avaliação financeira registrada e status do pedido atualizado.');
    } catch (erro) {
        if (!ehErroDeFormulario(erro) || erro.status === 403) {
            throw erro;
        }

        req.flash('erro', mensagemDoErro(erro));
    }

    return res.redirect(`/pedidos/${req.params.id}`);
}

async function executar(req, res, next) {
    try {
        const pedido = await pedidoService.executar(req.params.id, req.usuario);

        if (!pedido) {
            return next(naoEncontrado());
        }

        req.flash('sucesso', 'Contrato em execução. Status do pedido atualizado.');
    } catch (erro) {
        if (!ehErroDeFormulario(erro) || erro.status === 403) {
            throw erro;
        }

        req.flash('erro', mensagemDoErro(erro));
    }

    return res.redirect(`/pedidos/${req.params.id}`);
}

module.exports = {
    listar,
    pendentes,
    formularioNovo,
    criar,
    detalhar,
    formularioEditar,
    atualizar,
    cancelar,
    avaliar,
    executar
};
