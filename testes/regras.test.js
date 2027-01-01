const test = require('node:test');
const assert = require('node:assert');
const { interpretar, calcular, diasAte, valor } = require('../app/regras.js');
const hoje = new Date(2027, 0, 5);

test('lê valores em formato brasileiro', () => {
  assert.equal(valor('gastei R$ 1.234,56'), 1234.56);
  assert.equal(valor('gastei 32 no mercado'), 32);
  assert.equal(valor('recebi 2 mil'), 2000);
  assert.equal(valor('2 cafés por 14 reais'), 14);
});
test('pergunta em vez de adivinhar', () => {
  assert.equal(interpretar('gastei no mercado').motivo, 'sem-valor');
  assert.equal(interpretar('mercado 30 e farmácia 20').motivo, 'varios');
  assert.equal(interpretar('vou receber 2000').motivo, 'sem-dia');
  assert.equal(interpretar('gastei 50 com a Bia').categoria, null);
});
test('separa gasto, conta, entrada, previsão e reserva', () => {
  assert.equal(interpretar('gastei 32 no mercado').categoria, 'Mercado');
  assert.deepEqual([interpretar('aluguel 1200 dia 10').tipo, interpretar('aluguel 1200 dia 10').dia], ['conta', 10]);
  assert.equal(interpretar('recebi 3000 de um projeto').tipo, 'entrada');
  assert.equal(interpretar('vou receber 2000 dia 20').tipo, 'previsto');
  assert.equal(interpretar('quero guardar 300').tipo, 'reserva');
});
test('não dá conselho de investimento', () => assert.equal(interpretar('devo investir 500 em ações?').tipo, 'fora'));
test('dinheiro previsto define o prazo, mas não entra no saldo', () => {
  const r = calcular([
    { tipo: 'entrada', valor: 3000 }, { tipo: 'conta', valor: 1200, dia: 10 },
    { tipo: 'previsto', valor: 2000, dia: 20 }, { tipo: 'reserva', valor: 300 }, { tipo: 'gasto', valor: 30 },
  ], hoje);
  assert.equal(r.saldo, 2970); assert.equal(r.livre, 1470); assert.equal(r.prazo, 15); assert.equal(r.porDia, 98);
});
test('conta que vence depois do próximo dinheiro fica fora', () => {
  const r = calcular([{ tipo: 'entrada', valor: 1000 }, { tipo: 'previsto', valor: 1, dia: 10 }, { tipo: 'conta', valor: 500, dia: 25 }], hoje);
  assert.equal(r.livre, 1000);
});
test('sem previsão usa 30 dias, e o valor por dia nunca é negativo', () => {
  const r = calcular([{ tipo: 'gasto', valor: 90 }], hoje);
  assert.equal(r.prazo, 30); assert.equal(r.porDia, 0); assert.equal(r.livre, -90);
});
test('dia 31 cai no último dia de um mês curto', () => assert.equal(diasAte(31, new Date(2027, 1, 20)), 8));
test('critérios de aceite do PRD', () => {
  const c = (m) => interpretar(m);
  assert.deepEqual([c('gastei 32 no mercado').tipo, c('gastei 32 no mercado').valor], ['gasto', 32]);
  assert.deepEqual([c('2 cafés por 14 reais').valor, c('2 cafés por 14 reais').categoria], [14, 'Comida']);
  assert.equal(c('gastei no mercado').tipo, 'duvida');
  const antes = [{ tipo: 'entrada', valor: 100 }];
  assert.equal(calcular([...antes, c('vou receber 2000 dia 20')], hoje).saldo, calcular(antes, hoje).saldo);
});
