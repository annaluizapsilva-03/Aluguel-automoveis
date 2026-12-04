// Erro de regra de negócio/validação com mensagem amigável ao usuário.
class ErroNegocio extends Error {
    constructor(mensagem, status = 400) {
        super(mensagem);
        this.name = 'ErroNegocio';
        this.status = status;
    }
}

// Converte erros do Mongoose/MongoDB em mensagens legíveis.
function mensagemDoErro(erro) {
    if (!erro) {
        return 'Não foi possível concluir a operação.';
    }

    if (erro instanceof ErroNegocio) {
        return erro.message;
    }

    if (erro.name === 'ValidationError' && erro.errors) {
        return Object.values(erro.errors).map(e => e.message).join(' ');
    }

    if (erro.code === 11000) {
        const campo = Object.keys(erro.keyPattern || erro.keyValue || {})[0];
        const nomes = {
            cpf: 'Já existe um cliente cadastrado com esse CPF.',
            cnpj: 'Já existe um agente cadastrado com esse CNPJ.',
            email: 'Já existe um usuário cadastrado com esse e-mail.',
            placa: 'Já existe um automóvel cadastrado com essa placa.',
            matricula: 'Já existe um automóvel cadastrado com essa matrícula.',
            pedido: 'Este pedido já possui um registro associado.'
        };
        return nomes[campo] || 'Já existe um registro com esses dados.';
    }

    if (erro.name === 'CastError') {
        return 'Dados inválidos informados.';
    }

    return 'Não foi possível concluir a operação.';
}

// Erros que devem ser mostrados ao usuário no próprio formulário (e não como 500).
function ehErroDeFormulario(erro) {
    return Boolean(erro) && (
        erro.name === 'ErroNegocio'
        || erro.name === 'ValidationError'
        || erro.name === 'CastError'
        || erro.code === 11000
    );
}

module.exports = { ErroNegocio, mensagemDoErro, ehErroDeFormulario };
