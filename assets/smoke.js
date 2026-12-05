(() => {
  if (document.getElementById('smoke')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const grain = document.createElement('div');
  grain.className = 'grain';
  grain.setAttribute('aria-hidden', 'true');
  document.body.appendChild(grain);

  const canvas = document.createElement('canvas');
  canvas.id = 'smoke';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(canvas, document.body.firstChild);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const sprite = document.createElement('canvas');
  sprite.width = 256;
  sprite.height = 256;
  const sctx = sprite.getContext('2d');
  if (!sctx) return;
  sctx.filter = 'blur(26px)';
  const gradient = sctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(255,255,255,.9)');
  gradient.addColorStop(0.35, 'rgba(240,240,240,.5)');
  gradient.addColorStop(1, 'rgba(230,230,230,0)');
  sctx.fillStyle = gradient;
  sctx.fillRect(0, 0, 256, 256);

  let width = 0;
  let height = 0;
  let scale = 1;
  const particles = [];
  const count = window.innerWidth < 700 ? 24 : 44;

  const rand = (min, max) => min + Math.random() * (max - min);

  function spawn(p, initial) {
    p.x = rand(-0.15, 1.15) * width;
    p.y = initial ? rand(-0.1, 1.05) * height : height + rand(40, 220);
    p.r = rand(80, 280) * scale;
    p.alpha = rand(0.07, 0.22);
    p.vx = rand(-0.16, 0.16) * scale;
    p.vy = rand(-0.5, -0.13) * scale;
    p.phase = rand(0, Math.PI * 2);
    p.rot = rand(0, Math.PI * 2);
    p.vrot = rand(-0.0016, 0.0016);
    p.life = rand(0.35, 1);
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    scale = Math.min(1.4, Math.max(0.7, w / 1200));
    width = Math.floor(w * 0.75);
    height = Math.floor(h * 0.75);
    canvas.width = width;
    canvas.height = height;
    particles.length = 0;
    for (let i = 0; i < count; i += 1) {
      const p = {};
      spawn(p, true);
      particles.push(p);
    }
    if (reduce) draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'screen';
    for (const p of particles) {
      const fade = Math.min(1, Math.max(0, (p.y + p.r) / (height * 0.8)));
      ctx.save();
      ctx.globalAlpha = p.alpha * fade * p.life;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(sprite, -p.r / 2, -p.r / 2, p.r, p.r);
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function step() {
    for (const p of particles) {
      const n = Math.sin((p.y + p.phase) * 0.008) + Math.cos((p.x - p.phase) * 0.005);
      p.x += p.vx + n * 0.16 * scale;
      p.y += p.vy;
      p.rot += p.vrot;
      p.r += 0.08 * scale;
      p.life -= 0.0007;
      if (p.y < -p.r * 0.9 || p.life <= 0) spawn(p, false);
    }
    draw();
  }

  let raf = 0;
  let last = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < 33) return;
    last = now;
    step();
  }

  resize();
  let timer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(resize, 180);
  }, { passive: true });

  if (reduce) {
    draw();
  } else {
    raf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(loop);
    });
  }
})();

