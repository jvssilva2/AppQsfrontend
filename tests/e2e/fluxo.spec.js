const { test, expect } = require('@playwright/test');

test.describe('Testes E2E - Fluxos Principais da Cafeteria', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('CT-08: deve concluir pedido completo com cupom CAFE10 e frete grátis', async ({ page }) => {
    const btnCappuccino = page.getByTestId('add-cappuccino');

    for (let i = 0; i < 4; i++) {
      await btnCappuccino.click();
    }

    await expect(page.getByTestId('valor-subtotal')).toHaveText('R$ 56,00');

    await page.getByTestId('input-cupom').fill('CAFE10');
    await page.getByTestId('btn-aplicar-cupom').click();

    await expect(page.getByTestId('valor-desconto')).toHaveText('R$ 5,60');
    await expect(page.getByTestId('valor-frete')).toHaveText('Grátis');
    await expect(page.getByTestId('valor-total')).toHaveText('R$ 50,40');

    await page.getByTestId('input-nome').fill('João Vitor');
    await page.getByTestId('btn-finalizar').click();

    const msgCheckout = page.getByTestId('msg-checkout');
    await expect(msgCheckout).toBeVisible();
    await expect(msgCheckout).toContainText('Pedido confirmado para João Vitor!');
    await expect(msgCheckout).toContainText('Total pago: R$ 50,40');
  });

  test('CT-09: deve bloquear finalização com carrinho vazio ou nome inválido', async ({ page }) => {
    await page.getByTestId('btn-finalizar').click();
    await expect(page.getByTestId('msg-checkout')).toContainText(
      'Adicione pelo menos 1 item ao carrinho'
    );

    await page.getByTestId('add-cafe').click();
    await page.getByTestId('input-nome').fill('Jo');
    await page.getByTestId('btn-finalizar').click();

    await expect(page.getByTestId('msg-checkout')).toContainText(
      'pelo menos 3 caracteres'
    );
  });
});