const express = require('express');

const automovelController = require('../controllers/automovelController');
const asyncHandler = require('../middlewares/asyncHandler');
const validarId = require('../middlewares/validarId');
const { exigirLogin } = require('../middlewares/autenticacao');

const router = express.Router();

router.param('id', validarId);
router.use(exigirLogin);

router.get('/', asyncHandler(automovelController.listar));
router.get('/novo', asyncHandler(automovelController.formularioNovo));
router.post('/', asyncHandler(automovelController.criar));
router.get('/:id/editar', asyncHandler(automovelController.formularioEditar));
router.post('/:id/editar', asyncHandler(automovelController.atualizar));
router.post('/:id/excluir', asyncHandler(automovelController.excluir));

module.exports = router;
