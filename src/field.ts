// Sample the same grid on three surfaces, keeping point identities during a morph.
function surface(form: number, u: number, v: number) {
  const { sin, cos, PI } = Math;
  if (form === 1) {
    const x = u / PI - 1, y = v / PI - 1;
    return [.97 * x, .28 * y + .23 * sin(4 * x - y * 2) + .09 * sin(7 * x + y), y * .46];
  }
  if (form === 2) {
    const r = .72 + .028 * sin(7 * u + v * 6);
    return [r * cos(u) * sin(v / 2), r * cos(v / 2), r * sin(u) * sin(v / 2)];
  }
  const a = v + 3 * u;
  const r = .66 + (.28 + .07 * sin(3 * u + .6)) * cos(a);
  return [r * cos(u), r * sin(u) * .68 + .105 * sin(2 * u + .7) + .22 * sin(a),
    .45 * sin(u) - .17 * cos(2 * u) - .26 * sin(a)];
}

export function initField() {
  const canvas = document.querySelector<HTMLCanvasElement>("#mote-field");
  const ctx = canvas?.getContext("2d");
  const controls = document.querySelector<HTMLElement>(".field-controls");
  if (!canvas || !ctx || !controls) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pause = controls.querySelector<HTMLButtonElement>("[data-pause]")!;
  const buttons = controls.querySelectorAll<HTMLButtonElement>("[data-form]");
  const mobile = innerWidth < 800;
  const cols = mobile ? 300 : 460, rows = mobile ? 92 : 140;
  const count = cols * rows;
  const tau = Math.PI * 2;
  let seed = 42;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function generate(form: number) {
    const xyz = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = (i % cols) / cols, v = Math.floor(i / cols) / rows;
      xyz.set(surface(form, u * tau, v * tau), i * 3);
    }
    return xyz;
  }
  const clouds = [generate(0)];
  const dust = new Float32Array(count * 3);
  for (let i = 0; i < dust.length; i += 3) {
    const spread = .004 + .36 * random() ** 12;
    dust[i] = (random() - .5) * spread;
    dust[i+1] = (random() - .5) * spread;
    dust[i+2] = random();
  }
  const palette = ["#530011cf","#900014e0","#cf0015ef","#f81219f5","#ff381fff","#ff7356ff"];
  const bins = palette.map(() => new Float32Array(count * 3));
  const sizes = new Uint32Array(bins.length);
  const start = clouds[0].slice();
  let form = 0, blend = 1, time = 0, visible = false, paused = reduced.matches;
  let targetX = 0, targetY = 0, rx = 0, ry = 0, last = 0, frame = 0;
  // 0 at the top of the page, 1 once the hero has scrolled away: the cloud
  // contracts toward its centre, handing off to the kernel core below.
  let collapse = 0, scrollFrame = 0;
  const hero = canvas.closest<HTMLElement>(".hero");

  function draw() {
    const w = canvas!.width, h = canvas!.height;
    const c = collapse * collapse * (3 - 2 * collapse);
    const scale = Math.min(w * .445, h * .46) * (1 - .62 * c);
    const spread = 1 - c;
    const ax = .11 * Math.sin(time * .55) + ry, ay = .19 * Math.sin(time * .42) + rx;
    const sx = Math.sin(ax), cx = Math.cos(ax), sy = Math.sin(ay), cy = Math.cos(ay);
    const to = clouds[form], k = blend * blend * (3 - 2 * blend);
    sizes.fill(0);
    for (let i = 0; i < to.length; i += 3) {
      const x = start[i] + (to[i] - start[i]) * k + dust[i] * spread;
      const y = start[i+1] + (to[i+1] - start[i+1]) * k + dust[i+1] * spread;
      const z = start[i+2] + (to[i+2] - start[i+2]) * k;
      const xx = x * cy - z * sy, zz = z * cy + x * sy;
      const yy = y * cx - zz * sx, depth = zz * cx + y * sx;
      const tone = Math.min(5, Math.max(0, Math.floor(2 + 3.2 * depth - 1.8 * yy + .7 * dust[i+2] + xx)));
      const bin = bins[tone], j = sizes[tone];
      bin[j] = w / 2 + scale * (.92 * xx + .39 * yy);
      bin[j+1] = h * .505 + scale * (-.39 * xx + .92 * yy);
      bin[j+2] = scale * (mobile ? .0058 : .0046) * (.64 + .72 * dust[i+2] + .35 * depth);
      sizes[tone] += 3;
    }
    ctx!.clearRect(0, 0, w, h);
    bins.forEach((bin, n) => {
      ctx!.fillStyle = palette[n];
      for (let i = 0; i < sizes[n]; i += 3) ctx!.fillRect(bin[i], bin[i+1], bin[i+2], bin[i+2]);
    });
  }
  function tick(now: number) {
    frame = 0;
    if (!visible || document.hidden || (paused && blend === 1)) return;
    if (now - last >= 1000 / 30) {
      const delta = Math.min(60, now - last) / 1000;
      last = now;
      if (!paused) time += delta;
      blend = Math.min(1, blend + delta * 1.25);
      rx += (targetX - rx) * .1;
      ry += (targetY - ry) * .1;
      draw();
    }
    schedule();
  }
  function schedule() {
    if (!frame && visible && !document.hidden && (!paused || blend < 1)) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(canvas);
  document.addEventListener("visibilitychange", schedule);
  function onScroll() {
    scrollFrame = 0;
    const span = (hero?.offsetHeight || innerHeight) * .85;
    const next = Math.min(1, Math.max(0, scrollY / span));
    if (Math.abs(next - collapse) < .002) return;
    collapse = next;
    canvas!.style.opacity = String(1 - .75 * collapse);
    canvas!.style.transform = `translateY(${(collapse * 90).toFixed(1)}px)`;
    if (visible && !frame) draw();
  }
  addEventListener("scroll", () => {
    if (!scrollFrame && !reduced.matches) scrollFrame = requestAnimationFrame(onScroll);
  }, { passive: true });
  canvas.addEventListener("pointermove", e => {
    if (e.pointerType === "touch" || paused) return;
    targetX = (e.offsetX / canvas.clientWidth - .5) * .68;
    targetY = (e.offsetY / canvas.clientHeight - .5) * .68;
  });
  canvas.addEventListener("pointerleave", () => { targetX = targetY = 0; });
  buttons.forEach((button, index) => button.addEventListener("click", () => {
    if (form === index) return;
    const k = blend * blend * (3 - 2 * blend);
    for (let i = 0; i < start.length; i++) start[i] += (clouds[form][i] - start[i]) * k;
    clouds[index] ??= generate(index);
    form = index;
    blend = paused || reduced.matches ? 1 : 0;
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(index === i)));
    draw();
    schedule();
  }));
  function setPaused(value: boolean) {
    paused = value;
    if (paused && blend < 1) { blend = 1; draw(); }
    pause.setAttribute("aria-label", paused ? "播放动画" : "暂停动画");
    pause.querySelector("path")!.setAttribute("d", paused ? "M8 6l9 6-9 6z" : "M9 6v12m6-12v12");
    schedule();
  }
  pause.addEventListener("click", () => setPaused(!paused));
  reduced.addEventListener("change", () => setPaused(reduced.matches));
  setPaused(paused);
  controls.hidden = false;
}
