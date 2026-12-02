const CATALOGO = {
  cafe: { id: 'cafe', nome: 'Café Expresso', preco: 8.0 },
  cappuccino: { id: 'cappuccino', nome: 'Cappuccino Cremoso', preco: 14.0 },
  pao: { id: 'pao', nome: 'Pão de Queijo', preco: 10.0 }
};

function calcularSubtotal(itens) {
  if (!Array.isArray(itens) || itens.length === 0) {
    return 0;
  }

  const soma = itens.reduce((acc, item) => {
    const preco = Number(item.preco) || 0;
    const qtd = Number(item.quantidade) || 0;
    return acc + preco * qtd;
  }, 0);

  return Number(soma.toFixed(2));
}

function calcularDesconto(subtotal, cupom) {
  const codigo = (cupom || '').trim().toUpperCase();

  if (!codigo) {
    return {
      valido: false,
      valor: 0,
      mensagem: 'Informe um código de cupom.'
    };
  }

  if (codigo !== 'CAFE10') {
    return {
      valido: false,
      valor: 0,
      mensagem: 'Cupom inválido. Utilize o código CAFE10.'
    };
  }

  if (subtotal < 30) {
    return {
      valido: false,
      valor: 0,
      mensagem: 'O cupom CAFE10 exige subtotal mínimo de R$ 30,00.'
    };
  }

  const valorDesconto = Number((subtotal * 0.1).toFixed(2));
  return {
    valido: true,
    valor: valorDesconto,
    mensagem: 'Cupom CAFE10 aplicado com sucesso (10% de desconto).'
  };
}

function calcularFrete(valorLiquido) {
  if (valorLiquido <= 0) {
    return 0;
  }
  return valorLiquido < 40 ? 6.0 : 0;
}

function validarPedido(itens, nomeCliente) {
  if (!Array.isArray(itens) || itens.length === 0) {
    return {
      valido: false,
      erro: 'Adicione pelo menos 1 item ao carrinho antes de finalizar.'
    };
  }

  const nomeLimpo = (nomeCliente || '').trim();
  if (nomeLimpo.length < 3) {
    return {
      valido: false,
      erro: 'Informe o nome do cliente com pelo menos 3 caracteres.'
    };
  }

  return { valido: true, erro: '' };
}

function formatarMoeda(valor) {
  return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
}

const CafeteriaLogic = {
  CATALOGO,
  calcularSubtotal,
  calcularDesconto,
  calcularFrete,
  validarPedido,
  formatarMoeda
};

if (typeof window !== 'undefined') {
  window.CafeteriaLogic = CafeteriaLogic;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CafeteriaLogic;
}