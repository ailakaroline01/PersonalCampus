require('dotenv').config();
const express = require('express');
const pool = require('./src/config/db');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/', (req, res) => {
  res.json({ mensagem: 'API do PersonalCampus funcionando!' });
});

// rota temporária para testar a conexão com o banco
app.get('/api/teste-banco', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT NOW() AS agora');
    res.json({ conectado: true, hora_do_banco: resultado.rows[0].agora });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ conectado: false, erro: erro.message });
  }
});

app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/disciplinas', require('./src/routes/disciplinas.routes'));
app.use('/api/horarios', require('./src/routes/horarios.routes'));
app.use('/api/eventos', require('./src/routes/eventos.routes'));
app.use('/api/perfil', require('./src/routes/perfil.routes'));
app.use('/api/notas', require('./src/routes/notas.routes'));

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log(`Clique aqui para acessar o site PersonalCampus: http://localhost:${PORT}/pages/login.html`);
});