// 共用小 bot：眼睛跟著滑鼠（手機放開手指就回正）。只給沒有自帶這段程式的頁面用。
(function () {
  var characters = Array.prototype.slice.call(document.querySelectorAll('.crit'));
  if (!characters.length) return;
  var pointer = null, frame = 0;
  function update() {
    frame = 0;
    var offsets = characters.map(function (c) {
      if (!pointer) return [0, 0];
      var r = c.getBoundingClientRect();
      var dx = pointer.x - (r.left + r.width / 2), dy = pointer.y - (r.top + r.height / 2);
      var d = Math.hypot(dx, dy);
      var max = c.classList.contains('c-orb') ? 11 : c.classList.contains('mini') ? 2.5 : 3;
      var radius = Math.min(max, d * .08);
      return d ? [dx / d * radius, dy / d * radius] : [0, 0];
    });
    document.body.classList.toggle('is-resting', !pointer);
    characters.forEach(function (c, i) {
      c.style.setProperty('--ex', offsets[i][0].toFixed(2) + 'px');
      c.style.setProperty('--ey', offsets[i][1].toFixed(2) + 'px');
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  function reset() { pointer = null; schedule(); }
  window.addEventListener('pointermove', function (e) { pointer = {x: e.clientX, y: e.clientY}; schedule(); }, {passive: true});
  window.addEventListener('scroll', function () { if (pointer) schedule(); }, {passive: true});
  window.addEventListener('resize', function () { if (pointer) schedule(); }, {passive: true});
  document.addEventListener('pointerleave', reset);
  document.addEventListener('mouseleave', reset);
  window.addEventListener('blur', reset);
  ['pointerup', 'pointercancel'].forEach(function (t) {
    window.addEventListener(t, function (e) { if (e.pointerType === 'touch') reset(); });
  });
})();
