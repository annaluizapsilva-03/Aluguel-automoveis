const { mensagemDoErro, ehErroDeFormulario } = require('../utils/erros');

function naoEncontrado(req, res) {
    res.status(404).render('erro', {
        titulo: 'Página não encontrada',
        status: 404,
        mensagem: 'A página que você procura não existe.'
    });
}

// Último middleware: converte qualquer erro em uma página amigável.
// eslint-disable-next-line no-unused-vars
function tratarErros(erro, req, res, next) {
    const status = erro.status || (erro.name === 'ErroNegocio' ? 400 : 500);

    if (status >= 500) {
        console.error(erro);
    }

    let mensagem = 'Ocorreu um erro inesperado. Tente novamente em instantes.';

    if (status < 500) {
        mensagem = ehErroDeFormulario(erro) ? mensagemDoErro(erro) : erro.message;
    }

    if (res.headersSent) {
        return next(erro);
    }

    return res.status(status).render('erro', {
        titulo: 'Erro',
        status,
        mensagem
    });
}

module.exports = { naoEncontrado, tratarErros };
