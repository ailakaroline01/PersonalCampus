exigirLogin();

const conteudo = document.getElementById('conteudo');

let eventos = [];
let disciplinas = [];
let filtro = 'Todas';

montarLayout('eventos');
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

function render() {
  // pendentes primeiro; dentro de cada grupo, por data e hora
  const lista = eventos
    .filter((e) => filtro === 'Todas' || e.categoria === filtro)
    .sort((a, b) =>
      (a.concluido - b.concluido) ||
      a.data.localeCompare(b.data) ||
      (a.hora || '').localeCompare(b.hora || ''));

  conteudo.innerHTML = `
    <div class="hd">
      <div><h1>Eventos</h1><p class="sub">Provas, trabalhos, entregas e outros compromissos.</p></div>
      <button class="btn" id="btn-novo">+ Novo evento</button>
    </div>

    <div class="tab">
      ${['Todas', ...CATEGORIAS].map((c) =>
        `<button class="chip${c === filtro ? ' on' : ''}" data-filtro="${c}">${c}</button>`).join('')}
    </div>

    <div class="card">
      ${lista.length ? lista.map(item).join('') : '<p class="mu">Nenhum evento encontrado.</p>'}
    </div>`;

  document.getElementById('btn-novo').onclick = () => abrirFormEvento({ disciplinas, aoSalvar: carregar });

  conteudo.querySelectorAll('[data-filtro]').forEach((el) => {
    el.onclick = () => { filtro = el.dataset.filtro; render(); };
  });

  conteudo.querySelectorAll('[data-concluir]').forEach((el) => {
    el.onclick = () => alternarConcluido(Number(el.dataset.concluir));
  });
  
  conteudo.querySelectorAll('[data-editar]').forEach((el) => {
  el.onclick = () => abrirFormEvento({
    evento: eventos.find((x) => x.id === Number(el.dataset.editar)),
    disciplinas,
    aoSalvar: carregar,
  });
});
}

function item(e) {
  const detalhes = [
    e.categoria,
    formatarData(e.data) + (e.hora ? ' · ' + e.hora : ''),
    e.disciplina_nome,
  ].filter(Boolean).map(esc).join(' · ');

  const descricao = (e.descricao || '').trim();
  const marca = '<svg class="i" viewBox="0 0 24 24"><path d="M5 12l4 4 10-10"/></svg>';

  return `<div class="it">
    <button class="ck${e.concluido ? ' on' : ''}" data-concluir="${e.id}" title="Marcar como concluído">${e.concluido ? marca : ''}</button>
    <span class="dot" style="background:${esc(corDoEvento(e))}"></span>
    <div class="g${e.concluido ? ' dn' : ''}"><b>${esc(e.titulo)}</b><br><small>${detalhes}</small>${descricao ? `<p class="ev-desc" title="${esc(descricao)}">${esc(descricao)}</p>` : ''}</div>
    <button class="btn gh" data-editar="${e.id}">Editar</button>
  </div>`;
}

async function alternarConcluido(id) {
  const e = eventos.find((x) => x.id === id);
  try {
    await api.patch(`/eventos/${id}/concluido`, { concluido: !e.concluido });
    carregar();
  } catch (erro) {
    alert(erro.message);
  }
}