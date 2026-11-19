const CHAVE_TOKEN = 'pc_token';
const CHAVE_USUARIO = 'pc_usuario';

function salvarSessao(token, usuario) {
  localStorage.setItem(CHAVE_TOKEN, token);
  localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
}

function pegarToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

function pegarUsuario() {
  try { return JSON.parse(localStorage.getItem(CHAVE_USUARIO)); } catch { return null; }
}

function exigirLogin() {
  if (!pegarToken()) location.href = '/pages/login.html';
}

function sair() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_USUARIO);
  location.href = '/pages/login.html';
}