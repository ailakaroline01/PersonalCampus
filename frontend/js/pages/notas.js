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
};

let notas = [];
let disciplinas = [];
let editor = null; // null = lista de notas; objeto = nota aberta no editor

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
  const e = { ...nota };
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

function renderLista() {
  conteudo.innerHTML = `
    <div class="hd">
      <div><h1>Minhas notas</h1><p class="sub">Organize suas ideias e anotações acadêmicas.</p></div>
      <button class="btn" id="btn-nova">${ICO.mais} Nova nota</button>
    </div>
    ${notas.length
      ? `<div class="nt-grid">${notas.map((n) => cartao(n, { menu: true })).join('')}</div>`
      : `<div class="card vazio vazio-notas"><p class="mu">Nenhuma nota por aqui ainda.</p><button class="btn" id="btn-nova-vazio">${ICO.mais} Criar primeira nota</button></div>`}`;

  document.getElementById('btn-nova').onclick = novaNota;
  const btnVazio = document.getElementById('btn-nova-vazio');
  if (btnVazio) btnVazio.onclick = novaNota;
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
          <textarea class="nt-texto" id="nt-texto" placeholder="Digite a sua nota aqui" maxlength="${LIMITE_TEXTO}" aria-label="Conteúdo da nota"></textarea>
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
  campoTexto.value = editor.conteudo;

  campoTitulo.oninput = () => {
    editor.titulo = campoTitulo.value;
    limparMensagens();
    const t = conteudo.querySelector('.nt-side .nt-card.on .nt-t');
    if (t) t.textContent = editor.titulo.trim() || 'Sem título';
  };
  campoTexto.oninput = () => {
    editor.conteudo = campoTexto.value;
    limparMensagens();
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
  const texto = limparPDF(nota.conteudo) || '(nota sem conteúdo)';
  for (const linha of doc.splitTextToSize(texto, UTIL)) {
    if (y > ALTURA - 22) { doc.addPage(); y = 22; }
    doc.text(linha, MARGEM, y);
    y += 6;
  }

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