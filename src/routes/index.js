const express = require('express');

const asyncHandler = require('../middlewares/asyncHandler');
const { exigirLogin } = require('../middlewares/autenticacao');
const homeController = require('../controllers/homeController');

const router = express.Router();

router.get('/', exigirLogin, asyncHandler(homeController.painel));

router.use(require('./authRoutes'));
router.use('/clientes', require('./clienteRoutes'));
router.use('/agentes', require('./agenteRoutes'));
router.use('/automoveis', require('./automovelRoutes'));
router.use('/pedidos', require('./pedidoRoutes'));
router.use('/contratos', require('./contratoRoutes'));

module.exports = router;
