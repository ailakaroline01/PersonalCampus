exigirLogin();

const conteudo = document.getElementById('conteudo');
const modal = document.getElementById('modal');

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const DIAS_GRADE = [1, 2, 3, 4, 5, 6]; // segunda a sábado
let horarios = [];
let disciplinas = [];
let diaAtual = new Date().getDay();

montarLayout('horarios');
carregar();

setInterval(verificarDia, 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) verificarDia();
});

function verificarDia() {
  const dia = new Date().getDay();
  if (dia === diaAtual) return;
  diaAtual = dia;
  marcarHoje();
}

function marcarHoje() {
  conteudo.querySelectorAll('.wk > [data-dia]').forEach((el) => {
    const ehHoje = Number(el.dataset.dia) === diaAtual;
    el.classList.toggle('hoje', ehHoje);
    const tag = el.querySelector('.tag-hoje');
    if (ehHoje && !tag) el.querySelector('h3').insertAdjacentHTML('beforeend', '<span class="tag-hoje">Hoje</span>');
    if (!ehHoje && tag) tag.remove();
  });
}

async function carregar() {
  try {
    // os dois pedidos acontecem ao mesmo tempo
    [horarios, disciplinas] = await Promise.all([
      api.get('/horarios'),
      api.get('/disciplinas'),
    ]);
    render();
  } catch (erro) {
    conteudo.innerHTML = `<div class="card"><p class="err">Não foi possível carregar: ${esc(erro.message)}</p></div>`;
  }
}

const hora = (t) => (t || '').slice(0, 5); // "08:00:00" vira "08:00"

function render() {
  conteudo.innerHTML = `
    <div class="hd">
      <div><h1>Horários</h1><p class="sub">Sua grade semanal de aulas.</p></div>
      <button class="btn" id="btn-novo">+ Novo horário</button>
    </div>
    <div class="card"><div class="wk">${DIAS_GRADE.map(coluna).join('')}</div></div>`;

  marcarHoje();
  const grade = conteudo.querySelector('.wk');
  const colunaHoje = grade.querySelector('.hoje');
  if (colunaHoje && grade.scrollWidth > grade.clientWidth) {
    grade.scrollLeft = colunaHoje.getBoundingClientRect().left - grade.getBoundingClientRect().left;
  }
  document.getElementById('btn-novo').onclick = () => abrirForm();
  conteudo.querySelectorAll('.cl').forEach((el) => {
    el.onclick = () => abrirForm(Number(el.dataset.id));
  });
}

function coluna(dia) {
  const aulas = horarios.filter((h) => h.dia_semana === dia);
  return `<div data-dia="${dia}"><h3>${DIAS[dia]}</h3>${aulas.map(bloco).join('') || '<span class="mu">—</span>'}</div>`;
}

function bloco(h) {
  return `<div class="cl" style="--c:${esc(h.disciplina_cor)}" data-id="${h.id}">
    <b>${esc(h.disciplina_nome)}</b>
    ${hora(h.hora_inicio)} – ${hora(h.hora_fim)}${h.sala ? '<br>' + esc(h.sala) : ''}
  </div>`;
}

function abrirForm(id) {
  if (!disciplinas.length) {
    alert('Cadastre uma disciplina antes de criar horários.');
    location.href = '/pages/disciplinas.html';
    return;
  }

  const h = horarios.find((x) => x.id === id)
    || { disciplina_id: disciplinas[0].id, dia_semana: 1, hora_inicio: '', hora_fim: '', sala: '' };

  modal.innerHTML = `
    <div class="ov"><form class="mo" id="form-horario">
      <h3>${id ? 'Editar' : 'Novo'} horário de aula</h3>
      <label>Disciplina
        <select name="disciplina_id">
          ${disciplinas.map((d) => `<option value="${d.id}"${d.id === h.disciplina_id ? ' selected' : ''}>${esc(d.nome)}</option>`).join('')}
        </select>
      </label>
      <label>Dia da semana
        <select name="dia_semana">
          ${DIAS_GRADE.map((i) => `<option value="${i}"${i === h.dia_semana ? ' selected' : ''}>${DIAS[i]}</option>`).join('')}
        </select>
      </label>
      <label>Início<input name="hora_inicio" type="time" value="${hora(h.hora_inicio)}" required></label>
      <label>Término<input name="hora_fim" type="time" value="${hora(h.hora_fim)}" required></label>
      <label>Sala / local<input name="sala" value="${esc(h.sala)}"></label>
      <p class="err" id="erro-form"></p>
      <div class="acts">
        ${id ? '<button type="button" class="btn rd" id="btn-excluir">Excluir</button>' : ''}
        <button type="button" class="btn gh" id="btn-cancelar">Cancelar</button>
        <button class="btn">Salvar</button>
      </div>
    </form></div>`;

  document.getElementById('btn-cancelar').onclick = fechar;
  if (id) document.getElementById('btn-excluir').onclick = () => excluir(id);

  document.getElementById('form-horario').onsubmit = async (e) => {
    e.preventDefault();
    const dados = Object.fromEntries(new FormData(e.target));
    try {
      if (id) await api.put(`/horarios/${id}`, dados);
      else await api.post('/horarios', dados);
      fechar();
      carregar();
    } catch (erro) {
      document.getElementById('erro-form').textContent = erro.message;
    }
  };
}

async function excluir(id) {
  if (!confirm('Excluir este horário?')) return;
  try {
    await api.delete(`/horarios/${id}`);
    fechar();
    carregar();
  } catch (erro) {
    document.getElementById('erro-form').textContent = erro.message;
  }
}

function fechar() {
  modal.innerHTML = '';
}