// Navegação de Abas
function switchTab(tabId) {
  document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
  
  document.getElementById(`view-${tabId}`).classList.add('active');
  event.currentTarget.classList.add('active');
  
  if(tabId === 'financas') renderFinancas();
  if(tabId === 'habitos') renderHabitos();
  if(tabId === 'diario') renderDiario();
  if(tabId === 'painel') renderPainel();
}

// Lógica de Finanças
document.getElementById('form-financas').addEventListener('submit', async (e) => {
  e.preventDefault();
  const transacao = {
    date: new Date().toISOString(),
    amount: parseFloat(document.getElementById('valor').value),
    type: document.getElementById('tipo').value,
    category: document.getElementById('categoria').value
  };
  await DB.add('transactions', transacao);
  e.target.reset();
  renderFinancas();
});

async function renderFinancas() {
  const transacoes = await DB.getAll('transactions');
  let html = '';
  let saldo = 0;
  transacoes.reverse().forEach(t => {
    saldo += t.type === 'receita' ? t.amount : -t.amount;
    const cor = t.type === 'receita' ? '#10b981' : '#ef4444';
    html += `<div class="card" style="border-left-color: ${cor}">
      <strong>${t.category}</strong>: R$ ${t.amount.toFixed(2)} (${t.type})
    </div>`;
  });
  document.getElementById('lista-financas').innerHTML = `<h3 style="margin-bottom:10px;">Saldo: R$ ${saldo.toFixed(2)}</h3>` + html;
}

// Lógica de Hábitos
document.getElementById('form-habitos').addEventListener('submit', async (e) => {
  e.preventDefault();
  await DB.add('habitos', { name: document.getElementById('nome-habito').value, createdAt: new Date().toISOString() });
  e.target.reset();
  renderHabitos();
});

async function renderHabitos() {
  const habitos = await DB.getAll('habitos');
  let html = '';
  habitos.forEach(h => {
    html += `<div class="card" style="border-left-color: #a855f7"><strong>${h.name}</strong></div>`;
  });
  document.getElementById('lista-habitos').innerHTML = html;
}

// Lógica de Diário
document.getElementById('form-diario').addEventListener('submit', async (e) => {
  e.preventDefault();
  const hoje = new Date().toISOString().split('T')[0];
  const registro = {
    date: hoje,
    sono: parseInt(document.getElementById('sono').value),
    estresse: parseInt(document.getElementById('estresse').value),
    notas: document.getElementById('desabafo').value
  };
  await DB.add('journal', registro);
  e.target.reset();
  renderDiario();
});

async function renderDiario() {
  const registros = await DB.getAll('journal');
  let html = '';
  registros.reverse().forEach(r => {
    html += `<div class="card" style="border-left-color: #f59e0b">
      <small>${r.date}</small><br>
      <strong>Sono:</strong> ${r.sono}/5 | <strong>Estresse:</strong> ${r.estresse}/5<br>
      <p style="margin-top:8px; font-style:italic;">"${r.notas}"</p>
    </div>`;
  });
  document.getElementById('lista-diario').innerHTML = html;
}

// Lógica do Painel de Correlações
async function renderPainel() {
  const registros = await DB.getAll('journal');
  const transacoes = await DB.getAll('transactions');
  
  if (registros.length === 0) return;
  
  let totalEstresse = 0;
  registros.forEach(r => totalEstresse += r.estresse);
  const mediaEstresse = (totalEstresse / registros.length).toFixed(1);
  
  const totalDespesas = transacoes.filter(t => t.type === 'despesa').reduce((acc, t) => acc + t.amount, 0);

  document.getElementById('metricas-resumo').innerHTML = `
    <div class="card" style="border-left-color: #3b82f6; margin-top:15px;">
      <p>Média de Estresse: <strong>${mediaEstresse} / 5</strong></p>
      <p>Total Gasto: <strong>R$ ${totalDespesas.toFixed(2)}</strong></p>
      <br>
      <p style="color:#6b7280; font-size: 14px;">* Padrão detectado: Continue registrando diariamente para que o algoritmo identifique gatilhos de estresse relacionados a gastos.</p>
    </div>
  `;
}

// Inicializa a primeira tela
window.onload = renderFinancas;