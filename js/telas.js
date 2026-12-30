/* Telas do sistema. Cada função recebe o estado e devolve HTML.
   As mesmas funções desenham a miniatura do canvas e a tela aberta. */
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

var ICONES = {
  casa: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  funil: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
  agenda: '<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>',
  pessoas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 010 6.500M18 14.500c2.300.8 3.500 2.800 3.500 5.500"/>',
  renovar: '<path d="M5 12a7 7 0 0112-5l2 2M19 4v5h-5M19 12a7 7 0 01-12 5l-2-2M5 20v-5h5"/>',
  etiqueta: '<path d="M4 4h8l8 8-8 8-8-8zM8.500 8.500h.01"/>',
  certo: '<path d="M5 12.500l4.500 4.500L19 7"/>',
  alerta: '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>',
  relogio: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
  pausa: '<path d="M9 6v12M15 6v12"/>',
  xis: '<path d="M6 6l12 12M18 6L6 18"/>',
  menos: '<path d="M5 12h14"/>',
  exclama: '<path d="M12 5v8.500M12 18.500h.01"/>',
  tocar: '<path d="M8 5l11 7-11 7z"/>',
  mover: '<path d="M12 4v16M4 12h16M9 7l3-3 3 3M9 17l3 3 3-3M7 9l-3 3 3 3M17 9l3 3-3 3"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  dinheiro: '<path d="M3 7h18v10H3z"/><circle cx="12" cy="12" r="2.500"/>',
  papel: '<path d="M6 3h8l4 4v14H6zM9 12h6M9 16h6"/>',
  tela: '<path d="M3 5h18v11H3zM9 20h6M12 16v4"/>',
  celular: '<path d="M7 3h10v18H7zM11 18h2"/>',
  voltar: '<path d="M14 6l-6 6 6 6"/>',
  adiante: '<path d="M10 6l6 6-6 6"/>',
  lista: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  tudo: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  porta: '<path d="M6 3h12v18H6zM14 12h.01"/>',
  conversa: '<path d="M4 5h16v11H10l-4 4v-4H4z"/>',
  lupa: '<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L20 20"/>',
  grafico: '<path d="M4 20h16M7 20v-7M12 20V6M17 20v-10"/>'
};
function ic(n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + ICONES[n] + '</svg>'; }

/* status: cor, símbolo e texto juntos. O nível vem do mapa em dados.js */
function nivel(k) { return DADOS.status[k] || 'neutro'; }
var REFORCO = { venceHoje: ' forte', venceDepois: ' leve' };
function st(k, texto) { var n = nivel(k); return '<span class="sit st st-' + n + (REFORCO[k] || '') + '"><i class="disco" aria-hidden="true">' + ic(DADOS.niveis[n].icone) + '</i>' + texto + '</span>'; }
/* recebe a situação pronta, calculada em estado.js */
function stx(x) { return st(x.k, x.t); }
function sit(a) { return Hist.sitAluno(a).map(stx).join(' '); }
/* quem está usando: os passos da gestora e do financeiro são deles; o resto é de quem estiver no sistema */
function quemUsa(id, S) { var q = FLUXO.telas[id].quem; return q === 'bruna' ? S.quem : q; }
function papel(k) { return DADOS.equipe[k].nome + ', ' + DADOS.equipe[k].papel.toLowerCase(); }
/* onde a ficha da pessoa abre */
function nomeAluno(a) { var abre = a.marina ? 'aluno' : a.atraso > 0 || a.id === 'bento' ? 'atraso' : ''; return '<span class="pessoa">' + av(a.nome) + (abre ? '<button type="button" class="link" data-acao="ficha" data-arg="' + a.id + '">' + esc(a.nome) + '</button>' : '<span>' + esc(a.nome) + '</span>') + '</span>'; }
function achar(S, q) { var sem = function (t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }; return Hist.alunos(S).filter(function (a) { return sem(a.nome).indexOf(sem(q).trim()) >= 0; }); }
function legendaStatus() { return '<p class="legenda-st"><span class="so-leitor">Cores: </span>' + Object.keys(DADOS.niveis).map(function (n) { var x = DADOS.niveis[n]; return '<span class="lst st-' + n + '"><i class="disco" aria-hidden="true">' + ic(x.icone) + '</i>' + x.cor + ', ' + x.nome + '</span>'; }).join('') + '</p>'; }
/* redondos: avatar, medalhão. Cada um balança em um ritmo próprio */
function fase(t) { var n = 0; for (var i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) % 97; return ' style="--f:-' + (n / 97 * 5).toFixed(2) + 's;--r:' + (4.2 + n % 7 * .3).toFixed(1) + 's"'; }
function av(nome, cls) { var p = String(nome).trim().split(/\s+/); return '<span class="av balanca ' + (cls || '') + '" aria-hidden="true"' + fase(nome) + '>' + esc(p[0].charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase() + '</span>'; }
/* contador: o leitor de tela recebe só o valor final, que também reserva a largura */
function num(v, f) { var t = Mov.formata(v, f, v); return '<span class="num"><span class="num-fim">' + t + '</span><span class="num-vivo" aria-hidden="true" data-conta="' + v + '" data-fmt="' + (f || 'int') + '">' + t + '</span></span>'; }
function medalha(v, k, rot, tela, f) {
  var n = nivel(k), d = '<span class="medalhao balanca"' + fase(rot) + '>' + num(v, f) + '</span><span class="med-rot"><i class="disco" aria-hidden="true">' + ic(DADOS.niveis[n].icone) + '</i>' + rot + '</span>';
  return tela ? '<button type="button" class="medalha st-' + n + '" data-acao="ir" data-arg="' + tela + '">' + d + '</button>' : '<div class="medalha st-' + n + '">' + d + '</div>';
}
/* painel com o que importa agora e a ação principal da tela */
function foco(titulo, valor, texto, botao, k, rot) { return '<section class="foco"><div><h2>' + titulo + '</h2>' + (valor ? '<p class="valor">' + valor + '</p>' : '') + '<p>' + texto + '</p>' + (k ? st(k, rot) : '') + '</div>' + (botao || '') + '</section>'; }
function mais(rot, corpo) { return '<details class="mais"><summary>' + ic('adiante') + rot + '</summary><div>' + corpo + '</div></details>'; }
function bt(texto, acao, arg, tipo) { return '<button type="button" class="bt ' + (tipo || '') + '" data-acao="' + acao + '"' + (arg != null ? ' data-arg="' + esc(arg) + '"' : '') + '>' + texto + '</button>'; }
function irPara(texto, tela, tipo) { return bt(texto, 'ir', tela, tipo == null ? 'bt2' : tipo); }
function v(S, k, pad) { return S.f[k] != null ? S.f[k] : pad; }
function campo(S, rot, k, pad, o) {
  o = o || {};
  return '<label class="campo' + (o.curto ? ' curto' : '') + '"><span>' + rot + '</span><input type="' + (o.tipo || 'text') + '" data-f="' + k + '"' + (o.r ? ' data-r' : '') + (o.vivo ? ' data-vivo' : '') + (o.attr || '') + ' autocomplete="off" value="' + esc(v(S, k, pad)) + '">' + (o.dica ? '<small>' + o.dica + '</small>' : '') + '</label>';
}
function escolha(S, rot, k, ops, pad, o) {
  o = o || {}; var at = v(S, k, pad);
  return '<label class="campo' + (o.curto ? ' curto' : '') + '"><span>' + rot + '</span><select data-f="' + k + '"' + (o.r ? ' data-r' : '') + '>' + (o.vazio ? '<option value="">' + o.vazio + '</option>' : '') +
    ops.map(function (x) { var val = x[0], t = x[1]; if (typeof x === 'string') { val = x; t = x; } return '<option value="' + esc(val) + '"' + (String(at) === String(val) ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>';
}
function radios(S, titulo, k, ops, pad) {
  var at = v(S, k, pad);
  return '<fieldset class="ops"><legend>' + titulo + '</legend>' + ops.map(function (x) {
    var val = x[0], t = x[1]; if (typeof x === 'string') { val = x; t = x; }
    return '<label class="op"><input type="radio" name="' + k + '" data-f="' + k + '" data-r value="' + esc(val) + '"' + (String(at) === String(val) ? ' checked' : '') + '><span>' + t + '</span></label>';
  }).join('') + '</fieldset>';
}
var AVISO = { certo: 'bom', relogio: 'medio', alerta: 'medio', agenda: 'medio', xis: 'ruim' };
function aviso(t, icone) { var n = AVISO[icone || 'alerta'] || 'neutro'; return '<p class="aviso st-' + n + '"><i class="disco" aria-hidden="true">' + ic(DADOS.niveis[n].icone) + '</i><span>' + t + '</span></p>'; }
function erro(S) { return S.erro ? '<p class="erro" role="alert">' + ic('exclama') + '<span>' + S.erro + '</span></p>' : ''; }
function topo(t, sub, dir) { return '<header class="topo"><div><h1>' + t + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (dir ? '<div class="acoes">' + dir + '</div>' : '') + '</header>'; }
function fatos(l) { return '<dl class="fatos">' + l.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }
function tabela(cab, lin, cls) {
  return '<table class="tab ' + (cls || '') + '"><thead><tr>' + cab.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
    lin.map(function (l) { return '<tr>' + l.map(function (c, i) { return '<td data-c="' + esc(cab[i]) + '">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
}
var DONO = function (k) { return k ? DADOS.equipe[k].nome : 'Sem responsável'; };
function motivoOps(lista) { return lista.map(function (m) { return [m, m]; }); }

function passosMat(n) {
  var l = ['Plano', 'Cadastro', 'Contrato', 'Pagamento'];
  return '<ol class="passos" aria-label="Etapas da matrícula">' + l.map(function (t, i) { return '<li' + (i === n ? ' aria-current="step"' : '') + (i < n ? ' class="feito' + (i === n - 1 ? ' ultimo' : '') + '"' : '') + '>' + (i < n ? ic('certo') : '<b>' + (i + 1) + '</b>') + t + '</li>'; }).join('') + '</ol>';
}
var LIMITE_EX = 'Exemplo: ' + DADOS.regras.descontoMaximo + '%. A academia define por plano.';
var GARANTIA_TXT = 'No Plus e no Premium, quem renova mantém o valor que paga por 6 meses. Vale uma vez, para o mesmo pacote, renovando até ' + DADOS.regras.inativoDias + ' dias após o término. Condições a confirmar com a academia.';
var PERMANENCIA = ['Conversa com o professor', 'Mudança de horário', 'Troca de pacote', 'Desconto na próxima renovação'];
function resumoPlano(c) {
  var per = DADOS.periodos[c.periodo];
  return fatos([['Plano', R.plano(c)]].concat(c.limites ? [['Vezes por semana', R.inclui(c.limites)]] : [], [['Início', R.data(c.inicio)], ['Término', R.data(c.termino)],
    ['Parcelas', c.semPreco ? per.parcelas + ' de R$\u00a00, já quitadas' : per.parcelas + ' de ' + R.dinheiro(c.valor)], ['Total do contrato', num(c.total, 'rs')]]));
}

var TELAS = {
  entrar: function () {
    return '<div class="entrada"><div class="entrada-marca"><img src="img/logo-fundo-escuro.png" alt="Medida Exata Academia" width="260" height="260"><p>' + DADOS.academia.slogan + '</p></div>' +
      '<div class="entrada-form"><h1>Entrar</h1><label class="campo"><span>E-mail</span><input type="email" value="bruna@exemplo.com" autocomplete="off"></label><label class="campo"><span>Senha</span><input type="password" value="exemplo" autocomplete="off"></label>' +
      bt('Entrar', 'ir', 'hoje') + '<p>Cada pessoa da equipe entra com a própria senha e vê só o que a função dela permite.</p></div></div>';
  },

  hoje: function (S) {
    var tarefas = [], n = esc(Hist.nome1(S)), marina = Hist.marinaAluna(S), L = S.lead, aberta = L && L.status === 'aberto', l = Hist.interessados(S), gestora = S.quem === 'renata', eu = DADOS.equipe[S.quem].nome;
    function t(quem, titulo, texto, s, botao, acao, arg) { tarefas.push({ quem: quem, titulo: titulo, texto: texto, s: s, botao: botao, acao: acao, arg: arg }); }
    if (gestora) {
      if (S.cancel && !S.cancel.fim) t(S.pessoa.nome, 'Decidir o cancelamento de ' + n, 'Pedido de ' + R.curta(S.cancel.dia) + ', motivo: ' + esc(S.cancel.motivo.toLowerCase()), { k: 'aguardando', t: 'Aguardando' }, 'Decidir', 'ir', 'decisao');
      if (l.some(function (x) { return !x.dono; })) t('Jonas Melo', 'Definir quem atende Jonas', 'Chegou pelo site', { k: 'semResponsavel', t: 'Sem responsável' }, 'Definir', 'ir', 'distribuir');
    } else {
      if (S.marco === 0) t('?', 'Pessoa nova no balcão', 'Quer saber dos planos', { k: 'aguardando', t: 'Esperando agora' }, 'Cadastrar', 'ir', 'novo');
      if (aberta && L.retorno) t(S.pessoa.nome, 'Ligar para ' + n, R.curta(L.retorno.dia) + ' às ' + L.retorno.hora, { k: 'agendado', t: 'Retorno marcado' }, 'Abrir', 'ir', 'interessado');
      else if (aberta && S.marco === 1) t(S.pessoa.nome, 'Dar o primeiro retorno para ' + n, 'Em até 2 horas de funcionamento', { k: 'aguardando', t: 'Aguardando' }, 'Abrir', 'ir', 'interessado');
      else if (aberta && S.marco >= 3 && S.marco < 7) t(S.pessoa.nome, 'Concluir a matrícula de ' + n, 'Retorno em até 2 dias', { k: 'aguardando', t: 'Aguardando' }, 'Continuar', 'ir', ['proposta', 'cadastro', 'contrato', 'pagamento'][S.marco - 3]);
      if (aberta && S.marco === 2) t(S.pessoa.nome, L.aula.tipo + ' de ' + n, R.Semana(L.aula.dia) + ', ' + R.curta(L.aula.dia) + ' às ' + L.aula.hora, Hist.sitInteressado(S, Hist.leadMarina(S)), 'Abrir', 'ir', 'visita');
      if (S.marco === 9 && !marina.cancelada && !S.naoRenova && !Hist.venceu(S)) t(S.pessoa.nome, 'Falar com ' + n + ' sobre a renovação', S.semResposta ? 'Ainda não respondeu, tentar de novo' : 'Termina em ' + R.data(marina.termino), Hist.sitPlano(marina), 'Renovar', 'ir', 'renovar');
      l.filter(function (x) { return x.id === 'livia' && Hist.parado(x); }).forEach(function (x) { t(x.nome, 'Retomar a conversa com Lívia', 'Sem próxima tarefa', Hist.sitInteressado(S, x), 'Marcar retorno', 'retornoLivia'); });
      Hist.visitas(S).forEach(function (x) { if (!x.marina && !x.confirmada && x.dia >= S.hoje && x.dia <= R.util(S.hoje, 1)) t(x.nome, 'Confirmar a ' + (x.tipo === 'Visita' ? 'visita' : 'aula') + ' de ' + x.nome.split(' ')[0], R.Semana(x.dia) + ', ' + R.curta(x.dia) + ' às ' + x.hora, Hist.sitVisita(S, x), 'Confirmar', 'confirmar', x.id); });
      var ser = Hist.aluno(S, 'sergio'); if (S.contato.sergio !== S.hoje && Hist.sitPlano(ser)) t(ser.nome, 'Falar com Sérgio sobre a renovação', 'Plano mensal', Hist.sitPlano(ser), 'Já falei', 'contato', 'sergio');
    }
    var perto = Hist.avisos(S).length, venc = Hist.vencidos(S).length, sem = l.filter(function (x) { return !x.dono; }).length, par = l.filter(Hist.parado).length, a = tarefas[0], q = v(S, 'busca', ''), acha = q.trim() ? achar(S, q) : [];
    function botao(x, tipo) { return '<button type="button" class="bt ' + tipo + '" data-acao="' + x.acao + '"' + (x.arg ? ' data-arg="' + x.arg + '"' : '') + '>' + x.botao + '</button>'; }
    return topo('Bom dia, ' + eu, R.Semana(S.hoje) + ', ' + R.data(S.hoje), gestora ? irPara(ic('grafico') + 'Abrir o painel', 'painel') : irPara(ic('mais') + 'Novo interessado', 'novo')) +
      (!a ? aviso('Tudo em dia. Nenhuma tarefa para hoje.', 'certo') : '<section class="foco"><div class="foco-quem">' + av(a.quem) + '<div><h2>' + a.titulo + '</h2><p>' + a.texto + '</p>' + stx(a.s) + '</div></div>' + botao(a, '') + '</section>') +
      '<section class="acha">' + campo(S, 'Buscar aluno pelo nome', 'busca', '', { vivo: 1, tipo: 'search' }) + (q.trim() ? '<ul class="linhas">' + (acha.slice(0, 4).map(function (x) { return '<li>' + nomeAluno(x) + '<span class="selos">' + sit(x) + '</span></li>'; }).join('') || '<li>Ninguém com esse nome.</li>') + '</ul>' + (acha.length > 4 ? irPara('Ver os ' + acha.length + ' alunos', 'alunos') : '') : '') + '</section>' +
      '<div class="medalhas">' + medalha(venc, venc ? 'vencido' : 'tranquilo', 'Parcelas vencidas', 'vencidas') + medalha(perto, perto ? 'venceEmBreve' : 'tranquilo', 'Com aviso de vencimento', 'renovacoes') + medalha(par, par ? 'parado' : 'tranquilo', 'Parados há ' + DADOS.regras.paradoDias + ' dias ou mais', 'funil') + medalha(sem, sem ? 'semResponsavel' : 'tranquilo', 'Sem responsável', 'distribuir') + '</div>' +
      (tarefas.length > 1 ? '<h2>Depois</h2><ul class="linhas">' + tarefas.slice(1).map(function (x) { return '<li>' + av(x.quem) + '<div><b>' + x.titulo + '</b><span>' + x.texto + '</span>' + stx(x.s) + '</div>' + botao(x, 'bt2') + '</li>'; }).join('') + '</ul>' : '') + legendaStatus();
  },

  funil: function (S) {
    var l = Hist.quadro(S), n = S.lead, sem = l.some(function (x) { return !x.dono; }), perd = Hist.perdidos(S);
    return topo('Interessados', 'Arraste o cartão para mudar de etapa. No celular, segure um instante antes.', irPara(ic('mais') + 'Novo interessado', 'novo', '')) +
      '<div class="funil">' + Object.keys(DADOS.etapas).map(function (e) {
        var c = l.filter(function (x) { return x.etapa === e; });
        return '<section data-etapa="' + e + '"><h2>' + DADOS.etapas[e] + ' <span>' + num(c.length) + '</span></h2>' + c.map(function (x) {
          var dentro = '<span class="ficha-topo">' + av(x.nome, x.marina ? 'av-marina' : '') + '<b>' + esc(x.nome) + '</b></span><span>' + esc(x.nota) + '</span>' + stx(Hist.sitInteressado(S, x)), vai = x.marina ? (n.etapa === 'matricula' ? 'aluno' : 'interessado') : x.dono ? '' : 'distribuir';
          return '<article class="ficha arrasta' + (x.marina ? ' marina' : '') + '" data-id="' + x.id + '">' + (vai ? '<button type="button" class="abre" data-acao="ir" data-arg="' + vai + '">' + dentro + '</button>' : '<div class="abre">' + dentro + '</div>') +
            '<button type="button" class="mover" data-acao="moverPara" data-arg="' + x.id + '" aria-label="Mover ' + esc(x.nome) + ' para outra etapa">' + ic('mover') + '<span>Mover para</span></button></article>';
        }).join('') + '</section>';
      }).join('') + '<section class="perdidos" data-etapa="perdido"><h2>Perdidos <span>' + num(perd.length) + '</span></h2>' + (perd.length ? '<ul>' + perd.map(function (x) { return '<li><b>' + esc(x.nome) + '</b>' + st('perdido', esc(x.motivo)) + (x.id === 'marina' ? irPara('Abrir', 'interessado') : bt('Tentar de novo', 'reabrir', x.id, 'bt2')) + '</li>'; }).join('') + '</ul>' : '<p>Solte aqui quem desistiu. O sistema pede o motivo.</p>') + '</section></div>' +
      legendaStatus() + '<p class="nota">' + (sem ? 'A gestora define quem cuida de quem está sem responsável. ' : '') + 'Quem fica ' + DADOS.regras.paradoDias + ' dias sem conversa e sem tarefa marcada aparece como parado. ' + (S.quem === 'renata' ? 'A gestora vê os interessados de todos.' : 'Bruna não vê os interessados de outros atendentes.') + '</p>';
  },

  distribuir: function (S) {
    var d = S.donos.jonas;
    return topo('Definir quem atende Jonas Melo', 'Chegou pelo site e ainda está sem responsável') + '<div class="form">' + (d ? aviso(DADOS.equipe[d].nome + ' é responsável por Jonas.', 'certo') + '<div class="acoes">' + irPara('Ver a lista de interessados', 'funil', '') + '</div>' :
      radios(S, 'Quem vai atender?', 'dono', [['bruna', 'Bruna'], ['carlos', 'Carlos']], 'bruna') + '<div class="acoes">' + bt('Definir responsável', 'distribuir') + '</div>') + '<p>O atendente escolhido recebe a tarefa de fazer o primeiro contato.</p></div>';
  },

  novo: function (S) {
    var M = DADOS.marina, tel = v(S, 'telefone', M.telefone), meu = S.marco > 0 && R.digitos(tel) === R.digitos(S.pessoa.telefone);
    return topo('Novo interessado', 'Nome, telefone e origem bastam para começar') + '<div class="form">' +
      campo(S, 'Nome', 'nome', M.nome) + campo(S, 'Telefone', 'telefone', M.telefone, { tipo: 'tel', r: 1, dica: 'O sistema confere na hora se o telefone já existe' }) +
      escolha(S, 'Como conheceu a academia', 'origem', DADOS.origens, M.origem) + campo(S, 'O que procura', 'conversa', M.interesse) +
      '<label class="marca"><input type="checkbox" data-f="autoriza"' + (v(S, 'autoriza', true) ? ' checked' : '') + '><span>Autorizou receber mensagens da academia</span></label>' +
      (meu ? aviso(esc(S.pessoa.nome) + ' já está cadastrada com este telefone. Continue no mesmo cadastro.', 'pessoas') : '') + erro(S) +
      '<div class="acoes">' + (meu ? irPara('Abrir o cadastro de ' + esc(Hist.nome1(S)), S.marco >= 7 ? 'aluno' : 'interessado', '') : bt('Salvar interessado', 'cadastrar')) + (meu ? '' : irPara('Testar com telefone de outro atendente', 'repetido')) + '</div></div>';
  },

  repetido: function (S) {
    var f = S.transf;
    return topo('Este telefone já está cadastrado', DADOS.telefoneDeOutro) + '<div class="form"><p class="grande">Quem está atendendo esta pessoa é <b>' + (f === 'aceita' ? 'Bruna' : 'Carlos') + '</b>.</p>' +
      (f === 'aceita' ? '' : '<p>Por privacidade, o sistema não mostra o nome nem a conversa. Para assumir o atendimento, peça a transferência.</p>') +
      (!f ? '<div class="acoes">' + bt('Pedir transferência', 'transf', 'pedida') + irPara('Voltar ao cadastro', 'novo') + '</div>' :
        f === 'pedida' ? aviso('Pedido enviado. Carlos ou a gestora decide.', 'relogio') + '<h2>Resposta de Carlos</h2><div class="acoes">' + bt('Aceitar', 'transf', 'aceita') + bt('Recusar', 'transf', 'recusada', 'bt2') + '</div>' :
        aviso(f === 'aceita' ? 'Transferência aceita. ' + DADOS.transferido.nome + ' já aparece na sua lista, em Atendimento.' : 'Transferência recusada. Carlos continua o atendimento.', f === 'aceita' ? 'certo' : 'xis') + '<div class="acoes">' + irPara('Ver a lista de interessados', 'funil', '') + '</div>') + '</div>';
  },

  interessado: function (S) {
    var L = S.lead, n = esc(Hist.nome1(S)), corpo, passo = v(S, 'passo', 'aula');
    if (L.status === 'perdido') corpo = aviso('Perdida. Motivo: ' + esc(L.motivo.toLowerCase()) + '.', 'xis') + '<div class="acoes">' + bt('Tentar de novo', 'retomar') + irPara('Ver a lista de interessados', 'funil') + '</div>';
    else if (S.marco === 1) corpo = (L.retorno ? aviso('Retorno marcado para ' + R.semana(L.retorno.dia) + ', ' + R.curta(L.retorno.dia) + ' às ' + L.retorno.hora + '.', 'relogio') : '') + '<h2>Registrar a conversa</h2><div class="form">' +
      campo(S, 'O que foi conversado', 'conversa', L.conversa || DADOS.marina.interesse) + radios(S, 'E agora?', 'passo', [['aula', 'Marcar visita ou aula'], ['retorno', 'Marcar retorno'], ['fechar', 'Quer fechar agora']], 'aula') +
      (passo === 'fechar' ? '' : '<div class="lado">' + (passo === 'aula' ? escolha(S, 'Marcar', 'tipo', ['Aula experimental', 'Visita'], 'Aula experimental', { curto: 1 }) : '') +
      campo(S, 'Dia', 'dia', R.daqui(S.hoje, 2), { tipo: 'date', curto: 1, attr: ' min="' + S.hoje + '"' }) + campo(S, 'Hora', 'hora', '18:00', { tipo: 'time', curto: 1 }) + '</div>') + erro(S) +
      '<div class="acoes">' + (passo === 'aula' ? bt('Salvar e marcar', 'marcar') : passo === 'retorno' ? bt('Salvar e marcar retorno', 'retorno') : bt('Salvar e montar a proposta', 'fechar')) + '</div></div>';
    else if (S.marco === 2) corpo = aviso(L.aula.tipo + ' marcada para ' + R.semana(L.aula.dia) + ', ' + R.curta(L.aula.dia) + ', às ' + L.aula.hora + '.', 'agenda') + '<div class="acoes">' + irPara('Ver na agenda', 'agenda', '') + '</div>';
    else if (S.marco < 7) corpo = aviso(L.retorno ? n + ' vai pensar. Retorno marcado para ' + R.semana(L.retorno.dia) + ', ' + R.curta(L.retorno.dia) + '.' : n + ' está em negociação.', L.retorno ? 'relogio' : 'certo') + '<div class="acoes">' + irPara(S.marco === 3 ? 'Abrir a proposta' : 'Continuar a matrícula', ['proposta', 'cadastro', 'contrato', 'pagamento'][S.marco - 3], '') + '</div>';
    else corpo = (S.mat.cancelada ? aviso(n + ' cancelou a matrícula em ' + R.data(S.mat.cancelada) + '.', 'xis') : aviso(n + ' já é aluna.', 'certo')) + '<div class="acoes">' + irPara('Abrir ficha da aluna', 'aluno', '') + '</div>';
    return topo(av(S.pessoa.nome, 'av-g') + esc(S.pessoa.nome), esc(S.pessoa.telefone) + ', veio pelo ' + esc(S.pessoa.origem), S.marco < 7 && L.status === 'aberto' ? irPara('Marcar como perdida', 'perdido') : '') +
      fatos([['Etapa', L.status === 'perdido' ? st('perdido', 'Perdida') : st(Hist.sitInteressado(S, Hist.leadMarina(S)).k, S.mat && S.mat.cancelada ? 'Matrícula cancelada' : DADOS.etapas[L.etapa])], ['Responsável', 'Bruna'], ['Plano de interesse', DADOS.pacotes[S.prop.pacote].nome], ['Chance de matrícula', 'Alta']]) + corpo +
      mais('Ver histórico', '<ul class="hist">' + S.log.slice(0, 6).map(function (e) { return '<li><b>' + R.curta(e.data) + '</b> ' + esc(e.texto) + '<span>' + e.quem + '</span></li>'; }).join('') + '</ul>');
  },

  perdido: function (S) {
    return topo('Marcar ' + esc(Hist.nome1(S)) + ' como perdida', 'O motivo é obrigatório. Ele mostra o que faz a academia perder matrículas.') +
      '<div class="form">' + radios(S, 'Qual foi o motivo?', 'motivoPerda', DADOS.motivos.perdido) + erro(S) + '<div class="acoes">' + bt('Salvar motivo', 'perder') + irPara('Voltar', 'interessado') + '</div></div>';
  },

  agenda: function (S) {
    var lista = Hist.visitas(S).filter(function (x) { return x.dia >= S.hoje; }), dias = [R.util(R.dias(S.hoje, -1), 1)], fixos = {};
    while (dias.length < 5) dias.push(R.util(dias[dias.length - 1], 1));
    [[0, '08:00', 'Reunião da equipe', 'Todos'], [2, '10:00', 'Visita', 'Carlos'], [3, '17:00', 'Aula experimental', 'Carlos'], [4, '16:00', 'Visita', 'Carlos']].forEach(function (x) { fixos[dias[x[0]]] = { hora: x[1], texto: x[2], quem: x[3], s: x[3] === 'Todos' ? null : { k: 'agendado', t: 'Agendada' } }; });
    lista.forEach(function (x) { if (dias.indexOf(x.dia) < 0) dias.push(x.dia); }); dias.sort();
    return topo('Agenda', 'Próximos dias, com visitas e aulas experimentais de toda a equipe', '') + '<div class="semana">' + dias.map(function (d) {
      var it = (fixos[d] ? [fixos[d]] : []).concat(lista.filter(function (x) { return x.dia === d; }).map(function (x) { return { hora: x.hora, texto: x.tipo + ' de ' + esc(x.nome), quem: 'Bruna', marina: x.marina, s: Hist.sitVisita(S, x) }; }));
      it.sort(function (x, y) { return x.hora < y.hora ? -1 : 1; });
      return '<section' + (d === S.hoje ? ' class="hoje"' : '') + '><h2>' + R.Semana(d) + ' <span>' + R.curta(d) + (d === S.hoje ? ', hoje' : '') + '</span></h2>' + it.map(function (x) {
        var t = '<b>' + x.hora + '</b><span>' + x.texto + '</span><small>' + x.quem + '</small>' + (x.s ? stx(x.s) : '');
        return x.marina ? '<button type="button" class="ficha marina" data-acao="ir" data-arg="visita">' + t + '</button>' : '<div class="ficha">' + t + '</div>';
      }).join('') + '</section>';
    }).join('') + '</div>' + legendaStatus() + '<p class="nota">Na véspera, o sistema cria a tarefa de confirmar a presença.</p>';
  },

  visita: function (S) {
    var a = S.lead.aula, n = esc(Hist.nome1(S));
    return topo(av(S.pessoa.nome, 'av-g') + a.tipo + ' de ' + esc(S.pessoa.nome), R.Semana(a.dia) + ', ' + R.data(a.dia) + ' às ' + a.hora) +
      fatos([['Quem recebe', 'Bruna'], ['Telefone', esc(S.pessoa.telefone)], ['O que procura', esc(S.lead.conversa)]]) +
      '<h2>' + n + ' compareceu?</h2><div class="acoes grandes">' + bt(ic('certo') + 'Sim, compareceu', 'compareceu') + bt(ic('xis') + 'Não compareceu', 'faltou', null, 'bt2') + '</div>' +
      '<p class="nota">Se faltar, o sistema guarda a falta e sugere uma nova data em 2 dias.</p>';
  },

  proposta: function (S) {
    var p = S.prop, c = Hist.contrato(S), lim = S.desc[p.pacote], acima = Hist.acima(S);
    return topo('Montar o plano de ' + esc(Hist.nome1(S)), 'Escolha o que ela quer treinar e por quanto tempo') + passosMat(0) + '<div class="dupla"><div class="form">' +
      '<label class="campo"><span>Pacote</span><select data-p="pacote" data-r>' + Object.keys(DADOS.pacotes).map(function (k) { return '<option value="' + k + '"' + (k === p.pacote ? ' selected' : '') + '>' + DADOS.pacotes[k].nome + '</option>'; }).join('') + '</select><small>' + R.inclui(S.limites[p.pacote]) + '</small></label>' +
      '<fieldset class="ops periodo"><legend>Período</legend>' + Object.keys(DADOS.periodos).map(function (k) { var x = DADOS.periodos[k], v1 = S.precos[p.pacote][k]; return '<label class="op"><input type="radio" name="per" data-p="periodo" data-r value="' + k + '"' + (k === p.periodo ? ' checked' : '') + '><span><b>' + x.nome + '</b>' + x.duracao + '<strong>' + (v1 === null ? 'Sem preço' : (x.parcelas > 1 ? x.parcelas + 'x ' : '') + R.dinheiro(v1)) + '</strong></span></label>'; }).join('') + '</fieldset>' +
      '<div class="lado"><label class="campo curto"><span>Início</span><input type="date" data-p="inicio" data-r min="' + S.hoje + '" max="' + R.dias(S.hoje, 60) + '" value="' + p.inicio + '"></label><label class="campo curto"><span>Desconto (%)</span><input type="number" inputmode="numeric" min="0" max="100" data-p="desconto" data-r value="' + p.desconto + '"></label></div>' +
      '<p class="dica">Bruna pode dar até ' + lim + '% de desconto. ' + LIMITE_EX + '</p></div>' +
      '<section class="lateral conta"><h2>O sistema calcula</h2>' + resumoPlano(c) + (c.semPreco ? aviso('Este plano ainda não tem preço. A matrícula é permitida e as parcelas saem com R$\u00a00.', 'etiqueta') : '') + erro(S) +
      (acima ? aviso('Desconto acima de ' + lim + '%. Só a gestora pode lançar.') + '<div class="acoes pilha">' + irPara('Chamar a gestora', 'desconto', '') + '</div>' : '<div class="acoes pilha">' + bt('Aceitou a proposta', 'aceitar') + bt('Vai pensar', 'pensar', null, 'bt2') + irPara('Não aceitou', 'perdido') + '</div>') + '</section></div>';
  },

  desconto: function (S) {
    var p = S.prop, c = Hist.contrato(S), t = R.contrato(S.precos, Object.assign({}, p, { desconto: 0 })), lim = S.desc[p.pacote];
    return topo('Desconto acima do limite', 'Só a gestora ou o administrador pode lançar') + fatos([['Aluna', esc(S.pessoa.nome)], ['Plano', R.plano(p)], ['Limite do atendente', lim + '%'], ['Desconto pedido', p.desconto + '%'], ['Parcela sem desconto', R.dinheiro(t.valor)], ['Parcela com desconto', R.dinheiro(c.valor)]]) +
      '<div class="acoes">' + bt('Lançar ' + p.desconto + '% de desconto', 'liberar') + bt('Manter em ' + lim + '%', 'ajustar', null, 'bt2') + '</div>' +
      '<p class="nota">' + LIMITE_EX + ' Na fase 1, a gestora lança o desconto pessoalmente. Na fase 2, o pedido chega para ela pelo sistema.</p>';
  },

  cadastro: function (S) {
    var P = S.pessoa;
    return topo('Completar o cadastro', 'Nome, telefone e origem já vieram do primeiro contato') + passosMat(1) + '<div class="form">' +
      '<div class="lado">' + campo(S, 'Nome completo', 'nomeC', P.nome) + campo(S, 'Telefone', 'telC', P.telefone, { tipo: 'tel' }) + '</div><div class="lado">' + campo(S, 'CPF', 'cpf', P.cpf, { dica: 'Fictício. O sistema não aceita o mesmo CPF duas vezes' }) +
      campo(S, 'Data de nascimento', 'nasc', P.nascimento, { tipo: 'date', r: 1, attr: ' min="1920-01-01" max="' + S.hoje + '"', dica: idadeTexto(S) }) + '</div>' + erro(S) + '<div class="acoes">' + bt('Salvar cadastro', 'completar') + '</div></div>';
  },

  responsavel: function (S) {
    return topo('Responsável legal', esc(Hist.nome1(S)) + ' tem ' + R.idade(S.pessoa.nascimento, S.hoje) + ' anos. Um adulto precisa assinar o contrato.') + passosMat(1) + '<div class="form"><div class="lado">' +
      campo(S, 'Nome do responsável', 'respNome', 'Teresa Alves') + escolha(S, 'Parentesco', 'respPar', ['Mãe', 'Pai', 'Avó ou avô', 'Outro responsável'], 'Mãe') + '</div><div class="lado">' + campo(S, 'CPF do responsável', 'respCpf', '000.000.002-XX') + campo(S, 'Telefone do responsável', 'respTel', '(82) 90000-0103', { tipo: 'tel' }) + '</div>' + erro(S) +
      '<div class="acoes">' + bt('Salvar responsável', 'responsavel') + irPara('Corrigir a data', 'cadastro') + '</div></div>';
  },

  contrato: function (S) {
    var c = Hist.contrato(S), P = S.pessoa;
    return topo('Contrato', 'Imprima, colha a assinatura e anexe a foto ou o arquivo') + passosMat(2) + '<div class="dupla"><article class="papel"><img src="img/logo-fundo-claro.png" alt="Medida Exata Academia" width="96" height="76"><h2>Contrato de matrícula</h2><p><b>' + esc(P.nome) + '</b>, CPF ' + esc(P.cpf) + '.' + (P.resp ? ' Responsável legal: ' + esc(P.resp) + '.' : '') + '</p>' + resumoPlano(c) + '<p class="assina">' + esc(P.resp || P.nome) + '</p></article>' +
      '<section class="lateral"><h2>Contrato assinado</h2><p>Aqui a atendente envia a foto do papel assinado.</p>' + bt(ic('papel') + 'Anexar contrato assinado', 'anexar') + '<p class="nota">Na fase 3, a assinatura passa a ser pelo celular da aluna.</p></section></div>';
  },

  pagamento: function (S) {
    var c = Hist.contrato(S), p = c.parcelas[0], q = v(S, 'quando', 'agora'), max = DADOS.regras.combinarAte;
    return topo(c.parcelas.length > 1 ? 'Primeira parcela' : 'Pagamento do mês', 'A matrícula fica ativa ao concluir, mesmo que o pagamento seja combinado para outro dia') + passosMat(3) + '<div class="dupla"><div class="form">' + (c.semPreco ? aviso('Plano sem preço. Não há nada a cobrar.', 'certo') + '<div class="acoes">' + bt('Ativar matrícula', 'ativar') + '</div>' :
      '<p class="valor">' + num(p.valor, 'rs') + '</p>' + radios(S, 'Quando ela paga?', 'quando', [['agora', 'Agora'], ['depois', 'Combinar outro dia']], 'agora') +
      (q === 'agora' ? radios(S, 'Forma de pagamento', 'forma', DADOS.pagamentos, 'Pix') : campo(S, 'Data combinada', 'dataPg', R.dias(S.hoje, 3), { tipo: 'date', curto: 1, attr: ' min="' + S.hoje + '" max="' + R.dias(S.hoje, max) + '"', dica: 'Exemplo: até ' + max + ' dias. A academia define' })) + erro(S) +
      '<div class="acoes">' + bt(q === 'agora' ? 'Registrar pagamento e ativar' : 'Combinar data e ativar', 'ativar') + '</div>') + '</div><section class="lateral conta"><h2>Resumo</h2>' + resumoPlano(c) + '</section></div>';
  },

  alunos: function (S) {
    var l = achar(S, v(S, 'busca', ''));
    return topo('Alunos', 'Qualquer pessoa da recepção encontra qualquer aluno', irPara('Parcelas vencidas', 'vencidas')) + '<div class="form busca">' + campo(S, 'Buscar pelo nome', 'busca', '', { vivo: 1, tipo: 'search' }) + '</div>' +
      (l.length ? tabela(['Nome', 'Situação', 'Plano', 'Término', 'Responsável'], l.map(function (a) { return [nomeAluno(a), '<span class="selos">' + sit(a) + '</span>', R.plano(a), R.data(a.termino), DONO(a.dono)]; })) : '<p>Ninguém com esse nome. Confira a grafia ou cadastre como novo interessado.</p>') +
      legendaStatus() + '<p class="nota">O sistema calcula a situação sozinho, pela matrícula e pelas parcelas. Ninguém muda à mão.</p>';
  },

  vencidas: function (S) {
    var l = Hist.vencidos(S);
    return topo('Parcelas vencidas', 'O sistema confere todos os dias e avisa quem cuida do aluno') + (l.length ? '<div class="total"><p class="valor">' + num(l.reduce(function (s, a) { return s + a.deve; }, 0), 'rs') + '</p><p>a receber de ' + (l.length === 1 ? '1 aluno' : l.length + ' alunos') + '</p></div>' + tabela(['Aluno', 'Valor devido', 'Atraso', 'Situação', 'Responsável', ''], l.map(function (a) {
      return [nomeAluno(a), R.dinheiro(a.deve), a.atraso === 1 ? '1 dia' : a.atraso + ' dias', '<span class="selos">' + sit(a) + '</span>', DONO(a.dono), '<button type="button" class="bt bt2" data-acao="receberDe" data-arg="' + a.id + '" aria-label="Receber de ' + esc(a.nome) + '">Receber</button>'];
    }), 'com-acao') : aviso('Nenhuma parcela vencida.', 'certo')) + '<p class="nota">Com mais de ' + DADOS.regras.tolerancia + ' dias de atraso, o aluno aparece como inadimplente. A dívida de quem cancelou continua visível.</p>';
  },

  atraso: function (S) {
    var b = Hist.aluno(S, S.dev), pago = S.quitou[b.id], n = b.nome.split(' ')[0], dono = DONO(b.dono);
    var dados = mais('Ver dados do plano', fatos([['Plano', R.plano(b)], ['Vezes por semana', R.inclui(S.limites[b.pacote])], ['Término', R.data(b.termino)], ['Responsável', dono], ['Telefone', b.telefone]]));
    return topo(av(b.nome, 'av-g') + b.nome, sit(b)) +
      (pago ? aviso('Parcela paga em ' + R.data(pago) + '. ' + (b.cancelada ? 'A matrícula continua cancelada, agora sem débito.' : n + ' voltou a ficar ativo.'), 'certo') + '<div class="acoes">' + irPara('Ver parcelas vencidas', 'vencidas', '') + '</div>' + dados :
        '<h2>Valor devido</h2><p class="valor">' + num(b.deve, 'rs') + '</p><p class="abaixo">1 parcela, vencida em ' + R.data(R.dias(S.hoje, -b.atraso)) + ', há ' + b.atraso + ' dias</p><div class="form">' + radios(S, 'Forma de pagamento', 'forma3', DADOS.pagamentos, 'Pix') + '<div class="acoes">' + bt('Registrar pagamento', 'quitar') + (b.dono === S.quem ? '' : bt('Avisar ' + dono, 'avisarDono', null, 'bt2')) + '</div></div>' + dados);
  },

  aluno: function (S) {
    var a = Hist.marinaAluna(S), m = S.mat, renov = S.antigas.length > 0, aberta = Hist.aberta(S), fim = Hist.venceu(S), viva = !m.cancelada && !fim, pend = S.cancel && !S.cancel.fim, principal = '';
    var pagas = m.parcelas.filter(function (p) { return p.paga; }).length, sa = aberta && Hist.sitParcela(S, aberta), sp = Hist.sitPlano(a);
    if (viva && pend) principal = foco('Pedido de cancelamento', '', 'Esperando a decisão da gestora.', irPara('Ver pedido de cancelamento', 'decisao', ''), 'aguardando', 'Aguardando');
    else if (viva && S.marco === 9 && !S.naoRenova) principal = foco('Renovação', '', 'O plano termina em ' + R.data(m.termino) + '.', irPara('Renovar', 'renovar', ''), sp && sp.k, sp && sp.t);
    else if (aberta && (viva || sa.k === 'vencido')) principal = foco(sa.k === 'vencido' ? 'Parcela em aberto' : aberta.n === 1 ? 'Primeira parcela' : 'Próxima parcela', num(aberta.valor, 'rs'), 'Parcela ' + aberta.n + ' de ' + m.parcelas.length + (sa.k === 'vencido' ? ', venceu em ' : ', vence em ') + R.data(aberta.vence), irPara('Registrar pagamento', 'receber', ''), sa.k, sa.t);
    else if (viva && S.naoRenova && !fim) principal = '<div class="acoes sozinho">' + irPara('Renovar', 'renovar') + '</div>';
    return topo(av(S.pessoa.nome, 'av-g') + esc(S.pessoa.nome), sit(a)) +
      (renov && !m.cancelada ? aviso('Renovação feita. O novo período começa em ' + R.data(m.inicio) + ', no dia seguinte ao fim do anterior.', 'certo') : '') +
      (S.naoRenova && !m.cancelada ? aviso('Decidiu não renovar. Motivo: ' + esc(S.naoRenova.motivo.toLowerCase()) + '. ' + (fim ? 'O plano terminou em ' : 'O plano continua ativo até ') + R.data(m.termino) + '.', 'menos') : fim && !m.cancelada ? aviso('O plano terminou em ' + R.data(m.termino) + ' e ninguém respondeu ao contato.', 'menos') : '') +
      (S.cancel && S.cancel.fim === 'ficou' ? aviso('Pediu para cancelar e decidiu ficar. Matrícula mantida.', 'certo') : '') + principal +
      '<section class="trilha"><h2>Parcelas pagas: ' + num(pagas) + ' de ' + m.parcelas.length + '</h2><ol>' + m.parcelas.map(function (p) { var x = Hist.sitParcela(S, p), n = nivel(x.k); return '<li class="st-' + n + '" title="' + x.t + '"><i class="disco balanca"' + fase('p' + p.n) + ' aria-hidden="true">' + ic(DADOS.niveis[n].icone) + '</i><span>' + R.curta(p.vence) + '</span><span class="so-leitor">' + x.t + '</span></li>'; }).join('') + '</ol></section>' +
      fatos([['Plano', R.plano(m)], ['Vezes por semana', R.inclui(m.limites)], [renov ? 'Novo período' : 'Período', R.data(m.inicio) + ' a ' + R.data(m.termino)], ['Responsável', 'Bruna']].concat(S.pessoa.resp ? [['Responsável legal', esc(S.pessoa.resp)]] : [])) +
      mais('Ver parcelas', tabela(['Parcela', 'Vencimento', 'Valor', 'Pagamento'], m.parcelas.map(function (p) { return [p.n + ' de ' + m.parcelas.length, R.data(p.vence), R.dinheiro(p.valor), stx(Hist.sitParcela(S, p))]; }))) +
      mais('Ver histórico', '<ul class="hist">' + S.log.slice(0, 5).map(function (e) { return '<li><b>' + R.curta(e.data) + '</b> ' + esc(e.texto) + '<span>' + e.quem + '</span></li>'; }).join('') + '</ul>' + (renov ? '<h2>Matrícula anterior</h2><p>' + R.plano(S.antigas[0]) + ', ' + R.data(S.antigas[0].inicio) + ' a ' + R.data(S.antigas[0].termino) + '</p>' : '')) +
      (viva && !pend ? '<div class="acoes sozinho">' + irPara('Pedir cancelamento', 'cancelar') + '</div>' : '');
  },

  receber: function (S) {
    var p = Hist.aberta(S);
    if (!p || S.mat.cancelada && Hist.sitParcela(S, p).k !== 'vencido') return topo('Registrar pagamento', esc(S.pessoa.nome)) + aviso(S.mat.cancelada ? 'A matrícula foi cancelada. Não há parcela a receber.' : 'Nenhuma parcela em aberto.', 'certo') + '<div class="acoes">' + irPara('Voltar para a ficha', 'aluno', '') + '</div>';
    return topo('Registrar pagamento', esc(S.pessoa.nome) + ', aluna de Bruna. Quem está no balcão pode receber.') + '<div class="form"><p class="valor">' + num(p.valor, 'rs') + '</p><p>Parcela ' + p.n + ' de ' + S.mat.parcelas.length + ', vencimento em ' + R.data(p.vence) + '</p>' + stx(Hist.sitParcela(S, p)) +
      radios(S, 'Forma de pagamento', 'forma2', DADOS.pagamentos, 'Pix') + '<div class="acoes">' + bt('Registrar pagamento', 'pagar') + irPara('Voltar para a ficha', 'aluno') + '</div><p class="nota">Pagamento errado não é apagado. A gestora ou o financeiro faz o estorno, com motivo.</p></div>';
  },

  renovacoes: function (S) {
    return topo('Avisos de vencimento', 'O sistema confere todos os dias e avisa quem cuida do aluno') + '<ul class="linhas avisos">' + Hist.avisos(S).map(function (a) {
      var c = S.contato[a.id];
      return '<li' + (a.marina ? ' class="marina"' : '') + '>' + av(a.nome) + '<div><b>' + esc(a.nome) + '</b><span>' + R.plano(a) + ', ' + (a.terminoEm < 0 ? 'terminou em ' + R.data(a.termino) + ', ainda dá tempo de renovar' : 'termina em ' + R.data(a.termino)) + '</span><span class="selos">' + sit(a) + '</span>' + (c ? '<small>Último contato em ' + R.curta(c) + '</small>' : '') + '</div><span class="quem">' + DONO(a.dono) + '</span>' +
        (!a.marina ? '<button type="button" class="bt bt2" data-acao="contato" data-arg="' + a.id + '" aria-label="Registrar contato com ' + esc(a.nome) + '">Registrar contato</button>' : a.naoRenova ? irPara('Abrir ficha', 'aluno') : irPara('Renovar', 'renovar', '')) + '</li>';
    }).join('') + '</ul>' + legendaStatus() + '<p class="nota">Plano mensal avisa 5 dias antes e no dia. Os outros avisam 30, 15 e 5 dias antes e no dia. Depois de ' + DADOS.regras.inativoDias + ' dias vencido, sem renovar, o aluno passa a inativo.</p>';
  },

  renovar: function (S) {
    var m = S.mat, n1 = esc(Hist.nome1(S)), ficha = '<div class="acoes">' + irPara('Abrir ficha da aluna', 'aluno', '') + '</div>';
    if (m.cancelada) return topo('Renovar', esc(S.pessoa.nome)) + aviso('A matrícula foi cancelada em ' + R.data(m.cancelada) + '. Não há o que renovar.', 'xis') + ficha;
    if (S.marco > 9) return topo('Renovar', esc(S.pessoa.nome)) + aviso('Renovação já registrada. O novo período começa em ' + R.data(m.inicio) + '.', 'certo') + ficha;
    if (Hist.venceu(S)) return topo('Renovar', esc(S.pessoa.nome)) + aviso('O plano terminou há mais de ' + DADOS.regras.inativoDias + ' dias e ' + n1 + ' está inativa. Para voltar, ela faz uma nova matrícula.', 'menos') + ficha;
    var per = DADOS.periodos[m.periodo], atual = S.precos[m.pacote][m.periodo], pode = Hist.podeGarantir(S), gar = S.garantia === 'sim' && pode;
    var c = R.contrato(S.precos, { pacote: m.pacote, periodo: m.periodo, desconto: 0, inicio: R.dias(m.termino, 1) }, gar ? m.valor : null, S.limites);
    var parc = c.semPreco ? c.parcelas.length + ' de R$\u00a00' : gar && c.parcelas.length > per.garantia ? per.garantia + ' de ' + R.dinheiro(m.valor) + ' e ' + (c.parcelas.length - per.garantia) + ' de ' + R.dinheiro(c.valor) : c.parcelas.length + ' de ' + R.dinheiro(c.parcelas[0].valor);
    var porque = atual !== m.tabela ? 'A tabela mudou de ' + R.dinheiro(m.tabela) + ' para ' + R.dinheiro(atual) + '. ' : m.desconto ? 'Ela entrou com ' + m.desconto + '% de desconto, e a renovação usa o preço da tabela. ' : '';
    return topo('Renovar a matrícula de ' + n1, 'O plano atual termina em ' + R.data(m.termino)) + (S.naoRenova ? aviso('Ela tinha decidido não renovar. Se mudou de ideia, siga normalmente.', 'menos') : S.semResposta ? aviso('Ainda não respondeu. Há uma tarefa de contato para amanhã.', 'relogio') : '') + '<div class="dupla"><section>' +
      tabela(['', 'Agora', 'Novo período'], [['Plano', R.plano(m), R.plano(c)], ['Início', R.data(m.inicio), R.data(c.inicio)], ['Término', R.data(m.termino), R.data(c.termino)], ['Parcelas', m.semPreco ? m.parcelas.length + ' de R$\u00a00' : m.parcelas.length + ' de ' + R.dinheiro(m.valor), parc], ['Total', R.dinheiro(m.total), R.dinheiro(c.total)]], 'compara') +
      (pode ? '<div class="form garantia">' + aviso(porque + (S.garantia === 'sim' ? 'A gestora manteve ' + R.dinheiro(m.valor) + ' por ' + per.garantia + ' meses.' : S.garantia === 'nao' ? 'A gestora decidiu usar o preço atual.' : 'A gestora pode manter ' + R.dinheiro(m.valor) + ' por ' + per.garantia + ' meses.'), S.garantia ? 'certo' : 'etiqueta') + (S.garantia ? '' : '<div class="acoes">' + irPara('Pedir a garantia à gestora', 'garantia') + '</div>') + '</div>' : '') +
      '<p class="nota">' + (per.garantia ? GARANTIA_TXT + (pode ? '' : m.semPreco ? ' Este plano não tem preço, então não se aplica.' : ' Hoje a aluna já paga o valor da tabela.') : 'O Flex renova pelo valor atual da tabela.') + '</p></section>' +
      '<section class="lateral"><h2>O que ' + n1 + ' respondeu?</h2><label class="marca"><input type="checkbox" data-f="aceite"' + (v(S, 'aceite', false) ? ' checked' : '') + '><span>Aceitou renovar nestas condições</span></label>' + erro(S) +
      '<div class="acoes pilha">' + bt('Renovar matrícula', 'renovar') + irPara('Não quer renovar', 'naorenova') + bt('Ainda não respondeu', 'semResposta', null, 'bt2') + '</div></section></div>';
  },

  garantia: function (S) {
    var m = S.mat, per = DADOS.periodos[m.periodo], atual = S.precos[m.pacote][m.periodo];
    return topo('Garantia de preço na renovação', 'Só a gestora ou o administrador decide') + fatos([['Aluna', esc(S.pessoa.nome)], ['Plano', R.plano(m)], ['Paga hoje', R.dinheiro(m.valor)], ['Preço atual da tabela', R.dinheiro(atual)], ['Término', R.data(m.termino)]]) +
      '<div class="acoes">' + bt('Manter ' + R.dinheiro(m.valor) + ' por ' + per.garantia + ' meses', 'garantir', 'sim') + bt('Usar ' + R.dinheiro(atual), 'garantir', 'nao', 'bt2') + '</div>' +
      '<p class="nota">' + GARANTIA_TXT + (per.parcelas > per.garantia ? ' No Premium, as parcelas 7 a 12 usam a tabela do dia da renovação.' : '') + ' Na fase 2, o sistema sugere o valor sozinho.</p>';
  },

  naorenova: function (S) {
    var n1 = esc(Hist.nome1(S));
    return topo(n1 + ' não quer renovar', 'O plano continua ativo até ' + R.data(S.mat.termino) + '. Nada é cancelado.') + '<div class="form">' + radios(S, 'Por que ela não vai renovar?', 'motivoNao', DADOS.motivos.cancelamento) +
      escolha(S, 'O que foi oferecido para ela ficar', 'acaoNao', PERMANENCIA, PERMANENCIA[0]) + erro(S) + '<div class="acoes">' + bt('Registrar a decisão', 'naoRenovar') + irPara('Mudou de ideia, vai renovar', 'renovar') + '</div>' +
      '<p>Depois de ' + DADOS.regras.inativoDias + ' dias do término, sem renovar, ela passa a inativa.</p></div>';
  },

  cancelar: function (S) {
    var ficha = '<div class="acoes">' + irPara('Voltar para a ficha', 'aluno', '') + '</div>';
    if (S.mat.cancelada) return topo('Pedido de cancelamento', esc(S.pessoa.nome)) + aviso('A matrícula já foi cancelada em ' + R.data(S.mat.cancelada) + '.', 'xis') + ficha;
    if (Hist.venceu(S)) return topo('Pedido de cancelamento', esc(S.pessoa.nome)) + aviso('O plano já terminou. Não há o que cancelar.', 'menos') + ficha;
    return topo('Pedido de cancelamento', esc(S.pessoa.nome) + ', ' + R.plano(S.mat)) + '<div class="form">' + radios(S, 'Por que ela quer sair?', 'motivoSaida', DADOS.motivos.cancelamento) +
      '<p>Use só quando o aluno pedir para sair antes do fim do plano. Questão de saúde entra como motivo pessoal, sem detalhes.</p>' + erro(S) + '<div class="acoes">' + bt('Enviar para a gestora', 'pedirCancelar') + irPara('Voltar para a ficha', 'aluno') + '</div></div>';
  },

  decisao: function (S) {
    var C = S.cancel, fut = S.mat.parcelas.filter(function (p) { return !p.paga && p.vence > S.hoje; });
    if (C.fim) return topo('Decisão registrada', esc(S.pessoa.nome)) + aviso(C.fim === 'ficou' ? 'A aluna aceitou ficar. A matrícula continua ativa.' : 'Cancelamento confirmado. As parcelas futuras foram canceladas e o histórico ficou guardado.', C.fim === 'ficou' ? 'certo' : 'xis') + '<div class="acoes">' + irPara('Abrir ficha da aluna', 'aluno', '') + '</div>';
    return topo('Decidir o cancelamento de ' + esc(Hist.nome1(S)), 'Pedido de ' + R.data(C.dia) + ', registrado pelo atendimento. Responder em até 2 dias.') +
      fatos([['Motivo', esc(C.motivo)], ['Plano', R.plano(S.mat)], ['Parcelas futuras', fut.length ? fut.length + ' de ' + R.dinheiro(fut[0].valor) : 'Nenhuma']]) +
      '<div class="form">' + escolha(S, 'O que foi oferecido para ela ficar', 'acao', PERMANENCIA, PERMANENCIA[1]) + '<div class="acoes">' + bt('Ela aceitou ficar', 'ficou') + bt('Confirmar cancelamento', 'cancelarDeVez', null, 'bt2') + '</div></div>' +
      '<p class="nota">O sistema não calcula multa. Se houver valor combinado, a gestora informa.</p>';
  },

  planos: function (S) {
    return topo('Planos e preços', 'Valor de cada parcela. Só a gestora e o administrador alteram.') +
      tabela(['Pacote', 'Flex, mensal', 'Plus, 6 parcelas', 'Premium, 12 parcelas', ''], Object.keys(DADOS.pacotes).map(function (k) {
        return ['<b>' + DADOS.pacotes[k].nome + '</b><small>' + R.inclui(S.limites[k]) + '</small>'].concat(['flex', 'plus', 'premium'].map(function (p) { return R.dinheiro(S.precos[k][p]); }), ['<button type="button" class="link" data-acao="editar" data-arg="' + k + '" aria-label="Editar ' + DADOS.pacotes[k].nome + '">Editar</button>']);
      }), 'precos');
  },

  pacote: function (S) {
    var k = S.pac || 'muscCol', P = DADOS.pacotes[k];
    return topo(P.nome, 'Altere o preço, o desconto ou quantas vezes por semana cada modalidade é permitida') + '<div class="form"><h2>Vezes por semana</h2><div class="lado">' +
      Object.keys(S.limites[k]).map(function (m) { return escolha(S, DADOS.modalidades[m], 'lim_' + k + '_' + m, [[0, 'Sem limite']].concat([1, 2, 3, 4, 5, 6, 7].map(function (n) { return [n, n + (n > 1 ? ' vezes' : ' vez')]; })), S.limites[k][m], { curto: 1 }); }).join('') + '</div><h2>Valor de cada parcela</h2><div class="lado">' +
      Object.keys(DADOS.periodos).map(function (p) { return campo(S, DADOS.periodos[p].nome + ' (R$)', 'pre_' + k + '_' + p, S.precos[k][p] === null ? '' : S.precos[k][p], { curto: 1, tipo: 'number', attr: ' min="0" step="1" placeholder="Sem preço"' }); }).join('') + '</div>' +
      campo(S, 'Desconto que o atendente pode dar (%)', 'desc_' + k, S.desc[k], { tipo: 'number', attr: ' min="0" max="100" step="1"', dica: LIMITE_EX }) +
      aviso('A mudança vale para matrículas e renovações futuras. Quem já está matriculado não muda.', 'papel') + erro(S) + '<div class="acoes">' + bt('Salvar alterações', 'salvarPacote', k) + irPara('Voltar aos planos', 'planos') + '</div></div>';
  },

  /* ---- fases 2, 3 e futuro: uma tela simples cada ---- */
  trancar: function (S) {
    var t = S.tranca, l = Hist.alunos(S).filter(function (a) { return ['Helena Couto', 'Tiago Moura', 'Sérgio Bastos', 'Bento Farias'].indexOf(a.nome) >= 0; });
    if (t && !t.fim) return topo('Matrícula de ' + t.nome.split(' ')[0] + ' trancada', 'As parcelas estão paradas até a volta') + fatos([['Volta em', R.data(t.volta)], ['Lembrete para falar com ela', R.data(R.dias(t.volta, -5))], ['Novo término', R.data(t.novoTermino)], ['Motivo', esc(t.motivo)]]) +
      '<h2>O que aconteceu depois?</h2><div class="acoes">' + bt('Chegou o fim do prazo', 'destrancar', 'prazo') + bt('Voltou antes', 'destrancar', 'antes', 'bt2') + bt('Avisou que não volta', 'destrancar', 'naoVolta', 'bt2') + '</div><p class="nota">Se ninguém fizer nada, no fim do prazo a matrícula volta sozinha e as parcelas voltam a ser cobradas.</p>';
    if (t) return topo('Trancamento de ' + t.nome.split(' ')[0] + ' encerrado', '') + aviso({ prazo: 'A matrícula voltou sozinha em ' + R.data(t.volta) + ' e as parcelas voltaram a ser cobradas.', antes: 'Voltou antes. O sistema recalculou o término pelos dias realmente trancados e voltou a cobrar as parcelas.', naoVolta: 'Avisou que não volta. A gestora recebeu a tarefa de cancelamento.' }[t.fim], t.fim === 'naoVolta' ? 'xis' : 'certo') + '<div class="acoes">' + bt('Fazer outro trancamento', 'outraTranca') + '</div>';
    var nome = v(S, 'alunoT', 'Helena Couto'), a = l.filter(function (x) { return x.nome === nome; })[0], per = DADOS.periodos[a.periodo], pode = per.trancar > 0 && !(a.atraso > 0);
    var ops = [15, 30, 45, 60].filter(function (d) { return d <= per.trancar; }), dias = Math.min(+v(S, 'diasT', 30), per.trancar || 0), cond = function (ok, tx) { return '<li>' + st(ok ? 'liberado' : 'recusado', tx) + '</li>'; };
    return topo('Pedido de trancamento', 'O aluno pede, e o atendente responsável ou a gestora tranca') + '<div class="dupla"><div class="form">' + escolha(S, 'Aluno', 'alunoT', l.map(function (x) { return [x.nome, x.nome + ', ' + DADOS.periodos[x.periodo].nome]; }), 'Helena Couto', { r: 1 }) +
      '<div><h2>Pode trancar?</h2><ul class="linhas">' + cond(!(a.atraso > 0), a.atraso > 0 ? 'Tem parcela vencida há ' + a.atraso + ' dias' : 'Não tem parcela vencida') + cond(per.trancar > 0, per.trancar ? 'Plano ' + per.duracao.toLowerCase() + ', até ' + per.trancar + ' dias' : 'Plano mensal não tranca') + '</ul></div>' +
      (pode ? escolha(S, 'Motivo', 'motT', DADOS.motivos.trancamento, 'Viagem') + escolha(S, 'Por quantos dias', 'diasT', ops.map(function (d) { return [d, d + ' dias']; }), dias, { r: 1 }) + '<div class="acoes">' + bt('Trancar matrícula', 'trancar') + '</div>' : '<p>Explique ao aluno o que falta. O sistema não deixa trancar.</p>') + '</div>' +
      '<section class="lateral"><h2>O sistema calcula</h2>' + (pode ? fatos([['Volta em', R.data(R.dias(S.hoje, dias))], ['Lembrete', R.data(R.dias(S.hoje, dias - 5))], ['Término hoje', R.data(a.termino)], ['Novo término', R.data(R.dias(a.termino, dias))]]) : '') + '<p>Semestral tranca até 30 dias e anual até 60. São limites sugeridos, a confirmar com a academia.</p></section></div>';
  },
  cobranca: function (S) {
    var b = Hist.aluno(S, 'bento'), p = function (k, e) { return R.dinheiro(S.precos[k][e]); };
    return topo('Cobranças do mês', 'O sistema envia, confere e dá baixa. O financeiro cuida só do que falhou.') + tabela(['Aluno', 'Valor', 'Forma', 'Andamento'], [
      ['Helena Couto', p('hidro', 'premium'), 'Pix Automático', st('pago', 'Paga, baixa automática')], ['Vítor Paes', p('nat4', 'plus'), 'Boleto', st('aguardando', 'Enviada, vence em 2 dias')],
      ['Tiago Moura', p('nat2', 'plus'), 'Cartão', st('recusado', 'Recusada, nova tentativa amanhã')], ['Bento Farias', p('completo', 'premium'), 'Pix', b.atraso > 0 ? st('vencido', 'Venceu há ' + b.atraso + ' dias') : st('pago', 'Paga em ' + R.curta(S.quitou.bento))]]) + '<div class="acoes">' + demo('Enviar lembrete para ' + (b.atraso > 0 ? 'Bento' : 'Vítor'), 'Lembrete enviado.') + '</div>';
  },
  turmas: function () {
    return topo('Hidroginástica, segunda e quarta às 7h', 'Professora Lúcia') + '<div class="medalhas">' + medalha(14, 'quaseCheia', 'de 16 vagas ocupadas, quase cheia') + '</div><div class="form"><fieldset class="ops chamada"><legend>Quem veio hoje?</legend>' + ['Helena Couto', 'Rute Dias', 'Clara Pontes', 'Edson Brandão', 'Wilma Sá'].map(function (n, i) { return '<label class="op"><input type="checkbox"' + (i !== 3 ? ' checked' : '') + '><span>' + n + '</span><span class="veio">' + st('presente', 'Veio') + '</span><span class="faltou">' + st('faltou', 'Faltou') + '</span></label>'; }).join('') + '</fieldset><div class="acoes">' + demo('Salvar presença', 'Presença salva.') + '</div><p class="nota">A inscrição respeita as vezes por semana do pacote de cada aluno.</p></div>';
  },
  risco: function (S) {
    return topo('Alunos em risco de sair', 'Um sinal forte ou dois fracos colocam o aluno nesta lista') + '<ul class="linhas">' + Hist.risco(S).map(function (x, i) {
      return '<li>' + av(x[0]) + '<div><b>' + x[0] + '</b><span>' + x[3] + '</span>' + st(x[1], x[2]) + '</div>' + demo('Criar contato', 'Tarefa criada para ' + x[4] + '.', i ? 'bt2' : '') + '</li>';
    }).join('') + '</ul>' + legendaStatus();
  },
  painel: function () {
    var p = DADOS.painel, m = DADOS.metaExemplo, pc = function (a, b) { return Math.round(a / b * 100); }, k = function (v) { return v >= m.bom ? 'tranquilo' : v >= m.medio ? 'abaixoDaMeta' : 'longeDaMeta'; }, c = pc(p.matriculados, p.criados);
    return topo('Painel do mês', 'Todos os números são exemplos, não são da academia') + '<div class="medalhas">' + medalha(p.pagantes + p.semPreco, 'ativo', 'Alunos ativos') + medalha(p.matriculados, 'matricula', 'Novas matrículas') + medalha(c, k(c), 'Quantos viraram alunos', '', 'pct') + medalha(p.cancelamentos, 'cancelado', 'Cancelamentos') + '</div>' +
      '<div class="quadros"><div><p>Faturamento</p><p class="valor">' + num(p.faturamento, 'rs') + '</p></div><div><p>Valor médio por aluno pagante</p><p class="valor">' + num(p.faturamento / p.pagantes, 'rs') + '</p></div></div>' +
      '<h2>De onde vêm as matrículas</h2>' + tabela(['Origem', 'Interessados', 'Matrículas', 'Viraram alunos'], p.origens.map(function (o) { var v = pc(o[2], o[1]); return [o[0], o[1], o[2], st(k(v), v + '%')]; })) + mais('Ver por que saíram', tabela(['Motivo', 'Alunos'], p.motivos)) +
      '<p class="nota">Cores de exemplo: verde a partir de ' + m.bom + '%, amarelo de ' + m.medio + '% a ' + (m.bom - 1) + '% e vermelho abaixo de ' + m.medio + '%. A academia define as metas.</p>';
  },
  whatsapp: function () {
    return topo('Conversa com Célia Nunes', 'WhatsApp da academia, dentro do sistema') + '<div class="chat"><p class="sai">Oi, Célia! Sua visita à Medida Exata é amanhã às 9h. Podemos confirmar?<small>Enviada sozinha pelo sistema, na véspera</small></p><p class="entra">Confirmado! Posso levar minha irmã?<small>Virou tarefa para Bruna</small></p></div><div class="acoes">' + demo('Responder', 'Resposta enviada.') + '</div><p class="nota">Só recebe mensagem quem autorizou. Se o envio falhar três vezes, vira tarefa para contato manual.</p>';
  },
  metas: function () {
    return topo('Metas e comissões do mês', 'Todos os números são exemplos') + tabela(['Atendente', 'Matrículas', 'Meta', 'Andamento', 'Comissão, exemplo'], [['Bruna', 8, 10, st('tranquilo', '80%'), R.dinheiro(160)], ['Carlos', 6, 10, st('abaixoDaMeta', '60%'), R.dinheiro(120)]]) + '<p class="nota">Exemplo: R$\u00a020 por matrícula. A academia define o valor. A comissão entra quando a primeira parcela é paga e sai se o pagamento for estornado.</p>';
  },
  assinatura: function () {
    return topo('Assinatura pelo celular', 'O contrato vai por link e volta assinado') + '<ol class="linhas">' + [['Contrato enviado', 'Hoje às 10h12', 'emitido', 'Enviado'], ['Aberto pela aluna', 'Hoje às 10h20', 'emitido', 'Aberto'], ['Assinatura', 'A matrícula fica ativa assim que ela assinar', 'aguardando', 'Aguardando']].map(function (x) { return '<li><div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>' + st(x[2], x[3]) + '</li>'; }).join('') + '</ol><div class="acoes">' + demo('Reenviar o link', 'Link reenviado.') + '</div>';
  },
  catraca: function () {
    return topo('Entradas de hoje', 'Quem está em dia passa sem parar na recepção') + '<ul class="linhas"><li>' + av('Joana Brito') + '<div><b>Joana Brito</b><span>7h11, plano terminou, procurar a recepção</span>' + st('recusado', 'Não liberada') + '</div>' + demo('Liberar com motivo', 'Entrada liberada pela recepção.', '') + '</li>' + [['Tiago Moura', '7h05, 1ª de 2 aulas na semana'], ['Helena Couto', '7h02']].map(function (x) { return '<li>' + av(x[0]) + '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>' + st('liberado', 'Liberada') + '</li>'; }).join('') + '</ul><p class="nota">Dez dias sem entrar criam uma tarefa de contato.</p>';
  },
  nota: function () { return topo('Notas fiscais', 'Emitidas depois do pagamento confirmado') + tabela(['Aluno', 'Valor', 'Andamento'], [['Helena Couto', R.dinheiro(DADOS.pacotes.hidro.preco.premium), st('emitido', 'Emitida e enviada')], ['Alice Freire', R.dinheiro(DADOS.pacotes.musc.preco.plus), st('recusado', 'Rejeitada, falta o endereço')]]) + '<p class="nota">Regras a confirmar com o contador da academia.</p>'; },
  treino: function () { return topo('Ficha de treino de Tiago', 'Treino A. Revisão em 6 semanas.') + tabela(['Exercício', 'Séries', 'Repetições', 'Carga'], [['Supino reto', 3, 12, '20 kg'], ['Remada baixa', 3, 12, '30 kg'], ['Desenvolvimento', 3, 10, '12 kg']]) + '<p class="nota">O professor avalia, monta a ficha e recebe aviso antes de ela vencer.</p>'; },
  area: function () { return topo(av('Helena Couto', 'av-g') + 'Olá, Helena', 'Área do aluno, no celular') + '<ul class="linhas"><li>' + ic('porta') + '<div><b>Entrar na academia</b><span>Mostrar o código da catraca</span></div></li><li>' + ic('papel') + '<div><b>Treino de hoje</b><span>Treino A, 3 exercícios</span></div></li><li>' + ic('dinheiro') + '<div><b>Pagamentos e notas</b><span>Nada a pagar</span></div>' + st('pago', 'Em dia') + '</li><li>' + ic('renovar') + '<div><b>Meu plano</b><span>Hidroginástica, Premium</span></div></li></ul>'; },
  parceiros: function () { return topo('Alunos de Wellhub e TotalPass', 'Entram sem matrícula nem parcelas próprias') + tabela(['Aluno', 'Parceiro', 'Entrada'], [['Ícaro Luz', 'Wellhub', st('liberado', 'Validada às 6h40')], ['Paula Neri', 'TotalPass', st('liberado', 'Validada às 7h15')]]) + '<p class="nota">A Medida Exata ainda não aceita, mas planeja aceitar. Depende da catraca.</p>'; }
};
function demo(t, msg, tipo) { return bt(t, 'demo', msg, tipo); }
function idadeTexto(S) { var i = R.idade(v(S, 'nasc', S.pessoa.nascimento) || S.pessoa.nascimento, S.hoje); return i < 0 || i > 110 ? 'Confira o ano' : i + ' anos' + (i < 18 ? ', precisa de responsável legal' : ''); }

/* Moldura do sistema: menu preto e conteúdo */
var MENU = [['hoje', 'casa', 'Hoje'], ['funil', 'conversa', 'Interessados'], ['agenda', 'agenda', 'Agenda'], ['alunos', 'pessoas', 'Alunos'], ['renovacoes', 'renovar', 'Renovação'], ['planos', 'etiqueta', 'Planos']];
var LARGAS = ['funil', 'agenda'], DUPLAS = ['proposta', 'contrato', 'pagamento', 'renovar', 'trancar', 'alunos', 'vencidas', 'planos'];
/* a tela foi reaberta pelo navegador fora do momento dela: a história não anda sozinha */
function foraDeHora(T, S) {
  var ja = S.marco >= T.marco;
  return topo(T.nome, ja ? 'Este passo já foi feito' : 'A história ainda não chegou aqui') + aviso(ja ? 'Nada foi desfeito. Continue de onde parou ou reveja este passo.' : 'Continue de onde parou ou avance até este passo.', 'relogio') + '<div class="acoes">' + bt('Continuar de onde parei', 'seguir') + bt(ja ? 'Rever este passo' : 'Avançar até este passo', 'rever', null, 'bt2') + '</div>';
}
function desenhar(id, S, fora) {
  var T = FLUXO.telas[id], corpo = fora ? foraDeHora(T, S) : TELAS[id](S);
  if (id === 'entrar') return '<div class="app app-solta">' + corpo + '</div>';
  var quem = quemUsa(id, S), q = DADOS.equipe[quem], itens = quem === 'renata' ? MENU.concat([['painel', 'grafico', 'Painel', 'Fase 2']]) : MENU, extra = T.menu ? '' : '<span class="item" aria-current="page">' + ic(T.icone || 'lista') + '<span>' + T.curto + '</span></span>';
  if (id === 'area') return '<div class="app app-solta area"><main>' + corpo + '</main></div>';
  return '<div class="app"><nav class="menu" aria-label="Menu do sistema"><span class="selo balanca" style="--f:-1s;--r:6s"><img src="img/logo-fundo-escuro.png" alt="Medida Exata Academia" width="104" height="104"></span>' +
    '<div class="itens' + (extra ? ' com-extra' : '') + '">' + itens.map(function (m) { return '<button type="button" class="item" data-acao="menu" data-arg="' + m[0] + '"' + (T.menu === m[0] ? ' aria-current="page"' : '') + '>' + ic(m[1]) + '<span>' + m[2] + (m[3] ? '<small>' + m[3] + '</small>' : '') + '</span></button>'; }).join('') + extra + '</div>' +
    '<div class="usuario"><p><b>' + q.nome + '</b> ' + q.papel + '</p>' + (quem === S.quem ? '<button type="button" class="troca" data-acao="verComo" data-arg="' + (quem === 'renata' ? 'bruna' : 'renata') + '">' + (quem === 'renata' ? 'Voltar para Bruna' : 'Ver como gestora') + '</button>' : '') + '</div></nav><main class="' + (LARGAS.indexOf(id) >= 0 ? 'larga' : DUPLAS.indexOf(id) >= 0 ? 'media' : '') + '">' + corpo + '</main></div>';
}
