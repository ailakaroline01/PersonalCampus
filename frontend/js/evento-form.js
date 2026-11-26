/// Formulário de evento (criar, editar e excluir).
// Usado pela tela de Eventos e pelo Calendário.
//   evento:      o evento a editar (omitir para criar um novo)
//   data:        data inicial de um evento novo, no formato AAAA-MM-DD
//   disciplinas: lista para o campo de disciplina
//   aoSalvar:    função chamada depois de salvar ou excluir
const LIMITE_DESCRICAO = 200; // máximo de caracteres da descrição

function abrirFormEvento({ evento, data, disciplinas, aoSalvar }) {
  const modal = document.getElementById('modal');
  const id = evento ? evento.id : null;
  const e = evento || {
    titulo: '', categoria: 'Prova', disciplina_id: null,
    data: data || hoje(), hora: '', descricao: '',
  };

  modal.innerHTML = `
    <div class="ov"><form class="mo" id="form-evento">
      <h3>${id ? 'Editar' : 'Novo'} evento</h3>
      <label>Título<input name="titulo" value="${esc(e.titulo)}" required></label>
      <label>Categoria
        <select name="categoria">
          ${CATEGORIAS.map((c) => `<option${c === e.categoria ? ' selected' : ''}>${c}</option>`).join('')}
        </select>
      </label>
      <label>Disciplina (opcional)
        <select name="disciplina_id">
          <option value="">Nenhuma</option>
          ${disciplinas.map((d) => `<option value="${d.id}"${d.id === e.disciplina_id ? ' selected' : ''}>${esc(d.nome)}</option>`).join('')}
        </select>
      </label>
      <label>Data<input name="data" type="date" value="${esc(e.data)}" required></label>
      <label>Horário<input name="hora" type="time" value="${esc(e.hora)}"></label>
      <label>Descrição<textarea name="descricao" rows="3" maxlength="${LIMITE_DESCRICAO}">${esc(e.descricao)}</textarea></label>
      <small class="cont-desc" id="cont-desc"></small>
      <p class="err" id="erro-form"></p>
      <div class="acts">
        ${id ? '<button type="button" class="btn rd" id="btn-excluir">Excluir</button>' : ''}
        <button type="button" class="btn gh" id="btn-cancelar">Cancelar</button>
        <button class="btn">Salvar</button>
      </div>
    </form></div>`;

  const fechar = () => { modal.innerHTML = ''; };
  const mostrarErro = (erro) => { document.getElementById('erro-form').textContent = erro.message; };

  document.getElementById('btn-cancelar').onclick = fechar;

  // contador de caracteres da descrição
  const campoDesc = document.querySelector('#form-evento [name="descricao"]');
  const contador = document.getElementById('cont-desc');
  const atualizarContador = () => {
    contador.textContent = `${campoDesc.value.length}/${LIMITE_DESCRICAO}`;
  };
  campoDesc.addEventListener('input', atualizarContador);
  atualizarContador();

  if (id) {
    document.getElementById('btn-excluir').onclick = async () => {
      if (!confirm('Excluir este evento?')) return;
      try {
        await api.delete(`/eventos/${id}`);
        fechar();
        aoSalvar();
      } catch (erro) {
        mostrarErro(erro);
      }
    };
  }

  document.getElementById('form-evento').onsubmit = async (ev) => {
    ev.preventDefault();
    const dados = Object.fromEntries(new FormData(ev.target));
    dados.descricao = (dados.descricao || '').trim();
    if (dados.descricao.length > LIMITE_DESCRICAO) {
      mostrarErro({ message: `A descrição pode ter no máximo ${LIMITE_DESCRICAO} caracteres.` });
      return;
    }
    try {
      if (id) await api.put(`/eventos/${id}`, dados);
      else await api.post('/eventos', dados);
      fechar();
      aoSalvar();
    } catch (erro) {
      mostrarErro(erro);
    }
  };
}