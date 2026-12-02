const {
  calcularSubtotal,
  calcularDesconto,
  calcularFrete,
  validarPedido
} = require('../../src/logic');

describe('Testes Unitários - Regras de Negócio da Cafeteria', () => {
  test('CT-01: deve calcular a soma correta do subtotal de múltiplos itens', () => {
    const itens = [
      { id: 'cafe', nome: 'Café Expresso', preco: 8.0, quantidade: 2 },
      { id: 'cappuccino', nome: 'Cappuccino Cremoso', preco: 14.0, quantidade: 1 }
    ];

    expect(calcularSubtotal(itens)).toBe(30.0);
    expect(calcularSubtotal([])).toBe(0);
  });

  test('CT-02: deve aplicar 10% de desconto com cupom CAFE10 quando subtotal >= 30', () => {
    const resultado = calcularDesconto(30.0, ' cafe10 ');

    expect(resultado.valido).toBe(true);
    expect(resultado.valor).toBe(3.0);
  });

  test('CT-03: deve rejeitar cupom quando subtotal < 30 ou código for inexistente', () => {
    const abaixoMinimo = calcularDesconto(18.0, 'CAFE10');
    expect(abaixoMinimo.valido).toBe(false);
    expect(abaixoMinimo.valor).toBe(0);

    const cupomInvalido = calcularDesconto(50.0, 'PROMO50');
    expect(cupomInvalido.valido).toBe(false);
    expect(cupomInvalido.valor).toBe(0);
  });

  test('CT-04: deve cobrar R$ 6,00 de frete abaixo de R$ 40,00 e grátis a partir de R$ 40,00', () => {
    expect(calcularFrete(27.0)).toBe(6.0);
    expect(calcularFrete(40.0)).toBe(0);
    expect(calcularFrete(42.0)).toBe(0);
    expect(calcularFrete(0)).toBe(0);
  });

  test('deve validar obrigatoriedade de itens e tamanho mínimo do nome no pedido', () => {
    expect(validarPedido([], 'João').valido).toBe(false);
    expect(validarPedido([{ id: 'cafe', quantidade: 1 }], 'Jo').valido).toBe(false);
    expect(validarPedido([{ id: 'cafe', quantidade: 1 }], 'João Vitor').valido).toBe(true);
  });
});