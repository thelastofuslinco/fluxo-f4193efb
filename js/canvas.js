/* Canvas: desenho, arrastar, zoom e foco. */
var Canvas = (function () {
  var M = FLUXO.med, vp, mundo, cam = { x: 0, y: 0, z: .5 }, MIN = .14, MAX = 1.6, anim = 0, arrastou = false;
  var LIM = { x0: -640, y0: -240, x1: 8.25 * M.X + M.W + 70, y1: 5 * M.Y + M.H + 340 };

  function caminho(p, r) {
    var s = 'M' + p[0].join(' ');
    for (var i = 1; i < p.length - 1; i++) {
      var a = p[i - 1], b = p[i], c = p[i + 1], d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, d1 / 2, d2 / 2);
      s += 'L' + (b[0] + (a[0] - b[0]) * q / d1) + ' ' + (b[1] + (a[1] - b[1]) * q / d1) + 'Q' + b.join(' ') + ' ' + (b[0] + (c[0] - b[0]) * q / d2) + ' ' + (b[1] + (c[1] - b[1]) * q / d2);
    }
    return s + 'L' + p[p.length - 1].join(' ');
  }
  function cx(x, y, w, h) { return 'left:' + x + 'px;top:' + y + 'px;' + (w ? 'width:' + w + 'px;' : '') + (h ? 'height:' + h + 'px' : ''); }

  function montar() {
    vp = document.getElementById('vista'); mundo = document.getElementById('mundo');
    var h = '', e = M.eixo;
    Object.keys(FLUXO.modulos).forEach(function (k) {
      var m = FLUXO.modulos[k], f = DADOS.fases[m.fase], z0 = m.zonas[0];
      m.zonas.forEach(function (z) { h += '<div class="zona f' + m.fase + '" style="' + cx(z[0] * M.X - 40, z[1] * M.Y - 96, (z[2] - 1) * M.X + M.W + 80, (z[3] - 1) * M.Y + M.H + 132) + '"></div>'; });
    });
    /* fita métrica */
    var fim = M.X + M.W + 120, p = [[-330, e], [M.dirX, e], [M.dirX, 2 * M.Y + e], [M.esqX, 2 * M.Y + e], [M.esqX, 4 * M.Y + e], [fim, 4 * M.Y + e]], d = caminho(p, 150);
    var svg = '<svg class="linhas-svg" aria-hidden="true" style="left:' + LIM.x0 + 'px;top:' + LIM.y0 + 'px" width="' + (LIM.x1 - LIM.x0) + '" height="' + (LIM.y1 - LIM.y0) + '" viewBox="' + [LIM.x0, LIM.y0, LIM.x1 - LIM.x0, LIM.y1 - LIM.y0].join(' ') + '"><defs>' +
      '<marker id="pt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>' +
      '<mask id="desenrola" maskUnits="userSpaceOnUse" x="' + LIM.x0 + '" y="' + LIM.y0 + '" width="' + (LIM.x1 - LIM.x0) + '" height="' + (LIM.y1 - LIM.y0) + '"><path class="revela" pathLength="1" d="' + d + '"/></mask></defs>' +
      '<g class="fita"><path class="ft-cor" d="' + d + '"/><path class="ft-mm" d="' + d + '"/><path class="ft-tapa" d="' + d + '"/><path class="ft-cm" d="' + d + '"/><path class="ft-tapa2" d="' + d + '"/>' +
      '<path class="ft-fim" d="M' + fim + ' ' + (4 * M.Y + e - 46) + 'v92"/>' +
      FLUXO.fita.map(function (x) { var s = x.sent, bx = x.x + s * (x.larg ? 40 : 82); return '<path class="ft-seta" d="M' + bx + ' ' + (x.y - 15) + 'l' + s * 22 + ' 15l' + -s * 22 + ' 15z"/>'; }).join('') +
      '</g>' + FLUXO.desvios.filter(function (x) { return x.p; }).map(function (x) { return '<path class="desvio' + (x.fase > 1 ? ' depois' : '') + '" marker-end="url(#pt)" d="' + caminho(x.p, 18) + '"/>'; }).join('') + '</svg>';
    h += svg;
    h += '<div class="trena" style="' + cx(-590, e - 150, 290, 300) + '"><img src="img/logo-fundo-escuro.png" alt="Medida Exata Academia" width="230" height="230" draggable="false"><p>' + DADOS.academia.slogan + '</p></div>';
    h += '<p class="dia" id="diaFim" style="' + cx(M.X + M.W + 66, 4 * M.Y + e, 0) + '"></p>';
    FLUXO.fita.forEach(function (x, i) {
      var l = x.larg || 250;
      h += '<p class="ev principal" style="' + cx(x.x - l / 2, x.y - 52, l) + '--fx:' + x.fx + 'px;--fy:' + x.fy + 'px">' + x.texto + '</p><p class="dia' + (x.larg ? ' curva' : '') + '" data-dia="' + i + '" style="' + cx(x.x - (x.larg ? 24 : 18) * x.sent, x.y) + '"></p>';
    });
    FLUXO.desvios.forEach(function (x) {
      if (!x.r) return; var a = x.r[3], dx = a === 'c' || a === 'cb' ? -x.r[2] / 2 : 0;
      h += '<p class="ev ' + (a === 'c' ? 'centro' : a === 'cb' ? 'centro acima' : a === 'd' ? 'direita' : '') + '" style="' + cx(x.r[0] + dx, x.r[1], x.r[2]) + '">' + x.texto + (x.fase > 1 ? ' <span>(' + DADOS.fases[x.fase].nome.toLowerCase() + ')</span>' : '') + '</p>';
    });
    Object.keys(FLUXO.fins).forEach(function (k) { var f = FLUXO.fins[k]; h += '<p class="fim" style="' + cx(f.c * M.X, f.l * M.Y + f.y, M.W, 130) + '">' + f.texto + '</p>'; });
    Object.keys(FLUXO.modulos).forEach(function (k) {
      var m = FLUXO.modulos[k], z = m.zonas[0], f = DADOS.fases[m.fase];
      h += '<h2 class="mod" style="' + cx(z[0] * M.X, z[1] * M.Y - 78) + '">' + m.nome + ' <span class="fase f' + m.fase + '">' + f.nome + (m.fase === 1 ? '' : m.fase < 4 ? ', ' + f.texto : '') + '</span></h2>';
    });
    Object.keys(FLUXO.telas).forEach(function (k) {
      var t = FLUXO.telas[k];
      h += '<a class="no" id="no-' + k + '" href="#tela/' + k + '" draggable="false" style="' + cx(t.c * M.X, t.l * M.Y, M.W, M.H) + '"><span class="no-nome">' + t.nome + '</span><span class="mini" inert aria-hidden="true"><span class="mini-dentro" data-mini="' + k + '"></span></span></a>';
    });
    h += '<div class="legenda" style="' + cx(5 * M.X, M.Y, M.W) + '"><h2>Como ler</h2><ul><li><i class="lg-fita"></i>Fita: o caminho principal, com o dia da história</li><li><i class="lg-linha"></i>Linha cheia: outro caminho da fase 1</li><li><i class="lg-ponto"></i>Linha tracejada: fica para depois</li></ul><p>O texto em cada seta é o evento que leva à próxima tela. Toque em uma tela para abrir.</p>' + legendaStatus() + '</div>';
    h += '<section class="pr-caixa" aria-label="Preços" style="' + cx(6.45 * M.X - 40, 4 * M.Y - 96, 1.8 * M.X + M.W + 80) + '"><header><h2>Quanto custa</h2><button type="button" class="bt" data-precos>Abrir os preços</button></header>' + PROPOSTA.html('h3') + '</section>';
    mundo.innerHTML = h; eventos(); atualizar();
  }

  /* Miniaturas e dias da fita, sempre com a história padrão */
  function atualizar() {
    var fotos = {};
    mundo.querySelectorAll('[data-mini]').forEach(function (el) {
      var k = el.dataset.mini; fotos[k] = foto(k);
      el.innerHTML = desenhar(k, fotos[k]).replace(/ name="/g, ' data-n="').replace(/ href="/g, ' data-h="');
    });
    function dia(S) { return 'Dia ' + (R.entre(DADOS.inicioHistoria, S.hoje) + 1); }
    var ate = ['hoje', 'novo', 'funil', 'interessado', 'visita', 'visita', 'proposta', 'cadastro', 'contrato', 'pagamento', 'receber', 'renovacoes', 'renovar'];
    mundo.querySelectorAll('[data-dia]').forEach(function (el) { el.textContent = dia(fotos[ate[+el.dataset.dia]]); });
    var S = fotos.renovar; document.getElementById('diaFim').textContent = 'Dia ' + (R.entre(DADOS.inicioHistoria, S.mat.termino) + 2);
  }

  function aplicar() {
    var w = vp.clientWidth, h = vp.clientHeight;
    /* mantém sempre um pedaço do fluxo à vista */
    cam.x = Math.min(w * .7 - LIM.x0 * cam.z, Math.max(w * .3 - LIM.x1 * cam.z, cam.x));
    cam.y = Math.min(h * .7 - LIM.y0 * cam.z, Math.max(h * .3 - LIM.y1 * cam.z, cam.y));
    cam.pronto = true; mundo.style.setProperty('--z', cam.z); mundo.style.transform = 'translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + cam.z + ')';
    vp.classList.toggle('longe', cam.z < .46); vp.classList.toggle('bem-longe', cam.z < .415);
    document.getElementById('zoomTxt').textContent = Math.round(cam.z * 100) + '%';
  }
  function mover(x, y, z, suave) {
    cancelAnimationFrame(anim);
    if (!suave || !cam.pronto || Mov.calmo()) { cam = { x: x, y: y, z: z }; aplicar(); return; }
    var de = { x: cam.x, y: cam.y, z: cam.z }, t0 = performance.now(), w = vp.clientWidth / 2, h = vp.clientHeight / 2;
    var c0 = [(w - de.x) / de.z, (h - de.y) / de.z], c1 = [(w - x) / z, (h - y) / z];
    (function passo(t) {
      var k = Math.min(1, Math.max(0, (t - t0) / 520)), q = 1 - Math.pow(1 - k, 3), nz = de.z * Math.pow(z / de.z, q);
      cam.z = nz; cam.x = w - (c0[0] + (c1[0] - c0[0]) * q) * nz; cam.y = h - (c0[1] + (c1[1] - c0[1]) * q) * nz; aplicar();
      if (k < 1) anim = requestAnimationFrame(passo);
    })(t0);
  }
  /* área livre: desconta o painel do percurso */
  function livre() {
    var w = vp.clientWidth, h = vp.clientHeight, g = document.getElementById('guia');
    if (g.hidden) return { x: 0, y: 0, w: w, h: h };
    var r = g.getBoundingClientRect(), v0 = vp.getBoundingClientRect();
    return w < 800 ? { x: 0, y: 0, w: w, h: r.top - v0.top } : { x: r.right - v0.left, y: 0, w: w - (r.right - v0.left), h: h };
  }
  function enquadrar(x0, y0, x1, y1, folga, max, suave) {
    var l = livre(), z = Math.max(minimo(), Math.min(max || MAX, (l.w - folga * 2) / (x1 - x0), (l.h - folga * 2) / (y1 - y0)));
    mover(l.x + l.w / 2 - (x0 + x1) / 2 * z, l.y + l.h / 2 - (y0 + y1) / 2 * z, z, suave);
  }
  function minimo() { return vp.clientWidth < 800 ? .3 : MIN; }
  function tudo(suave) { enquadrar(LIM.x0, LIM.y0, LIM.x1, LIM.y1, 12, 1, suave); }
  function focar(k, suave) {
    var t = FLUXO.telas[k], x = t.c * M.X, y = t.l * M.Y, cel = vp.clientWidth < 800;
    if (cel && document.getElementById('guia').hidden) { var z = Math.min(1.1, (vp.clientWidth - 16) / (M.W + 60)); mover(vp.clientWidth / 2 - (x + M.W / 2) * z, 24 - (y - 96) * z, z, suave); return; }
    enquadrar(x - (cel ? 16 : 300), y - (cel ? 90 : 130), x + M.W + (cel ? 16 : 300), y + M.H + (cel ? 20 : 110), cel ? 4 : 10, 1.1, suave);
  }
  function principal(suave) { enquadrar(LIM.x0, LIM.y0, 5 * M.X + M.W + 430, LIM.y1, 12, 1, suave); }
  function depois(suave) { enquadrar(6.45 * M.X - 60, -200, LIM.x1, 3 * M.Y + M.H + 60, 12, 1, suave); }
  function inicio(suave) { if (vp.clientWidth < 800) focar('hoje', suave); else tudo(suave); }
  function zoom(f, px, py, suave) {
    var w = vp.clientWidth, h = vp.clientHeight; if (px == null) { px = w / 2; py = h / 2; }
    var z = Math.max(minimo(), Math.min(MAX, cam.z * f)); f = z / cam.z;
    mover(px - (px - cam.x) * f, py - (py - cam.y) * f, z, suave);
  }
  function marcar(k) {
    mundo.querySelectorAll('.no.atual').forEach(function (n) { n.classList.remove('atual'); });
    if (k) document.getElementById('no-' + k).classList.add('atual');
  }

  function eventos() {
    var pts = {}, ini = null, dist = 0;
    function lista() { return Object.keys(pts).map(function (k) { return pts[k]; }); }
    function local(e) { var r = vp.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    vp.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      cancelAnimationFrame(anim); pts[e.pointerId] = local(e); var l = lista();
      if (l.length === 1) { ini = local(e); arrastou = false; }
      if (l.length === 2) { dist = Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y); arrastou = true; }
    });
    vp.addEventListener('pointermove', function (e) {
      var a = pts[e.pointerId]; if (!a) return; var b = local(e), l = lista();
      if (l.length === 1) {
        if (!arrastou && Math.hypot(b.x - ini.x, b.y - ini.y) < 7) return;
        if (!arrastou) { arrastou = true; vp.classList.add('movendo'); try { vp.setPointerCapture(e.pointerId); } catch (x) { } }
        cam.x += b.x - a.x; cam.y += b.y - a.y; pts[e.pointerId] = b; aplicar();
      } else if (l.length === 2) {
        var o = l[0] === a ? l[1] : l[0], d = Math.hypot(b.x - o.x, b.y - o.y), m0 = { x: (a.x + o.x) / 2, y: (a.y + o.y) / 2 }, m1 = { x: (b.x + o.x) / 2, y: (b.y + o.y) / 2 };
        cam.x += m1.x - m0.x; cam.y += m1.y - m0.y; pts[e.pointerId] = b;
        if (dist > 0) zoom(d / dist, m1.x, m1.y); dist = d;
      }
    });
    function solta(e) {
      delete pts[e.pointerId]; vp.classList.remove('movendo');
      var l = lista(); if (l.length === 1) dist = 0;
      if (!l.length) setTimeout(function () { arrastou = false; }, 0);
    }
    vp.addEventListener('pointerup', solta); vp.addEventListener('pointercancel', solta);
    vp.addEventListener('pointerleave', function (e) { if (!arrastou) solta(e); });
    vp.addEventListener('click', function (e) { if (arrastou) { e.preventDefault(); e.stopPropagation(); } }, true);
    vp.addEventListener('dragstart', function (e) { e.preventDefault(); });
    vp.addEventListener('wheel', function (e) {
      e.preventDefault(); cancelAnimationFrame(anim); var p = local(e), un = e.deltaMode === 1 ? 30 : 1;
      if (!e.ctrlKey && (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))) { cam.x -= (e.deltaX || e.deltaY) * un; aplicar(); return; }
      zoom(Math.exp(-Math.max(-120, Math.min(120, e.deltaY * un)) * (e.ctrlKey ? .01 : .0018)), p.x, p.y);
    }, { passive: false });
    vp.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var s = 90, k = e.key, m = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[k];
      if (m) mover(cam.x + m[0], cam.y + m[1], cam.z); else if (k === '+' || k === '=') zoom(1.25); else if (k === '-') zoom(.8); else if (k === '0') App.verTudo(); else return;
      e.preventDefault();
    });
    vp.addEventListener('focusin', function (e) { var n = e.target.closest('.no'); if (n && n.matches(':focus-visible')) focar(n.id.slice(3), true); });
    vp.addEventListener('scroll', function () { vp.scrollLeft = vp.scrollTop = 0; });
    window.addEventListener('resize', function () { if (!document.getElementById('fluxo').hidden) App.reenquadrar(); });
  }
  return { montar: montar, atualizar: atualizar, tudo: tudo, depois: depois, principal: principal, focar: focar, inicio: inicio, zoom: zoom, marcar: marcar, cam: function () { return cam; }, volta: function (c) { mover(c.x, c.y, c.z); } };
})();
