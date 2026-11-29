exigirLogin();

const conteudo = document.getElementById('conteudo');
const modal = document.getElementById('modal');

const CORES = [
  { nome: 'Cinza', hex: '#d9d9d9' },
  { nome: 'Laranja', hex: '#ffab6e' },
  { nome: 'Vermelho', hex: '#f87171' },
  { nome: 'Amarelo', hex: '#fbbf24' },
  { nome: 'Verde', hex: '#34d399' },
  { nome: 'Azul', hex: '#38bdf8' },
  { nome: 'Roxo', hex: '#a78bfa' },
  { nome: 'Rosa', hex: '#f472b6' },
];
const COR_PADRAO = CORES[0].hex;
const LIMITE_TEXTO = 30000;

const ico = (d) => `<svg class="i" viewBox="0 0 24 24">${d}</svg>`;
const ICO = {
  pontos: ico('<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>'),
  mais: ico('<path d="M12 5v14M5 12h14"/>'),
  clipe: ico('<path d="M21 11l-8.5 8.5a5 5 0 01-7-7L14 4a3.3 3.3 0 014.7 4.7L10.2 17.2a1.7 1.7 0 01-2.4-2.4L15 7.6"/>'),
  lixo: ico('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  pdf: ico('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 14h6M10 17h4"/>'),
  disco: ico('<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>'),
  check: ico('<path d="M5 12l4 4 10-10"/>'),
  x: ico('<path d="M6 6l12 12M18 6L6 18"/>'),
  negrito: ico('<path d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z"/>'),
  italico: ico('<path d="M10 5h8M6 19h8M14 5l-4 14"/>'),
  tachado: ico('<path d="M5 12h14M16 7a4 3 0 00-4-2c-2.5 0-4 1.2-4 3M8 17a4 3 0 004 2c2.5 0 4-1.2 4-3"/>'),
  numerada: ico('<path d="M10 6h10M10 12h10M10 18h10M4 5h1.5v4M4 9h3M4 14.5a1.5 1.5 0 013 .5L4 19h3"/>'),
  marcadores: ico('<path d="M10 6h10M10 12h10M10 18h10"/><circle cx="5" cy="6" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="5" cy="18" r="1"/>'),
  desfazer: ico('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'),
  refazer: ico('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>'),
};

const FERRAMENTAS = [
  { cmd: 'bold', nome: 'Negrito (Ctrl+B)', icone: 'negrito', estado: true },
  { cmd: 'italic', nome: 'Itálico (Ctrl+I)', icone: 'italico', estado: true },
  { cmd: 'strikeThrough', nome: 'Tachado', icone: 'tachado', estado: true },
  { sep: true },
  { cmd: 'insertOrderedList', nome: 'Lista numerada', icone: 'numerada', estado: true },
  { cmd: 'insertUnorderedList', nome: 'Lista com marcadores', icone: 'marcadores', estado: true },
  { sep: true },
  { cmd: 'undo', nome: 'Desfazer (Ctrl+Z)', icone: 'desfazer' },
  { cmd: 'redo', nome: 'Refazer (Ctrl+Y)', icone: 'refazer' },
];

const TAGS_PERMITIDAS = {
  B: 'b', STRONG: 'b', I: 'i', EM: 'i', S: 's', STRIKE: 's', DEL: 's',
  OL: 'ol', UL: 'ul', LI: 'li', BR: 'br', DIV: 'div', P: 'div',
};

function limparNo(origem, destino) {
  origem.childNodes.forEach((no) => {
    if (no.nodeType === Node.TEXT_NODE) {
      destino.appendChild(document.createTextNode(no.nodeValue));
      return;
    }
    if (no.nodeType !== Node.ELEMENT_NODE) return;
    if (['SCRIPT', 'STYLE', 'TEMPLATE'].includes(no.tagName)) return;
    const tag = TAGS_PERMITIDAS[no.tagName];
    if (!tag) {
      limparNo(no, destino);
      return;
    }
    const novo = document.createElement(tag);
    destino.appendChild(novo);
    if (tag !== 'br') limparNo(no, novo);
  });
}

function sanitizarHTML(html) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  const saida = document.createElement('div');
  limparNo(doc.body, saida);
  return saida.innerHTML;
}

const temFormatacao = (s) => /<\/?(b|strong|i|em|s|strike|del|ol|ul|li|br|div|p)(\s[^>]*)?>/i.test(s || '');

function paraHTML(conteudo) {
  if (!conteudo) return '';
  if (temFormatacao(conteudo) && !conteudo.includes('\n')) return sanitizarHTML(conteudo);
  return sanitizarHTML(esc(conteudo).replace(/\n/g, '<br>'));
}

function conteudoVazio(el) {
  return !el.textContent.trim() && !el.querySelector('li');
}

let notas = [];
let disciplinas = [];
let editor = null; // null = lista de notas; objeto = nota aberta no editor
let filtro = 'todas';

// A cor da nota segue a da disciplina vinculada; sem vínculo, vale a cor própria da nota.
const corDaDisciplina = (id) => {
  const d = disciplinas.find((x) => x.id === id);
  return d && d.cor ? d.cor : null;
};
const corDaNota = (n) => (n.disciplina_id && corDaDisciplina(n.disciplina_id)) || n.cor || COR_PADRAO;

montarLayout('notas');
carregar();

async function carregar() {
  try {
    [notas, disciplinas] = await Promise.all([
      api.get('/notas'),
      api.get('/disciplinas'),
    ]);
    render();
  } catch (erro) {
    conteudo.innerHTML = `<div class="card"><p class="err">Não foi possível carregar: ${esc(erro.message)}</p></div>`;
  }
}

const render = () => (editor ? renderEditor() : renderLista());

// editor: o que mudou desde que foi aberto
const snap = (e) => JSON.stringify([e.titulo, e.conteudo, e.cor, e.disciplina_id]);
const sujo = () => !!editor && snap(editor) !== editor.original;

function comOriginal(nota) {
  const e = { ...nota, conteudo: paraHTML(nota.conteudo) };
  e.original = snap(e);
  return e;
}

// avisa antes de fechar a aba com alterações não salvas
window.addEventListener('beforeunload', (e) => {
  if (sujo()) { e.preventDefault(); e.returnValue = ''; }
});

//lista de notas
function cartao(n, { menu = false, ativo = false, abrir = true } = {}) {
  return `<div class="nt-card${ativo ? ' on' : ''}" style="--c:${esc(corDaNota(n))}"
      ${abrir && n.id ? `data-abrir="${n.id}" tabindex="0" role="button"` : ''}>
    <b class="nt-t">${esc(n.titulo)}</b>
    <span class="nt-d${n.disciplina_nome ? '' : ' sem'}">${esc(n.disciplina_nome || 'Sem disciplina')}</span>
    <div class="nt-f">
      <span>${formatarData(n.criado_em)}</span>
      ${menu ? `<div class="nt-k">
        <button class="nt-kb" data-menu title="Mais opções" aria-label="Mais opções">${ICO.pontos}</button>
        <div class="nt-menu" hidden>
          <button data-acao="pdf" data-id="${n.id}">Exportar como PDF</button>
          <button data-acao="vincular" data-id="${n.id}">Vincular com disciplina</button>
          <button data-acao="deletar" data-id="${n.id}" class="perigo">Deletar nota</button>
        </div>
      </div>` : ''}
    </div>
  </div>`;
}

const passaNoFiltro = (n) => {
  if (filtro === 'todas') return true;
  if (filtro === 'sem') return !n.disciplina_id;
  return n.disciplina_id === filtro;
};

function barraFiltros() {
  const total = (f) => notas.filter((n) => (f === 'sem' ? !n.disciplina_id : n.disciplina_id === f)).length;
  const chip = (valor, rotulo, qtd, cor) =>
    `<button type="button" class="nt-fil${filtro === valor ? ' on' : ''}" data-filtro="${valor}" aria-pressed="${filtro === valor}">
      ${cor ? `<span class="dot" style="background:${esc(cor)}"></span>` : ''}${esc(rotulo)}<span class="nt-qtd">${qtd}</span>
    </button>`;

  return `<div class="nt-filtros" role="group" aria-label="Filtrar notas">
    ${chip('todas', 'Todas', notas.length)}
    ${chip('sem', 'Sem disciplina', total('sem'))}
    ${disciplinas.map((d) => chip(d.id, d.nome, total(d.id), d.cor)).join('')}
  </div>`;
}

function renderLista() {
  if (filtro !== 'todas' && filtro !== 'sem' && !disciplinas.some((d) => d.id === filtro)) filtro = 'todas';
  const visiveis = notas.filter(passaNoFiltro);

  let corpo;
  if (!notas.length) {
    corpo = `<div class="card vazio vazio-notas"><p class="mu">Nenhuma nota por aqui ainda.</p><button class="btn" id="btn-nova-vazio">${ICO.mais} Criar primeira nota</button></div>`;
  } else if (!visiveis.length) {
    corpo = `${barraFiltros()}<div class="card vazio vazio-notas"><p class="mu">Nenhuma nota encontrada para este filtro.</p><button class="btn gh" id="btn-limpar-filtro">Ver todas as notas</button></div>`;
  } else {
    corpo = `${barraFiltros()}<div class="nt-grid">${visiveis.map((n) => cartao(n, { menu: true })).join('')}</div>`;
  }

  conteudo.innerHTML = `
    <div class="hd">
      <div><h1>Minhas notas</h1><p class="sub">Organize suas ideias e anotações acadêmicas.</p></div>
      <button class="btn" id="btn-nova">${ICO.mais} Nova nota</button>
    </div>
    ${corpo}`;

  document.getElementById('btn-nova').onclick = novaNota;
  const btnVazio = document.getElementById('btn-nova-vazio');
  if (btnVazio) btnVazio.onclick = novaNota;
  const btnLimpar = document.getElementById('btn-limpar-filtro');
  if (btnLimpar) btnLimpar.onclick = () => { filtro = 'todas'; render(); };
  conteudo.querySelectorAll('[data-filtro]').forEach((b) => {
    b.onclick = () => {
      const v = b.dataset.filtro;
      filtro = v === 'todas' || v === 'sem' ? v : Number(v);
      render();
    };
  });
}

// cliques na lista e no menu de três pontinhos
conteudo.addEventListener('click', (e) => {
  const caixaMenu = e.target.closest('.nt-k');
  if (caixaMenu) {
    if (e.target.closest('[data-menu]')) {
      alternarPopover(caixaMenu.querySelector('.nt-menu'));
      return;
    }
    const botao = e.target.closest('[data-acao]');
    if (botao) {
      fecharPopovers();
      executarAcao(botao.dataset.acao, Number(botao.dataset.id));
    }
    return;
  }

  const card = e.target.closest('[data-abrir]');
  if (card) abrirNota(Number(card.dataset.abrir));
});

conteudo.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-abrir]')) {
    e.preventDefault();
    abrirNota(Number(e.target.dataset.abrir));
  }
});

// clicar fora fecha menus e seletores abertos
document.addEventListener('click', (e) => {
  if (!e.target.closest('.nt-k, .nt-pw')) fecharPopovers();
});

function alternarPopover(el) {
  const abrir = el.hidden;
  fecharPopovers();
  el.hidden = !abrir;
  const card = el.closest('.nt-card');
  if (card) card.classList.toggle('aberto', abrir);
}

function fecharPopovers() {
  document.querySelectorAll('.nt-menu, .nt-pop').forEach((p) => { p.hidden = true; });
  document.querySelectorAll('.nt-card.aberto').forEach((c) => c.classList.remove('aberto'));
}

function executarAcao(acao, id) {
  const nota = notas.find((n) => n.id === id);
  if (!nota) return;
  if (acao === 'pdf') exportarPDF(nota);
  if (acao === 'vincular') abrirVinculo(nota);
  if (acao === 'deletar') deletar(nota);
}

async function deletar(nota) {
  if (!confirm(`Deletar a nota "${nota.titulo}"? Essa ação não pode ser desfeita.`)) return;
  try {
    await api.delete(`/notas/${nota.id}`);
    carregar();
  } catch (erro) {
    alert(erro.message);
  }
}

//vincular com disciplina
function abrirVinculo(nota) {
  const opcoes = disciplinas.map((d) =>
    `<option value="${d.id}"${d.id === nota.disciplina_id ? ' selected' : ''}>${esc(d.nome)}</option>`).join('');

  modal.innerHTML = `
    <div class="ov"><form class="mo" id="form-vinculo">
      <h3>Vincular com disciplina</h3>
      <p class="mu" style="margin-bottom:14px">Nota: <b>${esc(nota.titulo)}</b></p>
      ${disciplinas.length
        ? `<label>Disciplina
            <select name="disciplina_id"><option value="">Sem disciplina</option>${opcoes}</select>
          </label>`
        : '<p class="mu" style="margin-bottom:14px">Você ainda não cadastrou disciplinas. Cadastre em <a href="/pages/disciplinas.html" style="text-decoration:underline">Minhas Disciplinas</a>.</p>'}
      <p class="err" id="erro-form"></p>
      <div class="acts">
        <button type="button" class="btn gh" id="btn-cancelar">Cancelar</button>
        ${disciplinas.length ? '<button class="btn">Salvar</button>' : ''}
      </div>
    </form></div>`;

  document.getElementById('btn-cancelar').onclick = fecharModal;
  document.getElementById('form-vinculo').onsubmit = async (e) => {
    e.preventDefault();
    const { disciplina_id } = Object.fromEntries(new FormData(e.target));
    try {
      await api.patch(`/notas/${nota.id}/disciplina`, { disciplina_id: disciplina_id ? Number(disciplina_id) : null });
      fecharModal();
      carregar();
    } catch (erro) {
      document.getElementById('erro-form').textContent = erro.message;
    }
  };
}

function fecharModal() {
  modal.innerHTML = '';
}

// editor
function novaNota() {
  editor = comOriginal({
    id: null, titulo: '', conteudo: '', cor: COR_PADRAO,
    disciplina_id: null, disciplina_nome: null, criado_em: hoje(),
  });
  render();
  document.getElementById('nt-titulo').focus();
}

function abrirNota(id) {
  if (editor && editor.id === id) return;
  if (sujo() && !confirm('Você tem alterações não salvas nesta nota. Descartar e abrir outra?')) return;
  const nota = notas.find((n) => n.id === id);
  if (!nota) return;
  editor = comOriginal(nota);
  render();
}

// sai do editor e volta para a lista
function sairDoEditor(pergunta) {
  if (sujo() && !confirm(pergunta)) return;
  editor = null;
  render();
}

function renderEditor() {
  const disc = disciplinas.find((d) => d.id === editor.disciplina_id);
  const corAtual = corDaNota(editor);

  // cartões da esquerda: a nota aberta aparece com o que está sendo editado
  const atual = {
    ...editor,
    titulo: editor.titulo.trim() || 'Sem título',
    disciplina_nome: disc ? disc.nome : null,
  };
  const itens = notas.map((n) => (n.id === editor.id ? atual : n));
  const lateral = (editor.id ? itens : [atual, ...itens])
    .map((n) => cartao(n, { ativo: n.id === editor.id, abrir: !!n.id }))
    .join('');

  const listaDisc = disciplinas.length
    ? [`<button type="button" data-disc="" class="${disc ? '' : 'on'}">Sem disciplina${disc ? '' : `<span class="nt-ck">${ICO.check}</span>`}</button>`,
       ...disciplinas.map((d) => `<button type="button" data-disc="${d.id}" class="${d.id === editor.disciplina_id ? 'on' : ''}">
          <span class="dot" style="background:${esc(d.cor)}"></span>${esc(d.nome)}
          ${d.id === editor.disciplina_id ? `<span class="nt-ck">${ICO.check}</span>` : ''}</button>`)].join('')
    : '<div class="nt-vazio">Você ainda não cadastrou disciplinas. Cadastre em <a href="/pages/disciplinas.html">Minhas Disciplinas</a>.</div>';

  const swatches = CORES.map((c) =>
    `<button type="button" class="nt-sw${c.hex === corAtual ? ' on' : ''}" data-cor="${c.hex}" style="--c:${c.hex}" title="${c.nome}" aria-label="${c.nome}"></button>`).join('');
  const corCustom = !CORES.some((c) => c.hex === corAtual);

  conteudo.innerHTML = `
    <div class="hd">
      <div>
        <h1>${editor.id ? 'Editar nota' : 'Nova nota'}</h1>
        <p class="sub">Criada em ${formatarData(editor.criado_em)}${editor.criado_hora ? ' às ' + esc(editor.criado_hora) : ''}</p>
      </div>
      <button class="btn gh" id="btn-voltar">${icone('seta')} Todas as notas</button>
    </div>

    <div class="nt-ed">
      <div class="nt-side">${lateral}</div>

      <section class="nt-pane" style="--c:${esc(corAtual)}">
        <div class="nt-corpo">
          <input class="nt-titulo" id="nt-titulo" placeholder="Título da nota" maxlength="150" aria-label="Nome da nota">
          <div class="nt-ferr" role="toolbar" aria-label="Formatação do texto">
            ${FERRAMENTAS.map((f) => (f.sep
              ? '<span class="nt-sep"></span>'
              : `<button type="button" class="nt-fb" data-cmd="${f.cmd}" title="${f.nome}" aria-label="${f.nome}"${f.estado ? ' aria-pressed="false"' : ''}>${ICO[f.icone]}</button>`)).join('')}
          </div>
          <div class="nt-texto" id="nt-texto" contenteditable="true" role="textbox" aria-multiline="true" data-placeholder="Digite a sua nota aqui" aria-label="Conteúdo da nota"></div>
        </div>
        <div class="nt-msgs"><p class="err" id="erro-nota"></p><span class="nt-ok" id="ok-nota"></span></div>

        <div class="nt-bar">
          <div class="nt-pw">
            <button type="button" class="nt-lk" id="btn-vinc">${ICO.clipe}<span>${disc ? 'Disciplina: ' + esc(disc.nome) : 'Vincular a disciplina'}</span></button>
            <div class="nt-pop" id="pop-vinc" hidden>${listaDisc}</div>
          </div>

          <div class="nt-pw">
            <button type="button" class="nt-lk" id="btn-cor"${disc ? ' disabled title="A cor segue a da disciplina vinculada"' : ''}><span class="nt-pt"></span><span>${disc ? 'Cor da disciplina' : 'Cor da nota'}</span></button>
            <div class="nt-pop nt-cores" id="pop-cor" hidden>
              ${swatches}
              <label class="nt-sw nt-custom${corCustom ? ' on' : ''}" title="Cor personalizada">
                <input type="color" id="nt-cor-custom" value="${esc(corAtual)}" aria-label="Cor personalizada">
              </label>
            </div>
          </div>

          <div class="nt-acoes">
            <button type="button" class="nt-b" id="btn-descartar">${ICO.x} Cancelar</button>
            <button type="button" class="nt-b az" id="btn-salvar-pdf">${ICO.pdf} Salvar e exportar</button>
            <button type="button" class="nt-b vd" id="btn-salvar">${ICO.disco} Salvar</button>
          </div>
        </div>
      </section>
    </div>`;

  const campoTitulo = document.getElementById('nt-titulo');
  const campoTexto = document.getElementById('nt-texto');
  campoTitulo.value = editor.titulo;
  campoTexto.innerHTML = editor.conteudo;
  campoTexto.classList.toggle('vazio', conteudoVazio(campoTexto));
  document.execCommand('defaultParagraphSeparator', false, 'div');
  document.execCommand('styleWithCSS', false, false);

  campoTitulo.oninput = () => {
    editor.titulo = campoTitulo.value;
    limparMensagens();
    const t = conteudo.querySelector('.nt-side .nt-card.on .nt-t');
    if (t) t.textContent = editor.titulo.trim() || 'Sem título';
  };
  campoTexto.oninput = () => {
    const vazio = conteudoVazio(campoTexto);
    campoTexto.classList.toggle('vazio', vazio);
    editor.conteudo = vazio ? '' : sanitizarHTML(campoTexto.innerHTML);
    limparMensagens();
    atualizarFerramentas();
  };
  campoTexto.onpaste = (e) => {
    e.preventDefault();
    const texto = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, texto);
  };
  campoTexto.onkeyup = atualizarFerramentas;
  campoTexto.onmouseup = atualizarFerramentas;
  campoTexto.onfocus = atualizarFerramentas;

  const barraFerr = conteudo.querySelector('.nt-ferr');
  barraFerr.onmousedown = (e) => {
    if (e.target.closest('[data-cmd]')) e.preventDefault();
  };
  barraFerr.onclick = (e) => {
    const botao = e.target.closest('[data-cmd]');
    if (!botao) return;
    if (document.activeElement !== campoTexto) campoTexto.focus();
    document.execCommand(botao.dataset.cmd, false, null);
    campoTexto.oninput();
  };

  document.getElementById('btn-vinc').onclick = () => alternarPopover(document.getElementById('pop-vinc'));
  document.getElementById('pop-vinc').onclick = (e) => {
    const botao = e.target.closest('[data-disc]');
    if (!botao) return;
    editor.disciplina_id = botao.dataset.disc ? Number(botao.dataset.disc) : null;
    // ao vincular, a nota assume a cor da disciplina (ao desvincular, mantém a última cor)
    const nova = corDaDisciplina(editor.disciplina_id);
    if (nova) editor.cor = nova;
    render();
  };

  document.getElementById('btn-cor').onclick = () => alternarPopover(document.getElementById('pop-cor'));
  document.getElementById('pop-cor').onclick = (e) => {
    const botao = e.target.closest('[data-cor]');
    if (!botao) return;
    editor.cor = botao.dataset.cor;
    render();
  };
  document.getElementById('nt-cor-custom').onchange = (e) => {
    editor.cor = e.target.value;
    render();
  };

  document.getElementById('btn-voltar').onclick = () =>
    sairDoEditor('Você tem alterações não salvas. Sair mesmo assim?');
  document.getElementById('btn-descartar').onclick = () =>
    sairDoEditor('Descartar as alterações desta nota?');
  document.getElementById('btn-salvar').onclick = () => salvar({ voltar: true });
  document.getElementById('btn-salvar-pdf').onclick = async () => {
    const salva = await salvar({ voltar: true });
    if (salva) exportarPDF(salva);
  };

  // Ctrl+S (ou Cmd+S) salva
  document.querySelector('.nt-pane').onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      salvar();
    }
  };
}

function atualizarFerramentas() {
  conteudo.querySelectorAll('.nt-fb[aria-pressed]').forEach((b) => {
    let ativo = false;
    try { ativo = document.queryCommandState(b.dataset.cmd); } catch (erro) { ativo = false; }
    b.classList.toggle('on', ativo);
    b.setAttribute('aria-pressed', String(ativo));
  });
}

function limparMensagens() {
  const erro = document.getElementById('erro-nota');
  const ok = document.getElementById('ok-nota');
  if (erro) erro.textContent = '';
  if (ok) ok.textContent = '';
}

// Salva (cria ou atualiza). Devolve a nota salva, ou null se deu erro.
async function salvar({ voltar = false } = {}) {
  limparMensagens();
  const titulo = editor.titulo.trim();
  if (!titulo) {
    document.getElementById('erro-nota').textContent = 'Dê um nome à nota antes de salvar.';
    document.getElementById('nt-titulo').focus();
    return null;
  }
  if (editor.conteudo.length > LIMITE_TEXTO) {
    document.getElementById('erro-nota').textContent = 'A nota ficou grande demais. Reduza o texto ou a formatação antes de salvar.';
    return null;
  }

  const corpo = {
    titulo,
    conteudo: editor.conteudo,
    cor: corDaNota(editor),
    disciplina_id: editor.disciplina_id,
  };

  try {
    const salva = editor.id
      ? await api.put(`/notas/${editor.id}`, corpo)
      : await api.post('/notas', corpo);

    const i = notas.findIndex((n) => n.id === salva.id);
    if (i >= 0) notas[i] = salva;
    else notas.unshift(salva);

    if (voltar) {
      editor = null; // volta para a lista de notas
      render();
      return salva;
    }

    editor = comOriginal(salva);
    render();
    document.getElementById('ok-nota').textContent = 'Nota salva!';
    return salva;
  } catch (erro) {
    document.getElementById('erro-nota').textContent = erro.message;
    return null;
  }
}

//exportar como PDF
const limparPDF = (s) => String(s || '')
  .replace(/\r/g, '')
  .replace(/\t/g, '    ')
  .replace(/[‘’]/g, "'")
  .replace(/[“”]/g, '"')
  .replace(/[–—]/g, '-')
  .replace(/•/g, '*')
  .replace(/…/g, '...')
  .replace(/[^\n\x20-\x7E\xA0-\xFF]/g, '');

const nomeDeArquivo = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'sem-titulo';

function hexParaRgb(hex) {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '');
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [217, 217, 217];
}

function blocosDoConteudo(conteudo) {
  const raiz = document.createElement('div');
  raiz.innerHTML = paraHTML(conteudo);
  const blocos = [];
  let atual = null;
  const novo = (prefixo, nivel) => {
    atual = { prefixo, nivel, trechos: [] };
    blocos.push(atual);
  };

  const percorrer = (no, estilo, nivel) => {
    no.childNodes.forEach((filho) => {
      if (filho.nodeType === Node.TEXT_NODE) {
        if (!atual && !filho.nodeValue.trim()) return;
        if (!atual) novo('', nivel);
        atual.trechos.push({ texto: filho.nodeValue, ...estilo });
        return;
      }
      if (filho.nodeType !== Node.ELEMENT_NODE) return;
      const tag = filho.tagName;

      if (tag === 'BR') {
        if (!atual) novo('', nivel);
        atual = null;
        return;
      }
      if (tag === 'OL' || tag === 'UL') {
        atual = null;
        let n = 0;
        Array.from(filho.children).forEach((li) => {
          if (li.tagName !== 'LI') return;
          n++;
          novo(tag === 'OL' ? `${n}.` : '•', nivel + 1);
          percorrer(li, estilo, nivel + 1);
          atual = null;
        });
        return;
      }
      if (tag === 'DIV' || tag === 'LI') {
        if (atual && atual.trechos.length) atual = null;
        percorrer(filho, estilo, nivel);
        atual = null;
        return;
      }
      percorrer(filho, {
        b: estilo.b || tag === 'B',
        i: estilo.i || tag === 'I',
        s: estilo.s || tag === 'S',
      }, nivel);
    });
  };

  percorrer(raiz, {}, 0);
  return blocos;
}

function exportarPDF(nota) {
  if (!window.jspdf) {
    alert('Não foi possível carregar o gerador de PDF. Verifique sua conexão com a internet e tente de novo.');
    return;
  }

  const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  const LARGURA = 210, ALTURA = 297, MARGEM = 20, UTIL = LARGURA - MARGEM * 2;
  const [r, g, b] = hexParaRgb(corDaNota(nota));

  // faixa com a cor da nota
  doc.setFillColor(r, g, b);
  doc.rect(0, 0, LARGURA, 8, 'F');

  // nome da nota
  let y = 26;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(26, 26, 46);
  const titulo = doc.splitTextToSize(limparPDF(nota.titulo), UTIL);
  doc.text(titulo, MARGEM, y);
  y += titulo.length * 8.5;

  // disciplina e data de criação
  const meta = [
    nota.disciplina_nome ? 'Disciplina: ' + nota.disciplina_nome : null,
    'Criada em ' + formatarData(nota.criado_em) + (nota.criado_hora ? ' às ' + nota.criado_hora : ''),
  ].filter(Boolean).join('   |   ');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(107, 107, 123);
  doc.text(limparPDF(meta), MARGEM, y);
  y += 4;

  doc.setDrawColor(r, g, b);
  doc.setLineWidth(0.6);
  doc.line(MARGEM, y, LARGURA - MARGEM, y);
  y += 10;

  // texto da nota, quebrando linhas e páginas
  doc.setFontSize(11.5);
  doc.setTextColor(26, 26, 46);
  doc.setDrawColor(26, 26, 46);
  doc.setLineWidth(0.25);
  const blocos = blocosDoConteudo(nota.conteudo);
  if (!blocos.some((b) => b.prefixo || b.trechos.some((t) => t.texto.trim()))) {
    blocos.splice(0, blocos.length, { prefixo: '', nivel: 0, trechos: [{ texto: '(nota sem conteúdo)' }] });
  }

  const ALTURA_LINHA = 6;
  const novaLinha = () => {
    y += ALTURA_LINHA;
    if (y > ALTURA - 22) { doc.addPage(); y = 22; }
  };
  const fonte = (t) => doc.setFont('helvetica', t.b && t.i ? 'bolditalic' : t.b ? 'bold' : t.i ? 'italic' : 'normal');

  for (const bloco of blocos) {
    if (y > ALTURA - 22) { doc.addPage(); y = 22; }
    const recuo = MARGEM + Math.max(0, bloco.nivel - 1) * 7;
    const inicio = bloco.nivel ? recuo + 7 : recuo;
    const limite = LARGURA - MARGEM;

    if (bloco.prefixo === '•') {
      doc.setFillColor(26, 26, 46);
      doc.circle(recuo + 2, y - 1.3, 0.75, 'F');
    } else if (bloco.prefixo) {
      doc.setFont('helvetica', 'normal');
      doc.text(bloco.prefixo, recuo, y);
    }

    let x = inicio;
    for (const trecho of bloco.trechos) {
      fonte(trecho);
      const partes = limparPDF(trecho.texto).replace(/\n/g, ' ').split(/(\s+)/).filter(Boolean);
      for (let parte of partes) {
        const espaco = !parte.trim();
        if (espaco) {
          if (x === inicio) continue;
          parte = ' ';
        }
        let largura = doc.getTextWidth(parte);
        if (!espaco && x + largura > limite && x > inicio) {
          novaLinha();
          x = inicio;
        }
        while (!espaco && largura > limite - inicio) {
          let corte = parte.length - 1;
          while (corte > 1 && doc.getTextWidth(parte.slice(0, corte)) > limite - x) corte--;
          const pedaco = parte.slice(0, corte);
          doc.text(pedaco, x, y);
          if (trecho.s) doc.line(x, y - 1.3, x + doc.getTextWidth(pedaco), y - 1.3);
          novaLinha();
          x = inicio;
          parte = parte.slice(corte);
          largura = doc.getTextWidth(parte);
        }
        if (espaco && x + largura > limite) continue;
        doc.text(parte, x, y);
        if (trecho.s) doc.line(x, y - 1.3, x + largura, y - 1.3);
        x += largura;
      }
    }
    novaLinha();
  }
  doc.setFont('helvetica', 'normal');

  // rodapé em todas as páginas
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 160);
    doc.text('PersonalCampus', MARGEM, ALTURA - 10);
    doc.text(`${i} / ${total}`, LARGURA - MARGEM, ALTURA - 10, { align: 'right' });
  }

  doc.save(`nota-${nomeDeArquivo(nota.titulo)}.pdf`);
}