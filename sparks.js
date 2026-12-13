function vocarioSparks(preview = document.documentElement) {
  const fullPage = preview === document.documentElement;
  const surface = fullPage ? document.body : preview;
  const listeners = new AbortController();
  const options = { signal:listeners.signal };
  function layer(zIndex) {
    const layer = document.createElement("canvas");
    layer.setAttribute("aria-hidden", "true");
    Object.assign(layer.style, {position:fullPage ? "fixed" : "absolute",inset:"0",width:"100%",height:"100%",pointerEvents:"none",zIndex});
    surface.append(layer);
    return layer;
  }
  surface.style.isolation = "isolate";
  const canvas = layer("-1");
  const foreground = layer("2147483646");
  const context = canvas.getContext("2d");
  const pen = foreground.getContext("2d");
  if (!context || !pen) { canvas.remove(); foreground.remove(); return; }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lifetime = 510;
  const radius = 92;
  const pointer = { x: 0, y: 0, active: false };
  let width = 1;
  let height = 1;
  let motes = [];
  let trail = [];
  let frameId = 0;
  let previousFrame = 0;
  let lastMove = 0;
  let touchBurst = null;

  function draw(now, step) {
    context.clearRect(0, 0, width, height);
    pen.clearRect(0, 0, width, height);
    trail = trail.filter(point => now - point.time < lifetime);
    for (let index = 1; index < trail.length; index++) {
      const start = trail[index - 1];
      const end = trail[index];
      if (end.start) continue;
      const opacity = (1 - (now - end.time) / lifetime) ** 2;
      pen.beginPath();
      pen.moveTo(start.x, start.y);
      pen.lineTo(end.x, end.y);
      pen.lineCap = 'round';
      pen.lineWidth = 1.4 + opacity * 2.2;
      pen.strokeStyle = `rgba(255, 165, 95, ${opacity * .72})`;
      pen.shadowColor = '#ff9342';
      pen.shadowBlur = 10;
      pen.stroke();
    }
    pen.shadowBlur = 0;
    if (touchBurst) {
      const age = Math.max(0, (now - touchBurst.time) / lifetime);
      if (age >= 1) {
        touchBurst = null;
      } else {
        // Draw above the card so a tap is visible even over opaque panels.
        pen.fillStyle = `rgba(255, 164, 80, ${.95 * (1 - age)})`;
        for (let i = 0; i < 12; i++) {
          const angle = i * Math.PI / 6 + age * .8;
          const distance = 16 + (i % 2 ? 56 : 36) * (1 - (1 - age) ** 2);
          const x = touchBurst.x + Math.cos(angle) * distance;
          const y = touchBurst.y + Math.sin(angle) * distance;
          pen.fillRect(x - 3, y - 1, 6, 2);
          pen.fillRect(x - 1, y - 3, 2, 6);
        }
      }
    }

    let settling = false;
    for (const mote of motes) {
      const dx = mote.x - pointer.x;
      const dy = mote.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      const influence = pointer.active ? Math.max(0, 1 - distance / radius) : 0;
      const heading = Math.atan2(dy, dx);
      mote.vx = (mote.vx + ((mote.homeX - mote.x) * .035 + (Math.cos(heading) * .45 - Math.sin(heading)) * influence * 1.9) * step) * .84 ** step;
      mote.vy = (mote.vy + ((mote.homeY - mote.y) * .035 + (Math.sin(heading) * .45 + Math.cos(heading)) * influence * 1.9) * step) * .84 ** step;
      mote.x += mote.vx * step;
      mote.y += mote.vy * step;
      settling ||= Math.abs(mote.x - mote.homeX) + Math.abs(mote.y - mote.homeY) > .18;
      context.beginPath();
      context.arc(mote.x, mote.y, mote.size + influence * 1.4, 0, Math.PI * 2);
      context.fillStyle = `rgba(255, 169, 102, ${mote.alpha + influence * .56})`;
      context.fill();
    }
    return settling;
  }

  function animate(now) {
    const step = previousFrame ? Math.min((now - previousFrame) / 16.67, 2) : 1;
    previousFrame = now;
    const settling = draw(now, step);
    if (now - lastMove > 650) pointer.active = false;
    frameId = pointer.active || touchBurst || trail.length || settling ? requestAnimationFrame(animate) : 0;
    if (!frameId) previousFrame = 0;
  }

  function resize() {
    width = Math.max(preview.clientWidth, 1);
    height = Math.max(fullPage ? window.innerHeight : preview.clientHeight, 1);
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    foreground.width = canvas.width;
    foreground.height = canvas.height;
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    const count = Math.max(35, Math.min(145, Math.round(width * height / 2950)));
    let seed = 2879;
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    motes = Array.from({ length: count }, () => {
      const x = random() * width;
      const y = random() * height;
      return { x, y, homeX: x, homeY: y, vx: 0, vy: 0, size: .7 + random() * 1.25, alpha: .2 + random() * .31 };
    });
    draw(performance.now(), 0);
  }

  function track(event, newTouch = false) {
    if (reducedMotion.matches) return;
    const bounds = fullPage ? {left:0, top:0} : preview.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top + (fullPage ? 0 : preview.scrollTop);
    const now = performance.now();
    if (newTouch) {
      pointer.active = false;
      touchBurst = { x, y, time: now };
    }
    if (!pointer.active) trail.push({ x, y, time: now, start: true });
    if (pointer.active && Math.hypot(x - pointer.x, y - pointer.y) > 1) {
      if (!trail.length) trail.push({ x: pointer.x, y: pointer.y, time: now, start: true });
      trail.push({ x, y, time: now });
    }
    lastMove = now;
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
    if (!frameId) frameId = requestAnimationFrame(animate);
  }
  preview.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch') track(event);
  }, options);
  preview.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'touch') pointer.active = false;
  }, options);
  // Passive touch events continue during native scrolling, even after pointercancel.
  const touchOptions = { ...options, passive:true, capture:true };
  preview.addEventListener('touchstart', event => {
    if (event.touches.length === 1) track(event.touches[0], true);
  }, touchOptions);
  preview.addEventListener('touchmove', event => {
    if (event.touches.length === 1) track(event.touches[0]);
  }, touchOptions);
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    previousFrame = 0;
    pointer.active = false;
    touchBurst = null;
    trail = [];
    resize();
  }, options);
  const observer = fullPage ? null : new ResizeObserver(resize);
  observer?.observe(surface);
  window.addEventListener('resize', resize, options);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    cancelAnimationFrame(frameId);
    frameId = previousFrame = 0;
    pointer.active = false;
    touchBurst = null;
    trail = [];
    resize();
  }, options);
  resize();
  return () => {
    listeners.abort(); observer?.disconnect(); cancelAnimationFrame(frameId);
    canvas.remove(); foreground.remove();
  };
}
if (document.currentScript?.hasAttribute("data-vocario-field")) vocarioSparks();
