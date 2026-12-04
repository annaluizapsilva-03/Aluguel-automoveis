const mongoose = require('mongoose');

const { STATUS_PEDIDO } = require('../utils/constantes');

const historicoSchema = new mongoose.Schema({
    status: {
        type: String,
        enum: Object.values(STATUS_PEDIDO),
        required: true
    },

    data: {
        type: Date,
        default: Date.now
    },

    autor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario'
    },

    observacao: {
        type: String,
        trim: true,
        default: ''
    }
}, { _id: false });

const pedidoSchema = new mongoose.Schema({
    cliente: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'O cliente solicitante é obrigatório.'],
        index: true
    },

    automovel: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Automovel',
        required: [true, 'O automóvel é obrigatório.'],
        index: true
    },

    dataInicio: {
        type: Date,
        required: [true, 'A data de início é obrigatória.']
    },

    dataFim: {
        type: Date,
        required: [true, 'A data de término é obrigatória.'],
        validate: {
            validator: function validarFim(valor) {
                return !this.dataInicio || valor >= this.dataInicio;
            },
            message: 'A data de término não pode ser anterior à data de início.'
        }
    },

    status: {
        type: String,
        enum: Object.values(STATUS_PEDIDO),
        default: STATUS_PEDIDO.EM_ANALISE,
        required: true,
        index: true
    },

    // Agente responsável pela análise (preenchido quando o pedido é avaliado).
    agente: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        default: null
    },

    // Histórico de mudanças de status (consulta do cliente e rastreabilidade).
    historico: {
        type: [historicoSchema],
        default: []
    }
}, {
    timestamps: { createdAt: 'dataCriacao', updatedAt: 'atualizadoEm' },
    collection: 'pedidos'
});

module.exports = mongoose.models.PedidoAluguel || mongoose.model('PedidoAluguel', pedidoSchema);
