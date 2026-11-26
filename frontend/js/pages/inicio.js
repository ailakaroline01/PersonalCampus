exigirLogin();

const conteudo = document.getElementById('conteudo');

montarLayout('inicio');
carregar();

async function carregar() {
  try {
    const [disciplinas, horarios, eventos] = await Promise.all([
      api.get('/disciplinas'),
      api.get('/horarios'),
      api.get('/eventos'),
    ]);
    render({ disciplinas, horarios, eventos });
  } catch (erro) {
    conteudo.innerHTML = `<div class="card"><p class="err">Não foi possível carregar: ${esc(erro.message)}</p></div>`;
  }
}

function render({ disciplinas, horarios, eventos }) {
  const usuario = pegarUsuario() || { nome: '', curso: '' };
  const hojeISO = hoje();
  const nomeDoDia = new Date().toLocaleDateString('pt-BR', { weekday: 'long' });

  // a API já entrega os eventos ordenados por data e hora
  const pendentes = eventos.filter((e) => !e.concluido && e.data >= hojeISO);
  const proximaProva = pendentes.find((e) => e.categoria === 'Prova');
  const proximos = pendentes.slice(0, 6);
  const aulasHoje = horarios.filter((h) => h.dia_semana === new Date().getDay());

  conteudo.innerHTML = `
    <div class="hd">
      <div>
        <h1>Bem-vindo(a) de volta</h1>
        <p class="sub">Aqui está o resumo do seu campus hoje.</p>
      </div>
    </div>

    <div class="g2">
      <div class="card">
        <div class="lbl">Resumo do perfil</div>
        <div class="prof">
          <span class="av big">${icone('user')}</span>
          <div><b>${esc(usuario.nome)}</b><span class="mu">${esc(usuario.curso)}</span></div>
        </div>
        <div class="chips">
          <a class="chip" href="/pages/disciplinas.html">Minhas Disciplinas · ${disciplinas.length}</a>
          <a class="chip" href="/pages/horarios.html">Horários</a>
          <a class="chip" href="/pages/eventos.html">Eventos</a>
        </div>
      </div>

      ${cartaoProva(proximaProva)}
    </div>

    <div class="card">
      <h2>Agenda</h2>
      <p class="sub">Aulas de hoje e compromissos pendentes.</p>

      <div class="grupo-topo">
        <div class="lbl">Aulas de hoje · <span style="text-transform:capitalize">${esc(nomeDoDia)}</span>, ${formatarData(hojeISO)}</div>
        <a class="chip" href="/pages/horarios.html">Ver grade</a>
      </div>
      ${aulasHoje.length
        ? `<div class="tiles">${aulasHoje.map(tileAula).join('')}</div>`
        : '<p class="mu">Sem aulas programadas para hoje.</p>'}

      <div class="grupo-topo">
        <div class="lbl">Próximos eventos</div>
        <a class="chip" href="/pages/eventos.html">Ver todos</a>
      </div>
      ${proximos.length
        ? `<div class="tiles">${proximos.map(tileEvento).join('')}</div>`
        : '<p class="mu">Nenhum evento pendente.</p>'}
    </div>`;
}

function cartaoProva(prova) {
  if (!prova) {
    return `<div class="card warn">
      <div class="lbl">Próxima prova</div>
      <p style="margin-bottom:14px">Nenhuma prova agendada.</p>
      <a class="btn dk" href="/pages/calendario.html">Abrir calendário</a>
    </div>`;
  }

  const n = diasAte(prova.data);
  const destaque = n === 0
    ? '<span class="big-n" style="font-size:44px;line-height:1.1">Hoje</span>'
    : `<span class="big-n">${n}</span> <b style="font-size:17px">${n === 1 ? 'dia' : 'dias'}</b>`;

  return `<div class="card warn">
    <div class="lbl">Próxima prova</div>
    <div>${destaque}</div>
    ${n > 0 ? '<p style="margin:10px 0 2px">para a prova</p>' : ''}
    <p class="mu" style="margin:${n > 0 ? '0 0 16px' : '12px 0 16px'}">${esc(prova.disciplina_nome || prova.titulo)} · ${formatarData(prova.data)}</p>
    <a class="btn dk" href="/pages/calendario.html">Ver no calendário</a>
  </div>`;
}

// quadradinho: horário de início + disciplina
function tileAula(h) {
  return `<a class="tile" style="--c:${esc(h.disciplina_cor)}" href="/pages/horarios.html">
    <span class="ico">${horaCurta(h.hora_inicio)}</span>
    <div class="g">
      <b>${esc(h.disciplina_nome)}</b>
      <small>${horaCurta(h.hora_inicio)} – ${horaCurta(h.hora_fim)}${h.sala ? ' · ' + esc(h.sala) : ''}</small>
    </div>
  </a>`;
}

// quadradinho: dia/mês + título do evento
function tileEvento(e) {
  const diaMes = formatarData(e.data).slice(0, 5); // "20/11"
  return `<a class="tile" style="--c:${esc(corDoEvento(e))}" href="/pages/eventos.html">
    <span class="ico">${diaMes}</span>
    <div class="g">
      <b>${esc(e.titulo)}</b>
      <small>${esc(e.categoria)}${e.hora ? ' · ' + esc(e.hora) : ''}</small>
    </div>
  </a>`;
}