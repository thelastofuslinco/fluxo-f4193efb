/* Fonte única de preços, regras, prazos e pessoas fictícias.
   Canvas, telas e percurso leem daqui. Preços e regras vêm de docs/01 e docs/07. */
var DADOS = {
  academia: {
    nome: 'Medida Exata', slogan: 'Transformando vidas desde 1994',
    unidade: 'Cidade Universitária'
  },
  inicioHistoria: '2027-01-04',

  equipe: {
    bruna:  { nome: 'Bruna',  papel: 'Atendente' },
    carlos: { nome: 'Carlos', papel: 'Atendente' },
    renata: { nome: 'Renata', papel: 'Gestora' },
    paulo:  { nome: 'Paulo',  papel: 'Financeiro' }
  },

  modalidades: { musculacao: 'Musculação', coletivas: 'Aulas coletivas', natacao: 'Natação', hidro: 'Hidroginástica', karate: 'Karatê' },

  periodos: {
    flex:    { nome: 'Flex',    duracao: 'Mensal',    meses: 1,  parcelas: 1,  garantia: 0, trancar: 0 },
    plus:    { nome: 'Plus',    duracao: 'Semestral', meses: 6,  parcelas: 6,  garantia: 6, trancar: 30 },
    premium: { nome: 'Premium', duracao: 'Anual',     meses: 12, parcelas: 12, garantia: 6, trancar: 60 }
  },

  /* preco: valor de cada parcela; null = sem preço. limites: vezes por semana; 0 = sem limite */
  pacotes: {
    musc:       { nome: 'Musculação', limites: { musculacao: 0 }, preco: { flex: 100, plus: 95, premium: 90 } },
    muscCol:    { nome: 'Musculação + coletivas de solo', limites: { musculacao: 0, coletivas: 2 }, preco: { flex: 130, plus: 125, premium: 120 } },
    nat2:       { nome: 'Natação 2x na semana', limites: { natacao: 2 }, preco: { flex: 140, plus: 130, premium: 125 } },
    hidro:      { nome: 'Hidroginástica', limites: { hidro: 2 }, preco: { flex: 140, plus: 130, premium: 125 } },
    muscColNat: { nome: 'Musculação + coletivas + natação', limites: { musculacao: 0, coletivas: 2, natacao: 2 }, preco: { flex: 170, plus: 160, premium: 150 } },
    muscColHid: { nome: 'Musculação + coletivas + hidroginástica', limites: { musculacao: 0, coletivas: 2, hidro: 2 }, preco: { flex: 170, plus: 160, premium: 150 } },
    nat4:       { nome: 'Natação 4x na semana', limites: { natacao: 4 }, preco: { flex: 200, plus: 190, premium: 180 } },
    completo:   { nome: 'Plano completo', limites: { musculacao: 0, coletivas: 0, natacao: 0, hidro: 0, karate: 0 }, preco: { flex: 210, plus: 195, premium: 185 } },
    karate:     { nome: 'Karatê', limites: { karate: 0 }, preco: { flex: null, plus: null, premium: null } }
  },

  regras: {
    descontoMaximo: 10,       /* exemplo; a academia define por plano, na tela do pacote */
    combinarAte: 15,          /* exemplo: dias para combinar a primeira parcela */
    paradoDias: 2,
    tolerancia: 5,            /* parcela vencida há mais disso = inadimplente */
    avisos: [30, 15, 5, 0],
    avisosMensal: [5, 0],
    inativoDias: 7,
    ausenciaDias: 10
  },

  motivos: {
    perdido: ['Preço', 'Distância', 'Horário', 'Escolheu outra academia', 'Não respondeu', 'Sem interesse no momento', 'Outro'],
    cancelamento: ['Preço', 'Mudança de endereço', 'Falta de tempo', 'Motivo pessoal', 'Insatisfação com o atendimento', 'Insatisfação com a estrutura', 'Outro'],
    trancamento: ['Viagem', 'Trabalho ou estudo', 'Motivo pessoal', 'Outro']
  },
  /* Cores de status. Este é o único lugar que diz o que é bom, médio, ruim ou neutro.
     O laranja fica para a marca e para as ações, nunca para status. */
  niveis: {
    bom:    { icone: 'certo',   cor: 'Verde',    nome: 'está bem' },
    medio:  { icone: 'relogio', cor: 'Amarelo',  nome: 'pede atenção' },
    ruim:   { icone: 'exclama', cor: 'Vermelho', nome: 'resolver logo' },
    neutro: { icone: 'menos',   cor: 'Cinza',    nome: 'sem urgência' }
  },
  status: {
    ativo: 'bom', pago: 'bom', compareceu: 'bom', renovou: 'bom', presente: 'bom', matricula: 'bom', liberado: 'bom', emitido: 'bom', tranquilo: 'bom', decidido: 'bom',
    agendado: 'medio', trancado: 'medio', venceDepois: 'medio', venceEmBreve: 'medio', venceHoje: 'medio', parado: 'medio', aguardando: 'medio', semResponsavel: 'medio', riscoMedio: 'medio', quaseCheia: 'medio', abaixoDaMeta: 'medio',
    inadimplente: 'ruim', debito: 'ruim', vencido: 'ruim', cancelado: 'ruim', perdido: 'ruim', faltou: 'ruim', riscoAlto: 'ruim', recusado: 'ruim', longeDaMeta: 'ruim',
    inativo: 'neutro', aVencer: 'neutro', novo: 'neutro', informacao: 'neutro'
  },
  metaExemplo: { bom: 35, medio: 20 },   /* exemplo: de cada 100 interessados, quantos viram alunos */

  origens: ['Instagram', 'Indicação', 'Site', 'WhatsApp', 'Passou na porta', 'Outra'],
  pagamentos: ['Pix', 'Dinheiro', 'Cartão de débito', 'Cartão de crédito'],
  etapas: { novo: 'Novo contato', atendimento: 'Atendimento', visita: 'Visita agendada', aula: 'Aula experimental', negociacao: 'Negociação', matricula: 'Matrícula' },

  fases: {
    1: { nome: 'Fase 1', texto: 'entra primeiro', resumo: 'Interessados, agenda, matrícula, alunos, renovação, cancelamento e planos.' },
    2: { nome: 'Fase 2', texto: 'depois', resumo: 'Cobrança automática, trancamento, turmas, alunos em risco e painel.' },
    3: { nome: 'Fase 3', texto: 'por último', resumo: 'WhatsApp, assinatura pelo celular, catraca, metas e comissões.' },
    4: { nome: 'Futuro', texto: 'sem data', resumo: 'Nota fiscal, treino, área do aluno, Wellhub e TotalPass.' }
  },

  /* Protagonista da história */
  marina: {
    nome: 'Marina Alves', telefone: '(82) 90000-0101', cpf: '000.000.001-XX', nascimento: '1996-03-14',
    origem: 'Instagram', interesse: 'Emagrecer e ter companhia para treinar',
    pacote: 'muscCol', periodo: 'plus'
  },
  telefoneDeOutro: '(82) 90000-0202',

  interessados: [
    { id: 'jonas', nome: 'Jonas Melo', etapa: 'novo', dono: null, sem: 0, tarefa: true, nota: 'Chegou pelo site' },
    { id: 'livia', nome: 'Lívia Prado',   etapa: 'atendimento', dono: 'bruna',  sem: 3, tarefa: false, nota: 'Quer natação à noite' },
    { id: 'otavio', nome: 'Otávio Reis',   etapa: 'atendimento', dono: 'bruna',  sem: 0, nota: 'Retorno marcado' },
    { id: 'celia', nome: 'Célia Nunes',   etapa: 'visita',      dono: 'bruna',  sem: 0, visita: { hora: '09:00' } },
    { id: 'rafael', nome: 'Rafael Lins',   etapa: 'aula',        dono: 'bruna',  sem: 0, visita: { hora: '19:00', confirmada: true } },
    { id: 'dora', nome: 'Dora Teles',    etapa: 'negociacao',  dono: 'bruna',  sem: 1, nota: 'Hidroginástica Plus' },
    { id: 'igor', nome: 'Igor Sena',     etapa: 'matricula',   dono: 'bruna',  sem: 0, nota: 'Musculação Flex' }
  ],

  transferido: { id: 'diego', nome: 'Diego Ramos', etapa: 'atendimento', dono: 'bruna', sem: 0, tarefa: true, nota: 'Veio de Carlos' },

  /* termino: dias a partir de hoje; atraso: dias da parcela vencida mais antiga */
  alunos: [
    { id: 'sergio', nome: 'Sérgio Bastos',  pacote: 'musc',       periodo: 'flex',    termino: 0,   dono: 'bruna' },
    { id: 'helena', nome: 'Helena Couto',   pacote: 'hidro',      periodo: 'premium', termino: 15,  dono: 'bruna' },
    { id: 'tiago', nome: 'Tiago Moura',    pacote: 'nat2',       periodo: 'plus',    termino: 30,  dono: 'carlos' },
    { id: 'alice', nome: 'Alice Freire',   pacote: 'musc',       periodo: 'plus',    termino: -3,  dono: 'bruna' },
    { id: 'bento', nome: 'Bento Farias',   pacote: 'completo',   periodo: 'premium', termino: 120, atraso: 9, telefone: '(82) 90000-0404', dono: 'carlos' },
    { id: 'nina', nome: 'Nina Rocha',     pacote: 'muscColNat', periodo: 'premium', termino: 200, trancada: true, dono: 'bruna' },
    { id: 'vitor', nome: 'Vítor Paes',     pacote: 'nat4',       periodo: 'plus',    inicio: 6,    dono: 'bruna' },
    { id: 'joana', nome: 'Joana Brito',    pacote: 'musc',       periodo: 'flex',    termino: -20, dono: 'carlos' },
    { id: 'mauro', nome: 'Mauro Leal',     pacote: 'muscCol',    periodo: 'plus',    termino: 60, cancelada: true, atraso: 34, telefone: '(82) 90000-0505', dono: 'bruna' },
    { id: 'lucas', nome: 'Lucas Prado',    pacote: 'karate',     periodo: 'flex',    termino: 12,  dono: 'carlos' }
  ],

  /* Números inventados para o painel. Conversão e valor médio são calculados na tela. */
  painel: { criados: 40, matriculados: 14, pagantes: 212, semPreco: 6, faturamento: 26500, cancelamentos: 5,
    motivos: [['Mudança de endereço', 2], ['Falta de tempo', 2], ['Preço', 1]],
    origens: [['Instagram', 16, 6], ['Indicação', 10, 5], ['WhatsApp', 9, 2], ['Site', 5, 1]] }
};

/* ---------- datas, dinheiro e regras ---------- */
var R = (function () {
  function d(iso) { return new Date(iso + 'T12:00:00Z'); }
  function iso(x) { return x.toISOString().slice(0, 10); }
  function dias(a, n) { var x = d(a); x.setUTCDate(x.getUTCDate() + n); return iso(x); }
  function meses(a, n) {
    var x = d(a), dia = x.getUTCDate();
    x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + n);
    var ult = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate();
    x.setUTCDate(Math.min(dia, ult)); return iso(x);
  }
  function entre(a, b) { return Math.round((d(b) - d(a)) / 864e5); }
  function curta(a) { return a.slice(8) + '/' + a.slice(5, 7); }
  function data(a) { return curta(a) + '/' + a.slice(0, 4); }
  function semana(a) { return ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][d(a).getUTCDay()]; }
  function Semana(a) { var s = semana(a); return s.charAt(0).toUpperCase() + s.slice(1); }
  function util(a, n) { var x = a; while (n > 0) { x = dias(x, 1); var w = d(x).getUTCDay(); if (w && w < 6) n--; } return x; }
  /* a academia não marca nada para domingo: passa para segunda */
  function daqui(a, n) { var x = dias(a, n); return d(x).getUTCDay() === 0 ? dias(x, 1) : x; }
  function digitos(t) { var x = String(t).replace(/\D/g, ''); return x.length > 11 && x.slice(0, 2) === '55' ? x.slice(2) : x; }
  function dinheiro(v) {
    if (v === null || v === undefined) return 'Sem preço';
    var c = Math.round(v * 100) % 100 !== 0;
    return 'R$\u00a0' + v.toLocaleString('pt-BR', { minimumFractionDigits: c ? 2 : 0, maximumFractionDigits: 2 });
  }
  function termino(inicio, periodo) { return dias(meses(inicio, DADOS.periodos[periodo].meses), -1); }
  function idade(nasc, hoje) { var a = +hoje.slice(0, 4) - +nasc.slice(0, 4); return hoje.slice(5) < nasc.slice(5) ? a - 1 : a; }

  /* Monta o contrato a partir da tabela. garantido = valor anterior que vale nos primeiros 6 meses */
  function contrato(precos, p, garantido, limites) {
    var per = DADOS.periodos[p.periodo], tabela = precos[p.pacote][p.periodo], semPreco = tabela === null;
    var valor = semPreco ? 0 : Math.round(tabela * (100 - (p.desconto || 0))) / 100, parcelas = [];
    for (var i = 0; i < per.parcelas; i++) {
      var usa = garantido != null && i < per.garantia ? garantido : valor;
      parcelas.push({ n: i + 1, vence: meses(p.inicio, i), valor: usa, paga: semPreco ? p.inicio : null, forma: semPreco ? 'Sem cobrança' : null });
    }
    return { pacote: p.pacote, periodo: p.periodo, desconto: p.desconto || 0, inicio: p.inicio, termino: termino(p.inicio, p.periodo),
      tabela: tabela, valor: valor, limites: limites ? Object.assign({}, limites[p.pacote]) : null, semPreco: semPreco, parcelas: parcelas,
      total: parcelas.reduce(function (s, x) { return s + x.valor; }, 0) };
  }

  /* Situação do aluno, na ordem definida nos requisitos */
  function situacao(a) {
    var r = DADOS.regras, devendo = (a.atraso || 0) > r.tolerancia, s;
    if (a.cancelada) s = 'cancelado';
    else if (devendo) s = 'inadimplente';
    else if (a.trancada) s = 'trancado';
    else if (a.inicioEm > 0) s = 'agendado';
    else if (a.terminoEm >= -r.inativoDias) s = 'ativo';
    else s = 'inativo';
    return { s: s, debito: devendo };
  }
  function avisosDe(periodo) { return periodo === 'flex' ? DADOS.regras.avisosMensal : DADOS.regras.avisos; }
  function limite(n) { return n ? n + ' vezes por semana' : 'sem limite'; }
  function inclui(lims) {
    var ks = Object.keys(lims), livre = ks.every(function (m) { return !lims[m]; });
    if (livre && ks.length === 1) return 'Sem limite semanal';
    if (livre && ks.length === Object.keys(DADOS.modalidades).length) return 'Todas as modalidades, sem limite semanal';
    var t = ks.map(function (m) { return DADOS.modalidades[m].toLowerCase() + (lims[m] ? ' ' + lims[m] + 'x por semana' : ''); });
    var s = t.length > 1 ? t.slice(0, -1).join(', ') + ' e ' + t[t.length - 1] : t[0];
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function plano(p) { return DADOS.pacotes[p.pacote].nome + ', ' + DADOS.periodos[p.periodo].nome; }
  return { util: util, daqui: daqui, digitos: digitos, dias: dias, meses: meses, entre: entre, curta: curta, data: data, semana: semana, Semana: Semana, dinheiro: dinheiro, termino: termino,
    idade: idade, contrato: contrato, situacao: situacao, avisosDe: avisosDe, limite: limite, inclui: inclui, plano: plano };
})();
