/* Estado de demonstração. A história avança por marcos; nada sai do navegador.
   0 início, 1 cadastrada, 2 aula marcada, 3 em negociação, 4 aceitou, 5 cadastro completo,
   6 contrato anexado, 7 matrícula ativa, 8 segunda parcela paga, 9 faltam 5 dias, 10 renovada.
   Preços e limites ficam dentro do estado: a história do percurso nunca se mistura com a do usuário. */
var Hist = (function () {
  var M = DADOS.marina, REG = DADOS.regras;
  function novo() {
    var S = { marco: 0, hoje: DADOS.inicioHistoria, lead: null, prop: { pacote: M.pacote, periodo: M.periodo, desconto: 0, inicio: null, liberado: 0 },
      pessoa: { nome: M.nome, telefone: M.telefone, origem: M.origem, cpf: M.cpf, nascimento: M.nascimento, resp: null },
      precos: {}, limites: {}, desc: {}, mat: null, antigas: [], cancel: null, naoRenova: null, garantia: null, semResposta: 0,
      transf: null, donos: {}, quitou: {}, tranca: null, mov: {}, seq: {}, n: 0, perd: {}, confirmou: {}, contato: {}, dev: 'bento', quem: 'bruna', log: [], f: {}, erro: null };
    Object.keys(DADOS.pacotes).forEach(function (k) {
      S.precos[k] = Object.assign({}, DADOS.pacotes[k].preco); S.limites[k] = Object.assign({}, DADOS.pacotes[k].limites); S.desc[k] = REG.descontoMaximo;
    });
    return S;
  }
  function ev(S, quem, texto, auto) { S.log.unshift({ data: S.hoje, quem: quem, texto: texto, auto: auto || [] }); }
  /* quem está usando o sistema. Os passos da gestora assinam com o nome dela, os outros com o de quem está usando */
  function eu(S) { return DADOS.equipe[S.quem].nome; }
  function nome1(S) { return S.pessoa.nome.split(' ')[0]; }
  function vezes(n) { return n === 1 ? '1 parcela' : n + ' parcelas'; }
  function contrato(S) { return R.contrato(S.precos, S.prop, null, S.limites); }
  function acima(S) { return S.prop.desconto > S.desc[S.prop.pacote] && S.prop.liberado !== S.prop.desconto; }
  function aberta(S) { return S.mat ? S.mat.parcelas.filter(function (p) { return !p.paga && !p.cancelada; })[0] : null; }
  /* Garantia: quem já paga menos que a tabela pode manter o valor */
  function podeGarantir(S) {
    if (!S.mat || S.marco !== 9 || S.mat.semPreco || S.mat.cancelada) return false;
    var t = S.precos[S.mat.pacote][S.mat.periodo];
    return DADOS.periodos[S.mat.periodo].garantia > 0 && t !== null && S.mat.valor < t && R.entre(S.mat.termino, S.hoje) <= REG.inativoDias;
  }
  function venceu(S) { return !!S.mat && S.marco === 9 && R.entre(S.mat.termino, S.hoje) > REG.inativoDias; }

  var A = {
    cadastrar: function (S) {
      S.marco = 1; S.lead = { etapa: 'novo', dono: 'bruna', conversa: null, aula: null, retorno: null, status: 'aberto' };
      ev(S, eu(S), 'Interessada cadastrada', ['Conferiu que o telefone ainda não existia', 'Colocou ' + nome1(S) + ' em Novo contato', 'Definiu Bruna como responsável']);
    },
    marcar: function (S, o) {
      o = o || {};
      S.marco = 2; S.lead.conversa = o.conversa || M.interesse; S.lead.retorno = null;
      S.lead.aula = { dia: o.dia || R.daqui(S.hoje, 2), hora: o.hora || '18:00', tipo: o.tipo || 'Aula experimental' };
      S.lead.etapa = S.lead.aula.tipo === 'Visita' ? 'visita' : 'aula';
      ev(S, eu(S), S.lead.aula.tipo + ' marcada', ['Reservou ' + R.curta(S.lead.aula.dia) + ' às ' + S.lead.aula.hora + ' na agenda', 'Mudou a etapa do interessado', 'Criou a tarefa de confirmar na véspera']);
    },
    retorno: function (S, o) {
      S.lead.conversa = o.conversa || M.interesse; S.lead.retorno = { dia: o.dia, hora: o.hora }; if (S.lead.etapa === 'novo') S.lead.etapa = 'atendimento';
      ev(S, eu(S), 'Retorno marcado', ['Criou a tarefa de ligar em ' + R.curta(o.dia) + ' às ' + o.hora, 'Guardou a conversa no histórico']);
    },
    fechar: function (S, conversa) {
      S.marco = 3; S.lead.conversa = conversa || M.interesse; S.lead.retorno = null; S.lead.etapa = 'negociacao'; S.prop.inicio = S.hoje;
      ev(S, eu(S), 'Quis fechar na hora', ['Mudou a etapa para Negociação']);
    },
    faltou: function (S) {
      if (S.hoje < S.lead.aula.dia) S.hoje = S.lead.aula.dia;
      S.lead.aula.dia = R.daqui(S.hoje, 2);
      ev(S, eu(S), 'Não compareceu, nova data marcada', ['Guardou a falta no histórico', 'Criou a tarefa de confirmar ' + R.curta(S.lead.aula.dia)]);
    },
    compareceu: function (S) {
      if (S.hoje < S.lead.aula.dia) S.hoje = S.lead.aula.dia;
      S.marco = 3; S.lead.etapa = 'negociacao'; S.prop.inicio = S.hoje;
      ev(S, eu(S), 'Compareceu e gostou', ['Mudou a etapa para Negociação', 'Criou a tarefa de retorno em 2 dias']);
    },
    pensar: function (S) {
      S.lead.retorno = { dia: R.daqui(S.hoje, 2), hora: '10:00' };
      ev(S, eu(S), 'Vai pensar na proposta', ['Guardou a proposta', 'Criou a tarefa de retorno para ' + R.curta(S.lead.retorno.dia)]);
    },
    liberar: function (S, pct) {
      S.prop.desconto = pct; S.prop.liberado = pct;
      ev(S, 'Renata', 'Desconto de ' + pct + '% lançado pela gestora', ['Gravou o desconto nesta proposta', 'Guardou quem lançou e quando']);
    },
    aceitar: function (S) {
      if (acima(S)) A.liberar(S, S.prop.desconto);
      S.marco = 4; S.lead.retorno = null; var c = contrato(S);
      ev(S, eu(S), 'Aceitou a proposta', ['Calculou o término em ' + R.data(c.termino), c.semPreco ? 'Gerou parcelas de R$\u00a00, já quitadas' : 'Preparou ' + vezes(c.parcelas.length) + ' de ' + R.dinheiro(c.valor)]);
    },
    completar: function (S) {
      S.marco = 5;
      ev(S, eu(S), 'Cadastro completo', ['Aproveitou nome, telefone e origem, sem digitar de novo', 'Conferiu que o CPF não se repete'].concat(S.pessoa.resp ? ['Ligou o responsável legal ao cadastro'] : []));
    },
    anexar: function (S) { S.marco = 6; ev(S, eu(S), 'Contrato assinado e anexado', ['Guardou o contrato na ficha']); },
    ativar: function (S, o) {
      o = o || {};
      var c = contrato(S), p = c.parcelas[0];
      if (o.data && !c.semPreco) p.vence = o.data; else if (!c.semPreco) { p.paga = S.hoje; p.forma = o.forma || 'Pix'; }
      S.marco = 7; S.mat = c; S.lead.etapa = 'matricula'; S.lead.status = 'ganho';
      ev(S, eu(S), c.semPreco ? 'Matrícula confirmada sem cobrança' : o.data ? 'Parcela combinada para ' + R.curta(o.data) : c.parcelas.length > 1 ? 'Primeira parcela paga' : 'Parcela paga',
        ['Ativou a matrícula', 'Levou ' + nome1(S) + ' para a etapa Matrícula', 'Passou a acompanhar o término em ' + R.data(c.termino)]);
    },
    pagar: function (S, forma) {
      var p = aberta(S); if (!p) return;
      p.paga = S.hoje; p.forma = forma || 'Pix';
      if (S.marco < 8 && p.n > 1) S.marco = 8;
      ev(S, eu(S), S.mat.parcelas.length > 1 ? 'Parcela ' + p.n + ' paga' : 'Parcela paga', ['Deu baixa em ' + R.dinheiro(p.valor), 'Guardou quem recebeu e a forma de pagamento']);
    },
    /* dia da primeira parcela combinada ou véspera da segunda */
    irParcela: function (S) { var p = aberta(S); if (!p) return; var dia = p.n === 1 ? p.vence : R.dias(p.vence, -1); if (dia > S.hoje) S.hoje = dia; },
    avisar: function (S) {
      if (R.dias(S.mat.termino, -5) > S.hoje) S.hoje = R.dias(S.mat.termino, -5);
      S.marco = 9; var q = 0;
      S.mat.parcelas.forEach(function (p) { if (!p.paga && p.vence <= S.hoje) { p.paga = p.vence; p.forma = 'Pix'; q++; } });
      if (q) ev(S, 'Equipe', q === 1 ? 'Mais uma parcela paga em dia' : 'Mais ' + q + ' parcelas pagas em dia', []);
      ev(S, 'Sistema', 'Faltam 5 dias para vencer', ['Mostrou o aviso na tela de Bruna', 'Criou a tarefa de falar com ' + nome1(S)]);
    },
    garantir: function (S, sim) {
      S.garantia = sim ? 'sim' : 'nao';
      ev(S, 'Renata', sim ? 'Gestora manteve ' + R.dinheiro(S.mat.valor) + ' por ' + DADOS.periodos[S.mat.periodo].garantia + ' meses' : 'Gestora usou o preço atual', ['Atualizou as parcelas da renovação', 'Guardou quem decidiu e quando']);
    },
    renovar: function (S) {
      var ant = S.mat, c = R.contrato(S.precos, { pacote: ant.pacote, periodo: ant.periodo, desconto: 0, inicio: R.dias(ant.termino, 1) }, S.garantia === 'sim' ? ant.valor : null, S.limites);
      S.antigas.unshift(ant); S.mat = c; S.marco = 10; S.cancel = null; S.naoRenova = null;
      ev(S, eu(S), 'Renovou com o aceite da aluna', ['Começou o novo período em ' + R.data(c.inicio) + ', sem perder dias pagos', 'Manteve a matrícula anterior no histórico', c.semPreco ? 'Gerou parcelas de R$\u00a00' : 'Gerou ' + vezes(c.parcelas.length)]);
    },
    naoRenovar: function (S, motivo, acao) {
      S.naoRenova = { motivo: motivo, acao: acao, dia: S.hoje };
      ev(S, eu(S), 'Decidiu não renovar', ['Guardou o motivo: ' + motivo.toLowerCase(), 'Registrou o que foi oferecido: ' + acao.toLowerCase(), 'Manteve o plano ativo até ' + R.data(S.mat.termino)]);
    },
    semResposta: function (S) {
      S.semResposta++;
      ev(S, eu(S), 'Aluna ainda não respondeu', ['Criou uma nova tarefa de contato para amanhã', 'Manteve o aviso de vencimento']);
    },
    expirar: function (S) {
      S.hoje = R.dias(S.mat.termino, REG.inativoDias + 1);
      ev(S, 'Sistema', 'Passou a inativa, ' + REG.inativoDias + ' dias após o término', [S.naoRenova ? 'Guardou o motivo de não renovar' : 'Registrou que ficou sem resposta', 'Manteve todo o histórico']);
    },
    perder: function (S, motivo) {
      S.lead.status = 'perdido'; S.lead.motivo = motivo;
      ev(S, eu(S), 'Interessada marcada como perdida', ['Guardou o motivo: ' + motivo.toLowerCase(), 'Tirou ' + nome1(S) + ' da lista de abertos', 'Permitiu nova tentativa no futuro']);
    },
    retomar: function (S) {
      S.lead.status = 'aberto'; S.lead.motivo = null; S.marco = 1; S.lead.etapa = 'atendimento'; S.lead.aula = null; S.lead.retorno = null;
      ev(S, eu(S), 'Nova tentativa iniciada', ['Devolveu ' + nome1(S) + ' à lista de abertos']);
    },
    pedirCancelar: function (S, motivo) {
      S.cancel = { motivo: motivo, dia: S.hoje, fim: null };
      ev(S, eu(S), 'Pedido de cancelamento registrado', ['Criou uma tarefa para a gestora', 'Manteve a matrícula ativa até a decisão']);
    },
    ficou: function (S, acao) {
      S.cancel.fim = 'ficou';
      ev(S, 'Renata', 'Aluna aceitou ficar', ['Registrou a ação: ' + acao.toLowerCase(), 'Manteve a matrícula ativa']);
    },
    cancelar: function (S) {
      S.cancel.fim = 'cancelou'; S.mat.cancelada = S.hoje; var q = 0;
      S.mat.parcelas.forEach(function (p) { if (!p.paga && p.vence > S.hoje) { p.cancelada = true; q++; } });
      ev(S, 'Renata', 'Cancelamento confirmado', [q ? 'Cancelou ' + (q === 1 ? '1 parcela futura' : q + ' parcelas futuras') : 'Não havia parcela futura', 'Mudou a situação para Cancelado', 'Manteve todo o histórico']);
    },
    transferir: function (S, r) {
      S.transf = r;
      if (r === 'pedida') ev(S, eu(S), 'Transferência pedida', ['Avisou Carlos e a gestora']);
      if (r === 'aceita') ev(S, 'Carlos', 'Transferência aceita', ['Mudou a responsável para Bruna', 'Mostrou ' + DADOS.transferido.nome + ' na lista de Bruna']);
      if (r === 'recusada') ev(S, 'Carlos', 'Transferência recusada', ['Manteve Carlos como responsável']);
    },
    distribuir: function (S, dono) {
      S.donos.jonas = dono;
      ev(S, 'Renata', DADOS.equipe[dono].nome + ' ficou responsável por Jonas', ['Tirou Jonas da fila sem responsável', 'Criou a tarefa de primeiro contato']);
    },
    /* cartão que mudou de etapa no quadro de interessados */
    mover: function (S, id, etapa, o) {
      var x = cartao(S, id), n = x.nome.split(' ')[0], quando = o && o.dia ? R.curta(o.dia) + ' às ' + o.hora : ''; S.seq[id] = ++S.n;
      if (id === 'marina') {
        if (quando) return A.marcar(S, { dia: o.dia, hora: o.hora, tipo: etapa === 'visita' ? 'Visita' : 'Aula experimental', conversa: S.lead.conversa });
        S.lead.etapa = etapa; S.lead.retorno = null; S.lead.aula = null; S.marco = etapa === 'negociacao' ? 3 : 1; if (S.marco === 3) S.prop.inicio = S.hoje;
      } else if (o && o.plano) return A.propor(S, id, o.plano);
      else S.mov[id] = { etapa: etapa, dia: o && o.dia, hora: o && o.hora, nota: etapa === 'negociacao' ? 'Proposta em conversa' : etapa === 'atendimento' ? 'Conversa em andamento' : 'Voltou ao início' };
      ev(S, eu(S), n + ' foi para ' + DADOS.etapas[etapa], quando ? ['Reservou ' + quando + ' na agenda', 'Criou a tarefa de confirmar na véspera'] : ['Mudou a etapa', 'Guardou quem moveu e quando']);
    },
    /* proposta de quem não é a Marina: fica guardada no cartão */
    propor: function (S, id, p) {
      var c = R.contrato(S.precos, { pacote: p.pacote, periodo: p.periodo, desconto: 0, inicio: S.hoje }), n = DADOS.interessados.concat(DADOS.transferido).filter(function (x) { return x.id === id; })[0].nome.split(' ')[0];
      S.seq[id] = ++S.n; S.mov[id] = { etapa: 'negociacao', plano: p, nota: R.plano(p) + ', ' + (c.semPreco ? 'sem preço' : (c.parcelas.length > 1 ? c.parcelas.length + 'x ' : '') + R.dinheiro(c.valor)) };
      ev(S, eu(S), 'Proposta montada para ' + n, ['Guardou o plano no cartão', 'Criou a tarefa de retorno para ' + R.curta(R.daqui(S.hoje, 2))]);
    },
    perderCartao: function (S, id, motivo) {
      if (id === 'marina') return A.perder(S, motivo);
      var x = cartao(S, id); S.perd[id] = motivo;
      ev(S, eu(S), x.nome.split(' ')[0] + ' marcado como perdido', ['Guardou o motivo: ' + motivo.toLowerCase(), 'Tirou o cartão das etapas', 'Permitiu nova tentativa no futuro']);
    },
    reabrirCartao: function (S, id) { delete S.perd[id]; S.mov[id] = { etapa: 'atendimento', nota: 'Nova tentativa' }; S.seq[id] = ++S.n; ev(S, eu(S), 'Nova tentativa com ' + cartao(S, id).nome.split(' ')[0], ['Devolveu o cartão para Atendimento']); },
    retornoLivia: function (S, o) { S.mov.livia = { etapa: 'atendimento', nota: 'Retorno em ' + R.curta(o.dia) }; ev(S, eu(S), 'Retorno de Lívia marcado', ['Criou a tarefa de ligar em ' + R.curta(o.dia) + ' às ' + o.hora, 'Tirou Lívia dos parados']); },
    confirmar: function (S, id) { var x = visitas(S).filter(function (y) { return y.id === id; })[0]; S.confirmou[id] = x.dia; ev(S, eu(S), x.tipo + ' de ' + x.nome.split(' ')[0] + ' confirmada', ['Marcou como confirmada na agenda e na lista de interessados']); },
    contato: function (S, id) { S.contato[id] = S.hoje; ev(S, eu(S), 'Contato com ' + aluno(S, id).nome.split(' ')[0] + ' registrado', ['Guardou a conversa sobre a renovação']); },
    avisarDono: function (S, id) { var a = aluno(S, id); ev(S, eu(S), 'Responsável avisado sobre o atraso de ' + a.nome.split(' ')[0], ['Criou uma tarefa para ' + DADOS.equipe[a.dono].nome]); },
    quitar: function (S, id, forma) {
      var b = aluno(S, id), n = b.nome.split(' ')[0]; S.quitou[id] = S.hoje;
      ev(S, eu(S), 'Parcela em atraso de ' + n + ' paga', ['Deu baixa em ' + R.dinheiro(b.deve) + ' no ' + forma, b.cancelada ? 'Tirou o aviso de débito em aberto' : 'Mudou a situação de Inadimplente para Ativo']);
    },
    trancar: function (S, o) {
      S.tranca = Object.assign({ fim: null }, o);
      ev(S, eu(S), 'Matrícula de ' + o.nome + ' trancada', ['Parou as parcelas até ' + R.data(o.volta), 'Mudou o término para ' + R.data(o.novoTermino), 'Marcou um lembrete para ' + R.data(R.dias(o.volta, -5))]);
    },
    destrancar: function (S, fim) {
      var t = S.tranca; t.fim = fim;
      if (fim === 'antes') ev(S, eu(S), t.nome + ' voltou antes do prazo', ['Recalculou o término pelos dias realmente trancados', 'Voltou a cobrar as parcelas']);
      if (fim === 'prazo') ev(S, 'Sistema', 'Fim do prazo: matrícula de ' + t.nome + ' reativada', ['Reativou a matrícula sozinho', 'Voltou a cobrar as parcelas']);
      if (fim === 'naoVolta') ev(S, eu(S), t.nome + ' avisou que não volta', ['Criou a tarefa de cancelamento para a gestora']);
    }
  };

  /* Leva o estado adiante, com as escolhas já feitas e o padrão no que faltar */
  function levar(S, m) {
    if (m >= 1 && S.marco < 1) A.cadastrar(S);
    if (m >= 2 && S.marco < 2) A.marcar(S);
    if (m >= 3 && S.marco < 3) A.compareceu(S);
    if (m >= 4 && S.marco < 4) A.aceitar(S);
    if (m >= 5 && S.marco < 5) A.completar(S);
    if (m >= 6 && S.marco < 6) A.anexar(S);
    if (m >= 7 && S.marco < 7) A.ativar(S);
    if (m >= 8 && S.marco < 8 && S.mat.parcelas.length > 1) { A.irParcela(S); if (m > 8) A.pagar(S); }
    if (m >= 9 && S.marco < 9) A.avisar(S);
    if (m >= 10 && S.marco < 10) A.renovar(S);
    return S;
  }
  /* História nova até o marco. Com "de", reaproveita pessoa, plano, preços e o que não depende do momento */
  function ate(m, de) {
    var S = novo();
    if (de) ['pessoa', 'precos', 'limites', 'desc', 'transf', 'donos', 'quitou', 'tranca', 'mov', 'seq', 'n', 'perd', 'confirmou', 'contato', 'dev', 'quem'].forEach(function (k) { S[k] = JSON.parse(JSON.stringify(de[k])); });
    if (de) ['pacote', 'periodo', 'desconto', 'liberado'].forEach(function (k) { S.prop[k] = de.prop[k]; });
    return levar(S, m);
  }
  function marinaAluna(S) {
    if (!S.mat) return null;
    var viva = S.antigas.length && S.mat.inicio > S.hoje && R.entre(S.antigas[0].termino, S.hoje) <= REG.inativoDias ? S.antigas[0] : S.mat;
    var atraso = 0, deve = 0;
    S.antigas.concat(S.mat).forEach(function (m) { m.parcelas.forEach(function (p) { if (sitParcela(S, p).k === 'vencido') { atraso = Math.max(atraso, R.entre(p.vence, S.hoje)); deve += p.valor; } }); });
    return { id: 'marina', deve: deve, nome: S.pessoa.nome, pacote: viva.pacote, periodo: viva.periodo, dono: 'bruna', marina: true, atraso: atraso, cancelada: !!S.mat.cancelada,
      inicioEm: R.entre(S.hoje, viva.inicio), terminoEm: R.entre(S.hoje, viva.termino), termino: viva.termino, renovada: S.antigas.length > 0, naoRenova: !!S.naoRenova };
  }
  function alunos(S) {
    var l = DADOS.alunos.map(function (a) {
      var t = a.inicio != null ? R.entre(S.hoje, R.termino(R.dias(S.hoje, a.inicio), a.periodo)) : a.termino;
      var b = Object.assign({}, a, { inicioEm: a.inicio != null ? a.inicio : -1, terminoEm: t, termino: R.dias(S.hoje, t), valor: S.precos[a.pacote][a.periodo] });
      if (S.quitou[a.id]) b.atraso = 0; b.deve = b.atraso > 0 ? b.valor : 0;
      if (S.tranca && !S.tranca.fim && S.tranca.nome === a.nome) { b.trancada = true; b.termino = S.tranca.novoTermino; b.terminoEm = R.entre(S.hoje, b.termino); }
      return b;
    });
    var m = marinaAluna(S); if (m) l.unshift(m);
    return l;
  }
  function aluno(S, id) { return alunos(S).filter(function (a) { return a.id === id; })[0]; }

  /* ---------- situação: um lugar só. Telas, miniaturas, contagens e tarefas leem daqui ---------- */
  function emDias(n) { return n === 0 ? 'Vence hoje' : n < 0 ? 'Venceu há ' + (n === -1 ? '1 dia' : -n + ' dias') : 'Vence em ' + (n === 1 ? '1 dia' : n + ' dias'); }
  function sitParcela(S, p) {
    var n = R.entre(S.hoje, p.vence);
    if (p.paga) return { k: 'pago', t: p.forma === 'Sem cobrança' ? 'Sem cobrança' : 'Paga em ' + R.curta(p.paga) };
    if (p.cancelada) return { k: 'cancelado', t: 'Cancelada' };
    return n < 0 ? { k: 'vencido', t: emDias(n) } : n === 0 ? { k: 'venceHoje', t: emDias(n) } : n <= 5 ? { k: 'venceEmBreve', t: emDias(n) } : { k: 'aVencer', t: 'A vencer' };
  }
  /* fim do plano: só dentro do prazo de aviso ou dos dias em que ainda dá para renovar */
  function sitPlano(a) {
    var n = a.terminoEm; if (a.cancelada || a.renovada || a.trancada || a.inicioEm > 0 || n < -REG.inativoDias || n > Math.max.apply(null, R.avisosDe(a.periodo))) return null;
    return { k: n < 0 ? 'vencido' : n === 0 ? 'venceHoje' : n <= 5 ? 'venceEmBreve' : 'venceDepois', t: emDias(n) };
  }
  var SIT = { ativo: 'Ativo', agendado: 'Agendado', trancado: 'Trancado', inativo: 'Inativo', cancelado: 'Cancelado', inadimplente: 'Inadimplente' };
  function sitAluno(a) { var x = R.situacao(a), p = sitPlano(a); return [{ k: x.s, t: SIT[x.s] }].concat(x.debito ? [{ k: 'debito', t: 'Débito em aberto' }] : [], p ? [p] : []); }
  function avisos(S) { return alunos(S).filter(sitPlano).sort(function (a, b) { return a.terminoEm - b.terminoEm; }); }
  function vencidos(S) { return alunos(S).filter(function (a) { return a.atraso > 0; }); }
  function sitVisita(S, x) { return x.confirmada ? { k: 'decidido', t: 'Confirmada' } : x.dia < S.hoje ? { k: 'aguardando', t: 'Conferir presença' } : { k: 'agendado', t: 'Agendada' }; }
  function sitInteressado(S, x) {
    if (x.perdido) return { k: 'perdido', t: 'Perdido' };
    if (!x.dono) return { k: 'semResponsavel', t: 'Sem responsável' }; if (parado(x)) return { k: 'parado', t: 'Parada há ' + x.sem + ' dias' };
    if (x.etapa === 'matricula') { var s = x.marina ? R.situacao(marinaAluna(S)).s : 'ativo'; return s === 'ativo' ? { k: 'matricula', t: 'Matrícula ativa' } : { k: s, t: 'Matrícula ' + SIT[s].toLowerCase().replace(/o$/, 'a') }; }
    if (x.visita) return sitVisita(S, x.visita);
    return x.etapa === 'negociacao' ? { k: 'aguardando', t: 'Aguardando' } : x.etapa === 'novo' ? { k: 'novo', t: 'Novo' } : { k: 'aguardando', t: 'Em conversa' };
  }
  /* visitas e aulas dos cartões do quadro: a agenda mostra estas */
  function visitas(S) { return quadro(S).filter(function (x) { return x.visita; }).map(function (x) { return Object.assign({ id: x.id, nome: x.nome, marina: x.marina }, x.visita); }); }
  /* sinais de que o aluno pode sair */
  function risco(S) {
    var b = aluno(S, 'bento'), h = aluno(S, 'helena'), l = [];
    if (R.situacao(b).debito) l.push(['Bento Farias', 'riscoAlto', 'Sinal forte', 'Parcela vencida há ' + b.atraso + ' dias', 'Carlos']);
    l.push(['Edson Brandão', 'riscoAlto', 'Sinal forte', 'Reclamação aberta sobre horário', 'Carlos']);
    if (sitPlano(h) && !S.contato.helena) l.push(['Helena Couto', 'riscoMedio', 'Dois sinais fracos', '60 dias sem contato e plano a ' + h.terminoEm + ' dias do fim', 'Bruna']);
    return l;
  }
  function visitaDe(S, id, etapa, dia, hora, certa) { return { tipo: etapa === 'visita' ? 'Visita' : 'Aula experimental', dia: dia, hora: hora, confirmada: !!certa || S.confirmou[id] === dia }; }
  function interessados(S) {
    var l = DADOS.interessados.map(function (x) { return Object.assign({}, x, S.donos[x.id] ? { dono: S.donos[x.id] } : {}, x.visita ? { visita: visitaDe(S, x.id, x.etapa, R.util(S.hoje, 1), x.visita.hora, x.visita.confirmada) } : {}); });
    if (S.transf === 'aceita') l.push(Object.assign({}, DADOS.transferido));
    l.forEach(function (x) {
      var m = S.mov[x.id]; if (m) { x.etapa = m.etapa; x.nota = m.nota; x.sem = 0; x.tarefa = true; x.visita = m.dia ? visitaDe(S, x.id, m.etapa, m.dia, m.hora) : null; }
      if (x.visita) x.nota = (x.etapa === 'visita' ? 'Visita ' : 'Aula ') + R.semana(x.visita.dia) + ', ' + R.curta(x.visita.dia) + ' às ' + x.visita.hora;
    });
    /* atendente vê os seus e os que estão sem responsável; a gestora vê todos */
    return l.filter(function (x) { return (!x.dono || x.dono === 'bruna' || S.quem === 'renata') && !S.perd[x.id]; });
  }
  function leadMarina(S) {
    var n = S.lead; if (!n) return null; var fora = !!S.mat && !!S.mat.cancelada;
    return { id: 'marina', nome: S.pessoa.nome, etapa: n.etapa, dono: 'bruna', marina: true, perdido: n.status === 'perdido', motivo: n.motivo, visita: S.marco === 2 && n.aula ? visitaDe(S, 'marina', n.etapa, n.aula.dia, n.aula.hora) : null,
      nota: n.etapa === 'matricula' ? (fora ? 'Saiu em ' + R.curta(S.mat.cancelada) : 'Virou aluna') : n.retorno ? 'Retorno em ' + R.curta(n.retorno.dia) : n.etapa === 'negociacao' ? 'Proposta em conversa' : n.aula ? n.aula.tipo + ', ' + R.curta(n.aula.dia) : 'Chegou pelo ' + S.pessoa.origem };
  }
  function daMarina(S) { return S.marco >= 8 ? null : leadMarina(S); }
  /* todos os cartões do quadro, o mexido por último em cima */
  function quadro(S) {
    var l = interessados(S), m = daMarina(S); if (m && !m.perdido) l.unshift(m);
    return l.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return (S.seq[b[0].id] || 0) - (S.seq[a[0].id] || 0) || a[1] - b[1]; }).map(function (x) { return x[0]; });
  }
  function perdidos(S) {
    var l = DADOS.interessados.concat(DADOS.transferido).filter(function (x) { return S.perd[x.id]; }).map(function (x) { return { id: x.id, nome: x.nome, motivo: S.perd[x.id] }; }), m = daMarina(S);
    return m && m.perdido ? [m].concat(l) : l;
  }
  function cartao(S, id) { return id === 'marina' ? daMarina(S) : quadro(S).concat(DADOS.interessados, DADOS.transferido).filter(function (x) { return x.id === id; })[0]; }
  /* O que acontece se este cartão cair nesta etapa */
  function regraMover(S, id, etapa) {
    var x = cartao(S, id), n = x.nome.split(' ')[0];
    if (!etapa || x.etapa === etapa) return { r: 'volta' };
    if (x.etapa === 'matricula') return { r: 'nega', titulo: sitInteressado(S, x).k === 'cancelado' ? n + ' cancelou a matrícula' : n + ' já tem matrícula', texto: 'Quem já é aluno não volta para o começo. Para encerrar, use o pedido de cancelamento na ficha.' };
    if (!x.dono) return { r: 'nega', titulo: n + ' ainda não tem responsável', texto: 'A gestora define quem atende. Depois disso, o cartão pode mudar de etapa.', acao: 'distribuir', botao: 'Definir responsável' };
    if (etapa === 'matricula') return { r: 'nega', titulo: 'Falta a matrícula de ' + n, texto: 'Só entra em Matrícula quem tem matrícula ativa: plano escolhido, contrato assinado e parcela paga ou combinada.' + (id === 'marina' ? '' : ' Comece pelo plano: a proposta fica guardada no cartão. Neste protótipo, contrato e pagamento aparecem só na história de Marina.'), acao: 'proposta', botao: 'Montar o plano' };
    return { r: etapa === 'perdido' ? 'motivo' : etapa === 'visita' || etapa === 'aula' ? 'data' : 'ok' };
  }
  function parado(x) { return x.sem >= REG.paradoDias && x.tarefa === false; }
  return { novo: novo, ate: ate, levar: levar, A: A, ev: ev, nome1: nome1, alunos: alunos, marinaAluna: marinaAluna, vezes: vezes, contrato: contrato, acima: acima, aberta: aberta,
    podeGarantir: podeGarantir, venceu: venceu, aluno: aluno, sitParcela: sitParcela, sitPlano: sitPlano, sitAluno: sitAluno, sitInteressado: sitInteressado, sitVisita: sitVisita, avisos: avisos, vencidos: vencidos, visitas: visitas, risco: risco, leadMarina: leadMarina, interessados: interessados, quadro: quadro, perdidos: perdidos, cartao: cartao, regraMover: regraMover, parado: parado };
})();
