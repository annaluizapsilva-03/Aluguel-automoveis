const r = require('../../src/utils/regrasPedido');
const { STATUS_PEDIDO: S } = require('../../src/utils/constantes');

describe('ciclo de vida do pedido', () => {
    test('pedido em análise pode ser editado, cancelado e avaliado', () => {
        expect(r.podeEditar(S.EM_ANALISE)).toBe(true);
        expect(r.podeCancelar(S.EM_ANALISE)).toBe(true);
        expect(r.podeAvaliar(S.EM_ANALISE)).toBe(true);
    });

    test('RN03: pedido cancelado não pode ser aprovado nem executado', () => {
        expect(r.podeTransitar(S.CANCELADO, S.APROVADO)).toBe(false);
        expect(r.podeAvaliar(S.CANCELADO)).toBe(false);
        expect(r.podeExecutar(S.CANCELADO)).toBe(false);
        expect(r.aceitaContrato(S.CANCELADO)).toBe(false);
    });

    test('somente pedido aprovado entra em execução', () => {
        expect(r.podeExecutar(S.APROVADO)).toBe(true);
        expect(r.podeExecutar(S.EM_ANALISE)).toBe(false);
        expect(r.podeExecutar(S.REPROVADO)).toBe(false);
    });

    test('pedido em execução ou reprovado é final', () => {
        expect(r.podeCancelar(S.CONTRATO_EM_EXECUCAO)).toBe(false);
        expect(r.podeCancelar(S.REPROVADO)).toBe(false);
        expect(r.podeEditar(S.APROVADO)).toBe(false);
    });

    test('períodos e diárias', () => {
        expect(r.periodosSeSobrepoem('2030-01-01', '2030-01-10', '2030-01-10', '2030-01-12')).toBe(true);
        expect(r.periodosSeSobrepoem('2030-01-01', '2030-01-09', '2030-01-10', '2030-01-12')).toBe(false);
        expect(r.quantidadeDiarias('2030-01-10T12:00:00Z', '2030-01-10T12:00:00Z')).toBe(1);
        expect(r.quantidadeDiarias('2030-01-10T12:00:00Z', '2030-01-12T12:00:00Z')).toBe(3);
    });
});
