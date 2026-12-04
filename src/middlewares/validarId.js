const mongoose = require('mongoose');

// Responde 404 quando o parâmetro :id não é um ObjectId válido.
function validarId(req, res, next, id) {
    if (!mongoose.isValidObjectId(id)) {
        const erro = new Error('Registro não encontrado.');
        erro.status = 404;
        return next(erro);
    }

    return next();
}

module.exports = validarId;
