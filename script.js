document.addEventListener('DOMContentLoaded', () => {
  // Limpa os dados do localStorage toda vez que a página for recarregada
  localStorage.removeItem('pedidosPizzaria');
  localStorage.removeItem('ultimoID');

  // Referências aos elementos
  const sabor1Select = document.getElementById('saborPizza1');
  const sabor2Select = document.getElementById('saborPizza2');
  const valorPagoInput = document.getElementById('valorPago');
  const bebidaSelect = document.getElementById('bebida');
  const tempoMedioSpan = document.getElementById('tempoMedio'); // Adiciona referência para mostrar o tempo médio

  // Função para calcular o valor total da pizza e da bebida
  function calcularPrecoTotal() {
    const preco1 = parseFloat(sabor1Select.selectedOptions[0]?.getAttribute('data-preco')) || 0;
    const preco2 = parseFloat(sabor2Select.selectedOptions[0]?.getAttribute('data-preco')) || 0;
    const precoBebida = parseFloat(bebidaSelect.selectedOptions[0]?.getAttribute('data-preco')) || 0;

    let total = (preco1 + preco2) / 2 + precoBebida;

    valorPagoInput.value = total > 0 ? total.toFixed(2) : '';
  }

  sabor1Select.addEventListener('change', calcularPrecoTotal);
  sabor2Select.addEventListener('change', calcularPrecoTotal);
  bebidaSelect.addEventListener('change', calcularPrecoTotal);

  // Função para carregar pedidos (não vai carregar nada após limpar o localStorage)
  carregarPedidos();
});

let pedidos = [];
let total = 0;
let ultimoID = 0;

// Função para atualizar a interface do cliente e cozinha
function atualizarInterface() {
  const cozinha = document.getElementById('pedidosCozinha');
  const caixa = document.getElementById('pedidosCaixa');
  const totalSpan = document.getElementById('totalRecebido');
  const tempoMedioSpan = document.getElementById('tempoMedio'); // Referência para o tempo médio

  cozinha.innerHTML = '';
  caixa.innerHTML = '';
  total = 0;

  let totalTempo = 0;

  pedidos.forEach((pedido, index) => {
    const texto = `#${pedido.id} - ${pedido.horario} - ${pedido.nomeCliente} - ${pedido.sabor1} / ${pedido.sabor2} - R$ ${pedido.valor.toFixed(2)}`;

    // Calcular o tempo de preparo do pedido (em minutos)
    const tempoPedido = (new Date() - pedido.horarioCriacao) / 1000 / 60; // tempo em minutos

    totalTempo += tempoPedido;

    const itemCozinha = document.createElement('li');
    itemCozinha.textContent = texto;
    const btnRemoverCozinha = document.createElement('button');
    btnRemoverCozinha.textContent = '🗑️';
    btnRemoverCozinha.onclick = () => removerPedido(index);
    itemCozinha.appendChild(btnRemoverCozinha);
    cozinha.appendChild(itemCozinha);

    const itemCaixa = document.createElement('li');
    itemCaixa.textContent = texto;
    const btnRemoverCaixa = document.createElement('button');
    btnRemoverCaixa.textContent = '🗑️';
    btnRemoverCaixa.onclick = () => removerPedido(index);
    itemCaixa.appendChild(btnRemoverCaixa);
    caixa.appendChild(itemCaixa);

    total += pedido.valor;
  });

  // Calcular o tempo médio de preparo
  const tempoMedio = pedidos.length > 0 ? totalTempo / pedidos.length : 0;
  tempoMedioSpan.textContent = tempoMedio.toFixed(2); // Exibe o tempo médio

  totalSpan.textContent = total.toFixed(2);
  salvarPedidos();
}

// Função para salvar os pedidos no localStorage
function salvarPedidos() {
  localStorage.setItem('pedidosPizzaria', JSON.stringify(pedidos));
  localStorage.setItem('ultimoID', ultimoID.toString());
}

// Função para carregar os pedidos do localStorage
function carregarPedidos() {
  pedidos = [];
  ultimoID = 0;
  atualizarInterface();
}

// Função para remover um pedido
function removerPedido(index) {
  pedidos.splice(index, 1);
  atualizarInterface();
}

// Evento de envio do formulário de pedido
document.getElementById('formPedido').addEventListener('submit', function (e) {
  e.preventDefault();

  const nomeCliente = document.getElementById('nomeCliente').value.trim();
  const sabor1Select = document.getElementById('saborPizza1');
  const sabor2Select = document.getElementById('saborPizza2');
  const bebidaSelect = document.getElementById('bebida');
  const valor = parseFloat(document.getElementById('valorPago').value);

  const sabor1 = sabor1Select.selectedOptions[0]?.text || '';
  const sabor2 = sabor2Select.selectedOptions[0]?.text || '';
  const bebida = bebidaSelect.selectedOptions[0]?.text || '';

  if (!nomeCliente || !sabor1 || !sabor2 || isNaN(valor) || sabor1 === "Escolha o Sabor" || sabor2 === "Escolha o Sabor") {
    alert('Preencha todos os campos corretamente.');
    return;
  }

  const data = new Date();
  const horario = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  ultimoID++;

  // Exibe a mensagem de confirmação
  const confirmar = confirm(`Você tem certeza que deseja fazer o pedido?
  Cliente: ${nomeCliente}
  Sabor 1: ${sabor1}
  Sabor 2: ${sabor2}
  Bebida: ${bebida}
  Valor: R$ ${valor.toFixed(2)}`);

  if (confirmar) {
    pedidos.push({
      id: ultimoID, 
      nomeCliente, 
      sabor1, 
      sabor2, 
      bebida, 
      valor, 
      horario, 
      horarioCriacao: new Date() // Armazena o horário de criação do pedido
    });
    atualizarInterface();
    this.reset();
    document.getElementById('valorPago').value = '';
  } else {
    alert('Pedido cancelado.');
  }
});

// Eventos para limpar os pedidos da cozinha e do caixa
document.getElementById('limparCozinha').addEventListener('click', () => {
  if (confirm('Deseja remover todos os pedidos da cozinha e do caixa?')) {
    pedidos = [];
    total = 0;
    salvarPedidos();
    atualizarInterface();
  }
});

document.getElementById('limparCaixa').addEventListener('click', () => {
  if (confirm('Deseja remover todos os pedidos da cozinha e do caixa?')) {
    pedidos = [];
    total = 0;
    salvarPedidos();
    atualizarInterface();
  }
});
