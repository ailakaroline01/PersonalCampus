const pool = require('../config/db');

const CATEGORIAS = ['Prova', 'Trabalho', 'Entrega', 'Compromisso pessoal', 'Outro'];

// Valida os dados. Devolve um objeto de erro, ou null se estiver tudo certo.
async function validar(req) {
  const { titulo, categoria, data, disciplina_id } = req.body;

  if (!titulo || !titulo.trim()) {
    return { status: 400, erro: 'O título é obrigatório' };
  }
  if (!CATEGORIAS.includes(categoria)) {
    return { status: 400, erro: 'Categoria inválida' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data || '')) {
    return { status: 400, erro: 'Data inválida' };
  }

  // a disciplina é opcional, mas se vier, precisa ser do usuário logado
  if (disciplina_id) {
    const r = await pool.query(
      'SELECT id FROM disciplinas WHERE id = $1 AND usuario_id = $2',
      [disciplina_id, req.usuarioId]
    );
    if (r.rowCount === 0) return { status: 404, erro: 'Disciplina não encontrada' };
  }
  return null;
}

// LISTAR os eventos do usuário
async function listar(req, res) {
  try {
    const r = await pool.query(
      `SELECT e.id, e.titulo, e.descricao, e.categoria,
              to_char(e.data, 'YYYY-MM-DD') AS data,
              to_char(e.hora, 'HH24:MI') AS hora,
              e.concluido, e.disciplina_id,
              d.nome AS disciplina_nome, d.cor AS disciplina_cor
       FROM eventos e
       LEFT JOIN disciplinas d ON d.id = e.disciplina_id
       WHERE e.usuario_id = $1
       ORDER BY e.data, e.hora`,
      [req.usuarioId]
    );
    res.json(r.rows);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao listar eventos' });
  }
}

// CRIAR um evento
async function criar(req, res) {
  try {
    const problema = await validar(req);
    if (problema) return res.status(problema.status).json({ erro: problema.erro });

    const { titulo, descricao, categoria, data, hora, disciplina_id } = req.body;
    const r = await pool.query(
      `INSERT INTO eventos (usuario_id, disciplina_id, titulo, descricao, categoria, data, hora)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [req.usuarioId, disciplina_id || null, titulo.trim(), descricao || null, categoria, data, hora || null]
    );
    res.status(201).json(r.rows[0]);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao criar evento' });
  }
}

// ATUALIZAR um evento
async function atualizar(req, res) {
  try {
    const problema = await validar(req);
    if (problema) return res.status(problema.status).json({ erro: problema.erro });

    const { titulo, descricao, categoria, data, hora, disciplina_id } = req.body;
    const r = await pool.query(
      `UPDATE eventos
       SET disciplina_id = $1, titulo = $2, descricao = $3, categoria = $4, data = $5, hora = $6
       WHERE id = $7 AND usuario_id = $8
       RETURNING id`,
      [disciplina_id || null, titulo.trim(), descricao || null, categoria, data, hora || null, req.params.id, req.usuarioId]
    );
    if (r.rowCount === 0) return res.status(404).json({ erro: 'Evento não encontrado' });
    res.json(r.rows[0]);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao atualizar evento' });
  }
}

// MARCAR como concluído (ou desmarcar)
async function concluir(req, res) {
  const { concluido } = req.body;
  if (typeof concluido !== 'boolean') {
    return res.status(400).json({ erro: 'O campo concluido deve ser true ou false' });
  }

  try {
    const r = await pool.query(
      'UPDATE eventos SET concluido = $1 WHERE id = $2 AND usuario_id = $3 RETURNING id, concluido',
      [concluido, req.params.id, req.usuarioId]
    );
    if (r.rowCount === 0) return res.status(404).json({ erro: 'Evento não encontrado' });
    res.json(r.rows[0]);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao atualizar evento' });
  }
}

// EXCLUIR um evento
async function excluir(req, res) {
  try {
    const r = await pool.query(
      'DELETE FROM eventos WHERE id = $1 AND usuario_id = $2 RETURNING id',
      [req.params.id, req.usuarioId]
    );
    if (r.rowCount === 0) return res.status(404).json({ erro: 'Evento não encontrado' });
    res.status(204).send();
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao excluir evento' });
  }
}

module.exports = { listar, criar, atualizar, concluir, excluir };