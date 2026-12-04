const v = require('../../src/utils/validacao');

describe('validações de documentos', () => {
    test('CPF válido e inválido', () => {
        expect(v.cpfValido('529.982.247-25')).toBe(true);
        expect(v.cpfValido('52998224725')).toBe(true);
        expect(v.cpfValido('111.111.111-11')).toBe(false);
        expect(v.cpfValido('529.982.247-24')).toBe(false);
        expect(v.cpfValido('123')).toBe(false);
    });

    test('CNPJ válido e inválido', () => {
        expect(v.cnpjValido('11.222.333/0001-81')).toBe(true);
        expect(v.cnpjValido('11.222.333/0001-80')).toBe(false);
        expect(v.cnpjValido('00000000000000')).toBe(false);
    });

    test('e-mail e placa', () => {
        expect(v.emailValido('a@b.com')).toBe(true);
        expect(v.emailValido('sem-arroba')).toBe(false);
        expect(v.placaValida('ABC-1234')).toBe(true);
        expect(v.placaValida('abc1d23')).toBe(true);
        expect(v.placaValida('AB12')).toBe(false);
    });

    test('datas e números', () => {
        expect(v.parseData('2030-05-10')).toBeInstanceOf(Date);
        expect(v.parseData('10/05/2030')).toBeNull();
        expect(v.parseData('2030-02-31T')).toBeNull();
        expect(v.numeroDecimal('10,5')).toBe(10.5);
        expect(v.numeroDecimal('')).toBeNaN();
    });
});
