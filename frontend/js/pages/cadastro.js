const DESTINO = '/pages/disciplinas.html'; // trocar por inicio.html quando o dashboard existir

document.getElementById('form-cadastro').onsubmit = async (e) => {
  e.preventDefault();
  const dados = Object.fromEntries(new FormData(e.target));
  try {
    const r = await api.post('/auth/cadastro', dados);
    salvarSessao(r.token, r.usuario);
    location.href = DESTINO;
  } catch (erro) {
    document.getElementById('erro').textContent = erro.message;
  }
};