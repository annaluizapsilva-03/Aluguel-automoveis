const express = require('express');

const contratoController = require('../controllers/contratoController');
const asyncHandler = require('../middlewares/asyncHandler');
const validarId = require('../middlewares/validarId');
const { exigirLogin, exigirBanco } = require('../middlewares/autenticacao');
const { PERFIL, TIPO_AGENTE } = require('../utils/constantes');

const router = express.Router();

router.param('id', validarId);
router.use(exigirLogin);

// Cliente consulta os contratos dos seus pedidos; banco, os que concedeu.
// Empresas (agente do tipo Empresa) não concedem crédito e não têm lista própria.
function clienteOuBanco(req, res, next) {
    const u = req.usuario;

    if (u.perfil === PERFIL.CLIENTE || (u.perfil === PERFIL.AGENTE && u.tipo === TIPO_AGENTE.BANCO)) {
        return next();
    }

    return next(Object.assign(new Error('Somente clientes e bancos acessam contratos de crédito.'), { status: 403 }));
}

router.get('/', clienteOuBanco, asyncHandler(contratoController.listar));
router.get('/:id', clienteOuBanco, asyncHandler(contratoController.detalhar));
router.get('/:id/editar', exigirBanco, asyncHandler(contratoController.formularioEditar));
router.post('/:id/editar', exigirBanco, asyncHandler(contratoController.atualizar));
router.post('/:id/excluir', exigirBanco, asyncHandler(contratoController.excluir));

module.exports = router;
