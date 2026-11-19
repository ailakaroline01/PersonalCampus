const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

function gerarToken(usuario) {
  return jwt.sign({ id: usuario.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

async function cadastrar(req, res) {
  const { nome, curso, email, senha } = req.body;
  if (!nome || !curso || !email || !senha) {
    return res.status(400).json({ erro: 'Preencha todos os campos' });
  }
  if (senha.length < 6) {
    return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres' });
  }

  try {
    const senhaHash = await bcrypt.hash(senha, 10);
    const r = await pool.query(
      'INSERT INTO usuarios (nome, curso, email, senha_hash) VALUES ($1, $2, $3, $4) RETURNING id, nome, curso, email',
      [nome, curso, email.toLowerCase(), senhaHash]
    );
    const usuario = r.rows[0];
    res.status(201).json({ token: gerarToken(usuario), usuario });
  } catch (erro) {
    if (erro.code === '23505') {
      return res.status(409).json({ erro: 'Este e-mail já está cadastrado' });
    }
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao cadastrar' });
  }
}

async function login(req, res) {
  const { email, senha } = req.body;
  if (!email || !senha) {
    return res.status(400).json({ erro: 'Informe e-mail e senha' });
  }

  try {
    const r = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email.toLowerCase()]);
    const u = r.rows[0];
    const ok = u && (await bcrypt.compare(senha, u.senha_hash));
    if (!ok) return res.status(401).json({ erro: 'E-mail ou senha incorretos' });

    res.json({
      token: gerarToken(u),
      usuario: { id: u.id, nome: u.nome, curso: u.curso, email: u.email },
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao fazer login' });
  }
}

module.exports = { cadastrar, login };