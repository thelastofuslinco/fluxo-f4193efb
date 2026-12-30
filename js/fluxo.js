/* Mapa do fluxo: telas, módulos, eventos (setas) e percurso guiado. */
var FLUXO = (function () {
  function sempre() { return true; }
  function de(a, b) { return function (S) { return S.marco >= a && S.marco <= b && !(S.lead && S.lead.status === 'perdido'); }; }
  function apos(m) { return function (S) { return S.marco >= m; }; }
  /* quem: 'bruna' é quem estiver usando o sistema; 'renata' e 'paulo' são passos só deles, e a tela avisa a troca.
     c e l: coluna e linha no canvas. marco: momento da história em que a tela aparece. ok: o estado atual serve? */
  var telas = {
    hoje:        { nome: 'Hoje', mod: 'entrada', quem: 'bruna', menu: 'hoje', marco: 0, ok: sempre, c: 0, l: 0 },
    entrar:      { nome: 'Entrar no sistema', mod: 'entrada', quem: 'bruna', marco: 0, ok: sempre, c: 0, l: 1 },
    novo:        { nome: 'Novo interessado', mod: 'captacao', quem: 'bruna', menu: 'funil', marco: 0, ok: sempre, c: 1, l: 0 },
    funil:       { nome: 'Lista de interessados', mod: 'captacao', quem: 'bruna', menu: 'funil', marco: 1, ok: function (S) { return S.marco >= 1; }, c: 2, l: 0 },
    distribuir:  { nome: 'Definir quem atende', mod: 'captacao', quem: 'renata', menu: 'funil', marco: 0, ok: sempre, c: 2, l: 1 },
    interessado: { nome: 'Conversa com o interessado', mod: 'captacao', quem: 'bruna', menu: 'funil', marco: 1, ok: function (S) { return S.marco >= 1; }, c: 3, l: 0 },
    repetido:    { nome: 'Telefone já cadastrado', mod: 'captacao', quem: 'bruna', menu: 'funil', marco: 0, ok: sempre, c: 1, l: 1 },
    perdido:     { nome: 'Perdido, com motivo', mod: 'captacao', quem: 'bruna', menu: 'funil', marco: 1, ok: de(1, 6), c: 3, l: 1 },
    agenda:      { nome: 'Agenda', mod: 'agenda', quem: 'bruna', menu: 'agenda', marco: 2, ok: function (S) { return S.marco >= 2; }, c: 4, l: 0 },
    visita:      { nome: 'Compareceu ou não', mod: 'agenda', quem: 'bruna', menu: 'agenda', marco: 2, ok: de(2, 2), c: 5, l: 0, prep: function (S) { S.hoje = S.lead.aula.dia; } },
    proposta:    { nome: 'Plano, preço e desconto', mod: 'matricula', quem: 'bruna', menu: 'funil', marco: 3, ok: de(3, 3), c: 5, l: 2 },
    desconto:    { nome: 'Desconto acima do limite', mod: 'matricula', quem: 'renata', menu: 'funil', marco: 3, ok: function (S) { return S.marco === 3 && S.prop.desconto > S.desc[S.prop.pacote] && S.lead.status === 'aberto'; }, prep: function (S) { S.prop.desconto = Math.min(100, S.desc[S.prop.pacote] + 5); S.prop.liberado = 0; }, c: 5, l: 3 },
    cadastro:    { nome: 'Completar o cadastro', mod: 'matricula', quem: 'bruna', menu: 'funil', marco: 4, ok: de(4, 4), c: 4, l: 2 },
    responsavel: { nome: 'Responsável legal', mod: 'matricula', quem: 'bruna', menu: 'funil', marco: 4, ok: function (S) { return S.marco === 4 && R.idade(S.pessoa.nascimento, S.hoje) < 18; }, prep: function (S) { S.pessoa.nascimento = R.dias(R.meses(S.hoje, -12 * 16), -40); }, c: 4, l: 3 },
    contrato:    { nome: 'Contrato assinado', mod: 'matricula', quem: 'bruna', menu: 'funil', marco: 5, ok: de(5, 5), c: 3, l: 2 },
    pagamento:   { nome: 'Pagamento e ativação', mod: 'matricula', quem: 'bruna', menu: 'funil', marco: 6, ok: de(6, 6), c: 2, l: 2 },
    aluno:       { nome: 'Ficha do aluno', mod: 'alunos', quem: 'bruna', menu: 'alunos', marco: 7, ok: function (S) { return S.marco >= 7; }, c: 1, l: 2 },
    receber:     { nome: 'Registrar pagamento', mod: 'alunos', quem: 'bruna', menu: 'alunos', marco: 8, ok: apos(7), c: 0, l: 2 },
    alunos:      { nome: 'Busca de alunos', mod: 'alunos', quem: 'bruna', menu: 'alunos', marco: 7, ok: function (S) { return S.marco >= 7; }, c: 0, l: 3 },
    vencidas:    { nome: 'Parcelas vencidas', mod: 'atrasos', quem: 'bruna', menu: 'alunos', marco: 7, ok: sempre, c: 2, l: 3 },
    atraso:      { nome: 'Ficha com débito', mod: 'atrasos', quem: 'bruna', menu: 'alunos', marco: 7, ok: sempre, c: 3, l: 3 },
    renovacoes:  { nome: 'Avisos de vencimento', mod: 'renovacao', quem: 'bruna', menu: 'renovacoes', marco: 9, ok: function (S) { return S.marco >= 9 || !!S.mat && !!S.mat.cancelada; }, c: 0, l: 4 },
    renovar:     { nome: 'Renovar com o aceite', mod: 'renovacao', quem: 'bruna', menu: 'renovacoes', marco: 9, ok: function (S) { return S.marco >= 9 || !!S.mat && !!S.mat.cancelada; }, c: 1, l: 4 },
    garantia:    { nome: 'Garantia de preço', mod: 'renovacao', quem: 'renata', menu: 'renovacoes', marco: 9, ok: function (S) { return Hist.podeGarantir(S); }, c: 1, l: 5,
      prep: function (S) { var m = S.mat; if (m.semPreco || !DADOS.periodos[m.periodo].garantia) return; S.precos[m.pacote][m.periodo] = Math.max(m.valor, m.tabela) + 15; Hist.ev(S, 'Renata', 'Exemplo: a tabela subiu para ' + R.dinheiro(S.precos[m.pacote][m.periodo]), ['Manteve o valor de quem já está matriculado']); } },
    naorenova:   { nome: 'Não quer renovar', mod: 'renovacao', quem: 'bruna', menu: 'renovacoes', marco: 9, ok: function (S) { return S.marco === 9 && !S.mat.cancelada && !Hist.venceu(S); }, c: 0, l: 5 },
    cancelar:    { nome: 'Pedido e motivo', mod: 'cancelamento', quem: 'bruna', menu: 'alunos', marco: 8, ok: apos(7), c: 2, l: 4 },
    decisao:     { nome: 'Decisão da gestora', mod: 'cancelamento', quem: 'renata', menu: 'alunos', marco: 8, ok: function (S) { return !!(S.cancel && S.mat); }, prep: function (S) { Hist.A.pedirCancelar(S, 'Falta de tempo'); }, c: 3, l: 4 },
    planos:      { nome: 'Tabela de preços', mod: 'planos', quem: 'bruna', menu: 'planos', marco: 0, ok: sempre, c: 4, l: 4 },
    pacote:      { nome: 'Preço e vezes por semana', mod: 'planos', quem: 'renata', menu: 'planos', marco: 0, ok: sempre, c: 5, l: 4 },
    whatsapp:    { nome: 'Mensagens automáticas', curto: 'WhatsApp', icone: 'conversa', mod: 'whatsapp', quem: 'bruna', c: 4, l: 1 },
    trancar:     { nome: 'Pedido e condições', curto: 'Trancar', icone: 'pausa', mod: 'trancamento', quem: 'bruna', c: 1, l: 3 },
    cobranca:    { nome: 'Pix, boleto e cartão', curto: 'Cobrança', icone: 'dinheiro', mod: 'cobranca', quem: 'paulo', c: 6.45, l: 0 },
    assinatura:  { nome: 'Contrato pelo celular', curto: 'Assinatura', icone: 'papel', mod: 'assinatura', quem: 'bruna', c: 6.45, l: 2 },
    risco:       { nome: 'Quem pode sair', curto: 'Em risco', icone: 'alerta', mod: 'risco', quem: 'bruna', c: 8.25, l: 0 },
    turmas:      { nome: 'Lista de presença', curto: 'Turmas', icone: 'lista', mod: 'turmas', quem: 'bruna', c: 7.35, l: 0 },
    catraca:     { nome: 'Entradas do dia', curto: 'Catraca', icone: 'porta', mod: 'catraca', quem: 'bruna', c: 7.35, l: 1 },
    painel:      { nome: 'Resultados do mês', curto: 'Painel', icone: 'grafico', menu: 'painel', mod: 'painel', quem: 'renata', c: 8.25, l: 1 },
    metas:       { nome: 'Andamento da equipe', curto: 'Metas', icone: 'grafico', mod: 'metas', quem: 'renata', c: 8.25, l: 2 },
    treino:      { nome: 'Exercícios e revisão', curto: 'Treino', icone: 'papel', mod: 'treino', quem: 'bruna', c: 7.35, l: 3 },
    area:        { nome: 'O aluno no celular', curto: 'Área do aluno', icone: 'celular', mod: 'area', quem: 'bruna', c: 8.25, l: 3 },
    parceiros:   { nome: 'Entradas de parceiros', curto: 'Parceiros', icone: 'porta', mod: 'parceiros', quem: 'bruna', c: 7.35, l: 2 },
    nota:        { nome: 'Emissão automática', curto: 'Notas', icone: 'papel', mod: 'nota', quem: 'paulo', c: 6.45, l: 1 }
  };
  Object.keys(telas).forEach(function (k) { var t = telas[k]; if (t.marco == null) { t.marco = 0; t.ok = sempre; } });

  /* zonas: [coluna, linha, colunas, linhas] */
  var modulos = {
    entrada:     { nome: 'Entrada e hoje', fase: 1, zonas: [[0, 0, 1, 2]] },
    captacao:    { nome: 'Interessados', fase: 1, zonas: [[1, 0, 3, 2]] },
    agenda:      { nome: 'Agenda', fase: 1, zonas: [[4, 0, 2, 1]] },
    matricula:   { nome: 'Matrícula', fase: 1, zonas: [[2, 2, 4, 1], [4, 2, 2, 2]] },
    alunos:      { nome: 'Alunos', fase: 1, zonas: [[0, 2, 2, 1], [0, 2, 1, 2]] },
    renovacao:   { nome: 'Renovação', fase: 1, zonas: [[0, 4, 2, 2]] },
    atrasos:     { nome: 'Parcelas em atraso', fase: 1, zonas: [[2, 3, 2, 1]] },
    cancelamento:{ nome: 'Cancelamento', fase: 1, zonas: [[2, 4, 2, 1]] },
    planos:      { nome: 'Planos', fase: 1, zonas: [[4, 4, 2, 1]] },
    trancamento: { nome: 'Trancamento', fase: 2, zonas: [[1, 3, 1, 1]] },
    cobranca:    { nome: 'Cobrança', fase: 2, zonas: [[6.45, 0, 1, 1]] },
    turmas:      { nome: 'Turmas e presença', fase: 2, zonas: [[7.35, 0, 1, 1]] },
    risco:       { nome: 'Alunos em risco', fase: 2, zonas: [[8.25, 0, 1, 1]] },
    painel:      { nome: 'Painel', fase: 2, zonas: [[8.25, 1, 1, 1]] },
    whatsapp:    { nome: 'WhatsApp', fase: 3, zonas: [[4, 1, 1, 1]] },
    assinatura:  { nome: 'Assinatura', fase: 3, zonas: [[6.45, 2, 1, 1]] },
    catraca:     { nome: 'Catraca', fase: 3, zonas: [[7.35, 1, 1, 1]] },
    metas:       { nome: 'Metas e comissões', fase: 3, zonas: [[8.25, 2, 1, 1]] },
    treino:      { nome: 'Treino', fase: 4, zonas: [[7.35, 3, 1, 1]] },
    area:        { nome: 'Área do aluno', fase: 4, zonas: [[8.25, 3, 1, 1]] },
    parceiros:   { nome: 'Wellhub e TotalPass', fase: 4, zonas: [[7.35, 2, 1, 1]] },
    nota:        { nome: 'Nota fiscal', fase: 4, zonas: [[6.45, 1, 1, 1]] }
  };

  /* Desfecho que não é tela */
  var fins = { inativo: { c: 2, l: 5, y: 20, texto: 'Passa a inativo. O histórico fica guardado, e a pessoa pode voltar com nova matrícula.' } };

  /* Medidas do canvas */
  var X = 800, Y = 660, W = 480, H = 352, CAP = 52, eixo = CAP + 150;
  function px(k, f) { return telas[k].c * X + W * (f == null ? .5 : f); }
  function py(k) { return telas[k].l * Y; }
  function base(k) { return py(k) + H; }
  function topoZ(k) { return py(k) - 96; }
  function baseZ(k) { return py(k) + H + 36; }

  /* Fita: eventos do caminho principal. acao: o mesmo botão da tela. se: quando o evento faz sentido */
  var fita = [
    { de: 'hoje', para: 'novo', texto: 'Uma pessoa pediu informações' },
    { de: 'novo', para: 'funil', texto: 'Interessada cadastrada', acao: 'cadastrar', se: function (S) { return S.marco === 0; } },
    { de: 'funil', para: 'interessado', texto: 'Atendente começou a conversa' },
    { de: 'interessado', para: 'agenda', texto: 'Aula experimental marcada', acao: 'marcar', se: em(1) },
    { de: 'agenda', para: 'visita', texto: 'Chegou o dia da aula', se: em(2) },
    { de: 'visita', para: 'proposta', texto: 'Compareceu e gostou', acao: 'compareceu' },
    { de: 'proposta', para: 'cadastro', texto: 'Aceitou a proposta', acao: 'aceitar', se: function (S) { return !Hist.acima(S); } },
    { de: 'cadastro', para: 'contrato', texto: 'Cadastro completo', acao: 'completar' },
    { de: 'contrato', para: 'pagamento', texto: 'Contrato assinado e anexado', acao: 'anexar' },
    { de: 'pagamento', para: 'aluno', texto: 'Parcela paga ou data combinada', acao: 'ativar' },
    { de: 'aluno', para: 'receber', texto: 'Veio pagar a segunda parcela', acao: 'tempo', arg: 'mes', se: function (S) { var p = Hist.aberta(S); return S.marco === 7 && ativa(S) && !!p && p.n === 2; } },
    { de: 'receber', para: 'renovacoes', texto: 'Faltam 5 dias para vencer', acao: 'tempo', arg: 'fim', se: function (S) { var p = Hist.aberta(S); return S.marco < 9 && ativa(S) && !(p && p.n === 1); } },
    { de: 'renovacoes', para: 'renovar', texto: 'Atendente falou com a aluna', se: em(9) }
  ];
  function em(m) { return function (S) { return S.marco === m && S.lead.status !== 'perdido' && !(S.mat && S.mat.cancelada); }; }
  function ativa(S) { return !!S.mat && !S.mat.cancelada && !(S.cancel && !S.cancel.fim) && !Hist.venceu(S); }
  function decidindo(S) { return S.marco === 9 && ativa(S); }
  fita.forEach(function (e) {
    e.y = py(e.para) + eixo; e.fy = base(e.para) + 12;
    if (telas[e.de].l === telas[e.para].l) { e.x = Math.min(telas[e.de].c, telas[e.para].c) * X + W + 160; e.sent = telas[e.para].c > telas[e.de].c ? 1 : -1; e.fx = e.x; }
  });
  var dirX = 5 * X + W + 310, esqX = -330;
  Object.assign(fita[5], { x: 5 * X + W + 125, y: eixo, sent: 1, larg: 170, fx: 5 * X + W, fy: base('visita') + 12 });
  Object.assign(fita[11], { x: -125, sent: 1, larg: 170, fx: -125 });

  /* laço: evento que volta para a mesma tela. lado: -1 em cima, 1 embaixo */
  function laco(k, a, b, lado) { var y = lado < 0 ? topoZ(k) : baseZ(k); return [[px(k, a), y], [px(k, a), y + lado * 42], [px(k, b), y + lado * 42], [px(k, b), y]]; }
  /* entrada: seta curta de uma fase futura, sem linha cruzando o mapa */
  function entrada(k) { return { p: [[px(k, .06), topoZ(k) - 68], [px(k, .06), topoZ(k)]], r: [px(k, .06) + 16, topoZ(k) - 62, 420] }; }

  /* Desvios. p: pontos da linha; r: rótulo [x, y, largura, alinhamento] */
  var f34 = baseZ('alunos'), rA = baseZ('perdido');
  var desvios = [
    { de: 'entrar', para: 'hoje', texto: 'Atendente entrou com a própria senha', p: [[px('entrar'), py('entrar')], [px('hoje'), base('hoje')]], r: [px('entrar') + 18, base('hoje') + 120, 200] },
    { de: 'funil', para: 'hoje', texto: DADOS.regras.paradoDias + ' dias sem conversa nem tarefa: interessado parado', p: [[px('funil', .8), topoZ('funil')], [px('funil', .8), topoZ('funil') - 60], [px('hoje', .8), topoZ('hoje') - 60], [px('hoje', .8), topoZ('hoje')]], r: [px('hoje', .8) + 260, topoZ('hoje') - 102, 800] },
    { de: 'novo', para: 'repetido', texto: 'O telefone já é de outro atendente', p: [[px('novo'), base('novo')], [px('novo'), py('repetido')]], r: [px('novo') + 18, base('novo') + 120, 200] },
    { de: 'repetido', para: 'funil', texto: 'Transferência aceita', p: [[px('repetido', 1), Y + 100], [X + W + 160, Y + 100], [X + W + 160, base('funil') + 60], [px('funil', .15), base('funil') + 60], [px('funil', .15), base('funil')]], r: [X + W + 174, base('funil') + 130, 145], acao: 'transf', arg: 'aceita', se: function (S) { return S.transf !== 'aceita'; } },
    { de: 'repetido', para: 'repetido', texto: 'Recusada: Carlos continua', p: laco('repetido', .5, .75, 1), r: [px('repetido', .75) + 14, baseZ('repetido') + 16, 280], acao: 'transf', arg: 'recusada', se: function (S) { return S.transf === 'pedida'; } },
    { de: 'funil', para: 'distribuir', texto: 'Chegou sem responsável', p: [[px('funil', .45), base('funil')], [px('funil', .45), py('distribuir')]], r: [px('funil', .45) - 168, base('funil') + 170, 150, 'd'] },
    { de: 'distribuir', para: 'funil', texto: 'Gestora definiu quem atende', p: [[px('funil', .65), py('distribuir')], [px('funil', .65), base('funil')]], r: [px('funil', .65) + 18, base('funil') + 130, 150], acao: 'distribuir', se: function (S) { return !S.donos.jonas; } },
    { de: 'interessado', para: 'interessado', texto: 'Marcou retorno', p: laco('interessado', .65, .85, -1), r: [px('interessado', .85) + 14, topoZ('interessado') - 50, 200], acao: 'retorno', se: em(1) },
    { de: 'interessado', para: 'proposta', texto: 'Quis fechar na hora', p: [[px('interessado', .8), base('interessado')], [px('interessado', .8), base('interessado') + 50], [3 * X + W + 160, base('interessado') + 50], [3 * X + W + 160, rA + 50], [px('proposta', .6), rA + 50], [px('proposta', .6), topoZ('proposta')]], r: [4 * X + 20, rA + 12, 300], acao: 'fechar', se: em(1) },
    { de: 'interessado', para: 'perdido', texto: 'Desistiu ou parou de responder', p: [[px('interessado', .4), base('interessado')], [px('interessado', .4), py('perdido')]], r: [px('interessado', .4) + 18, base('interessado') + 120, 210], se: function (S) { return S.marco < 7 && S.lead.status === 'aberto'; } },
    { de: 'visita', para: 'agenda', texto: 'Não compareceu: marcar nova data', p: [[px('visita', .4), baseZ('visita')], [px('visita', .4), baseZ('visita') + 50], [px('agenda', .85), baseZ('visita') + 50], [px('agenda', .85), baseZ('visita')]], r: [px('visita', .4) - 200, baseZ('visita') + 64, 340], acao: 'faltou' },
    { de: 'agenda', para: 'whatsapp', fase: 3, texto: 'Véspera da visita', p: [[px('agenda', .35), baseZ('agenda')], [px('agenda', .35), topoZ('whatsapp')]], r: [px('agenda', .35) + 16, baseZ('agenda') + 62, 190] },
    { de: 'proposta', para: 'proposta', texto: 'Vai pensar: retorno em 2 dias', p: laco('proposta', .78, .94, -1), r: [px('proposta', .94) + 14, topoZ('proposta') - 66, 215], acao: 'pensar' },
    { de: 'proposta', para: 'perdido', texto: 'Não aceitou a proposta', p: [[px('proposta', .3), topoZ('proposta')], [px('proposta', .3), topoZ('proposta') - 44], [3 * X + W + 80, topoZ('proposta') - 44], [3 * X + W + 80, py('perdido') + 280], [px('perdido', 1), py('perdido') + 280]], r: [px('proposta', .3) - 350, topoZ('proposta') - 84, 340, 'd'] },
    { de: 'proposta', para: 'desconto', texto: 'Desconto acima do limite', p: [[px('proposta', .4), base('proposta')], [px('proposta', .4), py('desconto')]], r: [px('proposta', .4) - 188, base('proposta') + 120, 170, 'd'], se: function (S) { return Hist.acima(S); } },
    { de: 'desconto', para: 'proposta', texto: 'Gestora lançou o desconto', p: [[px('proposta', .6), py('desconto')], [px('proposta', .6), base('proposta')]], r: [px('proposta', .6) + 18, base('proposta') + 120, 170], acao: 'liberar' },
    { de: 'cadastro', para: 'responsavel', texto: 'Tem menos de 18 anos', p: [[px('cadastro', .4), base('cadastro')], [px('cadastro', .4), py('responsavel')]], r: [px('cadastro', .4) - 188, base('cadastro') + 120, 170, 'd'] },
    { de: 'responsavel', para: 'contrato', texto: 'Responsável informado', p: [[px('responsavel', .6), py('responsavel')], [px('responsavel', .6), base('cadastro')]], r: [px('cadastro', .6) + 18, base('cadastro') + 120, 170], acao: 'responsavel' },
    { de: 'pagamento', para: 'vencidas', texto: 'A parcela venceu sem pagamento', p: [[px('pagamento'), baseZ('pagamento')], [px('pagamento'), topoZ('vencidas')]], r: [px('pagamento') + 18, baseZ('pagamento') + 58, 210] },
    { de: 'vencidas', para: 'atraso', texto: 'Mais de ' + DADOS.regras.tolerancia + ' dias: inadimplente', p: [[px('vencidas', 1), 3 * Y + eixo], [px('atraso', 0), 3 * Y + eixo]], r: [2 * X + W + 160, 3 * Y + eixo - 12, 220, 'cb'] },
    { de: 'atraso', para: 'atraso', texto: 'Pagou: volta a ativo', p: laco('atraso', .6, .85, 1), r: [px('atraso', .85) + 14, baseZ('atraso') + 16, 230], acao: 'quitar', se: function (S) { return Hist.aluno(S, S.dev).atraso > 0; } },
    { de: 'aluno', para: 'trancar', fase: 2, texto: 'Aluno pediu para pausar', p: [[px('aluno', .2), baseZ('aluno')], [px('aluno', .2), topoZ('trancar')]], r: [px('aluno', .2) + 14, baseZ('aluno') + 12, 130], se: ativa },
    { de: 'trancar', para: 'aluno', fase: 2, texto: 'Fim do prazo: volta e cobra sozinho', p: [[px('aluno', .55), topoZ('trancar')], [px('aluno', .55), baseZ('aluno')]], r: [px('aluno', .55) + 14, baseZ('aluno') + 72, 190], acao: 'destrancar', arg: 'prazo', se: function (S) { return !!S.tranca && !S.tranca.fim; } },
    { de: 'alunos', para: 'receber', texto: 'Recepção achou a aluna pelo nome', p: [[px('alunos'), py('alunos')], [px('alunos'), base('receber')]], r: [px('alunos') + 18, base('receber') + 120, 200], se: apos(7) },
    { de: 'alunos', para: 'vencidas', texto: 'Aluno com débito em aberto', soLista: true },
    { de: 'renovar', para: 'aluno', texto: 'Renovou: novo período no dia seguinte', p: [[px('renovar', .75), topoZ('renovar')], [px('renovar', .75), f34 + 90], [X + 560, f34 + 90], [X + 560, baseZ('aluno') + 64], [px('aluno', .7), baseZ('aluno') + 64], [px('aluno', .7), baseZ('aluno')]], r: [px('renovar', .75) - 262, f34 + 14, 250, 'd'], acao: 'renovar', se: decidindo },
    { de: 'renovar', para: 'renovar', texto: 'Ainda não respondeu', p: laco('renovar', .15, .35, -1), r: [px('renovar', .15) - 254, topoZ('renovar') - 44, 240, 'd'], acao: 'semResposta', se: decidindo },
    { de: 'renovar', para: 'garantia', texto: 'O preço mudou: pediu a garantia', p: [[px('renovar', .5), base('renovar')], [px('renovar', .5), py('garantia')]], r: [px('renovar', .5) - 178, base('renovar') + 130, 160, 'd'], se: Hist.podeGarantir },
    { de: 'garantia', para: 'renovar', texto: 'Gestora manteve o valor', p: [[px('renovar', .68), py('garantia')], [px('renovar', .68), base('renovar')]], r: [px('renovar', .68) + 16, base('renovar') + 130, 140], acao: 'garantir', arg: 'sim' },
    { de: 'renovar', para: 'naorenova', texto: 'Não quer renovar', p: [[px('renovar', .15), base('renovar')], [px('renovar', .15), base('renovar') + 60], [px('naorenova', .7), base('renovar') + 60], [px('naorenova', .7), py('naorenova')]], r: [px('naorenova', .7) + 20, base('renovar') + 74, 260], se: decidindo },
    { de: 'naorenova', para: 'aluno', texto: 'Terminou há mais de ' + DADOS.regras.inativoDias + ' dias, sem renovar', p: [[px('naorenova'), baseZ('naorenova')], [px('naorenova'), baseZ('naorenova') + 40], [2 * X + 240, baseZ('naorenova') + 40], [2 * X + 240, 5 * Y + 150]], r: [px('naorenova') + 200, baseZ('naorenova') + 52, 560], acao: 'tempo', arg: 'expira', se: function (S) { return !!S.naoRenova; } },
    { de: 'aluno', para: 'cancelar', texto: 'Aluno pediu para cancelar', p: [[px('aluno', .82), baseZ('aluno')], [px('aluno', .82), baseZ('aluno') + 44], [X + 620, baseZ('aluno') + 44], [X + 620, f34 + 110], [px('cancelar', .3), f34 + 110], [px('cancelar', .3), topoZ('cancelar')]], r: [px('cancelar', .3) + 18, f34 + 86, 220], se: ativa },
    { de: 'decisao', para: 'aluno', texto: 'Aceitou ficar', p: [[px('decisao', .3), topoZ('decisao')], [px('decisao', .3), f34 + 34], [X + 680, f34 + 34], [X + 680, baseZ('aluno') + 26], [px('aluno', .94), baseZ('aluno') + 26], [px('aluno', .94), baseZ('aluno')]], r: [px('decisao', .3) + 18, f34 + 90, 200], acao: 'ficou', se: function (S) { return !S.cancel.fim; } },
    { de: 'cancelar', para: 'decisao', texto: 'Pedido enviado com o motivo', p: [[px('cancelar', 1), 4 * Y + eixo], [px('decisao', 0), 4 * Y + eixo]], r: [2 * X + W + 160, 4 * Y + eixo - 12, 220, 'cb'], acao: 'pedirCancelar', se: ativa },
    { de: 'decisao', para: 'aluno', texto: 'Cancelamento confirmado', soLista: true, acao: 'cancelarDeVez', se: function (S) { return !S.cancel.fim; } },
    { de: 'planos', para: 'pacote', texto: 'Gestora abriu um pacote', p: [[px('planos', 1), 4 * Y + eixo], [px('pacote', 0), 4 * Y + eixo]], r: [4 * X + W + 160, 4 * Y + eixo - 12, 220, 'cb'] },
    { de: 'pacote', para: 'proposta', texto: 'Preço novo vale para as próximas matrículas', p: [[px('pacote', 1), 4 * Y + eixo], [px('pacote', 1) + 110, 4 * Y + eixo], [px('pacote', 1) + 110, 2 * Y + H - 30], [px('proposta', 1), 2 * Y + H - 30]], r: [px('pacote', 1) + 128, 3 * Y + 200, 190], se: function (S) { return S.marco <= 3; } },
    Object.assign({ de: 'pagamento', para: 'cobranca', fase: 2, texto: 'Próximas parcelas criadas na matrícula' }, entrada('cobranca')),
    Object.assign({ de: 'aluno', para: 'turmas', fase: 2, texto: 'Aluno inscrito em uma turma', se: ativa }, entrada('turmas')),
    Object.assign({ de: 'decisao', para: 'painel', fase: 2, texto: 'Matrículas e cancelamentos do mês' }, entrada('painel')),
    Object.assign({ de: 'contrato', para: 'assinatura', fase: 3, texto: 'Contrato enviado ao celular' }, entrada('assinatura')),
    Object.assign({ de: 'aluno', para: 'treino', fase: 4, texto: 'Aluno começou a treinar', se: ativa }, entrada('treino')),
    { de: 'turmas', para: 'risco', fase: 2, texto: 'A presença caiu', p: [[px('turmas', 1), eixo], [px('risco', 0), eixo]], r: [px('turmas', 1) + 120, eixo - 12, 160, 'cb'] },
    { de: 'turmas', para: 'catraca', fase: 3, texto: 'Vezes por semana conferidas na porta', p: [[px('turmas', .7), baseZ('turmas')], [px('turmas', .7), topoZ('catraca')]], r: [px('turmas', .7) - 320, baseZ('turmas') + 60, 306, 'd'] },
    { de: 'painel', para: 'metas', fase: 3, texto: 'Resultado comparado com a meta', p: [[px('painel'), baseZ('painel')], [px('painel'), topoZ('metas')]], r: [px('painel') + 18, baseZ('painel') + 60, 230] },
    { de: 'treino', para: 'area', fase: 4, texto: 'Ficha de treino pronta', p: [[px('treino', 1), 3 * Y + eixo], [px('area', 0), 3 * Y + eixo]], r: [px('treino', 1) + 120, 3 * Y + eixo - 12, 160, 'cb'] },
    { de: 'catraca', para: 'parceiros', fase: 4, texto: 'Aluno de parceiro chegou', p: [[px('catraca'), baseZ('catraca')], [px('catraca'), topoZ('parceiros')]], r: [px('catraca') + 18, baseZ('catraca') + 60, 230] },
    { de: 'cobranca', para: 'nota', fase: 4, texto: 'Pagamento confirmado', p: [[px('cobranca'), baseZ('cobranca')], [px('cobranca'), topoZ('nota')]], r: [px('cobranca') + 18, baseZ('cobranca') + 60, 230] }
  ];

  /* Percurso guiado. Usa sempre a história padrão. Textos recebem o estado daquele momento, para os números saírem da mesma conta das telas */
  var percurso = [
    { tela: 'hoje', titulo: 'Marina chega à academia', quem: 'Bruna, atendente', acontece: 'Marina para no balcão e pergunta pelos planos. Bruna está com a lista de tarefas do dia aberta.', sozinho: 'Mostra a cada pessoa o que fazer hoje e quem está sem retorno.' },
    { tela: 'novo', titulo: 'Bruna anota o contato', quem: 'Bruna, atendente', acontece: 'Nome, telefone e origem. Leva menos de um minuto, até pelo celular.', sozinho: 'Confere se o telefone já existe. Se for de outro atendente, mostra só quem é o responsável.' },
    { tela: 'funil', titulo: 'Marina entra na lista', quem: 'Bruna, atendente', acontece: 'Bruna vê Marina na coluna Novo contato, junto dos outros interessados.', sozinho: 'A gestora define quem atende quem chegou sem responsável. O sistema avisa quando alguém fica ' + DADOS.regras.paradoDias + ' dias sem conversa e sem tarefa marcada.' },
    { tela: 'interessado', titulo: 'A primeira conversa', quem: 'Bruna, atendente', acontece: 'Marina quer emagrecer e ter companhia. Bruna registra isso e oferece uma aula experimental.', sozinho: 'Guarda a conversa no histórico e muda a etapa de Marina.' },
    { tela: 'agenda', titulo: 'Aula experimental marcada', quem: 'Bruna, atendente', acontece: function (S) { return 'A aula fica para ' + R.semana(S.lead.aula.dia) + ', ' + R.curta(S.lead.aula.dia) + ', às ' + S.lead.aula.hora + '.'; }, sozinho: 'Reserva o horário e cria a tarefa de confirmar na véspera.' },
    { tela: 'visita', titulo: 'Marina compareceu', quem: 'Bruna, atendente', acontece: 'Bruna recebe Marina e registra a presença. Se ela faltasse, marcaria outra data.', sozinho: 'Passa Marina para a etapa Negociação.' },
    { tela: 'proposta', titulo: 'A escolha do plano', quem: 'Bruna, atendente', acontece: function (S) { var c = Hist.contrato(S); return 'Marina escolhe ' + DADOS.pacotes[c.pacote].nome.toLowerCase().replace(' + ', ' com ') + ' no ' + DADOS.periodos[c.periodo].nome + ': ' + c.parcelas.length + ' de ' + R.dinheiro(c.valor) + '.'; }, sozinho: function (S) { var c = Hist.contrato(S); return 'Calcula o término em ' + R.data(c.termino) + ' e o total de ' + R.dinheiro(c.total) + '. Só a gestora passa do limite de desconto.'; } },
    { tela: 'cadastro', titulo: 'O cadastro fica completo', quem: 'Bruna, atendente', acontece: 'Falta pouco: CPF e data de nascimento.', sozinho: 'Traz os dados do primeiro contato. Se a pessoa for menor de idade, pede o responsável legal.' },
    { tela: 'contrato', titulo: 'Contrato assinado', quem: 'Marina assina, Bruna anexa', acontece: 'Marina assina no papel e Bruna envia a foto.', sozinho: 'Preenche o contrato com os dados do plano e guarda o arquivo na ficha.' },
    { tela: 'pagamento', titulo: 'A primeira parcela', quem: 'Marina paga, Bruna registra', acontece: function (S) { return 'Marina paga ' + R.dinheiro(Hist.contrato(S).valor) + ' no Pix. Ela também poderia combinar outra data.'; }, sozinho: 'Ativa a matrícula e leva Marina para a última etapa da lista.' },
    { tela: 'aluno', titulo: 'Marina é aluna', quem: 'Bruna, responsável por Marina', acontece: 'Plano, parcelas, contrato e conversas ficam em uma ficha só.', sozinho: 'Calcula a situação: ativa, inadimplente, trancada e assim por diante. Ninguém muda à mão.' },
    { tela: 'receber', titulo: 'A segunda parcela', quem: 'Bruna, atendente', acontece: 'Marina volta ao balcão. Bruna acha o nome dela já na tela Hoje e recebe. Se Bruna estivesse de folga, Carlos poderia receber.', sozinho: function () { return 'Dá baixa na parcela, no nome de quem recebeu. Se ela vencesse há mais de ' + DADOS.regras.tolerancia + ' dias, Marina apareceria como inadimplente.'; } },
    { tela: 'renovacoes', titulo: 'O plano está acabando', quem: 'O sistema avisa Bruna', acontece: function (S) { return 'O plano termina em ' + R.data(S.mat.termino) + '. Bruna recebe a tarefa de falar com Marina.'; }, sozinho: function (S) { return 'Confere os vencimentos todos os dias e avisa ' + (S.mat.periodo === 'flex' ? '5 dias antes e no dia.' : '30, 15 e 5 dias antes e no dia.'); } },
    { tela: 'renovar', titulo: 'Marina decide ficar', quem: 'Marina aceita, Bruna renova', acontece: function (S) { return 'O novo período começa em ' + R.data(R.dias(S.mat.termino, 1)) + ', sem perder nenhum dia pago.'; }, sozinho: 'Cria a nova matrícula e guarda a anterior. Se o preço da tabela tiver subido, a gestora pode manter o valor por 6 meses. Nunca renova sem o aceite do aluno.' }
  ];
  return { telas: telas, modulos: modulos, fins: fins, fita: fita, desvios: desvios, percurso: percurso,
    med: { X: X, Y: Y, W: W, H: H, CAP: CAP, eixo: eixo, dirX: dirX, esqX: esqX } };
})();

/* História padrão no momento de uma tela, usada nas miniaturas e no percurso */
function foto(id) { var T = FLUXO.telas[id], S = Hist.ate(T.marco); if (T.prep) T.prep(S); return S; }
