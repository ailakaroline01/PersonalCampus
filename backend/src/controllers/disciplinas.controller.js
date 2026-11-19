const pool = require('../config/db');

// LISTAR todas as disciplinas do usuário
async function listar(req, res) {
  try {
    const r = await pool.query(
      'SELECT * FROM disciplinas WHERE usuario_id = $1 ORDER BY nome',
      [req.usuarioId]
    );
    res.json(r.rows);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao listar disciplinas' });
  }
}

// CRIAR uma disciplina
async function criar(req, res) {
  const { nome, professor, cor } = req.body;
  if (!nome) return res.status(400).json({ erro: 'O nome é obrigatório' });

  try {
    const r = await pool.query(
      'INSERT INTO disciplinas (usuario_id, nome, professor, cor) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.usuarioId, nome, professor || null, cor || '#38c0ca']
    );
    res.status(201).json(r.rows[0]);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao criar disciplina' });
  }
}

// ATUALIZAR uma disciplina
async function atualizar(req, res) {
  const { id } = req.params;
  const { nome, professor, cor } = req.body;
  if (!nome) return res.status(400).json({ erro: 'O nome é obrigatório' });

  try {
    const r = await pool.query(
      'UPDATE disciplinas SET nome = $1, professor = $2, cor = $3 WHERE id = $4 AND usuario_id = $5 RETURNING *',
      [nome, professor || null, cor || '#38c0ca', id, req.usuarioId]
    );
    if (r.rowCount === 0) return res.status(404).json({ erro: 'Disciplina não encontrada' });
    res.json(r.rows[0]);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao atualizar disciplina' });
  }
}

// EXCLUIR uma disciplina
async function excluir(req, res) {
  const { id } = req.params;

  try {
    const r = await pool.query(
      'DELETE FROM disciplinas WHERE id = $1 AND usuario_id = $2 RETURNING id',
      [id, req.usuarioId]
    );
    if (r.rowCount === 0) return res.status(404).json({ erro: 'Disciplina não encontrada' });
    res.status(204).send();
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao excluir disciplina' });
  }
}

module.exports = { listar, criar, atualizar, excluir };