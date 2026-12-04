const mongoose = require('mongoose');

const { PARECER } = require('../utils/constantes');

const avaliacaoSchema = new mongoose.Schema({
    // Um pedido recebe no máximo uma avaliação (0..1).
    pedido: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PedidoAluguel',
        required: true,
        unique: true
    },

    // RN05: registra qual agente realizou a avaliação.
    agente: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'O agente responsável é obrigatório.'],
        index: true
    },

    dataAnalise: {
        type: Date,
        default: Date.now,
        required: true
    },

    parecer: {
        type: String,
        required: [true, 'Informe o parecer da avaliação.'],
        enum: {
            values: Object.values(PARECER),
            message: 'O parecer deve ser Aprovado ou Reprovado.'
        }
    },

    observacao: {
        type: String,
        required: [true, 'Informe a observação ou justificativa da decisão.'],
        trim: true,
        minlength: [3, 'A justificativa deve ter ao menos 3 caracteres.']
    }
}, {
    timestamps: false,
    collection: 'avaliacoes'
});

module.exports = mongoose.models.AvaliacaoFinanceira
    || mongoose.model('AvaliacaoFinanceira', avaliacaoSchema);
