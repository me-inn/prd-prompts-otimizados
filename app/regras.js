// Regras do Sobra. Sem dependências: roda no navegador e no Node.
// No produto, a IA só transforma a frase em dados. A conta é sempre feita aqui.
(function (raiz) {
  const CATEGORIAS = {
    Mercado: ['mercado', 'feira', 'padaria', 'açougue', 'hortifruti'],
    Comida: ['almoço', 'almoco', 'jantar', 'lanche', 'pizza', 'ifood', 'restaurante', 'café', 'cafe', 'cafés', 'cafes'],
    Transporte: ['uber', 'ônibus', 'onibus', 'metrô', 'metro', 'gasolina', 'táxi', 'taxi', 'estacionamento'],
    Casa: ['aluguel', 'luz', 'água', 'agua', 'internet', 'gás', 'condomínio', 'condominio'],
    Saúde: ['farmácia', 'farmacia', 'remédio', 'remedio', 'médico', 'medico', 'dentista'],
    Trabalho: ['domínio', 'dominio', 'hospedagem', 'software', 'assinatura', 'curso'],
  };
  const palavras = (t) => t.toLowerCase().split(/[^\p{L}]+/u);
  const categoria = (t) => {
    const p = palavras(t);
    for (const nome in CATEGORIAS) if (CATEGORIAS[nome].some((c) => p.includes(c))) return nome;
    return null;
  };
  const numero = (s) => Number(s.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));

  // Devolve null se não há valor e 'varios' se não dá para saber qual é o valor.
  function valor(texto) {
    const t = texto.toLowerCase().replace(/\bdia\s+\d{1,2}\b/g, ' ');
    const n = '(\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)';
    const marcado = [...t.matchAll(new RegExp('r\\$\\s*' + n + '(\\s*mil\\b)?|' + n + '\\s*(mil\\b|reais\\b|real\\b|conto)', 'g'))];
    if (marcado.length > 1) return 'varios';
    if (marcado.length === 1) {
      const m = marcado[0];
      return numero(m[1] || m[3]) * (m[2] || m[4] === 'mil' ? 1000 : 1);
    }
    const soltos = [...t.matchAll(new RegExp(n, 'g'))];
    if (!soltos.length) return null;
    return soltos.length > 1 ? 'varios' : numero(soltos[0][1]);
  }
  function dia(texto) {
    const m = texto.toLowerCase().match(/\bdia\s+(\d{1,2})\b/);
    return m && +m[1] >= 1 && +m[1] <= 31 ? +m[1] : null;
  }

  function interpretar(texto) {
    const t = texto.toLowerCase();
    if (/\b(apaga|desfaz|desfazer|cancela)/.test(t)) return { tipo: 'desfazer' };
    if (/\b(invest|ações|cripto|bitcoin|empréstimo|emprestimo)/.test(t)) return { tipo: 'fora' };
    const v = valor(t);
    if (/\b(quanto|posso gastar|sobra)\b/.test(t)) return { tipo: 'pergunta', valor: typeof v === 'number' ? v : null };
    if (v === 'varios') return { tipo: 'duvida', motivo: 'varios' };
    if (v === null) return { tipo: 'duvida', motivo: 'sem-valor' };
    if (v <= 0) return { tipo: 'duvida', motivo: 'sem-valor' };
    const d = dia(t);
    if (/\b(guardar|juntar|reservar|meta)\b/.test(t)) return { tipo: 'reserva', valor: v };
    if (/\b(vou receber|recebo|vai cair|vai entrar)\b/.test(t))
      return d ? { tipo: 'previsto', valor: v, dia: d } : { tipo: 'duvida', motivo: 'sem-dia' };
    if (/\b(recebi|ganhei|caiu|entrou|tenho)\b/.test(t)) return { tipo: 'entrada', valor: v };
    if (d && !/\b(gastei|paguei|comprei)\b/.test(t))
      return { tipo: 'conta', valor: v, dia: d, categoria: categoria(t) || 'Outros', texto };
    return { tipo: 'gasto', valor: v, categoria: categoria(t), texto };
  }

  // Dias de hoje até a próxima ocorrência do dia do mês. Dia 31 vira o último dia nos meses curtos.
  function diasAte(d, hoje) {
    const base = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const no = (mes) => {
      const ultimo = new Date(base.getFullYear(), mes + 1, 0).getDate();
      return new Date(base.getFullYear(), mes, Math.min(d, ultimo));
    };
    let alvo = no(base.getMonth());
    if (alvo < base) alvo = no(base.getMonth() + 1);
    return Math.round((alvo - base) / 864e5);
  }

  // O dinheiro previsto só define o prazo. Ele nunca entra no saldo antes de cair.
  function calcular(itens, hoje) {
    const soma = (tipo) => itens.filter((i) => i.tipo === tipo).reduce((a, i) => a + i.valor, 0);
    const saldo = soma('entrada') - soma('gasto');
    const previstos = itens.filter((i) => i.tipo === 'previsto').map((i) => diasAte(i.dia, hoje)).filter((d) => d > 0);
    const prazo = previstos.length ? Math.min(...previstos) : 30;
    const contas = itens.filter((i) => i.tipo === 'conta' && diasAte(i.dia, hoje) <= prazo).reduce((a, i) => a + i.valor, 0);
    const reserva = soma('reserva');
    const livre = saldo - contas - reserva;
    return { saldo, contas, reserva, livre, prazo, prazoPadrao: !previstos.length, porDia: Math.max(0, livre / prazo) };
  }
  const api = { interpretar, calcular, diasAte, valor, categoria, CATEGORIAS: Object.keys(CATEGORIAS).concat('Outros') };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Regras = api;
})(this);
