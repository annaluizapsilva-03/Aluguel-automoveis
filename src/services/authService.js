const { Usuario } = require('../models');
const { normalizarEmail } = require('../utils/validacao');

// Retorna o usuário autenticado ou null. A mensagem de falha é sempre genérica
// (não revela se o e-mail existe).
async function autenticar(email, senha) {
    const emailNormalizado = normalizarEmail(email);

    if (!emailNormalizado || !senha) {
        return null;
    }

    const usuario = await Usuario.findOne({ email: emailNormalizado }).select('+senhaHash');

    if (!usuario) {
        return null;
    }

    const confere = await usuario.autenticar(senha);

    return confere ? usuario : null;
}

async function buscarPorId(id) {
    return Usuario.findById(id);
}

module.exports = {
    autenticar,
    buscarPorId
};
