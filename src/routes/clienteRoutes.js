const express = require('express');

const router = express.Router();

const clienteController = require('../controllers/clienteController');

router.get('/', clienteController.listar);

router.get('/novo', clienteController.formularioNovo);

router.post('/', clienteController.criar);

router.get('/:id/editar', clienteController.formularioEditar);

router.post('/:id/editar', clienteController.atualizar);

router.post('/:id/excluir', clienteController.excluir);

module.exports = router;