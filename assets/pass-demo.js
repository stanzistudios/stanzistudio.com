/* The Pass, shown working. Without JS (or with reduced motion) the figure stays on its
   poster: the inquiry answered, the quote approved, the event booked. With JS it plays
   the same story in five beats, pauses off screen, and has a Pause button. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var figs = document.querySelectorAll('[data-pass-demo]');
  if (!figs.length || reduce || !('IntersectionObserver' in window)) return;

  figs.forEach(function (fig) {
    var words = [];
    var reply = fig.querySelector('[data-stream]');
    if (reply) {
      var parts = reply.textContent.trim().split(/\s+/);
      reply.textContent = '';
      parts.forEach(function (w, i) {
        var s = document.createElement('span');
        s.className = 'pd__w';
        s.textContent = w + (i < parts.length - 1 ? ' ' : '');
        reply.appendChild(s);
        words.push(s);
      });
    }

    var STATES = ['s-arrive', 's-writing', 's-reply', 's-replied', 's-quote', 's-press', 's-approved', 's-booked', 's-reset'];
    var beats = [
      [350, function () { add('s-arrive'); }],
      [1900, function () { add('s-writing'); }],
      [1300, function () { add('s-reply'); stream(); }],
      [2300, function () { add('s-replied'); }],
      [1300, function () { add('s-quote'); }],
      [1900, function () { add('s-press'); }],
      [260, function () { add('s-approved'); }],
      [1500, function () { add('s-booked'); }],
      [3600, function () { add('s-reset'); }],
      [600, function () { clear(); }]
    ];
    var step = 0, timer = null, wordTimer = null, visible = false, paused = false;

    function add(c) { fig.classList.add(c); }
    function clear() {
      STATES.forEach(function (c) { fig.classList.remove(c); });
      words.forEach(function (w) { w.classList.remove('on'); });
    }
    function stream() {
      var i = 0;
      clearInterval(wordTimer);
      wordTimer = setInterval(function () {
        if (i >= words.length) { clearInterval(wordTimer); return; }
        words[i++].classList.add('on');
      }, 2000 / Math.max(words.length, 1));
    }
    function tick() {
      var b = beats[step];
      timer = setTimeout(function () {
        b[1]();
        step = (step + 1) % beats.length;
        tick();
      }, b[0]);
    }
    var started = false;
    function play() {
      if (timer || paused || !visible) return;
      if (!started) {
        // First view: switch to the animated states without a visible change (the poster
        // is the finished story), hold it, then reset and play the loop from the top.
        started = true;
        STATES.slice(0, -1).forEach(add);
        words.forEach(function (w) { w.classList.add('on'); });
        fig.classList.add('is-playing');
        step = beats.length - 2;
      }
      tick();
    }
    function stop() { clearTimeout(timer); timer = null; }

    var btn = fig.parentNode.querySelector('.pd__pause');
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        paused = !paused;
        btn.setAttribute('aria-pressed', String(paused));
        btn.textContent = paused ? 'Play' : 'Pause';
        if (paused) { stop(); clearInterval(wordTimer); } else { play(); }
      });
    }

    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        visible = e.isIntersecting;
        if (visible) play(); else stop();
      });
    }, { threshold: 0.35 }).observe(fig);
  });
})();
