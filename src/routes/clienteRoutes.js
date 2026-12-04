const express = require('express');

const clienteController = require('../controllers/clienteController');
const asyncHandler = require('../middlewares/asyncHandler');
const validarId = require('../middlewares/validarId');
const { exigirLogin, exigirPerfil } = require('../middlewares/autenticacao');
const { PERFIL } = require('../utils/constantes');

const router = express.Router();

router.param('id', validarId);
router.use(exigirLogin);

// Agentes consultam a lista de clientes para a análise financeira.
router.get('/', exigirPerfil(PERFIL.AGENTE), asyncHandler(clienteController.listar));

// O cadastro de cliente é público (/cadastro/cliente).
router.get('/novo', (req, res) => res.redirect('/'));

router.get('/:id', asyncHandler(clienteController.detalhar));
router.get('/:id/editar', asyncHandler(clienteController.formularioEditar));
router.post('/:id/editar', asyncHandler(clienteController.atualizar));
router.post('/:id/excluir', asyncHandler(clienteController.excluir));

module.exports = router;
