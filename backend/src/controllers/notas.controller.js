const pool = require('../config/db');

const COR_PADRAO = '#d9d9d9';
const LIMITE_TITULO = 150;
const LIMITE_CONTEUDO = 30000;

// Consulta base: a nota + nome e cor da disciplina vinculada (se houver).
const SELECT_NOTA = `
  SELECT n.id, n.titulo, n.conteudo, n.cor, n.disciplina_id,
         to_char(n.criado_em, 'YYYY-MM-DD') AS criado_em,
         to_char(n.criado_em, 'HH24:MI') AS criado_hora,
         d.nome AS disciplina_nome, d.cor AS disciplina_cor
    FROM notas n
    LEFT JOIN disciplinas d ON d.id = n.disciplina_id`;

// id da URL como número inteiro, ou null se for inválido
function idDaRota(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const valorDisciplina = (v) => (v ? Number(v) : null);

// A disciplina é opcional, mas se vier precisa ser do usuário logado.
async function checarDisciplina(disciplinaId, usuarioId) {
  if (!disciplinaId) return null;
  const id = Number(disciplinaId);
  if (!Number.isInteger(id) || id <= 0) return { status: 400, erro: 'Disciplina inválida' };

  const r = await pool.query(
    'SELECT id FROM disciplinas WHERE id = $1 AND usuario_id = $2',
    [id, usuarioId]
  );
  if (r.rowCount === 0) return { status: 404, erro: 'Disciplina não encontrada' };
  return null;
}

// Valida os dados da nota. Devolve um objeto de erro, ou null se estiver tudo certo.
async function validar(req) {
  const { titulo, conteudo, cor, disciplina_id } = req.body || {};

  if (typeof titulo !== 'string' || !titulo.trim()) {
    return { status: 400, erro: 'O nome da nota é obrigatório' };
  }
  if (titulo.trim().length > LIMITE_TITULO) {
    return { status: 400, erro: `O nome da nota pode ter no máximo ${LIMITE_TITULO} caracteres` };
  }
  if (conteudo != null && typeof conteudo !== 'string') {
    return { status: 400, erro: 'Conteúdo inválido' };
  }
  if ((conteudo || '').length > LIMITE_CONTEUDO) {
    return { status: 400, erro: `A nota pode ter no máximo ${LIMITE_CONTEUDO} caracteres` };
  }
  if (cor != null && !/^#[0-9a-fA-F]{6}$/.test(cor)) {
    return { status: 400, erro: 'Cor inválida' };
  }
  return checarDisciplina(disciplina_id, req.usuarioId);
}

async function buscar(id, usuarioId) {
  const r = await pool.query(`${SELECT_NOTA} WHERE n.id = $1 AND n.usuario_id = $2`, [id, usuarioId]);
  return r.rows[0] || null;
}

// LISTAR as notas do usuário (as mais novas primeiro)
async function listar(req, res) {
  try {
    const r = await pool.query(
      `${SELECT_NOTA} WHERE n.usuario_id = $1 ORDER BY n.criado_em DESC, n.id DESC`,
      [req.usuarioId]
    );
    res.json(r.rows);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao listar notas' });
  }
}

// CRIAR uma nota
async function criar(req, res) {
  try {
    const problema = await validar(req);
    if (problema) return res.status(problema.status).json({ erro: problema.erro });

    const { titulo, conteudo, cor, disciplina_id } = req.body;
    const r = await pool.query(
      `INSERT INTO notas (usuario_id, disciplina_id, titulo, conteudo, cor)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [req.usuarioId, valorDisciplina(disciplina_id), titulo.trim(), conteudo || '', cor || COR_PADRAO]
    );
    res.status(201).json(await buscar(r.rows[0].id, req.usuarioId));
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao criar nota' });
  }
}

// ATUALIZAR uma nota (nome, texto, cor e disciplina)
async function atualizar(req, res) {
  const id = idDaRota(req);
  if (!id) return res.status(404).json({ erro: 'Nota não encontrada' });

  try {
    const problema = await validar(req);
    if (problema) return res.status(problema.status).json({ erro: problema.erro });

    const { titulo, conteudo, cor, disciplina_id } = req.body;
    const r = await pool.query(
      `UPDATE notas
          SET disciplina_id = $1, titulo = $2, conteudo = $3, cor = $4
        WHERE id = $5 AND usuario_id = $6
        RETURNING id`,
      [valorDisciplina(disciplina_id), titulo.trim(), conteudo || '', cor || COR_PADRAO, id, req.usuarioId]
    );
    if (r.rowCount === 0) return res.status(404).json({ erro: 'Nota não encontrada' });
    res.json(await buscar(id, req.usuarioId));
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao atualizar nota' });
  }
}

// VINCULAR (ou desvincular, com disciplina_id null) sem mexer no resto da nota
async function vincular(req, res) {
  const id = idDaRota(req);
  if (!id) return res.status(404).json({ erro: 'Nota não encontrada' });

  try {
    const { disciplina_id } = req.body || {};
    const problema = await checarDisciplina(disciplina_id, req.usuarioId);
    if (problema) return res.status(problema.status).json({ erro: problema.erro });

    const r = await pool.query(
      'UPDATE notas SET disciplina_id = $1 WHERE id = $2 AND usuario_id = $3 RETURNING id',
      [valorDisciplina(disciplina_id), id, req.usuarioId]
    );
    if (r.rowCount === 0) return res.status(404).json({ erro: 'Nota não encontrada' });
    res.json(await buscar(id, req.usuarioId));
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao vincular a disciplina' });
  }
}

// EXCLUIR uma nota
async function excluir(req, res) {
  const id = idDaRota(req);
  if (!id) return res.status(404).json({ erro: 'Nota não encontrada' });

  try {
    const r = await pool.query(
      'DELETE FROM notas WHERE id = $1 AND usuario_id = $2 RETURNING id',
      [id, req.usuarioId]
    );
    if (r.rowCount === 0) return res.status(404).json({ erro: 'Nota não encontrada' });
    res.status(204).send();
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao excluir nota' });
  }
}

module.exports = { listar, criar, atualizar, vincular, excluir };
