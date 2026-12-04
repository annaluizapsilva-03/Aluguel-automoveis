const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const { PERFIL } = require('../utils/constantes');
const { emailValido, normalizarEmail } = require('../utils/validacao');


const usuarioSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: [true, 'O nome é obrigatório.'],
        trim: true,
        minlength: [3, 'O nome deve ter ao menos 3 caracteres.']
    },

    email: {
        type: String,
        required: [true, 'O e-mail é obrigatório.'],
        unique: true,
        set: normalizarEmail,
        validate: {
            validator: emailValido,
            message: 'Informe um e-mail válido.'
        }
    },

    
    senhaHash: {
        type: String,
        required: true,
        select: false
    }
}, {
    timestamps: { createdAt: 'criadoEm', updatedAt: 'atualizadoEm' },
    discriminatorKey: 'perfil',
    collection: 'usuarios'
});

usuarioSchema.statics.gerarHash = function gerarHash(senha) {
    return bcrypt.hash(String(senha), 10);
};

usuarioSchema.methods.autenticar = function autenticar(senha) {
    if (!this.senhaHash) {
        return Promise.resolve(false);
    }
    return bcrypt.compare(String(senha), this.senhaHash);
};

usuarioSchema.methods.ehCliente = function ehCliente() {
    return this.perfil === PERFIL.CLIENTE;
};

usuarioSchema.methods.ehAgente = function ehAgente() {
    return this.perfil === PERFIL.AGENTE;
};

module.exports = mongoose.models.Usuario || mongoose.model('Usuario', usuarioSchema);
