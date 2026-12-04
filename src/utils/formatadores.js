const { ROTULOS } = require('./constantes');

function moeda(valor) {
    const numero = Number(valor);
    return (Number.isFinite(numero) ? numero : 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function data(valor) {
    if (!valor) {
        return '—';
    }
    const d = new Date(valor);
    return Number.isNaN(d.getTime())
        ? '—'
        : d.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function dataHora(valor) {
    if (!valor) {
        return '—';
    }
    const d = new Date(valor);
    return Number.isNaN(d.getTime())
        ? '—'
        : d.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

function dataInput(valor) {
    if (!valor) {
        return '';
    }
    const d = new Date(valor);
    return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

function cpf(valor) {
    const d = String(valor ?? '').replace(/\D/g, '');
    return d.length === 11
        ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
        : (valor || '');
}

function cnpj(valor) {
    const d = String(valor ?? '').replace(/\D/g, '');
    return d.length === 14
        ? d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
        : (valor || '');
}

function rotulo(grupo, chave) {
    return (ROTULOS[grupo] && ROTULOS[grupo][chave]) || chave || '—';
}

function classeStatus(status) {
    return `status status-${String(status || '').toLowerCase().replace(/_/g, '-')}`;
}

module.exports = {
    moeda,
    data,
    dataHora,
    dataInput,
    cpf,
    cnpj,
    rotulo,
    classeStatus
};
