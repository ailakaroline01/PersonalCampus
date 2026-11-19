exigirLogin();

const conteudo = document.getElementById('conteudo');

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const agora = new Date();
let ano = agora.getFullYear();
let mes = agora.getMonth(); // 0 = janeiro ... 11 = dezembro
let eventos = [];
let disciplinas = [];

montarLayout('calendario');
carregar();

async function carregar() {
  try {
    [eventos, disciplinas] = await Promise.all([
      api.get('/eventos'),
      api.get('/disciplinas'),
    ]);
    render();
  } catch (erro) {
    conteudo.innerHTML = `<div class="card"><p class="err">Não foi possível carregar: ${esc(erro.message)}</p></div>`;
  }
}

// monta "2026-11-05" a partir de ano, mês (0 a 11) e dia
const dataISO = (a, m, d) =>
  `${a}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

function render() {
  const primeiroDia = new Date(ano, mes, 1).getDay();   // dia da semana do dia 1 (0 = domingo)
  const totalDias = new Date(ano, mes + 1, 0).getDate(); // dia 0 do mês seguinte = último dia deste mês
  const titulo = new Date(ano, mes, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const hojeISO = hoje();

  let celulas = DIAS_SEMANA.map((d) => `<div class="ch">${d}</div>`).join('');
  celulas += '<div class="cd o"></div>'.repeat(primeiroDia); // espaços vazios antes do dia 1
  for (let dia = 1; dia <= totalDias; dia++) {
    celulas += celula(dataISO(ano, mes, dia), dia, hojeISO);
  }

  conteudo.innerHTML = `
    <div class="hd">
      <div><h1>Calendário</h1><p class="sub">Clique em um dia para cadastrar um evento.</p></div>
      <div class="mn">
        <button class="btn gh" id="btn-ant">‹</button>
        <h2>${titulo}</h2>
        <button class="btn gh" id="btn-prox">›</button>
        <button class="btn gh" id="btn-hoje">Hoje</button>
      </div>
    </div>

    <div class="card">
      <div class="cw"><div class="cal">${celulas}</div></div>
      <div class="leg" style="margin-top:14px">
        ${CATEGORIAS.map((c) => `<span><span class="dot" style="background:${COR_CATEGORIA[c]};display:inline-block"></span> ${c}</span>`).join('')}
        <span>Eventos de disciplinas usam a cor da disciplina.</span>
      </div>
    </div>`;

  ligarEventos();
}

function celula(iso, dia, hojeISO) {
  const doDia = eventos.filter((e) => e.data === iso);

  const visiveis = doDia.slice(0, 2).map((e) =>
    `<span class="p2${e.concluido ? ' dn' : ''}" style="--c:${esc(corDoEvento(e))}" data-evento="${e.id}">${esc(e.titulo)}</span>`
  ).join('');
  const mais = doDia.length > 2 ? `<small class="mu">+${doDia.length - 2} mais</small>` : '';

  return `<div class="cd${iso === hojeISO ? ' td' : ''}" data-dia="${iso}"><b>${dia}</b>${visiveis}${mais}</div>`;
}

function ligarEventos() {
  document.getElementById('btn-ant').onclick = () => mudarMes(-1);
  document.getElementById('btn-prox').onclick = () => mudarMes(1);
  document.getElementById('btn-hoje').onclick = () => {
    ano = agora.getFullYear();
    mes = agora.getMonth();
    render();
  };

  // clicar em um dia: novo evento naquela data
  conteudo.querySelectorAll('[data-dia]').forEach((el) => {
    el.onclick = () => abrirFormEvento({ data: el.dataset.dia, disciplinas, aoSalvar: carregar });
  });

  // clicar em um evento: editar
  conteudo.querySelectorAll('[data-evento]').forEach((el) => {
    el.onclick = (ev) => {
      ev.stopPropagation(); // senão o clique também "contaria" para o dia
      abrirFormEvento({
        evento: eventos.find((x) => x.id === Number(el.dataset.evento)),
        disciplinas,
        aoSalvar: carregar,
      });
    };
  });
}

function mudarMes(passo) {
  mes += passo;
  if (mes < 0) { mes = 11; ano--; }
  if (mes > 11) { mes = 0; ano++; }
  render();
}