exigirLogin();

const conteudo = document.getElementById('conteudo');
const modal = document.getElementById('modal');
let disciplinas = [];

montarLayout('disciplinas');
carregar();

async function carregar() {
  try {
    disciplinas = await api.get('/disciplinas');
    render();
  } catch (erro) {
    conteudo.innerHTML = `<div class="card"><p class="err">Não foi possível carregar: ${esc(erro.message)}</p></div>`;
  }
}

function render() {
  conteudo.innerHTML = `
    <div class="hd">
      <div><h1>Minhas Disciplinas</h1><p class="sub">Disciplinas cursadas no semestre.</p></div>
      <button class="btn" id="btn-nova">+ Nova disciplina</button>
    </div>
    ${disciplinas.length
      ? `<div class="g3">${disciplinas.map(cartao).join('')}</div>`
      : '<div class="card vazio"><p class="mu">Nenhuma disciplina cadastrada ainda.</p><button class="btn" id="btn-nova-vazio">Cadastrar primeira disciplina</button></div>'}`;

  document.getElementById('btn-nova').onclick = () => abrirForm();
  const btnVazio = document.getElementById('btn-nova-vazio');
  if (btnVazio) btnVazio.onclick = () => abrirForm();
  conteudo.querySelectorAll('.dc').forEach((el) => {
    el.onclick = () => abrirForm(Number(el.dataset.id));
  });
}

function cartao(d) {
  return `<div class="dc" style="--c:${esc(d.cor)}" data-id="${d.id}">
    <b>${esc(d.nome)}</b>
    <span class="mu">${esc(d.professor || 'Professor não informado')}</span>
  </div>`;
}

function abrirForm(id) {
  const d = disciplinas.find((x) => x.id === id) || { nome: '', professor: '', cor: '#B488FD' };

  modal.innerHTML = `
    <div class="ov"><form class="mo" id="form-disc">
      <h3>${id ? 'Editar' : 'Nova'} disciplina</h3>
      <label>Nome da disciplina<input name="nome" value="${esc(d.nome)}" required></label>
      <label>Professor<input name="professor" value="${esc(d.professor)}"></label>
      <label>Cor de identificação<input name="cor" type="color" value="${esc((d.cor || '').slice(0, 7))}"></label>
      <p class="err" id="erro-form"></p>
      <div class="acts">
        ${id ? '<button type="button" class="btn rd" id="btn-excluir">Excluir</button>' : ''}
        <button type="button" class="btn gh" id="btn-cancelar">Cancelar</button>
        <button class="btn">Salvar</button>
      </div>
    </form></div>`;

  document.getElementById('btn-cancelar').onclick = fechar;
  if (id) document.getElementById('btn-excluir').onclick = () => excluir(id);

  document.getElementById('form-disc').onsubmit = async (e) => {
    e.preventDefault();
    const dados = Object.fromEntries(new FormData(e.target));
    try {
      if (id) await api.put(`/disciplinas/${id}`, dados);
      else await api.post('/disciplinas', dados);
      fechar();
      carregar();
    } catch (erro) {
      document.getElementById('erro-form').textContent = erro.message;
    }
  };
}

async function excluir(id) {
  if (!confirm('Excluir esta disciplina? Os horários dela também serão apagados.')) return;
  try {
    await api.delete(`/disciplinas/${id}`);
    fechar();
    carregar();
  } catch (erro) {
    document.getElementById('erro-form').textContent = erro.message;
  }
}

function fechar() {
  modal.innerHTML = '';
}