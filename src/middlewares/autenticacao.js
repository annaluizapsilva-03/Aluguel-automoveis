const { Usuario } = require('../models');
const { PERFIL, TIPO_AGENTE } = require('../utils/constantes');

// Carrega o usuário logado (se houver) em req.usuario e res.locals.usuario.
async function carregarUsuario(req, res, next) {
    req.usuario = null;
    res.locals.usuario = null;

    const id = req.session && req.session.usuarioId;

    if (!id) {
        return next();
    }

    try {
        const usuario = await Usuario.findById(id);

        if (usuario) {
            req.usuario = usuario;
            res.locals.usuario = usuario;
        } else {
            delete req.session.usuarioId;
        }

        return next();
    } catch (erro) {
        return next(erro);
    }
}

// RN01: apenas usuários cadastrados (e autenticados) utilizam o sistema.
function exigirLogin(req, res, next) {
    if (req.usuario) {
        return next();
    }

    if (req.method === 'GET') {
        req.session.retorno = req.originalUrl;
    }

    req.flash('erro', 'Faça login para acessar o sistema.');

    return res.redirect('/login');
}

function negar(req, res, next, mensagem) {
    const erro = new Error(mensagem);
    erro.status = 403;
    return next(erro);
}

// Restringe a rota a um ou mais perfis (CLIENTE, AGENTE).
function exigirPerfil(...perfis) {
    return (req, res, next) => {
        if (req.usuario && perfis.includes(req.usuario.perfil)) {
            return next();
        }

        return negar(req, res, next, 'Você não tem permissão para acessar esta página.');
    };
}

// RN07: operações de crédito são restritas a agentes do tipo Banco.
function exigirBanco(req, res, next) {
    if (req.usuario
        && req.usuario.perfil === PERFIL.AGENTE
        && req.usuario.tipo === TIPO_AGENTE.BANCO) {
        return next();
    }

    return negar(req, res, next, 'Somente agentes do tipo Banco podem acessar esta página.');
}

// Redireciona usuários já logados para fora das telas de login/cadastro.
function apenasVisitante(req, res, next) {
    return req.usuario ? res.redirect('/') : next();
}

module.exports = {
    carregarUsuario,
    exigirLogin,
    exigirPerfil,
    exigirBanco,
    apenasVisitante
};
