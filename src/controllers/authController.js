const authService = require('../services/authService');
const clienteService = require('../services/clienteService');
const agenteService = require('../services/agenteService');
const { mensagemDoErro, ehErroDeFormulario } = require('../utils/erros');

function formularioLogin(req, res) {
    res.render('auth/login', { titulo: 'Entrar', email: '' });
}

async function login(req, res) {
    const usuario = await authService.autenticar(req.body.email, req.body.senha);

    if (!usuario) {
        return res.status(401).render('auth/login', {
            titulo: 'Entrar',
            email: req.body.email || '',
            erro: 'E-mail ou senha incorretos.'
        });
    }

    const retorno = req.session.retorno;

    // Regenera a sessão após o login (evita fixação de sessão).
    return req.session.regenerate(erroSessao => {
        if (erroSessao) {
            throw erroSessao;
        }

        req.session.usuarioId = String(usuario._id);

        const destino = typeof retorno === 'string' && retorno.startsWith('/') && !retorno.startsWith('//')
            ? retorno
            : '/';

        req.session.flash = [{ tipo: 'sucesso', mensagem: `Bem-vindo(a), ${usuario.nome}!` }];

        req.session.save(() => res.redirect(destino));
    });
}

function logout(req, res) {
    req.session.destroy(() => {
        res.clearCookie('alugo.sid');
        res.redirect('/login');
    });
}

function escolherCadastro(req, res) {
    res.render('auth/cadastro', { titulo: 'Criar conta' });
}

function formularioCliente(req, res) {
    res.render('clientes/form', {
        titulo: 'Cadastro de cliente',
        cliente: {},
        acao: '/cadastro/cliente',
        modo: 'cadastro',
        erro: null
    });
}

async function cadastrarCliente(req, res) {
    try {
        const cliente = await clienteService.criar(req.body);

        return iniciarSessao(req, res, cliente);
    } catch (erro) {
        if (!ehErroDeFormulario(erro)) {
            throw erro;
        }

        return res.status(400).render('clientes/form', {
            titulo: 'Cadastro de cliente',
            cliente: req.body,
            acao: '/cadastro/cliente',
            modo: 'cadastro',
            erro: mensagemDoErro(erro)
        });
    }
}

function formularioAgente(req, res) {
    res.render('agentes/form', {
        titulo: 'Cadastro de agente',
        agente: {},
        acao: '/cadastro/agente',
        modo: 'cadastro',
        erro: null
    });
}

async function cadastrarAgente(req, res) {
    try {
        const agente = await agenteService.criar(req.body);

        return iniciarSessao(req, res, agente);
    } catch (erro) {
        if (!ehErroDeFormulario(erro)) {
            throw erro;
        }

        return res.status(400).render('agentes/form', {
            titulo: 'Cadastro de agente',
            agente: req.body,
            acao: '/cadastro/agente',
            modo: 'cadastro',
            erro: mensagemDoErro(erro)
        });
    }
}

// Após o cadastro o usuário já entra no sistema.
function iniciarSessao(req, res, usuario) {
    return req.session.regenerate(erroSessao => {
        if (erroSessao) {
            throw erroSessao;
        }

        req.session.usuarioId = String(usuario._id);
        req.session.flash = [{ tipo: 'sucesso', mensagem: 'Cadastro realizado com sucesso!' }];

        req.session.save(() => res.redirect('/'));
    });
}

module.exports = {
    formularioLogin,
    login,
    logout,
    escolherCadastro,
    formularioCliente,
    cadastrarCliente,
    formularioAgente,
    cadastrarAgente
};
