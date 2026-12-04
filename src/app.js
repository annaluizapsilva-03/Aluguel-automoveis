const path = require('path');
const express = require('express');
const session = require('express-session');

const flash = require('./middlewares/flash');
const csrf = require('./middlewares/csrf');
const locals = require('./middlewares/locals');
const { carregarUsuario } = require('./middlewares/autenticacao');
const { naoEncontrado, tratarErros } = require('./middlewares/erros');
const rotas = require('./routes');

function segredoDeSessao() {
    if (process.env.SESSION_SECRET) {
        return process.env.SESSION_SECRET;
    }

    if (process.env.NODE_ENV === 'production') {
        throw new Error('Defina SESSION_SECRET no ambiente de produção.');
    }

    return 'segredo-de-desenvolvimento-alugo';
}

// Fábrica da aplicação Express. Recebe o store de sessões (MongoStore em
// execução normal; MemoryStore nos testes).
function criarApp({ store } = {}) {
    const app = express();

    app.disable('x-powered-by');
    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'views'));

    if (process.env.NODE_ENV === 'production') {
        app.set('trust proxy', 1);
    }

    app.use((req, res, next) => {
        res.set({
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'Referrer-Policy': 'same-origin'
        });
        next();
    });

    app.use(express.urlencoded({ extended: true }));
    app.use(express.json());
    app.use(express.static(path.join(__dirname, 'public')));

    // Evita criar sessão/consumir mensagens flash por causa do favicon.
    app.get('/favicon.ico', (req, res) => res.status(204).end());

    app.use(session({
        name: 'alugo.sid',
        secret: segredoDeSessao(),
        resave: false,
        saveUninitialized: false,
        store,
        cookie: {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            maxAge: 1000 * 60 * 60 * 8
        }
    }));

    app.use(flash);
    app.use(csrf);
    app.use(carregarUsuario);
    app.use(locals);

    app.use(rotas);

    app.use(naoEncontrado);
    app.use(tratarErros);

    return app;
}

module.exports = criarApp;
