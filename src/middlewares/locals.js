const formatadores = require('../utils/formatadores');
const { ROTULOS, STATUS_PEDIDO, PERFIL, TIPO_AGENTE, SITUACAO_CREDITO } = require('../utils/constantes');
const regras = require('../utils/regrasPedido');

// Variáveis e helpers disponíveis em todas as views.
function locals(req, res, next) {
    res.locals.fmt = formatadores;
    res.locals.ROTULOS = ROTULOS;
    res.locals.STATUS = STATUS_PEDIDO;
    res.locals.PERFIL = PERFIL;
    res.locals.TIPO_AGENTE = TIPO_AGENTE;
    res.locals.SITUACAO_CREDITO = SITUACAO_CREDITO;
    res.locals.regras = regras;
    res.locals.caminho = req.path;
    res.locals.titulo = 'Alugô';

    next();
}

module.exports = locals;
