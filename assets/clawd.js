// Clawd（Claude 吉祥物）：眼睛會眨、會看滑鼠；首頁頭像旁的吉祥物沿六角星芒走。
(function () {
  var css = document.createElement('style');
  css.textContent = '.clawd-eyes rect{transform-box:fill-box;transform-origin:center;animation:clawd-blink 5.2s linear infinite}' +
    '.clawd-eyes rect+rect{animation-delay:.04s}' +
    '@keyframes clawd-blink{0%,93%,97%,100%{transform:scaleY(1)}95%{transform:scaleY(.12)}}' +
    '.clawd-eyes{transition:transform .12s ease-out}' +
    '@media(prefers-reduced-motion:reduce){.clawd-eyes rect{animation:none}}';
  document.head.appendChild(css);

  // 眼睛看滑鼠
  var eyes = Array.prototype.slice.call(document.querySelectorAll('.clawd-eyes'));
  var pointer = null, frame = 0;
  function look() {
    frame = 0;
    eyes.forEach(function (g) {
      var dx = 0, dy = 0;
      if (pointer) {
        var r = g.ownerSVGElement.getBoundingClientRect();
        var x = pointer.x - (r.left + r.width / 2), y = pointer.y - (r.top + r.height / 2);
        var d = Math.hypot(x, y) || 1, k = Math.min(1, d / 120);
        dx = x / d * 0.55 * k; dy = y / d * 0.4 * k;
      }
      g.setAttribute('transform', 'translate(' + dx.toFixed(2) + ' ' + dy.toFixed(2) + ')');
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(look); }
  if (eyes.length) {
    window.addEventListener('pointermove', function (e) { pointer = {x: e.clientX, y: e.clientY}; schedule(); }, {passive: true});
    window.addEventListener('scroll', function () { if (pointer) schedule(); }, {passive: true});
    document.addEventListener('pointerleave', function () { pointer = null; schedule(); });
    window.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') { pointer = null; schedule(); } });
  }

  // 首頁：沿六角星芒走
  var art = document.querySelector('.art');
  var orbs = art ? Array.prototype.slice.call(art.querySelectorAll('.orb')) : [];
  if (!orbs.length) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PERIOD = 28000, pts = [], seg = [], total = 0, lastW = 0, line = null;
  function build() {
    var w = art.clientWidth, cs = getComputedStyle(art);
    function v(n, d) { return parseFloat(cs.getPropertyValue(n)) || d; }
    var R = v('--star-r', 135), sx = v('--star-sx', 2), sy = v('--star-sy', .72);
    var cx = w / 2, cy = v('--cy', 112);
    pts = []; seg = []; total = 0;
    for (var k = 0; k < 12; k++) {
      var a = (-90 + 30 * k) * Math.PI / 180, rad = k % 2 ? R / Math.sqrt(3) : R;
      pts.push([cx + Math.cos(a) * rad * sx, cy + Math.sin(a) * rad * sy]);
    }
    for (var i = 0; i < 12; i++) {
      var p = pts[i], q = pts[(i + 1) % 12], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      seg.push(L); total += L;
    }
    lastW = w;
    // 淡淡的虛線六角星，讓人看得出路線
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('') + 'Z';
    if (!line) {
      line = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      line.setAttribute('class', 'star-line'); line.setAttribute('aria-hidden', 'true');
      line.innerHTML = '<path fill="none" stroke="#dcdce2" stroke-width="1.2" stroke-dasharray="3 5" stroke-linejoin="round"/>';
      art.insertBefore(line, art.firstChild);
    }
    line.setAttribute('viewBox', '0 0 ' + w + ' ' + art.clientHeight);
    line.firstChild.setAttribute('d', d);
  }
  function at(t) {
    var d = t * total;
    for (var i = 0; i < 12; i++) {
      if (d <= seg[i]) {
        var p = pts[i], q = pts[(i + 1) % 12], f = d / seg[i];
        return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
      }
      d -= seg[i];
    }
    return pts[0];
  }
  function place(now) {
    if (art.clientWidth !== lastW) build();
    var base = (now % PERIOD) / PERIOD;
    orbs.forEach(function (o, i) {
      var p = at((base + i / orbs.length) % 1);
      o.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)';
    });
    if (!still) requestAnimationFrame(place);
  }
  build(); place(0);
  if (!still) requestAnimationFrame(place);
  window.addEventListener('resize', build, {passive: true});
})();
