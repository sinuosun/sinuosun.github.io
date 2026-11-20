/* Conceptual motion studies, drawn locally and paused outside the viewport. */
(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const studies = [...document.querySelectorAll('[data-study]')].map(canvas => ({
    canvas, context: canvas.getContext('2d'), visible: false
  }));
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    entries.forEach(entry => {
      studies.find(study => study.canvas === entry.target).visible = entry.isIntersecting;
    });
    schedule();
  });
  let frame = 0;
  let phase = 0;
  let previous = 0;
  let lastPaint = 0;

  function curveY(kind, x, line) {
    if (kind === 'study') {
      const envelope = Math.exp(-Math.pow((x - 300) / 150, 2));
      return 65 + line * 8 + Math.sin(x / 55 - phase + line / 9) * 56 * envelope;
    }
    if (kind === 'experiment') {
      const envelope = Math.exp(-Math.pow((x - 300) / 105, 2));
      return 85 + line * 6 + Math.sin(x / 24 - phase * 1.8) * 52 * envelope;
    }
    const spread = (line - 14.5) * 7;
    return 180 + spread * (x < 300 ? 1 : 1 - (x - 300) / 175);
  }

  function draw(study) {
    const {canvas, context: ctx} = study;
    if (!ctx) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    }
    ctx.setTransform(scale * width / 600, 0, 0, scale * height / 360, 0, 0);
    ctx.clearRect(0, 0, 600, 360);
    ctx.lineWidth = .8;
    const kind = canvas.dataset.study;
    for (let line = 0; line < 30; line++) {
      ctx.strokeStyle = `rgba(54,65,126,${.12 + .3 * Math.sin(Math.PI * line / 30)})`;
      ctx.beginPath();
      for (let x = 30; x <= 570; x += 3) {
        const y = curveY(kind, x, line);
        if (x === 30) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#ac654d';
    for (let point = 0; point < 6; point++) {
      const x = 35 + ((phase * 35 + point * 89) % 530);
      const y = curveY(kind, x, 4 + point * 4);
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (kind === 'attention') {
      ctx.strokeStyle = '#303eb850';ctx.beginPath();ctx.ellipse(300,180,23,125,0,0,Math.PI*2);ctx.stroke();
    }
  }
  function tick(time) {
    frame = 0;
    if (document.hidden) return;
    const paused = preference.matches || document.documentElement.classList.contains('motion-paused');
    if (!paused) phase += Math.min((time - previous) / 1000 || 0, .05) * .55;
    previous = time;
    if (paused || time - lastPaint >= 1000 / 30) {
      studies.filter(study => study.visible).forEach(draw);
      lastPaint = time;
    }
    if (!paused && studies.some(study => study.visible)) frame = requestAnimationFrame(tick);
  }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
  }

  studies.forEach(study => {
    draw(study);
    if (observer) observer.observe(study.canvas);
  });
  new MutationObserver(schedule).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class']
  });
  preference.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      previous = performance.now();
      schedule();
    }
  });
  window.addEventListener('resize', () => {
    studies.forEach(draw);
    schedule();
  });
})();
