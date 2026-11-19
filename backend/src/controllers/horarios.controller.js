const pool = require('../config/db');

// Valida os dados e confere se a disciplina pertence ao usuário logado.
// Devolve um objeto de erro, ou null se estiver tudo certo.
async function validar(req) {
  const { disciplina_id, dia_semana, hora_inicio, hora_fim } = req.body;

  if (!disciplina_id || dia_semana === undefined || dia_semana === '' || !hora_inicio || !hora_fim) {
    return { status: 400, erro: 'Preencha disciplina, dia e horários' };
  }

  const dia = Number(dia_semana);
  if (!Number.isInteger(dia) || dia < 0 || dia > 6) {
    return { status: 400, erro: 'Dia da semana inválido' };
  }

  // "08:00" e "10:00" podem ser comparados como texto
  if (hora_fim <= hora_inicio) {
    return { status: 400, erro: 'O término deve ser depois do início' };
  }

  const r = await pool.query(
    'SELECT id FROM disciplinas WHERE id = $1 AND usuario_id = $2',
    [disciplina_id, req.usuarioId]
  );
  if (r.rowCount === 0) {
    return { status: 404, erro: 'Disciplina não encontrada' };
  }
  return null;
}

// LISTAR os horários do usuário, já com nome e cor da disciplina
async function listar(req, res) {
  try {
    const r = await pool.query(
      `SELECT h.id, h.disciplina_id, h.dia_semana, h.hora_inicio, h.hora_fim, h.sala,
              d.nome AS disciplina_nome, d.cor AS disciplina_cor
       FROM horarios h
       JOIN disciplinas d ON d.id = h.disciplina_id
       WHERE d.usuario_id = $1
       ORDER BY h.dia_semana, h.hora_inicio`,
      [req.usuarioId]
    );
    res.json(r.rows);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao listar horários' });
  }
}

// CRIAR um horário
async function criar(req, res) {
  try {
    const problema = await validar(req);
    if (problema) return res.status(problema.status).json({ erro: problema.erro });

    const { disciplina_id, dia_semana, hora_inicio, hora_fim, sala } = req.body;
    const r = await pool.query(
      `INSERT INTO horarios (disciplina_id, dia_semana, hora_inicio, hora_fim, sala)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [disciplina_id, dia_semana, hora_inicio, hora_fim, sala || null]
    );
    res.status(201).json(r.rows[0]);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao criar horário' });
  }
}

// ATUALIZAR um horário
async function atualizar(req, res) {
  try {
    const problema = await validar(req);
    if (problema) return res.status(problema.status).json({ erro: problema.erro });

    const { id } = req.params;
    const { disciplina_id, dia_semana, hora_inicio, hora_fim, sala } = req.body;
    const r = await pool.query(
      `UPDATE horarios
       SET disciplina_id = $1, dia_semana = $2, hora_inicio = $3, hora_fim = $4, sala = $5
       WHERE id = $6
         AND disciplina_id IN (SELECT id FROM disciplinas WHERE usuario_id = $7)
       RETURNING *`,
      [disciplina_id, dia_semana, hora_inicio, hora_fim, sala || null, id, req.usuarioId]
    );
    if (r.rowCount === 0) return res.status(404).json({ erro: 'Horário não encontrado' });
    res.json(r.rows[0]);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao atualizar horário' });
  }
}

// EXCLUIR um horário
async function excluir(req, res) {
  try {
    const r = await pool.query(
      `DELETE FROM horarios
       WHERE id = $1
         AND disciplina_id IN (SELECT id FROM disciplinas WHERE usuario_id = $2)
       RETURNING id`,
      [req.params.id, req.usuarioId]
    );
    if (r.rowCount === 0) return res.status(404).json({ erro: 'Horário não encontrado' });
    res.status(204).send();
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao excluir horário' });
  }
}

module.exports = { listar, criar, atualizar, excluir };