const express = require('express');

const pedidoController = require('../controllers/pedidoController');
const contratoController = require('../controllers/contratoController');
const asyncHandler = require('../middlewares/asyncHandler');
const validarId = require('../middlewares/validarId');
const { exigirLogin, exigirPerfil, exigirBanco } = require('../middlewares/autenticacao');
const { PERFIL } = require('../utils/constantes');

const router = express.Router();

router.param('id', validarId);
router.param('pedidoId', validarId);
router.use(exigirLogin);

const soCliente = exigirPerfil(PERFIL.CLIENTE);
const soAgente = exigirPerfil(PERFIL.AGENTE);

router.get('/', asyncHandler(pedidoController.listar));
router.get('/pendentes', soAgente, asyncHandler(pedidoController.pendentes));

router.get('/novo', soCliente, asyncHandler(pedidoController.formularioNovo));
router.post('/', soCliente, asyncHandler(pedidoController.criar));

router.get('/:id', asyncHandler(pedidoController.detalhar));
router.get('/:id/editar', soCliente, asyncHandler(pedidoController.formularioEditar));
router.post('/:id/editar', soCliente, asyncHandler(pedidoController.atualizar));
router.post('/:id/cancelar', soCliente, asyncHandler(pedidoController.cancelar));

router.post('/:id/avaliar', soAgente, asyncHandler(pedidoController.avaliar));
router.post('/:id/executar', soAgente, asyncHandler(pedidoController.executar));

// Contrato de crédito associado ao pedido (somente agente do tipo Banco).
router.get('/:pedidoId/contrato/novo', exigirBanco, asyncHandler(contratoController.formularioNovo));
router.post('/:pedidoId/contrato', exigirBanco, asyncHandler(contratoController.criar));

module.exports = router;
