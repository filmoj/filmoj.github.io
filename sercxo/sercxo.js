/* Serĉilo por la statika filmoj.net: anstataŭas la serĉon de WordPress.
   Ĝi legas /sercxo/indekso.json (titoloj kaj tekstoj de la artikoloj) kaj serĉas en la retumilo.
   Serĉvorto kun ĉapelita litero aŭ x-sistemo («ŝipo», «sxipo») serĉas precize: ŝ ne trovas s.
   Serĉvorto sen ili («sipo») serĉas malstrikte: s trovas ankaŭ ŝ. Aliaj supersignoj (é, ó) ne gravas. */
(function () {
  var HAT = { 'ĉ': 'c', 'ĝ': 'g', 'ĥ': 'h', 'ĵ': 'j', 'ŝ': 's', 'ŭ': 'u' };
  // Normigas tekston literon post litero kaj memoras, de kiu originala loko venas ĉiu litero,
  // por ke la eltiraĵo montru la ĝustan lokon. strict: ĉ → cx; alie ĉ → c kaj cx → c.
  function norm(s, strict) {
    s = (s || '').toLowerCase();
    var out = '', map = [];
    for (var i = 0; i < s.length; i++) {
      var c = s[i], r;
      if (HAT[c]) r = strict ? HAT[c] + 'x' : HAT[c];
      else if (!strict && c === 'x' && /[cghjsu]/.test(s[i - 1] || '')) r = '';
      else r = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      for (var k = 0; k < r.length; k++) { out += r[k]; map.push(i); }
    }
    return { s: out, map: map };
  }
  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function bindForm() {
    var form = document.getElementById('searchForm');
    if (!form) return;
    form.setAttribute('action', '/sercxo/');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = (document.getElementById('s') || {}).value || '';
      window.location.href = '/sercxo/?s=' + encodeURIComponent(q);
    });
  }
  function run() {
    var list = document.getElementById('sercxo-rezultoj');
    if (!list) return;
    var status = document.getElementById('sercxo-stato');
    var q = new URLSearchParams(window.location.search).get('s') || '';
    var box = document.getElementById('s');
    if (box) box.value = q;
    var strict = /[ĉĝĥĵŝŭ]|[cghjsu]x/i.test(q);
    var words = norm(q, strict).s.split(/\s+/).filter(function (w) { return w.length > 1; });
    if (!words.length) { status.textContent = 'Tajpu serĉvorton en la kampon supre.'; return; }
    fetch('/sercxo/indekso.json').then(function (r) { return r.json(); }).then(function (docs) {
      var hits = [];
      docs.forEach(function (d) {
        var t = norm(d.t, strict).s, xn = norm(d.x, strict), x = xn.s, score = 0;
        for (var i = 0; i < words.length; i++) {
          var inT = t.indexOf(words[i]) >= 0, inX = x.indexOf(words[i]) >= 0;
          if (!inT && !inX) return;
          score += (inT ? 10 : 0) + (inX ? 1 : 0);
        }
        var hit = x.indexOf(words[0]), at = hit >= 0 ? xn.map[hit] : 0;
        var snip = d.x.substr(Math.max(0, at - 80), 220);
        hits.push({ d: d, s: score, snip: (at > 80 ? '… ' : '') + snip + ' …' });
      });
      hits.sort(function (a, b) { return b.s - a.s; });
      status.textContent = hits.length ? 'Trovitaj: ' + hits.length + ' (serĉvorto: «' + q + '»)' : 'Nenio trovita por «' + q + '».';
      list.innerHTML = hits.map(function (h) {
        return '<li><h3><a href="' + esc(h.d.u) + '">' + esc(h.d.t) + '</a></h3><p>' + esc(h.snip) + '</p></li>';
      }).join('');
    }).catch(function () { status.textContent = 'La serĉilo ne povis ŝargi sian indekson.'; });
  }
  document.addEventListener('DOMContentLoaded', function () { bindForm(); run(); });
})();
