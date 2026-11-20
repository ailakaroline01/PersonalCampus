exigirLogin();

const conteudo = document.getElementById('conteudo');
const modal = document.getElementById('modal');
let perfil = null;

montarLayout('perfil');
carregar();

async function carregar() {
  try {
    perfil = await api.get('/perfil');
    render();
  } catch (erro) {
    conteudo.innerHTML = `<div class="card"><p class="err">Não foi possível carregar o perfil: ${esc(erro.message)}</p></div>`;
  }
}

const COL = 'display:flex;flex-direction:column;gap:16px';

function render() {
  const desde = new Date(perfil.criado_em).toLocaleDateString('pt-BR');

  conteudo.innerHTML = `
    <div class="hd">
      <div><h1>Meu perfil</h1><p class="sub">Gerencie seus dados pessoais e a segurança da sua conta.</p></div>
    </div>

    <div class="g2">
      <div style="${COL}">
        <form class="card" id="form-perfil">
          <div class="lbl">Dados pessoais</div>
          <label>Nome<input name="nome" value="${esc(perfil.nome)}" required></label>
          <label>Curso<input name="curso" value="${esc(perfil.curso)}" required></label>
          <label>E-mail<input name="email" type="email" value="${esc(perfil.email)}" required></label>
          <p class="err" id="erro-perfil"></p>
          <div class="acts">
            <span class="mu" id="ok-perfil" style="margin-right:auto"></span>
            <button class="btn">Salvar alterações</button>
          </div>
        </form>

        <form class="card" id="form-senha">
          <div class="lbl">Alterar senha</div>
          <label>Senha atual<input name="senha_atual" type="password" autocomplete="current-password" required></label>
          <label>Nova senha<input name="nova_senha" type="password" minlength="6" placeholder="Mínimo 6 caracteres" autocomplete="new-password" required></label>
          <label>Confirmar nova senha<input name="confirmar" type="password" minlength="6" autocomplete="new-password" required></label>
          <p class="err" id="erro-senha"></p>
          <div class="acts">
            <span class="mu" id="ok-senha" style="margin-right:auto"></span>
            <button class="btn dk">Alterar senha</button>
          </div>
        </form>
      </div>

      <div style="${COL}">
        <div class="card">
          <div class="prof">
            <div class="av big">${icone('user')}</div>
            <div><b>${esc(perfil.nome)}</b><span class="mu">${esc(perfil.email)}</span></div>
          </div>
          <div class="chips">
            <span class="chip">${esc(perfil.curso)}</span>
            <span class="chip">${perfil.total_disciplinas} disciplina${perfil.total_disciplinas === 1 ? '' : 's'}</span>
            <span class="chip">${perfil.total_eventos} evento${perfil.total_eventos === 1 ? '' : 's'}</span>
          </div>
          <p class="mu" style="margin-top:14px">Conta criada em ${desde}</p>
        </div>

        <div class="card warn">
          <div class="lbl">Zona de perigo</div>
          <p class="mu" style="margin-bottom:14px">Excluir sua conta apaga permanentemente seus dados, disciplinas, horários e eventos. Essa ação não pode ser desfeita.</p>
          <button type="button" class="btn rd" id="btn-excluir">Excluir minha conta</button>
        </div>
      </div>
    </div>`;

  document.getElementById('form-perfil').onsubmit = salvarPerfil;
  document.getElementById('form-senha').onsubmit = salvarSenha;
  document.getElementById('btn-excluir').onclick = abrirExclusao;
}

async function salvarPerfil(e) {
  e.preventDefault();
  const erroEl = document.getElementById('erro-perfil');
  const okEl = document.getElementById('ok-perfil');
  erroEl.textContent = '';
  okEl.textContent = '';

  const dados = Object.fromEntries(new FormData(e.target));
  try {
    const atualizado = await api.put('/perfil', dados);
    // mantém o usuário salvo no navegador em dia (id, nome, curso, email)
    salvarSessao(pegarToken(), {
      id: atualizado.id, nome: atualizado.nome, curso: atualizado.curso, email: atualizado.email,
    });
    perfil = { ...perfil, ...atualizado };
    render();
    document.getElementById('ok-perfil').textContent = 'Alterações salvas!';
  } catch (erro) {
    erroEl.textContent = erro.message;
  }
}

async function salvarSenha(e) {
  e.preventDefault();
  const erroEl = document.getElementById('erro-senha');
  const okEl = document.getElementById('ok-senha');
  erroEl.textContent = '';
  okEl.textContent = '';

  const { senha_atual, nova_senha, confirmar } = Object.fromEntries(new FormData(e.target));
  if (nova_senha !== confirmar) {
    erroEl.textContent = 'A confirmação não é igual à nova senha';
    return;
  }

  try {
    await api.put('/perfil/senha', { senha_atual, nova_senha });
    e.target.reset();
    okEl.textContent = 'Senha alterada com sucesso!';
  } catch (erro) {
    erroEl.textContent = erro.message;
  }
}

function abrirExclusao() {
  modal.innerHTML = `
    <div class="ov"><form class="mo" id="form-excluir">
      <h3>Excluir conta</h3>
      <p class="mu" style="margin-bottom:14px">Todos os seus dados serão apagados de forma permanente. Para confirmar, digite sua senha.</p>
      <label>Senha<input name="senha" type="password" autocomplete="current-password" required></label>
      <p class="err" id="erro-form"></p>
      <div class="acts">
        <button type="button" class="btn gh" id="btn-cancelar">Cancelar</button>
        <button class="btn rd">Excluir definitivamente</button>
      </div>
    </form></div>`;

  document.getElementById('btn-cancelar').onclick = fechar;
  document.getElementById('form-excluir').onsubmit = async (e) => {
    e.preventDefault();
    const { senha } = Object.fromEntries(new FormData(e.target));
    try {
      // api.delete não envia corpo, por isso usamos requisicao() direto
      await requisicao('/perfil', 'DELETE', { senha });
      sair(); // limpa a sessão e volta para o login
    } catch (erro) {
      document.getElementById('erro-form').textContent = erro.message;
    }
  };
}

function fechar() {
  modal.innerHTML = '';
}
