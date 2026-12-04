const mongoose = require('mongoose');

const { PERFIL, TIPO_AGENTE, SITUACAO_CREDITO } = require('../utils/constantes');

const contratoSchema = new mongoose.Schema({
    // Um pedido tem no máximo um contrato de crédito (0..1).
    pedido: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PedidoAluguel',
        required: true,
        unique: true
    },

    // RN07: o contrato deve ser concedido por um agente do tipo BANCO.
    banco: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'O banco responsável é obrigatório.'],
        index: true,
        validate: {
            validator: async function validarBanco(id) {
                const agente = await mongoose.model('Usuario')
                    .findById(id)
                    .select('perfil tipo')
                    .lean();

                return Boolean(
                    agente
                    && agente.perfil === PERFIL.AGENTE
                    && agente.tipo === TIPO_AGENTE.BANCO
                );
            },
            message: 'O contrato de crédito deve ser concedido por um agente do tipo Banco.'
        }
    },

    valorFinanciado: {
        type: Number,
        required: [true, 'Informe o valor financiado.'],
        min: [0.01, 'O valor financiado deve ser maior que zero.']
    },

    prazoMeses: {
        type: Number,
        required: [true, 'Informe o prazo em meses.'],
        min: [1, 'O prazo deve ser de pelo menos 1 mês.'],
        max: [120, 'O prazo máximo é de 120 meses.'],
        validate: {
            validator: Number.isInteger,
            message: 'O prazo deve ser um número inteiro de meses.'
        }
    },

    situacao: {
        type: String,
        enum: {
            values: Object.values(SITUACAO_CREDITO),
            message: 'Situação do crédito inválida.'
        },
        default: SITUACAO_CREDITO.SOLICITADO,
        required: true
    }
}, {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
    collection: 'contratos_credito'
});

module.exports = mongoose.models.ContratoCredito
    || mongoose.model('ContratoCredito', contratoSchema);
