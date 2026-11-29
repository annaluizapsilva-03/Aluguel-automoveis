const express = require('express');

const router = express.Router();

const produtoController = require('../controllers/produtoController');

router.get('/', produtoController.listar);

router.get('/novo', produtoController.novo);

router.post('/', produtoController.criar);

router.get('/:id/editar', produtoController.editar);

router.post('/:id/editar', produtoController.atualizar);

router.post('/:id/excluir', produtoController.excluir);

module.exports = router;