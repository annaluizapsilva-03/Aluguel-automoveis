// Validações e normalizações reutilizadas por models e services.

function somenteDigitos(valor) {
    return String(valor ?? '').replace(/\D/g, '');
}

function texto(valor) {
    return String(valor ?? '').trim();
}

function cpfValido(valor) {
    const cpf = somenteDigitos(valor);

    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    const digito = (base, pesoInicial) => {
        let soma = 0;
        for (let i = 0; i < base.length; i++) {
            soma += Number(base[i]) * (pesoInicial - i);
        }
        const resto = (soma * 10) % 11;
        return resto === 10 ? 0 : resto;
    };

    const d1 = digito(cpf.slice(0, 9), 10);
    const d2 = digito(cpf.slice(0, 10), 11);

    return d1 === Number(cpf[9]) && d2 === Number(cpf[10]);
}

function cnpjValido(valor) {
    const cnpj = somenteDigitos(valor);

    if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) {
        return false;
    }

    const digito = base => {
        const pesos = base.length === 12
            ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
            : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
        let soma = 0;
        for (let i = 0; i < base.length; i++) {
            soma += Number(base[i]) * pesos[i];
        }
        const resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    };

    const d1 = digito(cnpj.slice(0, 12));
    const d2 = digito(cnpj.slice(0, 13));

    return d1 === Number(cnpj[12]) && d2 === Number(cnpj[13]);
}

function emailValido(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto(valor));
}

function normalizarEmail(valor) {
    return texto(valor).toLowerCase();
}

function placaValida(valor) {
    // Padrão antigo (ABC1234) e Mercosul (ABC1D23).
    return /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(normalizarPlaca(valor));
}

function normalizarPlaca(valor) {
    return String(valor ?? '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

// Converte "yyyy-mm-dd" (campo date do HTML) para Date em UTC ao meio-dia,
// evitando que o fuso horário desloque o dia exibido.
function parseData(valor) {
    const s = texto(valor);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) {
        return null;
    }

    const data = new Date(`${s}T12:00:00.000Z`);

    return Number.isNaN(data.getTime()) ? null : data;
}

function hojeUTC() {
    const agora = new Date();
    return new Date(Date.UTC(
        agora.getUTCFullYear(),
        agora.getUTCMonth(),
        agora.getUTCDate(),
        12, 0, 0, 0
    ));
}

function numeroDecimal(valor) {
    const s = texto(valor).replace(',', '.');
    if (s === '') {
        return NaN;
    }
    return Number(s);
}

module.exports = {
    somenteDigitos,
    texto,
    cpfValido,
    cnpjValido,
    emailValido,
    normalizarEmail,
    placaValida,
    normalizarPlaca,
    parseData,
    hojeUTC,
    numeroDecimal
};
