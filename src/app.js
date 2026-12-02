const CHAVE_STORAGE = 'carrinho_cafeteria';

function obterLogic() {
  if (typeof require !== 'undefined') {
    return require('./logic');
  }
  return window.CafeteriaLogic;
}

function initApp() {
  const logic = obterLogic();
  let carrinho = carregarCarrinho();
  let cupomAtivo = '';

  const listaCarrinhoEl = document.querySelector('[data-testid="lista-carrinho"]');
  const textoVazioEl = document.querySelector('[data-testid="carrinho-vazio"]');
  const subtotalEl = document.querySelector('[data-testid="valor-subtotal"]');
  const descontoEl = document.querySelector('[data-testid="valor-desconto"]');
  const freteEl = document.querySelector('[data-testid="valor-frete"]');
  const totalEl = document.querySelector('[data-testid="valor-total"]');
  const inputCupomEl = document.querySelector('[data-testid="input-cupom"]');
  const btnAplicarCupomEl = document.querySelector('[data-testid="btn-aplicar-cupom"]');
  const msgCupomEl = document.querySelector('[data-testid="msg-cupom"]');
  const inputNomeEl = document.querySelector('[data-testid="input-nome"]');
  const formCheckoutEl = document.getElementById('form-checkout');
  const msgCheckoutEl = document.querySelector('[data-testid="msg-checkout"]');
  const btnLimparEl = document.querySelector('[data-testid="limpar-carrinho"]');

  function carregarCarrinho() {
    try {
      const salvo = localStorage.getItem(CHAVE_STORAGE);
      return salvo ? JSON.parse(salvo) : [];
    } catch {
      return [];
    }
  }

  function salvarCarrinho() {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(carrinho));
  }

  function adicionarItem(idProduto) {
    const produto = logic.CATALOGO[idProduto];
    if (!produto) return;

    const existente = carrinho.find((item) => item.id === idProduto);
    if (existente) {
      existente.quantidade += 1;
    } else {
      carrinho.push({
        id: produto.id,
        nome: produto.nome,
        preco: produto.preco,
        quantidade: 1
      });
    }

    salvarCarrinho();
    atualizarInterface();
  }

  function removerItem(idProduto) {
    carrinho = carrinho.filter((item) => item.id !== idProduto);
    salvarCarrinho();
    atualizarInterface();
  }

  function atualizarInterface() {
    listaCarrinhoEl.innerHTML = '';

    if (carrinho.length === 0) {
      textoVazioEl.style.display = 'block';
    } else {
      textoVazioEl.style.display = 'none';
      carrinho.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'item-carrinho';

        const textoSpan = document.createElement('span');
        textoSpan.textContent = `${item.quantidade}x ${item.nome} (${logic.formatarMoeda(item.preco * item.quantidade)})`;

        const btnRemover = document.createElement('button');
        btnRemover.type = 'button';
        btnRemover.className = 'btn btn-remover';
        btnRemover.textContent = 'Remover';
        btnRemover.setAttribute('data-testid', `remove-${item.id}`);
        btnRemover.addEventListener('click', () => removerItem(item.id));

        li.appendChild(textoSpan);
        li.appendChild(btnRemover);
        listaCarrinhoEl.appendChild(li);
      });
    }

    const subtotal = logic.calcularSubtotal(carrinho);
    let valorDesconto = 0;

    if (cupomAtivo) {
      const resCupom = logic.calcularDesconto(subtotal, cupomAtivo);
      if (resCupom.valido) {
        valorDesconto = resCupom.valor;
        msgCupomEl.textContent = resCupom.mensagem;
        msgCupomEl.className = 'feedback sucesso';
      } else {
        valorDesconto = 0;
        msgCupomEl.textContent = resCupom.mensagem;
        msgCupomEl.className = 'feedback erro';
      }
    }

    const valorLiquido = Number((subtotal - valorDesconto).toFixed(2));
    const frete = logic.calcularFrete(valorLiquido);
    const totalFinal = Number((valorLiquido + frete).toFixed(2));

    subtotalEl.textContent = logic.formatarMoeda(subtotal);
    descontoEl.textContent = logic.formatarMoeda(valorDesconto);

    if (subtotal === 0) {
      freteEl.textContent = 'R$ 0,00';
    } else if (frete === 0) {
      freteEl.textContent = 'Grátis';
    } else {
      freteEl.textContent = logic.formatarMoeda(frete);
    }

    totalEl.textContent = logic.formatarMoeda(totalFinal);
  }

  document.querySelectorAll('[data-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      msgCheckoutEl.textContent = '';
      msgCheckoutEl.className = 'feedback-checkout';
      adicionarItem(btn.getAttribute('data-id'));
    });
  });

  btnAplicarCupomEl.addEventListener('click', () => {
    cupomAtivo = inputCupomEl.value;
    const subtotal = logic.calcularSubtotal(carrinho);
    const resultado = logic.calcularDesconto(subtotal, cupomAtivo);

    msgCupomEl.textContent = resultado.mensagem;
    msgCupomEl.className = resultado.valido ? 'feedback sucesso' : 'feedback erro';
    atualizarInterface();
  });

  btnLimparEl.addEventListener('click', () => {
    carrinho = [];
    cupomAtivo = '';
    inputCupomEl.value = '';
    msgCupomEl.textContent = '';
    msgCupomEl.className = 'feedback';
    msgCheckoutEl.textContent = '';
    msgCheckoutEl.className = 'feedback-checkout';
    salvarCarrinho();
    atualizarInterface();
  });

  formCheckoutEl.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const nomeCliente = inputNomeEl.value;
    const validacao = logic.validarPedido(carrinho, nomeCliente);

    if (!validacao.valido) {
      msgCheckoutEl.textContent = validacao.erro;
      msgCheckoutEl.className = 'feedback-checkout erro';
      return;
    }

    const descontoTexto = descontoEl.textContent;
    const freteTexto = freteEl.textContent;
    const totalTexto = totalEl.textContent;

    msgCheckoutEl.textContent = `Pedido confirmado para ${nomeCliente.trim()}! Desconto: ${descontoTexto} | Frete: ${freteTexto} | Total pago: ${totalTexto}.`;
    msgCheckoutEl.className = 'feedback-checkout sucesso';

    carrinho = [];
    cupomAtivo = '';
    inputCupomEl.value = '';
    inputNomeEl.value = '';
    msgCupomEl.textContent = '';
    msgCupomEl.className = 'feedback';
    salvarCarrinho();
    atualizarInterface();
  });

  atualizarInterface();
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('[data-testid="lista-carrinho"]')) {
      initApp();
    }
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { initApp };
}