/* Movimento: pausa, contadores, pop-up que nasce do objeto, abrir tela pela miniatura e arrastar cartões.
   Regra: o que é redondo está vivo e balança; o que é quadrado é firme. */
var Mov = (function () {
  var raiz = document.documentElement, CHAVE = 'medida-exata-animacoes', mq = matchMedia('(prefers-reduced-motion: reduce)'), pausado = false, origem = null;
  try { pausado = sessionStorage.getItem(CHAVE) === 'pausadas'; } catch (e) { }
  function calmo() { return pausado || mq.matches; }
  function refletir() {
    raiz.classList.toggle('calmo', calmo());
    document.querySelectorAll('[data-pausa]').forEach(function (b) { var t = calmo() ? 'Ligar animações' : 'Pausar animações'; b.hidden = mq.matches; b.title = t; b.innerHTML = ic(calmo() ? 'tocar' : 'pausa') + '<span>' + t + '</span>'; });
    if (calmo()) { embalos().forEach(function (a) { a.cancel(); }); contando.forEach(function (c) { c.t0 = -1e9; }); quadroConta(0); }
  }
  function alternar() { pausado = !pausado; try { sessionStorage.setItem(CHAVE, pausado ? 'pausadas' : 'ligadas'); } catch (e) { } refletir(); }

  /* ---------- redondo sob o cursor: um empurrão somado ao balanço, que termina sozinho mesmo se o cursor sair ---------- */
  function embalos() { return document.getAnimations().filter(function (a) { return a.id === 'embala'; }); }
  function embalar(e) {
    if (e.pointerType !== 'mouse' || calmo() || X) return; var c = e.target.closest && e.target.closest('#tela li,#tela .ficha,#tela tr,#tela .medalha,#tela .menu,#tela .foco,#tela .st');
    if (!c || e.relatedTarget && c.contains(e.relatedTarget)) return;
    c.querySelectorAll('.av,.medalhao,.selo,.disco').forEach(function (n) {
      if (n._embala && n._embala.playState === 'running') return;
      n._embala = n.animate([0, 6, -4.4, 2.9, -1.5, .6, 0].map(function (g, i) { return { rotate: g + 'deg', offset: [0, .17, .38, .58, .76, .9, 1][i], easing: 'ease-in-out' }; }), { duration: 1300, id: 'embala' });
    });
  }

  /* ---------- contadores: de 0 ao valor, uma vez por entrada na tela. O alvo é lido a cada quadro: se o valor mudar no meio, termina no último ---------- */
  var contando = [], rConta = 0, DUR = 900;
  function formata(v, f, fim) {
    if (f === 'rs') { var c = Math.round(fim * 100) % 100 !== 0; return c && v !== fim ? 'R$\u00a0' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : R.dinheiro(c ? v : Math.round(v)); }
    return Math.round(v).toLocaleString('pt-BR') + (f === 'pct' ? '%' : '');
  }
  function quadroConta(t) {
    rConta = 0;
    contando = contando.filter(function (c) {
      if (!c.el.isConnected) return false;
      var k = c.t0 < 0 ? 1 : Math.min(1, Math.max(0, (t - c.t0) / DUR)), q = 1 - Math.pow(1 - k, 3);
      var fim = +c.el.dataset.conta; c.el.textContent = formata(k === 1 ? fim : fim * q, c.el.dataset.fmt, fim);
      if (k === 1) c.el._contando = false; return k < 1;
    });
    if (contando.length) rConta = requestAnimationFrame(quadroConta);
  }
  function contar(el) {
    if (calmo()) return; var t0 = performance.now();
    el.querySelectorAll('[data-conta]').forEach(function (n) { var fim = +n.dataset.conta; if (!fim) return; n._contando = true; n.textContent = formata(0, n.dataset.fmt, fim); contando.push({ el: n, t0: t0 }); });
    if (contando.length && !rConta) rConta = requestAnimationFrame(quadroConta);
  }

  /* ---------- pop-up nasce do objeto tocado e volta para ele ---------- */
  var SAI = 'cubic-bezier(.2,0,0,1)', VOLTA = 'cubic-bezier(.3,0,.8,.15)';
  function ret(el) { if (!el || !el.isConnected) return null; var r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth ? r : null; }
  function deRet(F, O) { return 'translate(' + (O.left - F.left) + 'px,' + (O.top - F.top) + 'px) scale(' + O.width / F.width + ',' + O.height / F.height + ')'; }
  function pista(el) { if (!el) return null; var d = el.dataset || {}; return el.id ? '#' + el.id : d.acao ? '#visor [data-acao="' + d.acao + '"]' + (d.arg ? '[data-arg="' + d.arg + '"]' : '') : null; }
  function achar(d) { return d._de && d._de.isConnected ? d._de : d._pista ? document.querySelector(d._pista) : null; }
  function parar(d) { d.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); }); }
  function abrir(d, el) {
    d._de = el || origem; d._pista = pista(d._de); d._saindo = false; if (!d.open) d.showModal(); if (calmo()) return;
    parar(d); var F = d.getBoundingClientRect(), O = ret(d._de);
    d.animate(O ? [{ transform: deRet(F, O) }, { transform: 'none' }] : [{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: SAI });
    [].forEach.call(d.children, function (c) { c.animate([{ opacity: 0 }, { opacity: 0, offset: .1 }, { opacity: 1, offset: .6 }, { opacity: 1 }], { duration: 300 }); });
    d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, pseudoElement: '::backdrop' });
  }
  function fechar(d, depois) {
    if (!d.open || d._saindo) return;
    function fim() { d._saindo = false; if (d.open) d.close(); parar(d); var v = achar(d), alvo = v && (v.matches('button,a,input,summary') ? v : v.querySelector('button')); if (alvo && alvo.isConnected) alvo.focus({ preventScroll: true }); if (depois) depois(); }
    if (calmo()) return fim();
    var O = ret(achar(d)); parar(d); d._saindo = true; var F = d.getBoundingClientRect();
    [].forEach.call(d.children, function (c) { c.animate([{ opacity: 1 }, { opacity: 1, offset: .65 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }); });
    d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards', pseudoElement: '::backdrop' });
    d.animate(O ? [{ transform: 'none' }, { transform: deRet(F, O) }] : [{ transform: 'none', opacity: 1 }, { transform: 'translateY(12px)', opacity: 0 }], { duration: 220, easing: VOLTA, fill: 'forwards' }).onfinish = fim;
  }

  /* ---------- miniatura do mapa vira a tela, e a tela volta para a miniatura ---------- */
  var voo = null;
  function pousar() { if (voo) { var v = voo; voo = null; v.a.cancel(); v.limpa(); } }
  function voar(visor, fluxo, O, abrindo) {
    pousar(); if (!O || calmo()) return;
    var s = O.width / innerWidth, corte = Math.max(0, (abrindo ? visor.offsetHeight : innerHeight) - O.height / s), base = abrindo ? Math.max(0, visor.offsetHeight - innerHeight) : 0;
    var mini = { transform: 'translate(' + O.left + 'px,' + O.top + 'px) scale(' + s + ')', clipPath: 'inset(0 0 ' + corte + 'px 0)' }, cheio = { transform: 'translate(0px,0px) scale(1)', clipPath: 'inset(0 0 ' + base + 'px 0)' };
    if (abrindo) { fluxo.classList.add('fundo'); visor.classList.add('voando'); } else visor.classList.add('voando', 'voltando');
    var a = visor.animate(abrindo ? [mini, cheio] : [cheio, mini], { duration: abrindo ? 320 : 240, easing: abrindo ? SAI : 'cubic-bezier(.4,0,.2,1)' });
    voo = { a: a, limpa: function () { fluxo.classList.remove('fundo'); visor.classList.remove('voando', 'voltando'); } }; a.onfinish = pousar;
  }

  /* ---------- arrastar: o cartão pende por um ponto, como filhote pela nuca ---------- */
  var MAX = 18, MOLA = 130, FREIO = 5, X = null, op = null, engole = 0;
  function lim(v, m) { return Math.max(-m, Math.min(m, v)); }
  function montar(o) {
    op = o;
    o.raiz.addEventListener('pointerdown', function (e) {
      if (X || e.button > 0 || !e.isPrimary) return; var c = e.target.closest(o.cartao); if (!c || e.target.closest('.mover')) return;
      X = { fase: 'espera', el: c, id: c.dataset.id, ptr: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, toque: e.pointerType === 'touch' };
      if (X.toque) X.tm = setTimeout(function () { if (X && X.fase === 'espera') pegar(); }, 260);
    });
    window.addEventListener('pointermove', function (e) {
      if (!X || e.pointerId !== X.ptr) return; X.x = e.clientX; X.y = e.clientY; var d = Math.hypot(X.x - X.x0, X.y - X.y0);
      if (X.fase === 'espera') { if (X.toque) { if (d > 9) largar(); } else if (d > 5) pegar(); } else if (X.fase === 'arrasta') acordar();
    });
    window.addEventListener('pointerup', function (e) { if (X && e.pointerId === X.ptr) { if (X.fase === 'arrasta') soltar(); else if (X.fase === 'espera') largar(); } });
    window.addEventListener('pointercancel', function (e) { if (X && e.pointerId === X.ptr) { if (X.fase === 'arrasta') { abrirVaga(null); soltar(); } else if (X.fase === 'espera') largar(); } });
    document.addEventListener('touchmove', function (e) { if (X && X.fase !== 'espera') e.preventDefault(); }, { passive: false });
    o.raiz.addEventListener('contextmenu', function (e) { if (X && X.toque) e.preventDefault(); });
    o.raiz.addEventListener('dragstart', function (e) { if (X) e.preventDefault(); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && X && X.fase === 'arrasta') { e.preventDefault(); abrirVaga(null); soltar(); } });
    window.addEventListener('click', function (e) { if (engole && performance.now() - engole < 60) { e.preventDefault(); e.stopPropagation(); } engole = 0; }, true);
  }
  function largar() { if (X) clearTimeout(X.tm); X = null; }
  function pegar() {
    var r = X.el.getBoundingClientRect(), m = document.createElement('div');
    m.className = 'mao'; m.setAttribute('aria-hidden', 'true'); m.inert = true; m.style.width = r.width + 'px';
    m.innerHTML = '<div class="pendente"></div><svg class="pinca" viewBox="0 0 44 34" width="44" height="34"><path d="M22 3a10 10 0 0110 10c0 6-5 8-7 17M22 3a10 10 0 00-10 10c0 6 5 8 7 17"/><circle cx="22" cy="11" r="4"/></svg>';
    var c = X.el.cloneNode(true); c.removeAttribute('data-id'); m.firstChild.appendChild(c); document.body.appendChild(m);
    X.fase = 'arrasta'; X.m = m; X.p = m.firstChild; X.w = r.width; X.h = r.height; X.ini = r;
    X.ox = r.left + r.width / 2 - X.x; X.oy = r.top - X.y; X.lx = X.x; X.ly = X.y; X.v = 0; X.vy = 0; X.th = 0; X.om = calmo() ? 0 : (X.ox > 0 ? 1 : -1) * Math.min(120, Math.abs(X.ox) * 2.2); X.t = 0;
    X.el.classList.add('vaga'); X.quadro = X.el.closest('.funil'); X.quadro.classList.add('mexendo'); raiz.classList.add('segurando');
    if (window.getSelection) getSelection().removeAllRanges(); pose(0); acordar();
    if (X.toque && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) try { navigator.vibrate(12); } catch (e) { }
  }
  function pose(estica) {
    X.px = X.x + X.ox - X.w / 2; X.py = X.y + X.oy; X.es = estica;
    X.m.style.transform = 'translate(' + X.px + 'px,' + X.py + 'px)'; X.p.style.transform = 'rotate(' + X.th + 'deg) scale(' + (1 - estica * .6) + ',' + (1 + estica) + ')';
  }
  function acordar() { if (X && !X.raf) { X.t = performance.now(); X.raf = requestAnimationFrame(passo); } }
  function passo(t) {
    if (!X || X.fase !== 'arrasta') return; X.raf = 0;
    var dt = Math.min(.034, Math.max(.001, (t - X.t) / 1000)), rola = op.rolar(X.y, dt), quieto; X.t = t;
    X.v += ((X.x - X.lx) / dt - X.v) * Math.min(1, dt * 16); X.vy += ((X.y - X.ly) / dt - X.vy) * Math.min(1, dt * 16); X.lx = X.x; X.ly = X.y;
    if (calmo()) { X.th = X.om = X.v = X.vy = X.ox = 0; X.oy = 0; }
    else {
      var alvo = lim(X.v * .024, MAX - 2), h = dt / 2;
      for (var i = 0; i < 2; i++) { X.om += ((alvo - X.th) * MOLA - X.om * FREIO) * h; X.th = lim(X.th + X.om * h, MAX); }
      var k = Math.exp(-dt * 14); X.ox *= k; X.oy *= k;
    }
    pose(calmo() ? 0 : .025 + Math.min(.04, Math.abs(X.vy) * .00004 + Math.abs(X.om) * .0001)); mirar();
    quieto = !rola && Math.abs(X.th) < .05 && Math.abs(X.om) < .5 && Math.abs(X.v) < 2 && Math.abs(X.vy) < 2 && Math.abs(X.ox) + Math.abs(X.oy) < .4;
    if (!quieto) X.raf = requestAnimationFrame(passo);
  }
  /* mostra onde vai cair: a coluna abre um espaço do tamanho do cartão */
  function mirar() { var e = document.elementFromPoint(X.x, X.y), c = e && e.closest(op.coluna); if (c !== X.col) abrirVaga(c); }
  function abrirVaga(c) {
    if (X.col) { X.col.classList.remove('aberta', 'alvo'); } if (X.pouso) { X.pouso.remove(); X.pouso = null; }
    X.col = c; if (!c) return; if (c.contains(X.el)) return; c.classList.add('alvo');
    if (c.dataset.etapa === 'perdido') return;
    var f = c.querySelector(op.cartao), h2 = c.querySelector('h2'), topo = f ? f.offsetTop : h2.offsetTop + h2.offsetHeight + 10;
    X.pouso = document.createElement('div'); X.pouso.className = 'pouso'; X.pouso.style.top = topo + 'px'; X.pouso.style.height = X.h + 'px'; c.appendChild(X.pouso);
    c.style.setProperty('--abre', X.h + 10 + 'px'); if (!c.style.minHeight) c.style.minHeight = (f && c.offsetWidth > X.quadro.offsetWidth * .6 ? c.offsetHeight + X.h + 10 : topo + X.h + 10) + 'px'; c.classList.add('aberta'); /* fica aberta até soltar, para nada fugir do dedo */
  }
  function soltar() {
    cancelAnimationFrame(X.raf); X.raf = 0; X.fase = 'queda'; engole = performance.now(); raiz.classList.remove('segurando');
    decidir(X.col && !X.col.contains(X.el) ? X.col.dataset.etapa : null);
  }
  function decidir(etapa) {
    var x = X, q = op.regra(x.id, etapa); x.etapa = etapa;
    if (q.r === 'volta' || q.r === 'nega') return cair(casa(), function () { limpar(); if (q.r === 'nega') op.nega(x.id, q); });
    cair(chao(), function () {
      if (q.r === 'ok') return assentar(null);
      op.pergunta(x.id, etapa, q.r, x.p.firstChild, function (resp) { if (X !== x) return; if (resp) assentar(resp); else { abrirVaga(null); cair(casa(), limpar); } });
    });
  }
  function casa() { return X.el.getBoundingClientRect(); }
  function chao() { if (X.pouso) return X.pouso.getBoundingClientRect(); var r = X.col.getBoundingClientRect(); return { left: r.left + (r.width - X.w) / 2, top: r.top + Math.max(4, (r.height - X.h) / 2) }; }
  /* Queda: leva até um pouco acima do lugar, solta, bate (achata), dá um quique e assenta */
  var ALTO = 30, CAI = 135, BATE = 70, QUICA = 145, FIM = 90, PULO = 8, TORTO = 2.5;
  function cair(d, depois) {
    var x = X; x.fase = 'queda'; if (calmo()) return depois();
    var x0 = x.px, y0 = x.py, x1 = d.left, y1 = d.top, vai = Math.max(180, Math.min(320, 160 + Math.hypot(x1 - x0, y1 - ALTO - y0) * .5)), T = vai + CAI + BATE + QUICA + FIM, qm = [], qp = [], N = Math.ceil(T / 12), th0 = x.th, es0 = x.es || 0, th1 = TORTO * (Math.abs(th0) > .3 ? th0 > 0 ? 1 : -1 : x1 < x0 ? -1 : 1);
    for (var i = 0; i <= N; i++) {
      var t = T * i / N, u, px = x1, py = y1, sy = 1, th = 0;
      if (t < vai) { u = t / vai; u = u * u * (3 - 2 * u); px = x0 + (x1 - x0) * u; py = y0 + (y1 - ALTO - y0) * u; th = th0 * (1 - u) + th1 * u + lim((x1 - x0) * .03, 9) * Math.sin(Math.PI * u); sy = 1 + es0 + (.03 - es0) * u; }
      else if (t < vai + CAI) { u = (t - vai) / CAI; py = y1 - ALTO * (1 - u * u); th = th1; sy = 1.03 + .03 * u; }
      else if (t < vai + CAI + BATE) { u = (t - vai - CAI) / BATE; th = th1 * (1 - u); sy = 1.06 - .15 * Math.sin(Math.PI / 2 * Math.min(1, u * 1.6)); }
      else if (t < T - FIM) { u = (t - vai - CAI - BATE) / QUICA; py = y1 - PULO * 4 * u * (1 - u); sy = u < .25 ? .91 + .11 * u / .25 : 1.02 - .02 * (u - .25) / .75; }
      else { u = (t - T + FIM) / FIM; sy = 1 - .03 * Math.sin(Math.PI * u); }
      py += x.h * (1 - sy); if (i === N) { px = x1; py = y1; sy = 1; }
      qm.push({ transform: 'translate(' + px + 'px,' + py + 'px)' }); qp.push({ transform: 'rotate(' + th + 'deg) scale(' + (1 - (sy - 1) * .6) + ',' + sy + ')' });
    }
    x.m.querySelector('.pinca').animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'none', offset: .75 }, { opacity: 0, transform: 'translateY(-12px)' }], { duration: vai + 90, fill: 'forwards' });
    x.p.animate(qp, { duration: T, fill: 'forwards' });
    x.queda = x.m.animate(qm, { duration: T, fill: 'forwards' }); x.queda.onfinish = function () { if (X !== x) return; x.px = x1; x.py = y1; x.th = 0; x.es = 0; depois(); };
  }
  function assentar(resp) {
    var x = X, col = x.el.parentNode, antes = [].map.call(col.querySelectorAll(op.cartao), function (n) { return [n, n.getBoundingClientRect().top]; });
    var y0 = x.pouso ? x.pouso.getBoundingClientRect().top : null; limpar(); op.confirma(x.id, x.etapa, resp, x.botao);
    var novo = op.raiz.querySelector(op.cartao + '[data-id="' + x.id + '"]'); if (novo && y0 !== null) op.ajustar(novo.getBoundingClientRect().top - y0);
    /* quem ficou na coluna de origem fecha o espaço */
    if (!calmo()) antes.forEach(function (a) { if (!a[0].isConnected || a[0].dataset.id === x.id) return; var d = a[1] - a[0].getBoundingClientRect().top; if (Math.abs(d) > 1) a[0].animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 200, easing: SAI }); });
  }
  function limpar() {
    if (!X) return; var x = X; cancelAnimationFrame(x.raf); clearTimeout(x.tm); if (x.m) { var y = x.el.getBoundingClientRect().top; abrirVaga(null); x.m.remove(); x.el.classList.remove('vaga'); x.quadro.classList.remove('mexendo'); x.quadro.querySelectorAll(op.coluna).forEach(function (c) { c.style.minHeight = ''; }); if (x.el.isConnected) op.ajustar(x.el.getBoundingClientRect().top - y); }
    raiz.classList.remove('segurando'); X = null;
  }
  /* mesmo movimento, sem arrastar: usado pelo botão "Mover para" e pelas setas do teclado */
  function transferir(el, etapa) {
    if (X) return; var q = op.regra(el.dataset.id, etapa), r = el.getBoundingClientRect();
    X = { el: el, id: el.dataset.id, x: r.left + r.width / 2, y: r.top, x0: 0, y0: 0, botao: true }; pegar(); cancelAnimationFrame(X.raf); X.raf = 0; X.fase = 'queda'; raiz.classList.remove('segurando');
    var c = op.raiz.querySelector('[data-etapa="' + etapa + '"]');
    if (q.r !== 'nega' && c) { abrirVaga(c); var b = c.getBoundingClientRect(); if (b.top < 120 || b.top + X.h + 60 > innerHeight) c.scrollIntoView({ block: 'center' }); }
    decidir(etapa);
  }
  /* ---------- geral ---------- */
  document.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('button,a,summary,.ficha'); if (c) origem = c; }, true);
  document.addEventListener('pointerover', embalar);
  document.addEventListener('visibilitychange', function () { raiz.classList.toggle('oculta', document.hidden); embalos().forEach(function (a) { if (document.hidden) a.pause(); else a.play(); }); });
  if (mq.addEventListener) mq.addEventListener('change', refletir);
  return { calmo: calmo, refletir: refletir, alternar: alternar, contar: contar, formata: formata, abrir: abrir, fechar: fechar, ret: ret, voar: voar, pousar: pousar, montar: montar, transferir: transferir, encerrar: limpar,
    ocupado: function () { return !!(X && X.fase !== 'espera'); }, medida: function () { return X && { th: X.th, raf: !!X.raf, fase: X.fase, ptr: X.ptr }; }, contando: function () { return contando.length; } };
})();
