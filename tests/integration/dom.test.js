/**
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');
const { initApp } = require('../../src/app');

const html = fs.readFileSync(
  path.resolve(__dirname, '../../src/index.html'),
  'utf8'
);

describe('Testes de Integração - DOM e LocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = html;
  });

  test('CT-05: deve adicionar itens ao clicar no catálogo e atualizar valores no DOM', () => {
    initApp();

    const btnCappuccino = document.querySelector('[data-testid="add-cappuccino"]');
    btnCappuccino.click();
    btnCappuccino.click();

    const listaCarrinho = document.querySelector('[data-testid="lista-carrinho"]');
    expect(listaCarrinho.textContent).toContain('2x Cappuccino Cremoso');
    expect(document.querySelector('[data-testid="valor-subtotal"]').textContent).toBe('R$ 28,00');
    expect(document.querySelector('[data-testid="valor-frete"]').textContent).toBe('R$ 6,00');
    expect(document.querySelector('[data-testid="valor-total"]').textContent).toBe('R$ 34,00');
  });

  test('CT-06: deve exibir feedback visual e atualizar desconto para cupom válido e inválido', () => {
    initApp();

    const btnPao = document.querySelector('[data-testid="add-pao"]');
    btnPao.click();
    btnPao.click();
    btnPao.click(); // Subtotal: R$ 30,00

    const inputCupom = document.querySelector('[data-testid="input-cupom"]');
    const btnAplicar = document.querySelector('[data-testid="btn-aplicar-cupom"]');
    const msgCupom = document.querySelector('[data-testid="msg-cupom"]');

    inputCupom.value = 'CAFE10';
    btnAplicar.click();

    expect(msgCupom.className).toContain('sucesso');
    expect(document.querySelector('[data-testid="valor-desconto"]').textContent).toBe('R$ 3,00');

    inputCupom.value = 'INVALIDO';
    btnAplicar.click();

    expect(msgCupom.className).toContain('erro');
    expect(document.querySelector('[data-testid="valor-desconto"]').textContent).toBe('R$ 0,00');
  });

  test('CT-07: deve restaurar itens salvos no localStorage ao inicializar a aplicação', () => {
    const estadoSalvo = [
      { id: 'cafe', nome: 'Café Expresso', preco: 8.0, quantidade: 1 }
    ];
    localStorage.setItem('carrinho_cafeteria', JSON.stringify(estadoSalvo));

    initApp();

    expect(document.querySelector('[data-testid="lista-carrinho"]').textContent).toContain('1x Café Expresso');
    expect(document.querySelector('[data-testid="valor-subtotal"]').textContent).toBe('R$ 8,00');
  });
});