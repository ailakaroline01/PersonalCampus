const CATEGORIAS = ['Prova', 'Trabalho', 'Entrega', 'Compromisso pessoal', 'Outro'];

// cor usada quando o evento não tem disciplina
const COR_CATEGORIA = {
  'Prova': '#d6336c',
  'Trabalho': '#e0662b',
  'Entrega': '#0891b2',
  'Compromisso pessoal': '#0e9f6e',
  'Outro': '#6b6b7b',
};

// "2026-11-20" vira "20/11/2026"
const formatarData = (s) => s.split('-').reverse().join('/');

// data de hoje no formato "AAAA-MM-DD" (usa o fuso do navegador)
function hoje() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

// cor do evento: a da disciplina, ou a da categoria
const corDoEvento = (e) => e.disciplina_cor || COR_CATEGORIA[e.categoria] || COR_CATEGORIA['Outro'];

// "08:00:00" vira "08:00"
const horaCurta = (t) => (t || '').slice(0, 5);

// quantos dias faltam até uma data "AAAA-MM-DD" (0 = hoje, negativo = já passou)
const diasAte = (iso) =>
  Math.round((new Date(iso + 'T00:00') - new Date(hoje() + 'T00:00')) / 86400000);