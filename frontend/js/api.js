const API = '/api';

async function requisicao(caminho, metodo = 'GET', corpo) {
  const opcoes = { method: metodo, headers: {} };

  const token = pegarToken();
  if (token) opcoes.headers['Authorization'] = 'Bearer ' + token;

  if (corpo) {
    opcoes.headers['Content-Type'] = 'application/json';
    opcoes.body = JSON.stringify(corpo);
  }

  const resp = await fetch(API + caminho, opcoes);
  if (resp.status === 204) return null;

  const dados = await resp.json();

  // token inválido ou expirado: volta para o login (exceto nas rotas de login/cadastro)
  if (resp.status === 401 && !caminho.startsWith('/auth')) {
    sair();
    throw new Error(dados.erro);
  }
  if (!resp.ok) throw new Error(dados.erro || 'Erro na requisição');
  return dados;
}

const api = {
  get: (c) => requisicao(c),
  post: (c, corpo) => requisicao(c, 'POST', corpo),
  put: (c, corpo) => requisicao(c, 'PUT', corpo),
  patch: (c, corpo) => requisicao(c, 'PATCH', corpo),
  delete: (c) => requisicao(c, 'DELETE'),
};