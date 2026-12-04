const { Cliente, Automovel, PedidoAluguel } = require('../models');
const { ErroNegocio } = require('../utils/erros');
const { MAX_VINCULOS } = require('../utils/constantes');
const { texto, numeroDecimal, somenteDigitos, normalizarEmail } = require('../utils/validacao');

const TAMANHO_MINIMO_SENHA = 8;

function validarSenha(senha, confirmacao) {
    if (String(senha || '').length < TAMANHO_MINIMO_SENHA) {
        throw new ErroNegocio(`A senha deve ter ao menos ${TAMANHO_MINIMO_SENHA} caracteres.`);
    }
    if (confirmacao !== undefined && senha !== confirmacao) {
        throw new ErroNegocio('A confirmação de senha não confere.');
    }
}

// Converte o que veio do formulário (rendimentos[0][entidadeEmpregadora]...)
// em uma lista limpa de rendimentos. Linhas totalmente vazias são ignoradas.
function prepararRendimentos(entrada) {
    let linhas = [];

    if (Array.isArray(entrada)) {
        linhas = entrada;
    } else if (entrada && typeof entrada === 'object') {
        linhas = Object.values(entrada);
    }

    const rendimentos = [];

    for (const linha of linhas) {
        const entidade = texto(linha && linha.entidadeEmpregadora);
        const valorBruto = texto(linha && linha.valor);

        if (entidade === '' && valorBruto === '') {
            continue;
        }

        if (entidade === '') {
            throw new ErroNegocio('Informe a entidade empregadora de cada rendimento preenchido.');
        }

        const valor = numeroDecimal(valorBruto);

        if (Number.isNaN(valor) || valor < 0) {
            throw new ErroNegocio(`Informe um rendimento válido para "${entidade}".`);
        }

        rendimentos.push({ entidadeEmpregadora: entidade, valor });
    }

    // RN06: no máximo três vínculos.
    if (rendimentos.length > MAX_VINCULOS) {
        throw new ErroNegocio(`O cliente pode ter no máximo ${MAX_VINCULOS} vínculos de rendimento.`);
    }

    return rendimentos;
}

function dadosCadastrais(dados) {
    return {
        nome: texto(dados.nome),
        email: normalizarEmail(dados.email),
        cpf: somenteDigitos(dados.cpf),
        rg: texto(dados.rg),
        endereco: texto(dados.endereco),
        profissao: texto(dados.profissao),
        rendimentos: prepararRendimentos(dados.rendimentos)
    };
}

async function listar() {
    return Cliente.find().sort({ nome: 1 });
}

async function buscarPorId(id) {
    return Cliente.findById(id);
}

// Cadastro de cliente (RN01: o acesso ao sistema exige cadastro prévio).
async function criar(dados) {
    validarSenha(dados.senha, dados.confirmacaoSenha);

    const cliente = new Cliente({
        ...dadosCadastrais(dados),
        senhaHash: await Cliente.gerarHash(dados.senha)
    });

    return cliente.save();
}

async function atualizar(id, dados) {
    const cliente = await Cliente.findById(id);

    if (!cliente) {
        return null;
    }

    Object.assign(cliente, dadosCadastrais(dados));

    // A senha só é alterada quando um novo valor é informado.
    if (texto(dados.senha) !== '') {
        validarSenha(dados.senha, dados.confirmacaoSenha);
        cliente.senhaHash = await Cliente.gerarHash(dados.senha);
    }

    return cliente.save();
}

async function excluir(id) {
    const cliente = await Cliente.findById(id);

    if (!cliente) {
        return null;
    }

    const [pedidos, automoveis] = await Promise.all([
        PedidoAluguel.countDocuments({ cliente: id }),
        Automovel.countDocuments({ $or: [{ proprietario: id }, { cadastradoPor: id }] })
    ]);

    if (pedidos > 0) {
        throw new ErroNegocio(
            'Não é possível excluir o cliente porque existem pedidos de aluguel associados a ele. '
            + 'Cancele os pedidos em aberto e mantenha o histórico.'
        );
    }

    if (automoveis > 0) {
        throw new ErroNegocio(
            'Não é possível excluir o cliente porque existem automóveis associados a ele. '
            + 'Exclua ou transfira os automóveis antes.'
        );
    }

    await cliente.deleteOne();

    return cliente;
}

module.exports = {
    listar,
    buscarPorId,
    criar,
    atualizar,
    excluir,
    prepararRendimentos,
    validarSenha
};
