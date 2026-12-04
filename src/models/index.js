// Carrega todos os models (e discriminators) em ordem segura.
const Usuario = require('./Usuario');
const Cliente = require('./Cliente');
const Agente = require('./Agente');
const Automovel = require('./Automovel');
const PedidoAluguel = require('./PedidoAluguel');
const AvaliacaoFinanceira = require('./AvaliacaoFinanceira');
const ContratoCredito = require('./ContratoCredito');

module.exports = {
    Usuario,
    Cliente,
    Agente,
    Automovel,
    PedidoAluguel,
    AvaliacaoFinanceira,
    ContratoCredito
};
