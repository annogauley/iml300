/* ===========================================================
   IML300 portfolio – script.js
   1) scales the mockup to the window
   2) hover / click on the patch silhouettes (not their boxes)
   Each patch opens its page in /projects (see project.js for the showcase)
   =========================================================== */

$(function () {
  var STAGE_W = 4500, STAGE_H = 12580;
  var $wrap = $('#stage-wrap'), $stage = $('#stage');
  var scale = 1;

  /* ---------- 1) fit the mockup to the window ---------- */
  var $intro = $('#intro');
  function fit() {
    scale = $wrap.width() / STAGE_W;
    // on phones the intro sits above the title (in the page flow), so push the stage down by its height
    var pad = ($intro.css('position') === 'relative') ? $intro.outerHeight(true) : 0;
    $stage.css({ transform: 'scale(' + scale + ')', top: pad });
    $wrap.css('height', STAGE_H * scale + pad);
  }
  fit();
  $(window).on('resize load', fit);

  /* ---------- 2) patch hit-testing ---------- */
  var patches = [];
  $('.patch').each(function () {
    var $p = $(this), slug = $p.data('slug'), hex = HITMASKS[slug] || '';
    var mask = [];
    for (var i = 0; i < hex.length; i++) {
      var n = parseInt(hex.charAt(i), 16);
      mask.push((n >> 3) & 1, (n >> 2) & 1, (n >> 1) & 1, n & 1);
    }
    patches.push({
      $el: $p, slug: slug, mask: mask,
      x: +$p.data('x'), y: +$p.data('y'), w: +$p.data('w'), h: +$p.data('h'),
      rot: (+$p.data('rot')) * Math.PI / 180
    });
  });

  function isInside(p, sx, sy) {
    var dx = sx - p.x, dy = sy - p.y, c = Math.cos(p.rot), s = Math.sin(p.rot);
    var u = dx * c + dy * s, v = -dx * s + dy * c;          // point in the patch's own space
    if (u < 0 || v < 0 || u >= p.w || v >= p.h) return false;
    var i = Math.floor(u / p.w * HIT_N), j = Math.floor(v / p.h * HIT_N);
    return p.mask[j * HIT_N + i] === 1;
  }

  var current = null, lastX = -1, lastY = -1;

  function patchAt(clientX, clientY) {
    var r = $stage[0].getBoundingClientRect();
    var sx = (clientX - r.left) / scale, sy = (clientY - r.top) / scale;
    if (current && isInside(current, sx, sy)) return current;   // keep the front one stable
    for (var k = patches.length - 1; k >= 0; k--) {
      if (isInside(patches[k], sx, sy)) return patches[k];
    }
    return null;
  }

  function setHover(p) {
    if (p === current) return;
    if (current) current.$el.removeClass('is-hover');
    current = p;
    if (current) current.$el.addClass('is-hover');
    $wrap.css('cursor', current ? 'pointer' : 'default');
  }

  $wrap.on('mousemove', function (e) {
    lastX = e.clientX; lastY = e.clientY;
    setHover(patchAt(lastX, lastY));
  });
  $wrap.on('mouseleave', function () { lastX = -1; setHover(null); });
  $(window).on('scroll', function () { if (lastX >= 0) setHover(patchAt(lastX, lastY)); });

  /* click a patch -> its project page (keyboard: Tab to a patch, press Enter) */
  $wrap.on('click', function (e) {
    var p = patchAt(e.clientX, e.clientY);
    if (p) window.location.href = 'projects/' + p.slug + '.html';
  });

});
