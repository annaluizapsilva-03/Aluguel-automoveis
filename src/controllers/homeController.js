const pedidoService = require('../services/pedidoService');
const { PERFIL } = require('../utils/constantes');

async function painel(req, res) {
    const usuario = req.usuario;

    if (usuario.perfil === PERFIL.CLIENTE) {
        const [resumo, recentes] = await Promise.all([
            pedidoService.contarPorStatus({ cliente: usuario._id }),
            pedidoService.listarDoCliente(usuario._id)
        ]);

        return res.render('home/index', {
            titulo: 'Painel',
            resumo,
            recentes: recentes.slice(0, 5)
        });
    }

    const [resumo, pendentes] = await Promise.all([
        pedidoService.contarPorStatus(),
        pedidoService.listarPendentes()
    ]);

    return res.render('home/index', {
        titulo: 'Painel',
        resumo,
        recentes: pendentes.slice(0, 5)
    });
}

module.exports = { painel };
