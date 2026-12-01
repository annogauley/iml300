/* Why 3rd spaces matter: gentle scroll reveals, growing bars, and number count-ups. No libraries needed. */
document.documentElement.classList.add('js');
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');

  function fmt(n) { return n.toLocaleString('en-US'); }

  function countUp(el) {
    var to = +el.getAttribute('data-count'), t0 = null, dur = 1100;
    if (reduce) { el.textContent = fmt(to); return; }
    function frame(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(to * e));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function show(el) {
    el.classList.add('in');
    [].forEach.call(el.querySelectorAll('[data-count]'), countUp);
    if (el.hasAttribute('data-count')) countUp(el);
  }

  if (reduce || !('IntersectionObserver' in window)) {
    [].forEach.call(items, show);
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  [].forEach.call(items, function (el) { io.observe(el); });
})();