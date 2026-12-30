/* Navegação por hash, tela aberta, percurso guiado, comentários e ações de demonstração. */
var App = (function () {
  var $ = function (i) { return document.getElementById(i); }, CHAVE = 'medida-exata-prototipo';
  var GLOBAIS = ['hoje', 'funil', 'agenda', 'alunos', 'renovacoes', 'planos'];
  var livre = sessao(Hist.novo()), guia = sessao(Hist.novo()), S = livre.linha[0], tela = null, passo = -1;
  var camSalva = null, interno = false, celular = false, tRecado, tSalva, tPinta, apertado = false, verTudoLog = false, pedido = -1e9, fora = false, ultimo = null;
  function copia(o) { return JSON.parse(JSON.stringify(o)); }
  function tx(x, s) { return typeof x === 'function' ? x(s) : x; }
  function sessao(s) { return { linha: [s], pos: 0 }; }
  /* a história do percurso e a do usuário ficam separadas */
  function atual() { return passo >= 0 ? guia : livre; }
  function usar() { var a = atual(); S = a.linha[a.pos]; }
  function existe(id) { return Object.prototype.hasOwnProperty.call(FLUXO.telas, id); }

  /* ---------- guardar na aba, para recarregar sem perder nada ---------- */
  function salvar() { clearTimeout(tSalva); try { sessionStorage.setItem(CHAVE, JSON.stringify({ v: 4, livre: livre, guia: guia, passo: passo, tela: tela })); } catch (e) { /* aba sem armazenamento: segue só na memória */ } }
  function salvarLogo() { clearTimeout(tSalva); tSalva = setTimeout(salvar, 200); }
  function recuperar() {
    try {
      var d = JSON.parse(sessionStorage.getItem(CHAVE)); if (!d || d.v !== 4) return;
      [d.livre, d.guia].forEach(function (x) { if (!x.linha[x.pos].prop) throw 0; });
      livre = d.livre; guia = d.guia; if (/^#tela\//.test(location.hash)) { passo = d.passo; if (location.hash === '#tela/' + d.tela) tela = d.tela; } usar();
    } catch (e) { livre = sessao(Hist.novo()); guia = sessao(Hist.novo()); passo = -1; tela = null; usar(); }
  }

  /* ---------- rotas: #fluxo, #percurso/1, #percurso/fim, #tela/hoje ---------- */
  function rota() {
    var h = location.hash.slice(1).split('/'), nav = interno; interno = false;
    clearTimeout(tPinta); Mov.encerrar(); Mov.pousar(); [$('lista'), $('caixa')].forEach(function (d) { if (d.open) { d._saindo = false; d.close(); d.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); }); } });
    var veio = nav || performance.now() - pedido < 1000 || !history.state && atual().linha.length === 1 && !S.log.length; pedido = -1e9; marca();
    if (h[0] === 'tela' && existe(h[1])) return abrir(h[1], nav, veio);
    var vinha = !$('visor').hidden, antes = passo;
    $('visor').hidden = true; $('fluxo').hidden = false;
    document.title = 'Fluxo do sistema, Medida Exata Academia';
    if (h[0] === 'percurso') {
      passo = h[1] === 'fim' ? FLUXO.percurso.length : Math.max(1, Math.min(FLUXO.percurso.length, parseInt(h[1], 10) || 1)) - 1;
      usar(); $('convite').hidden = true; $('guia').hidden = false;
      if (h[1] === 'fim') fim(!vinha); else mostrarPasso(!vinha && antes >= 0);
    } else {
      passo = -1; usar(); $('guia').hidden = true; $('convite').hidden = false;
      if (vinha && camSalva) { Canvas.volta(camSalva); if (tela) { Canvas.marcar(tela); $('no-' + tela).focus({ preventScroll: true }); } }
      else if (vinha && tela) { Canvas.focar(tela); Canvas.marcar(tela); }
      else { if (antes >= 0) Canvas.marcar(null); Canvas.inicio(antes >= 0); }
    }
    if (vinha && tela && passo < FLUXO.percurso.length) Mov.voar($('visor'), $('fluxo'), Mov.ret($('no-' + tela).querySelector('.mini')), false);
    tela = null; salvar();
    if (h[0] === 'proposta') { history.replaceState(history.state, '', '#fluxo'); precos(); }
  }
  /* marca a entrada do histórico: ao recarregar ou voltar, a tela mostra o momento atual em vez de avançar a história */
  function marca() { try { history.replaceState({ visto: 1 }, ''); } catch (e) { } }
  function ir(id) { interno = true; if (location.hash === '#tela/' + id) rota(); else location.hash = 'tela/' + id; }
  function por(s, corta) { var a = atual(); if (corta) a.linha.length = a.pos + 1; a.linha.splice(a.pos + 1, 0, s); a.pos++; if (a.linha.length > 40) { a.linha.shift(); a.pos--; } usar(); }

  /* Procura na história do usuário o momento mais próximo em que a tela faz sentido.
     Se não houver, avança a partir das escolhas dele. */
  function acertar(id) {
    var T = FLUXO.telas[id], a = atual(), n = a.linha.length, d, s;
    for (d = 1; d < n; d++) {
      if (a.pos - d >= 0 && T.ok(a.linha[a.pos - d])) { a.pos -= d; return usar(); }
      if (a.pos + d < n && T.ok(a.linha[a.pos + d])) { a.pos += d; return usar(); }
    }
    var segue = S.marco <= T.marco && !(S.lead && S.lead.status === 'perdido') && !(S.mat && S.mat.cancelada);
    s = segue ? Hist.levar(copia(S), T.marco) : Hist.ate(T.marco, S); if (T.prep) T.prep(s);
    if (!T.ok(s)) { s = Hist.ate(T.marco, S); if (T.prep) T.prep(s); }
    if (!T.ok(s)) s = foto(id);
    s.f = {}; s.erro = null; por(s);
  }
  /* veio: a pessoa pediu esta tela (botão, mapa, lista ou link novo). Só assim a história se ajusta */
  function abrir(id, nav, veio) {
    var T = FLUXO.telas[id], doMapa = !$('fluxo').hidden, quemAntes = tela && quemUsa(tela, S);
    if (doMapa && passo >= 0 && tela !== id) guia = sessao(foto(id));
    usar(); if (S.mat && S.mat.cancelada && (id === 'garantia' || id === 'naorenova')) return ir('renovar'); /* cancelada: não volta atrás */
    if (tela !== id) { S.erro = null; verTudoLog = false; }
    fora = false; if (!(nav && GLOBAIS.indexOf(id) >= 0) && !T.ok(S)) { if (veio) acertar(id); else fora = GLOBAIS.indexOf(id) < 0; }
    if (doMapa) camSalva = tela === null && passo < 0 && Canvas.cam().pronto ? { x: Canvas.cam().x, y: Canvas.cam().y, z: Canvas.cam().z } : null;
    var nova = tela !== id, mini = doMapa && Canvas.cam().pronto && tela === null ? Mov.ret($('no-' + id).querySelector('.mini')) : null;
    tela = id; $('fluxo').hidden = true; $('visor').hidden = false;
    document.title = T.nome + ', Medida Exata Academia';
    pintar(nova); window.scrollTo(0, 0); $('tela').parentNode.scrollTop = 0; $('lado').scrollTop = 0; if (nova) Mov.contar($('tela')); Mov.voar($('visor'), $('fluxo'), mini, true);
    if (quemAntes && quemAntes !== quemUsa(id, S) && T.quem === 'bruna') { var troca = 'Agora é a vez de ' + papel(S.quem); recado(ultimo && performance.now() - ultimo.t < 400 ? ultimo.texto + '. ' + troca : troca); }
    $('visorTitulo').focus({ preventScroll: true }); salvar();
  }

  /* ---------- desenho sem trocar o que está em uso ---------- */
  function chave(n) { var d = n.dataset || {}; return n.nodeType === 1 ? n.tagName + '|' + (d.f || d.p || d.id || d.etapa || '') + '|' + (d.acao || '') + '|' + (d.arg || '') + '|' + (n.type === 'radio' ? n.getAttribute('value') : '') + '|' + (n.className.split ? n.className.split(' ')[0] : '') : '#' + n.nodeType; }
  function igualar(a, b) {
    if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
    if (a.nodeType !== 1) return;
    if (a._contando) { a.dataset.conta = b.dataset.conta; a.dataset.fmt = b.dataset.fmt; return; } /* contador subindo: segue até o valor novo */
    if (a.tagName === 'DETAILS' && a.open) b.open = true;
    [].slice.call(a.attributes).forEach(function (x) { if (!b.hasAttribute(x.name)) a.removeAttribute(x.name); });
    [].slice.call(b.attributes).forEach(function (x) { if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value); });
    if (a.tagName === 'INPUT') { if (a.type === 'checkbox' || a.type === 'radio') a.checked = b.checked; else if (a !== document.activeElement && a.value !== b.value) a.value = b.value; }
    filhos(a, b);
    if (a.tagName === 'SELECT' && a.value !== b.value) a.value = b.value;
  }
  function filhos(a, b) {
    var x = a.firstChild;
    [].slice.call(b.childNodes).forEach(function (n) {
      var k = chave(n), y = x; while (y && chave(y) !== k) y = y.nextSibling;
      if (!y) { a.insertBefore(n, x); return; }
      while (x !== y) { var z = x.nextSibling; a.removeChild(x); x = z; }
      igualar(y, n); x = y.nextSibling;
    });
    while (x) { var z = x.nextSibling; a.removeChild(x); x = z; }
  }
  function pintar(novo) {
    clearTimeout(tPinta); if (!tela) return; if (Mov.ocupado()) { tPinta = setTimeout(pintar, 120); return; } /* cartão no ar: espera cair */
    var T = FLUXO.telas[tela], m = FLUXO.modulos[T.mod], f = DADOS.fases[m.fase], html = desenhar(tela, S, fora);
    var t = document.createElement('div'), a, b, ma, mb; t.innerHTML = html; a = $('tela').firstElementChild; b = t.firstElementChild; ma = a && a.querySelector('.menu'); mb = b.querySelector('.menu');
    /* tela nova: o conteúdo troca inteiro, mas o menu continua o mesmo para encher e esvaziar */
    if (novo === true && ma && mb) { filhos(ma, mb); a.replaceChild(b.querySelector('main'), a.querySelector('main')); }
    else if (novo === true || !a) $('tela').innerHTML = html; else filhos($('tela'), t);
    $('tela').className = celular || tela === 'area' ? 'cel' : '';
    $('visorTitulo').innerHTML = '<span>' + T.nome + '</span> <b class="fase f' + m.fase + '">' + f.nome + ', ' + f.texto + '</b>';
    $('voltar').href = passo >= 0 ? '#percurso/' + (passo < FLUXO.percurso.length ? passo + 1 : 'fim') : '#fluxo';
    $('voltar').innerHTML = ic('voltar') + '<span>' + (passo >= 0 ? 'Voltar ao percurso' : 'Voltar ao mapa') + '</span>';
    lado(T, m);
  }
  /* espera o clique terminar antes de redesenhar */
  function pintarLogo() { clearTimeout(tPinta); if (!apertado) tPinta = setTimeout(pintar, 0); else tPinta = -1; }

  function salto() {
    var n = esc(Hist.nome1(S)), m = S.mat, p = Hist.aberta(S);
    function b(texto, arg, quando) { return '<p>Próximo momento da história: ' + texto + '</p>' + bt('Avançar para ' + R.data(quando), 'tempo', arg); }
    var recomeca = passo >= 0 ? '' : bt('Recomeçar a história', 'recomecar');
    if (fora) return ''; if (FLUXO.telas[tela].quem !== 'bruna') return '<p class="vez"><b>Agora é a vez de ' + papel(FLUXO.telas[tela].quem) + '</b>' + (S.quem === FLUXO.telas[tela].quem ? '' : '. Depois o sistema volta para ' + DADOS.equipe[S.quem].nome) + '.</p>';
    if (!m || S.cancel && !S.cancel.fim) return '';
    if (tela === 'aluno' && m.cancelada) return '<p>A história terminou com o cancelamento.</p>' + recomeca;
    if (m.cancelada) return '';
    if (S.marco === 7 || S.marco === 8) {
      if (tela !== 'aluno' && tela !== 'receber') return '';
      if (S.marco === 7 && p && p.n <= 2) return tela === 'aluno' ? b(n + (p.n === 1 ? ' vem pagar a parcela combinada.' : ' vem pagar a segunda parcela.'), 'mes', p.n === 1 ? p.vence : R.dias(p.vence, -1)) : '';
      return b('faltam 5 dias para o plano vencer.', 'fim', R.dias(m.termino, -5));
    }
    if (S.marco === 9) {
      if (Hist.venceu(S)) return tela === 'aluno' ? '<p>A história terminou: ' + n + ' está inativa.</p>' + recomeca : '';
      if ((S.naoRenova || S.semResposta) && (tela === 'aluno' || tela === 'renovar')) return b(S.naoRenova ? 'o plano termina e passam ' + DADOS.regras.inativoDias + ' dias.' : 'o plano termina e ninguém responde.', 'expira', R.dias(m.termino, DADOS.regras.inativoDias + 1));
    }
    if (S.marco === 10 && tela === 'aluno') return '<p>A história chegou ao fim: a renovação abre um novo período.</p>' + recomeca;
    return '';
  }
  function registro(l) { return l.map(function (e) { return '<li><b>' + esc(e.texto) + '</b><span>' + R.data(e.data) + ', ' + e.quem + '</span>' + (e.auto.length ? '<p>O sistema fez sozinho:</p><ul>' + e.auto.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' : '') + '</li>'; }).join(''); }
  function lado(T, m) {
    var sai = fora ? [] : FLUXO.fita.concat(FLUXO.desvios).filter(function (e) { return e.de === tela && (!e.se || e.se(S)); }), pulo = salto(), pequeno = true;
    var q = tela === 'area' ? 'Aluno' : papel(quemUsa(tela, S));
    $('pulo').hidden = !pulo; $('pulo').innerHTML = pulo;
    $('lado').innerHTML = '<p class="quem-usa">Quem está usando: <b>' + q + '</b></p>' + (m.fase > 1 ? '<p class="quem-usa">Este módulo ' + (m.fase === 4 ? 'ainda não tem data' : 'entra na fase ' + m.fase) + '. A tela é só uma ideia de como pode ficar.</p>' : '') +
      '<button type="button" class="bt bt2 cheio" data-acao="comentar">' + ic('conversa') + 'Comentar esta tela</button>' +
      (sai.length ? '<section><h2>O que pode acontecer daqui</h2><ul class="saidas">' + sai.map(function (e) { var fut = e.fase > 1 ? ' (' + DADOS.fases[e.fase].nome.toLowerCase() + ')' : ''; return '<li><button type="button" data-acao="' + (e.acao || 'ir') + '"' + (e.acao ? e.arg ? ' data-arg="' + e.arg + '"' : '' : ' data-arg="' + e.para + '"') + '><b>' + e.texto + '</b><span>' + (e.para === tela ? 'Continua nesta tela' : 'Abre ' + FLUXO.telas[e.para].nome.toLowerCase()) + fut + '</span></button></li>'; }).join('') + '</ul></section>' : '') +
      '<section><h2>O que já aconteceu</h2>' + (!S.log.length ? '<p>Nada ainda. Os eventos aparecem aqui conforme você usa os botões da tela.</p>' : '<ol class="registro">' + registro(pequeno && !verTudoLog ? S.log.slice(0, 1) : S.log) + '</ol>' + (pequeno && !verTudoLog && S.log.length > 1 ? '<button type="button" class="bt bt2 cheio" data-acao="anteriores">Ver anteriores (' + (S.log.length - 1) + ')</button>' : '')) + '</section>' +
      (passo < 0 ? '<button type="button" class="bt bt2 cheio fim-lado" data-acao="recomecar">' + ic('renovar') + 'Recomeçar a história</button>' : '');
  }
  function recado(t) {
    clearTimeout(tRecado); ultimo = { texto: t, t: performance.now() }; $('recado').textContent = t; $('recado').className = 'vis';
    tRecado = setTimeout(function () { $('recado').className = ''; }, 3200);
  }

  /* ---------- ações ---------- */
  var val = function (k, p) { return S.f[k] != null ? S.f[k] : p; };
  function falha(t) { S.erro = t; pintar(); var e = $('tela').querySelector('.erro'); if (e) e.scrollIntoView({ block: 'center' }); }
  function faz(fn, destino, fica) {
    S.erro = null; var s = copia(S), n = s.log.length; s.f = {}; por(s, true); fn();
    if (S.log.length > n) recado(S.log[0].texto);
    if (destino && destino !== tela) ir(destino); else { pintar(); if (!fica) window.scrollTo(0, 0); }
    salvar();
  }
  function edita() { var a = atual(); a.linha.length = a.pos + 1; }
  function diaBom(d, max, oque) { return !d || d < S.hoje ? 'Escolha ' + oque + ' a partir de hoje.' : d > R.dias(S.hoje, max) ? 'Escolha ' + oque + ' em até ' + max + ' dias.' : ''; }
  var A = Hist.A, ACOES = {
    ir: function (a) { ir(a); }, menu: function (a) { if (a !== tela) delete S.f.busca; ir(a); },
    verComo: function (a) { S.quem = a; delete S.f.busca; ir(a === 'renata' ? 'painel' : 'hoje'); recado('Agora é a vez de ' + papel(a)); },
    ficha: function (id) { if (id === 'marina') return ir('aluno'); S.dev = id; ir('atraso'); },
    receberDe: function (id) { if (id === 'marina') return ir('receber'); S.dev = id; ir('atraso'); },
    /* tela aberta de novo pelo navegador, em um momento que não é mais o dela */
    seguir: function () { ir(S.lead && S.lead.status === 'perdido' ? 'interessado' : ['hoje', 'interessado', 'visita', 'proposta', 'cadastro', 'contrato', 'pagamento', 'aluno', 'aluno', 'renovar', 'aluno'][S.marco]); },
    rever: function () { fora = false; acertar(tela); pintar(true); salvar(); }, comentar: function () { comentar(tela); }, anteriores: function () { verTudoLog = true; pintar(); },
    cadastrar: function () {
      var M = DADOS.marina, nome = String(val('nome', M.nome)).trim(), tel = String(val('telefone', M.telefone)).trim(), dig = R.digitos(tel);
      if (!nome) return falha('Escreva o nome da pessoa.');
      if (dig.length < 10) return falha('Escreva o telefone com DDD.');
      if (dig === R.digitos(DADOS.telefoneDeOutro)) return ir('repetido');
      if (S.marco > 0 && dig === R.digitos(S.pessoa.telefone)) return pintar();
      var o = val('origem', M.origem), c = val('conversa', M.interesse);
      faz(function () { if (S.marco > 0) { var base = Hist.ate(0, S); Object.assign(S, base); S.prop = Hist.novo().prop; S.log = []; } S.pessoa = Object.assign(Hist.novo().pessoa, { nome: nome, telefone: tel, origem: o }); A.cadastrar(S); S.lead.conversa = c; }, 'funil');
    },
    transf: function (a) { faz(function () { if (a !== 'pedida' && !S.transf) A.transferir(S, 'pedida'); A.transferir(S, a); }); },
    distribuir: function () { var d = val('dono', 'bruna'); faz(function () { A.distribuir(S, d); }); },
    marcar: function () {
      var dia = val('dia', R.daqui(S.hoje, 2)), hora = val('hora', '18:00'), e = diaBom(dia, 60, 'um dia'); if (e || !hora) return falha(e || 'Escolha a hora.');
      var o = { conversa: val('conversa', S.lead.conversa), dia: dia, hora: hora, tipo: val('tipo', 'Aula experimental') };
      faz(function () { A.marcar(S, o); }, 'agenda');
    },
    retorno: function () {
      var dia = val('dia', R.daqui(S.hoje, 2)), hora = val('hora', '18:00'), e = diaBom(dia, 60, 'um dia'); if (e || !hora) return falha(e || 'Escolha a hora.');
      var o = { conversa: val('conversa', S.lead.conversa), dia: dia, hora: hora }; faz(function () { A.retorno(S, o); }, 'interessado');
    },
    fechar: function () { var c = val('conversa', S.lead.conversa); faz(function () { A.fechar(S, c); }, 'proposta'); },
    compareceu: function () { faz(function () { A.compareceu(S); }, 'proposta'); },
    faltou: function () { faz(function () { A.faltou(S); }, 'agenda'); },
    aceitar: function () { if (Hist.acima(S)) return falha('Este desconto precisa da gestora.'); faz(function () { A.aceitar(S); }, 'cadastro'); },
    pensar: function () { faz(function () { A.pensar(S); }, 'interessado'); },
    liberar: function () { faz(function () { A.liberar(S, S.prop.desconto); }, 'proposta'); },
    ajustar: function () { faz(function () { S.prop.desconto = S.desc[S.prop.pacote]; }, 'proposta'); },
    completar: function () {
      var P = S.pessoa, n = String(val('nomeC', P.nome)).trim(), nasc = val('nasc', P.nascimento), cpf = String(val('cpf', P.cpf)).trim(), t = val('telC', P.telefone);
      if (!n) return falha('Escreva o nome completo.'); if (!cpf) return falha('Escreva o CPF.'); if (!nasc || nasc >= S.hoje || R.idade(nasc, S.hoje) > 110) return falha('Confira a data de nascimento.');
      var menor = R.idade(nasc, S.hoje) < 18;
      faz(function () { P = S.pessoa; P.nome = n; P.telefone = t; P.cpf = cpf; P.nascimento = nasc; P.resp = null; if (!menor) A.completar(S); }, menor ? 'responsavel' : 'contrato');
    },
    responsavel: function () {
      var n = String(val('respNome', 'Teresa Alves')).trim(); if (!n) return falha('Escreva o nome do responsável.');
      faz(function () { S.pessoa.resp = n; A.completar(S); }, 'contrato');
    },
    anexar: function () { faz(function () { A.anexar(S); }, 'pagamento'); },
    ativar: function () {
      var dep = val('quando', 'agora') === 'depois', d = val('dataPg', R.dias(S.hoje, 3)), e = dep && diaBom(d, DADOS.regras.combinarAte, 'uma data'); if (e) return falha(e);
      var o = dep ? { data: d } : { forma: val('forma', 'Pix') }; faz(function () { A.ativar(S, o); }, 'aluno');
    },
    pagar: function () { var fm = val('forma2', 'Pix'); faz(function () { A.pagar(S, fm); }, 'aluno'); },
    quitar: function () { var fm = val('forma3', 'Pix'); faz(function () { A.quitar(S, S.dev, fm); }); },
    avisarDono: function () { faz(function () { A.avisarDono(S, S.dev); }); },
    tempo: function (a) { faz(function () { ({ mes: A.irParcela, fim: A.avisar, expira: A.expirar })[a](S); }, { mes: 'receber', fim: 'renovacoes', expira: 'aluno' }[a]); },
    garantir: function (a) { faz(function () { A.garantir(S, a === 'sim'); }, 'renovar'); },
    renovar: function () { if (!val('aceite', false)) return falha('Marque que a aluna aceitou. Sem o aceite, o sistema não renova.'); faz(function () { A.renovar(S); }, 'aluno'); },
    semResposta: function () { faz(function () { A.semResposta(S); }); },
    naoRenovar: function () { var m = val('motivoNao'), a = val('acaoNao', PERMANENCIA[0]); if (!m) return falha('Escolha um motivo para registrar.'); faz(function () { A.naoRenovar(S, m, a); }, 'aluno'); },
    perder: function () { var m = val('motivoPerda'); if (!m) return falha('Escolha um motivo para salvar.'); faz(function () { A.perder(S, m); }, 'interessado'); },
    retomar: function () { faz(function () { A.retomar(S); }); },
    pedirCancelar: function () { var m = val('motivoSaida'); if (!m) return falha('Escolha um motivo para enviar.'); faz(function () { A.pedirCancelar(S, m); }, 'decisao'); },
    ficou: function () { var a = val('acao', PERMANENCIA[1]); faz(function () { A.ficou(S, a); }, 'aluno'); },
    cancelarDeVez: function () { faz(function () { A.cancelar(S); }, 'aluno'); },
    trancar: function () {
      var nome = val('alunoT', 'Helena Couto'), a = Hist.alunos(S).filter(function (x) { return x.nome === nome; })[0], max = DADOS.periodos[a.periodo].trancar, d = Math.min(+val('diasT', 30), max);
      var o = { nome: nome, motivo: val('motT', 'Viagem'), dias: d, volta: R.dias(S.hoje, d), novoTermino: R.dias(a.termino, d) }; faz(function () { A.trancar(S, o); });
    },
    destrancar: function (a) { faz(function () { A.destrancar(S, a); }); },
    outraTranca: function () { faz(function () { S.tranca = null; }); },
    editar: function (k) { S.pac = k; ir('pacote'); },
    salvarPacote: function (k) {
      var np = {}, ruim = false, dc = +val('desc_' + k, S.desc[k]), lm = {};
      Object.keys(DADOS.periodos).forEach(function (p) { var x = val('pre_' + k + '_' + p, S.precos[k][p]); np[p] = x === '' || x === null ? null : +x; if (np[p] !== null && !(np[p] >= 0)) ruim = true; });
      if (ruim) return falha('O preço precisa ser um número igual ou maior que zero.'); if (!(dc >= 0 && dc <= 100)) return falha('O desconto precisa ficar entre 0 e 100%.');
      Object.keys(S.limites[k]).forEach(function (m) { lm[m] = +val('lim_' + k + '_' + m, S.limites[k][m]); });
      faz(function () { Hist.ev(S, 'Renata', 'Pacote alterado: ' + DADOS.pacotes[k].nome, ['Aplicou só às próximas matrículas e renovações', 'Guardou os valores anteriores']); }, 'planos');
      /* a tabela é uma só: vale para todos os momentos guardados. Matrículas prontas não mudam */
      atual().linha.forEach(function (s) { s.precos[k] = Object.assign({}, np); s.limites[k] = Object.assign({}, lm); s.desc[k] = dc; }); salvar();
    },
    confirmar: function (id) { faz(function () { A.confirmar(S, id); }, null, true); },
    contato: function (id) { faz(function () { A.contato(S, id); }, null, true); },
    retornoLivia: function () { pedirDia('Quando ligar para Lívia?', null, function (o) { if (o) faz(function () { A.retornoLivia(S, o); }, null, true); }); },
    reabrir: function (id) { faz(function () { A.reabrirCartao(S, id); }, null, true); },
    moverPara: function (id) {
      var x = Hist.cartao(S, id), el = cartaoEl(id), alvo = null;
      caixa('Mover ' + esc(x.nome.split(' ')[0]) + ' para', '<div class="destinos">' + Object.keys(DADOS.etapas).concat('perdido').map(function (e) { return '<button type="button" class="bt bt2" data-vai="' + e + '"' + (e === x.etapa ? ' disabled' : '') + '>' + (e === 'perdido' ? 'Perdido' : DADOS.etapas[e]) + (e === x.etapa ? ' (está aqui)' : '') + '</button>'; }).join('') + '</div>', '<button type="button" class="bt bt2" data-fecha>Fechar</button>', el, function () { if (alvo) Mov.transferir(cartaoEl(id), alvo); });
      $('caixa').querySelectorAll('[data-vai]').forEach(function (b) { b.onclick = function () { alvo = b.dataset.vai; fecharCaixa(); }; });
    },
    demo: function (m) { recado(m); },
    recomecar: function () {
      caixa('Recomeçar a história?', '<p>Suas escolhas, os preços alterados e o registro de eventos voltam ao início.</p>', '<button type="button" class="bt" id="cSim">Recomeçar a história</button><button type="button" class="bt bt2" data-fecha>Continuar de onde parei</button>');
      $('cSim').onclick = function () { aoFechar = null; Mov.fechar($('caixa')); livre = sessao(Hist.novo()); usar(); recado('História recomeçada'); salvar(); if (tela) ir('hoje'); };
    }
  };

  /* ---------- quadro de interessados: o que acontece ao soltar ---------- */
  function cartaoEl(id) { return $('tela').querySelector('.ficha[data-id="' + id + '"]'); }
  function pedirDia(titulo, origem, volta) {
    var resp = null;
    caixa(titulo, '<div class="lado"><label class="campo curto"><span>Dia</span><input type="date" id="cDia" min="' + S.hoje + '" value="' + R.daqui(S.hoje, 2) + '"></label><label class="campo curto"><span>Hora</span><input type="time" id="cHora" value="18:00"></label></div><p id="cAviso" role="alert"></p>', '<button type="button" class="bt" id="cSim">Marcar</button><button type="button" class="bt bt2" data-fecha>Desistir</button>', origem, function () { volta(resp); });
    $('cSim').onclick = function () { var d = $('cDia').value, e = diaBom(d, 60, 'um dia'); if (e || !$('cHora').value) { $('cAviso').textContent = e || 'Escolha a hora.'; return; } resp = { dia: d, hora: $('cHora').value }; fecharCaixa(); };
  }
  function pedirMotivo(titulo, origem, volta) {
    var resp = null;
    caixa(titulo, '<fieldset class="ops"><legend>Qual foi o motivo?</legend>' + DADOS.motivos.perdido.map(function (m) { return '<label class="op"><input type="radio" name="cMotivo" value="' + m + '"><span>' + m + '</span></label>'; }).join('') + '</fieldset><p id="cAviso" role="alert"></p>', '<button type="button" class="bt" id="cSim">Salvar motivo</button><button type="button" class="bt bt2" data-fecha>Desistir</button>', origem, function () { volta(resp); });
    $('cSim').onclick = function () { var m = $('caixa').querySelector('input:checked'); if (!m) { $('cAviso').textContent = 'Escolha um motivo para salvar.'; return; } resp = { motivo: m.value }; fecharCaixa(); };
  }
  /* proposta de quem não é a Marina: plano, período e conta, sem sair do quadro */
  var proposta = null;
  function montarPlano(id) {
    var x = Hist.cartao(S, id), n = esc(x.nome.split(' ')[0]), p = (S.mov[id] || {}).plano || { pacote: { dora: 'hidro', livia: 'nat2' }[id] || 'musc', periodo: 'plus' }, ok = false;
    caixa('Montar o plano de ' + n, '<label class="campo"><span>Pacote</span><select id="cPac">' + Object.keys(DADOS.pacotes).map(function (k) { return '<option value="' + k + '"' + (k === p.pacote ? ' selected' : '') + '>' + DADOS.pacotes[k].nome + '</option>'; }).join('') + '</select></label><fieldset class="ops"><legend>Período</legend>' + Object.keys(DADOS.periodos).map(function (k) { return '<label class="op"><input type="radio" name="cPer" value="' + k + '"' + (k === p.periodo ? ' checked' : '') + '><span>' + DADOS.periodos[k].nome + '</span></label>'; }).join('') + '</fieldset><p id="cConta" class="conta-caixa" role="status"></p>',
      '<button type="button" class="bt" id="cSim">Guardar proposta</button><button type="button" class="bt bt2" data-fecha>Desistir</button>', cartaoEl(id), function () {
        if (!ok) return; if (Hist.cartao(S, id).etapa === 'negociacao') return faz(function () { A.propor(S, id, p); }, null, true);
        proposta = { id: id, plano: p }; Mov.transferir(cartaoEl(id), 'negociacao');
      });
    function conta() { p = { pacote: $('cPac').value, periodo: $('caixa').querySelector('[name=cPer]:checked').value }; var c = R.contrato(S.precos, { pacote: p.pacote, periodo: p.periodo, desconto: 0, inicio: S.hoje }); $('cConta').innerHTML = c.semPreco ? 'Este plano ainda não tem preço.' : '<b>' + (c.parcelas.length > 1 ? c.parcelas.length + ' parcelas de ' : '') + R.dinheiro(c.valor) + '</b> Total de ' + R.dinheiro(c.total) + ', com término em ' + R.data(c.termino); }
    $('caixa').onchange = function () { if ($('cConta')) conta(); }; conta(); $('cSim').onclick = function () { ok = true; fecharCaixa(); };
  }
  function ligarQuadro() {
    Mov.montar({ raiz: $('tela'), cartao: '.ficha[data-id]', coluna: '[data-etapa]',
      regra: function (id, etapa) { return Hist.regraMover(S, id, etapa); },
      ajustar: function (d) { if (Math.abs(d) > 1) (innerWidth > 1000 ? $('tela').parentNode : document.scrollingElement).scrollTop += d; },
      rolar: function (y, dt) {
        var largo = innerWidth > 1000, el = largo ? $('tela').parentNode : document.scrollingElement, topo = largo ? el.getBoundingClientRect().top : 60, d = y < topo + 60 ? -1 : y > innerHeight - 70 ? 1 : 0, antes = el.scrollTop;
        if (d) el.scrollTop += Math.round(d * 620 * dt); return d && el.scrollTop !== antes;
      },
      nega: function (id, q) {
        caixa(q.titulo, '<p>' + q.texto + '</p>', (q.acao ? '<button type="button" class="bt" id="cSim">' + q.botao + '</button>' : '') + '<button type="button" class="bt bt2" data-fecha>Entendi</button>', cartaoEl(id));
        if (q.acao) $('cSim').onclick = function () {
          if (q.acao === 'proposta') { if (id === 'marina') { if (S.marco < 3) { faz(function () { A.mover(S, id, 'negociacao'); }, 'proposta'); return; } return ir(['proposta', 'cadastro', 'contrato', 'pagamento'][Math.min(3, S.marco - 3)]); }
            fecharCaixa(function () { montarPlano(id); }); return; }
          ir(q.acao);
        };
      },
      pergunta: function (id, etapa, tipo, de, volta) {
        var n = esc(Hist.cartao(S, id).nome.split(' ')[0]);
        if (tipo === 'data') pedirDia((etapa === 'visita' ? 'Visita' : 'Aula experimental') + ' de ' + n, de, volta); else pedirMotivo('Marcar ' + n + ' como perdido', de, volta);
      },
      confirma: function (id, etapa, r, botao) {
        if (proposta && proposta.id === id && etapa === 'negociacao') r = proposta; proposta = null;
        faz(function () { if (etapa === 'perdido') A.perderCartao(S, id, r.motivo); else A.mover(S, id, etapa, r); }, null, true);
        var el = cartaoEl(id), b = el && el.querySelector('.mover'); if (b && botao) b.focus({ preventScroll: true });
      }
    });
    /* teclado: com o foco em "Mover para", as setas mudam a etapa */
    $('tela').addEventListener('keydown', function (e) {
      var b = e.target.closest('.mover'), l = Object.keys(DADOS.etapas), i; if (!b || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return; e.preventDefault();
      i = l.indexOf(Hist.cartao(S, b.dataset.arg).etapa) + (e.key === 'ArrowRight' ? 1 : -1); if (l[i] && !Mov.ocupado()) Mov.transferir(cartaoEl(b.dataset.arg), l[i]);
    });
  }

  /* ---------- caixas: comentar e confirmar ---------- */
  var aoFechar = null;
  function fecharCaixa(depois) { var f = aoFechar; aoFechar = null; Mov.fechar($('caixa'), function () { if (f) f(); if (typeof depois === 'function') depois(); }); }
  function caixa(titulo, corpo, botoes, origem, fim) {
    $('caixa').innerHTML = '<h2 id="caixaT">' + titulo + '</h2>' + corpo + '<div class="acoes">' + botoes + '</div>';
    aoFechar = fim || null; Mov.abrir($('caixa'), origem);
    $('caixa').querySelectorAll('[data-fecha]').forEach(function (b) { b.onclick = function () { fecharCaixa(); }; });
  }
  function comentar(id) {
    var nome = id ? FLUXO.telas[id].nome : 'O fluxo todo', link = location.href.split('#')[0] + (id ? '#tela/' + id : '#fluxo');
    caixa(id ? 'Comentar esta tela' : 'Comentar o fluxo', '<label class="campo"><span>O que você mudaria em “' + nome + '”?</span><textarea id="cTexto" rows="4"></textarea></label><p id="cAviso" role="status">O comentário não é enviado sozinho. Copie e mande para quem está cuidando do sistema.</p><textarea id="cPronto" rows="5" readonly hidden aria-label="Comentário pronto para copiar"></textarea>',
      '<button type="button" class="bt" id="cCopia">Copiar comentário</button>' + (navigator.share ? '<button type="button" class="bt bt2" id="cEnvia">Compartilhar</button>' : '') + '<button type="button" class="bt bt2" data-fecha>Fechar</button>');
    function texto() { return 'Tela: ' + nome + '\nLink: ' + link + '\nComentário: ' + $('cTexto').value.trim(); }
    function cheio() { if ($('cTexto').value.trim()) return true; $('cAviso').textContent = 'Escreva o comentário antes de copiar.'; $('cTexto').focus(); return false; }
    function naMao() { var p = $('cPronto'); p.hidden = false; p.value = texto(); p.focus(); p.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { } if (ok) copiou(); else $('cAviso').textContent = 'Não deu para copiar sozinho. O texto abaixo está selecionado: use Copiar no seu aparelho.'; }
    function copiou() { $('cAviso').textContent = 'Comentário copiado. Agora é só colar na conversa.'; }
    $('cCopia').onclick = function () { if (!cheio()) return; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto()).then(copiou, naMao); else naMao(); };
    if ($('cEnvia')) $('cEnvia').onclick = function () { if (cheio()) navigator.share({ title: 'Comentário: ' + nome, text: texto() }).then(function () { $('cAviso').textContent = 'Comentário compartilhado.'; }, function (e) { if (e && e.name !== 'AbortError') naMao(); }); };
    $('cTexto').focus();
  }

  /* ---------- percurso ---------- */
  function painelGuia(k, topo, corpo, botoes) {
    var g = $('guia'), tinha = g.contains(document.activeElement) && document.activeElement.id, n = FLUXO.percurso.length, marcas = '';
    for (var i = 0; i < n; i++) marcas += '<i' + (i <= k ? ' class="ja"' : '') + '></i>';
    g.innerHTML = '<div class="guia-fita" aria-hidden="true">' + marcas + '</div><div class="guia-topo"><p>' + topo + '</p><button type="button" class="fechar" id="gSair">' + ic('xis') + '<span>Sair</span></button></div><div class="guia-txt" tabindex="0">' + corpo + '</div><div class="guia-bts">' + botoes + '</div>';
    $('gSair').onclick = function () { location.hash = 'fluxo'; setTimeout(function () { $('comecar').focus(); }, 30); };
    var foco = tinha && $(tinha) || $('gProx'); if (foco && !foco.disabled) foco.focus({ preventScroll: true });
  }
  function mostrarPasso(suave) {
    var p = FLUXO.percurso[passo], n = FLUXO.percurso.length, s = foto(p.tela), d = R.entre(DADOS.inicioHistoria, s.hoje) + 1;
    painelGuia(passo, 'Passo ' + (passo + 1) + ' de ' + n + ', dia ' + d, '<h2>' + p.titulo + '</h2><p>' + esc(tx(p.acontece, s)) + '</p><dl><dt>Quem age</dt><dd>' + p.quem + '</dd><dt>O sistema faz sozinho</dt><dd>' + esc(tx(p.sozinho, s)) + '</dd></dl>',
      '<button type="button" class="bt bt2" id="gAnt"' + (passo === 0 ? ' disabled' : '') + '>Anterior</button><button type="button" class="bt" id="gProx">' + (passo < n - 1 ? 'Próximo' : 'Concluir') + '</button><a class="abrir" href="#tela/' + p.tela + '">Abrir esta tela</a>');
    $('gAnt').onclick = function () { location.hash = 'percurso/' + passo; };
    $('gProx').onclick = function () { location.hash = passo < n - 1 ? 'percurso/' + (passo + 2) : 'percurso/fim'; };
    Canvas.marcar(p.tela); Canvas.focar(p.tela, suave);
  }
  function fim(suave) {
    painelGuia(99, 'Percurso concluído', '<h2>Você viu o caminho completo</h2><p>Marina chegou, fez a aula, virou aluna e renovou. O sistema entra em etapas:</p><dl class="etapas">' + [1, 2, 3, 4].map(function (f) { return '<dt>' + DADOS.fases[f].nome + ', ' + DADOS.fases[f].texto + '</dt><dd>' + DADOS.fases[f].resumo + '</dd>'; }).join('') + '</dl>',
      '<button type="button" class="bt cheio" id="gProx">Usar as telas</button><button type="button" class="bt bt2" id="gDepois">Ver o que fica para depois</button><button type="button" class="bt bt2" id="gComenta">Comentar</button>');
    $('gProx').onclick = function () { passo = -1; usar(); tela = null; location.hash = 'tela/hoje'; };
    $('gDepois').onclick = function () { if (innerWidth < 800) lista(2); else Canvas.depois(true); };
    $('gComenta').onclick = function () { comentar(null); };
    enquadraFim(suave);
  }
  function enquadraFim(suave) { if (innerWidth < 800) { Canvas.marcar('renovar'); Canvas.focar('renovar', suave); } else { Canvas.marcar(null); Canvas.principal(suave); } }

  /* ---------- lista de telas ---------- */
  function lista(desde) {
    var h = '<div class="lista-topo"><h2 id="listaT">' + (desde ? 'O que fica para depois' : 'Todas as telas') + '</h2><button type="button" class="fechar" id="fechaLista">' + ic('xis') + '<span>Fechar</span></button></div>';
    [1, 2, 3, 4].filter(function (f) { return f >= (desde || 1); }).forEach(function (f) {
      h += '<section><h3><span class="fase f' + f + '">' + DADOS.fases[f].nome + ', ' + DADOS.fases[f].texto + '</span></h3><div class="lista-mods">' + Object.keys(FLUXO.modulos).filter(function (k) { return FLUXO.modulos[k].fase === f; }).map(function (k) {
        return '<div><h4>' + FLUXO.modulos[k].nome + '</h4><ul>' + Object.keys(FLUXO.telas).filter(function (t) { return FLUXO.telas[t].mod === k; }).map(function (t) { return '<li><a href="#tela/' + t + '">' + FLUXO.telas[t].nome + '</a><button type="button" data-ver="' + t + '" aria-label="Ver ' + FLUXO.telas[t].nome + ' no mapa">Ver no mapa</button></li>'; }).join('') + '</ul></div>';
      }).join('') + '</div></section>';
    });
    $('lista').innerHTML = h; $('fechaLista').onclick = function () { Mov.fechar($('lista')); }; Mov.abrir($('lista')); $('lista').scrollTop = 0;
  }
  function precos() {
    $('lista').innerHTML = '<div class="lista-topo"><h2 id="listaT">Quanto custa</h2><button type="button" class="fechar" id="fechaLista">' + ic('xis') + '<span>Fechar</span></button></div>' + PROPOSTA.html('h3');
    $('fechaLista').onclick = function () { Mov.fechar($('lista')); }; Mov.abrir($('lista')); $('lista').scrollTop = 0;
  }
  function verTudo() { if (innerWidth < 800) lista(); else Canvas.tudo(true); }
  function sairDoPercurso() { passo = -1; usar(); $('guia').hidden = true; $('convite').hidden = false; }

  function ligar() {
    $('abreLista').innerHTML = ic('lista') + '<span>Telas</span>'; $('recomecar1').innerHTML = ic('renovar') + '<span>Recomeçar<i> a história</i></span>';
    $('zMenos').innerHTML = ic('menos'); $('zMais').innerHTML = ic('mais'); $('zTudo').innerHTML = '<span class="so-largo">' + ic('tudo') + 'Ver tudo</span><span class="so-estreito">' + ic('lista') + 'Ver lista</span>';
    $('modoPc').innerHTML = ic('tela') + '<span>Computador</span>'; $('modoCel').innerHTML = ic('celular') + '<span>Celular</span>'; $('comenta1').innerHTML = ic('conversa') + '<span>Comentar</span>';
    $('comecar').textContent = 'Começar o percurso, ' + FLUXO.percurso.length + ' passos';
    $('abrePrecos').innerHTML = ic('etiqueta') + '<span>Preços</span>'; $('abrePrecos').onclick = precos; $('mundo').addEventListener('click', function (e) { if (e.target.closest('[data-precos]')) precos(); });
    $('abreLista').onclick = function () { lista(); }; $('recomecar1').onclick = ACOES.recomecar; $('comenta1').onclick = function () { comentar(tela); };
    $('zMenos').onclick = function () { Canvas.zoom(.75, null, null, true); }; $('zMais').onclick = function () { Canvas.zoom(1.34, null, null, true); }; $('zTudo').onclick = verTudo;
    $('comecar').onclick = function () { location.hash = 'percurso/1'; };
    function modo(c) { celular = c; $('modoPc').setAttribute('aria-pressed', !c); $('modoCel').setAttribute('aria-pressed', c); pintar(); }
    $('modoPc').onclick = function () { modo(false); }; $('modoCel').onclick = function () { modo(true); };
    $('caixa').addEventListener('click', function (e) { if (e.target === $('caixa')) fecharCaixa(); });
    $('caixa').addEventListener('cancel', function (e) { e.preventDefault(); fecharCaixa(); }); $('lista').addEventListener('cancel', function (e) { e.preventDefault(); Mov.fechar($('lista')); });
    document.querySelectorAll('[data-pausa]').forEach(function (b) { b.onclick = Mov.alternar; }); Mov.refletir(); ligarQuadro();
    $('lista').addEventListener('click', function (e) {
      if (e.target === $('lista')) Mov.fechar($('lista'));
      var b = e.target.closest('[data-ver]'); if (e.target.closest('a')) sairDoPercurso(); if (!b) return; Mov.fechar($('lista'));
      if (passo >= 0) { history.replaceState(null, '', '#fluxo'); sairDoPercurso(); }
      Canvas.marcar(b.dataset.ver); Canvas.focar(b.dataset.ver, true);
    });
    var visor = $('visor');
    visor.addEventListener('mousedown', function () { apertado = true; }, true);
    window.addEventListener('mouseup', function () { apertado = false; if (tPinta === -1) tPinta = setTimeout(pintar, 30); }, true);
    visor.addEventListener('click', function (e) { var b = e.target.closest('[data-acao]'); if (b) ACOES[b.dataset.acao](b.dataset.arg); });
    $('tela').addEventListener('input', function (e) { var d = e.target.dataset; if (d.f) { S.f[d.f] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; salvarLogo(); } if (d.vivo != null) pintarLogo(); });
    $('tela').addEventListener('change', function (e) {
      var d = e.target.dataset, x = e.target.value;
      if (d.p) { edita(); S.prop[d.p] = d.p === 'desconto' ? Math.max(0, Math.min(100, Math.round(+x || 0))) : d.p === 'inicio' ? (x && !diaBom(x, 60, '') ? x : S.prop.inicio) : x; salvarLogo(); }
      if (d.r != null) { S.erro = null; pintarLogo(); }
    });
    document.addEventListener('click', function (e) { var a = !e.defaultPrevented && e.target.closest && e.target.closest('a[href^="#tela/"]'); if (a) pedido = performance.now(); });
    window.addEventListener('pagehide', salvar); window.addEventListener('hashchange', rota);
  }
  function iniciar() {
    ligar(); recuperar(); Canvas.montar(); rota();
    if (!location.hash || location.hash === '#fluxo') {
      var c = $('mundo'); c.classList.add('chegando'); setTimeout(function () { c.classList.remove('chegando'); }, 1900);
    }
  }
  return { iniciar: iniciar, verTudo: verTudo, estado: function () { return S; }, reenquadrar: function () { if (passo >= 0 && passo < FLUXO.percurso.length) Canvas.focar(FLUXO.percurso[passo].tela); else if (passo >= 0) enquadraFim(); else Canvas.zoom(1); } };
})();
App.iniciar();
