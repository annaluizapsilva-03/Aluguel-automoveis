const express = require('express');

const agenteController = require('../controllers/agenteController');
const asyncHandler = require('../middlewares/asyncHandler');
const validarId = require('../middlewares/validarId');
const { exigirLogin, exigirPerfil } = require('../middlewares/autenticacao');
const { PERFIL } = require('../utils/constantes');

const router = express.Router();

router.param('id', validarId);
router.use(exigirLogin, exigirPerfil(PERFIL.AGENTE));

router.get('/', asyncHandler(agenteController.listar));
router.get('/:id', asyncHandler(agenteController.detalhar));
router.get('/:id/editar', asyncHandler(agenteController.formularioEditar));
router.post('/:id/editar', asyncHandler(agenteController.atualizar));
router.post('/:id/excluir', asyncHandler(agenteController.excluir));

module.exports = router;
