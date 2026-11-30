const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const ICONES = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  book: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
  out: '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
  grad: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
  seta: '<path d="M15 6l-6 6 6 6"/>',
  note: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const icone = (n) => `<svg class="i" viewBox="0 0 24 24">${ICONES[n]}</svg>`;

const MENU = [
  { id: 'inicio', nome: 'Início', icone: 'home' },
  { secao: 'ORGANIZAÇÃO' },
  { id: 'disciplinas', nome: 'Minhas Disciplinas', icone: 'book' },
  { id: 'horarios', nome: 'Horários', icone: 'clock' },
  { id: 'calendario', nome: 'Calendário', icone: 'cal' },
  { id: 'eventos', nome: 'Eventos', icone: 'check' },
  { id: 'notas', nome: 'Notas', icone: 'note' },
];

// texto do rodapé: para mudar, altere só aqui
const CREDITOS = 'Website desenvolvido por Aila Moreira e Heloíse Brito';
const CHAVE_MENU = 'pc_menu_recolhido';

const SOBRE = {
  projeto: 'PersonalCampus',
  instituicao: 'Universidade Federal do Amazonas (UFAM)',
  faculdade: 'Instituto de Ciências Exatas e Tecnologia (ICET)',
  curso: 'Engenharia de Software',
  desenvolvedoras: ['Aila Karoline Santana Moreira', 'Heloíse Vitória Cruz Brito', 'Karen Vitória Rodrigues Pereira'],
};

function montarLayout(ativa) {
  const lay = document.querySelector('.lay');

  // lembra se o menu estava recolhido
  lay.classList.toggle('recolhido', localStorage.getItem(CHAVE_MENU) === '1');

  document.getElementById('topo').innerHTML = `
    <div class="card top">
      <a class="logo" href="/pages/inicio.html"><span class="lg">${icone('grad')}</span>PersonalCampus</a>
      <a class="av" href="/pages/perfil.html" title="Meu perfil">${icone('user')}</a>
    </div>`;

  const link = (id, nome, nomeIcone) =>
    `<a class="nv${id === ativa ? ' on' : ''}" href="/pages/${id}.html" title="${nome}">${icone(nomeIcone)}<span class="txt">${nome}</span></a>`;

  document.getElementById('menu').innerHTML = `
    <div class="side-topo">
      <span class="sec">Menu</span>
      <button class="btn-recolher" id="btn-recolher" title="Recolher menu">${icone('seta')}</button>
    </div>
    ${MENU.map((m) => m.secao
      ? `<div class="sec">${m.secao}</div>`
      : link(m.id, m.nome, m.icone)).join('')}
    <div class="side-fim">
      ${link('perfil', 'Meu perfil', 'user')}
      <a class="nv" id="btn-sobre" href="#" title="Sobre nós">${icone('info')}<span class="txt">Sobre nós</span></a>
      <a class="nv" id="btn-sair" href="#" title="Sair">${icone('out')}<span class="txt">Sair</span></a>
    </div>`;

  document.getElementById('btn-recolher').onclick = () => {
    const recolhido = lay.classList.toggle('recolhido');
    localStorage.setItem(CHAVE_MENU, recolhido ? '1' : '0');
  };

  document.getElementById('btn-sobre').onclick = (e) => {
    e.preventDefault();
    abrirSobre();
  };

  document.getElementById('btn-sair').onclick = (e) => {
    e.preventDefault();
    sair();
  };

  // rodapé, no fim de todas as páginas internas
  document.querySelector('.app').insertAdjacentHTML('beforeend', `<div class="ft">${CREDITOS}</div>`);
}

function abrirSobre() {
  fecharSobre();
  const sigla = (t) => (/\(([^)]+)\)/.exec(t) || [])[1] || t;
  const nome = (t) => t.replace(/\s*\([^)]*\)/, '');
  const coluna = (rotulo, valor, visual) => `
    <div class="sb-col">
      <div class="sb-logo">${visual}</div>
      <b>${rotulo}</b>
      <span>${esc(valor)}</span>
    </div>`;

  document.body.insertAdjacentHTML('beforeend', `
    <div class="ov" id="sobre-nos">
      <div class="mo sb" role="dialog" aria-modal="true" aria-labelledby="sobre-titulo">
        <span class="sb-canto sb-canto-a" aria-hidden="true"></span>
        <span class="sb-canto sb-canto-b" aria-hidden="true"></span>
        <button type="button" class="sb-x" id="sobre-fechar" title="Fechar" aria-label="Fechar">${icone('x')}</button>

        <h3 id="sobre-titulo">Sobre nós</h3>

        <div class="sb-inst">
          ${coluna('Faculdade', sigla(SOBRE.faculdade), `<img src="/assets/icet.png" alt="Logo do ${esc(nome(SOBRE.faculdade))}">`)}
          ${coluna('Instituição', sigla(SOBRE.instituicao), `<img src="/assets/ufam.png" alt="Brasão da ${esc(nome(SOBRE.instituicao))}">`)}
        </div>

        <div class="sb-marca">
          <div class="sb-nome"><span class="sb-chapeu">${icone('grad')}</span>${esc(SOBRE.projeto)}</div>
          <p>Organização acadêmica em um só lugar.</p>
        </div>

        <div class="sb-devs">
          <b>Desenvolvido por</b>
          <ul>${SOBRE.desenvolvedoras.map((n) => `<li><span class="sb-av">${icone('user')}</span>${esc(n)}</li>`).join('')}</ul>
        </div>

        <p class="sb-rodape">Projeto acadêmico • ${esc(SOBRE.curso)} • ${esc(sigla(SOBRE.instituicao))}</p>
      </div>
    </div>`);

  const ov = document.getElementById('sobre-nos');
  ov.onclick = (e) => { if (e.target === ov) fecharSobre(); };
  document.getElementById('sobre-fechar').onclick = fecharSobre;
  document.addEventListener('keydown', escSobre);
  document.getElementById('sobre-fechar').focus();
}

function escSobre(e) {
  if (e.key === 'Escape') fecharSobre();
}

function fecharSobre() {
  const ov = document.getElementById('sobre-nos');
  if (ov) ov.remove();
  document.removeEventListener('keydown', escSobre);
}
