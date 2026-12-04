const crypto = require('crypto');

const METODOS_SEGUROS = new Set(['GET', 'HEAD', 'OPTIONS']);

function iguais(a, b) {
    const bufA = Buffer.from(String(a));
    const bufB = Buffer.from(String(b));

    return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

// Proteção CSRF por token de sessão: todo formulário POST envia o campo "_csrf".
function csrf(req, res, next) {
    if (!req.session.csrfToken) {
        req.session.csrfToken = crypto.randomBytes(24).toString('hex');
    }

    res.locals.csrfToken = req.session.csrfToken;

    if (METODOS_SEGUROS.has(req.method)) {
        return next();
    }

    const enviado = (req.body && req.body._csrf) || req.get('x-csrf-token');

    if (!enviado || !iguais(enviado, req.session.csrfToken)) {
        const erro = new Error('Sessão expirada ou formulário inválido. Recarregue a página e tente novamente.');
        erro.status = 403;
        return next(erro);
    }

    return next();
}

module.exports = csrf;
