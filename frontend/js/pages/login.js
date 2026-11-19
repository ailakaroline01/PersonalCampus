const DESTINO = '/pages/disciplinas.html';

if (pegarToken()) location.href = DESTINO;

document.getElementById('form-login').onsubmit = async (e) => {
  e.preventDefault();
  const dados = Object.fromEntries(new FormData(e.target));
  try {
    const r = await api.post('/auth/login', dados);
    salvarSessao(r.token, r.usuario);
    location.href = DESTINO;
  } catch (erro) {
    document.getElementById('erro').textContent = erro.message;
  }
};