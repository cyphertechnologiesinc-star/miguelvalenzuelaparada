// Los bloques .log y .esquema se reproducen como un video: cada línea entra sola, los comandos se tipean,
// antes de cada respuesta del bot aparece "escribiendo", y al terminar vuelve a empezar. Sin JS o con
// movimiento reducido, el contenido queda completo y estático.
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  var PAUSA = { cmd: 500, yo: 900, eq: 900, bot: 700, ok: 650, pz: 900, fin: 0, li: 700, pie: 0 };
  function filas(b) { return b.querySelectorAll(":scope > p, :scope > ul > li, :scope > .pie"); }
  function tipo(e) { for (var k in PAUSA) if (e.classList.contains(k) || e.tagName.toLowerCase() === k) return k; return "ok"; }
  function tipear(e, fin) {
    var t = e.dataset.t || (e.dataset.t = e.textContent), i = 0;
    e.textContent = ""; e.classList.add("ver");
    (function k() { if (i < t.length) { e.textContent = t.slice(0, ++i); e.t = setTimeout(k, 28); } else fin(); })();
  }
  function reproducir(b) {
    var f = filas(b), i = 0;
    f.forEach(function (e) { e.classList.remove("ver"); if (e.dataset.t) e.textContent = e.dataset.t; });
    b.classList.remove("esc");
    function paso() {
      if (i >= f.length) { b.t = setTimeout(function () { reproducir(b); }, 4500); return; }
      var e = f[i++], k = tipo(e);
      if (k === "cmd") return tipear(e, function () { b.t = setTimeout(paso, PAUSA.cmd); });
      var espera = k === "bot" ? 1400 : 350;
      if (k === "bot") b.classList.add("esc");
      b.t = setTimeout(function () { b.classList.remove("esc"); e.classList.add("ver"); b.t = setTimeout(paso, PAUSA[k]); }, espera);
    }
    paso();
  }
  function parar(b) { clearTimeout(b.t); filas(b).forEach(function (e) { clearTimeout(e.t); }); }
  var vigia = new IntersectionObserver(function (es) {
    es.forEach(function (x) { parar(x.target); if (x.isIntersecting) reproducir(x.target); });
  }, { threshold: 0.3 });
  document.querySelectorAll(".log, .esquema").forEach(function (b) { b.classList.add("vivo"); vigia.observe(b); });
})();
