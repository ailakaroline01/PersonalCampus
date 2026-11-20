const bcrypt = require('bcryptjs');
const pool = require('../config/db');

// Atenção: o frontend (api.js) desloga o usuário em qualquer resposta 401.
// Por isso "senha incorreta" retorna 403, e não 401.

async function obter(req, res) {
  try {
    const r = await pool.query(
      `SELECT u.id, u.nome, u.curso, u.email, u.criado_em,
              (SELECT COUNT(*) FROM disciplinas WHERE usuario_id = u.id)::int AS total_disciplinas,
              (SELECT COUNT(*) FROM eventos WHERE usuario_id = u.id)::int AS total_eventos
         FROM usuarios u
        WHERE u.id = $1`,
      [req.usuarioId]
    );
    if (!r.rows[0]) return res.status(404).json({ erro: 'Usuário não encontrado' });
    res.json(r.rows[0]);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao carregar o perfil' });
  }
}

// Atualiza nome, curso e e-mail
async function atualizar(req, res) {
  const { nome, curso, email } = req.body;
  if (!nome || !curso || !email) {
    return res.status(400).json({ erro: 'Preencha nome, curso e e-mail' });
  }

  try {
    const r = await pool.query(
      `UPDATE usuarios SET nome = $1, curso = $2, email = $3
        WHERE id = $4
        RETURNING id, nome, curso, email, criado_em`,
      [nome.trim(), curso.trim(), email.trim().toLowerCase(), req.usuarioId]
    );
    if (!r.rows[0]) return res.status(404).json({ erro: 'Usuário não encontrado' });
    res.json(r.rows[0]);
  } catch (erro) {
    if (erro.code === '23505') {
      return res.status(409).json({ erro: 'Este e-mail já está em uso por outra conta' });
    }
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao atualizar o perfil' });
  }
}

// Troca de senha: exige a senha atual
async function alterarSenha(req, res) {
  const { senha_atual, nova_senha } = req.body;
  if (!senha_atual || !nova_senha) {
    return res.status(400).json({ erro: 'Informe a senha atual e a nova senha' });
  }
  if (nova_senha.length < 6) {
    return res.status(400).json({ erro: 'A nova senha deve ter pelo menos 6 caracteres' });
  }

  try {
    const r = await pool.query('SELECT senha_hash FROM usuarios WHERE id = $1', [req.usuarioId]);
    if (!r.rows[0]) return res.status(404).json({ erro: 'Usuário não encontrado' });

    const ok = await bcrypt.compare(senha_atual, r.rows[0].senha_hash);
    if (!ok) return res.status(403).json({ erro: 'Senha atual incorreta' });

    const novoHash = await bcrypt.hash(nova_senha, 10);
    await pool.query('UPDATE usuarios SET senha_hash = $1 WHERE id = $2', [novoHash, req.usuarioId]);
    res.json({ mensagem: 'Senha alterada com sucesso' });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao alterar a senha' });
  }
}

// Exclui a conta (e, por ON DELETE CASCADE, disciplinas, horários e eventos). Exige a senha.
async function excluir(req, res) {
  const { senha } = req.body || {};
  if (!senha) return res.status(400).json({ erro: 'Informe sua senha para excluir a conta' });

  try {
    const r = await pool.query('SELECT senha_hash FROM usuarios WHERE id = $1', [req.usuarioId]);
    if (!r.rows[0]) return res.status(404).json({ erro: 'Usuário não encontrado' });

    const ok = await bcrypt.compare(senha, r.rows[0].senha_hash);
    if (!ok) return res.status(403).json({ erro: 'Senha incorreta' });

    await pool.query('DELETE FROM usuarios WHERE id = $1', [req.usuarioId]);
    res.status(204).end();
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao excluir a conta' });
  }
}

module.exports = { obter, atualizar, alterarSenha, excluir };
