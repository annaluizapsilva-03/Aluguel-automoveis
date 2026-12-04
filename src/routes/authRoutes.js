const express = require('express');

const auth = require('../controllers/authController');
const asyncHandler = require('../middlewares/asyncHandler');
const { apenasVisitante, exigirLogin } = require('../middlewares/autenticacao');

const router = express.Router();

router.get('/login', apenasVisitante, auth.formularioLogin);
router.post('/login', apenasVisitante, asyncHandler(auth.login));

router.post('/logout', exigirLogin, auth.logout);

router.get('/cadastro', apenasVisitante, auth.escolherCadastro);
router.get('/cadastro/cliente', apenasVisitante, auth.formularioCliente);
router.post('/cadastro/cliente', apenasVisitante, asyncHandler(auth.cadastrarCliente));
router.get('/cadastro/agente', apenasVisitante, auth.formularioAgente);
router.post('/cadastro/agente', apenasVisitante, asyncHandler(auth.cadastrarAgente));

module.exports = router;
