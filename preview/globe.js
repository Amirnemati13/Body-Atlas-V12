(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const C = document.querySelector('#planet'),
    pad = document.querySelector('#earth'),
    ctx = C.getContext('2d');
  const N = C.width,
    T = Math.PI * 2,
    frame = ctx.createImageData(N, N),
    pix = frame.data;
  // Obliquity shown in an ecliptic-plane view. Only longitude changes.
  const axialTilt = (23.44 * Math.PI) / 180,
    ctAxis = Math.cos(axialTilt),
    stAxis = Math.sin(axialTilt);
  let theta = 0.46,
    texture = null,
    TW = 0,
    TH = 0,
    pending = false,
    grab = null;

  const dp = new Float32Array(N * N * 4),
    inside = new Uint8Array(N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x,
        nx = (2 * (x + 0.5)) / N - 1,
        ny = 1 - (2 * (y + 0.5)) / N,
        q = nx * nx + ny * ny;
      if (q > 1) continue;
      inside[i] = 1;
      const nz = Math.sqrt(1 - q);
      dp.set([nx, ny, nz, Math.max(0, -0.49 * nx + 0.54 * ny + 0.68 * nz)], i * 4);
    }
  window.readAtlasGlobeView = () => ({ longitude: theta, tilt: axialTilt });
  function paint() {
    pending = false;
    if (!texture) return;
    const ct = Math.cos(theta),
      st = Math.sin(theta);
    for (let i = 0; i < N * N; i++) {
      if (!inside[i]) continue;
      const j = i * 4,
        x = dp[j],
        y = dp[j + 1],
        z = dp[j + 2],
        l = dp[j + 3];
      const east = x * ctAxis - y * stAxis,
        v = x * stAxis + y * ctAxis;
      const long = Math.atan2(east * ct + z * st, z * ct - east * st);
      const u = Math.min(TW - 1, Math.floor((long / T + 0.5) * TW));
      const t = Math.min(
        TH - 1,
        Math.max(0, Math.floor((0.5 - Math.asin(Math.max(-1, Math.min(1, v))) / Math.PI) * TH)),
      );
      const k = (t * TW + u) * 4,
        land = texture[k] / 255;
      // Diffuse lighting only: no reflections or bright rim.
      const water = 13 + 10 * l;
      const white = 216 + 30 * l;
      pix[j] = pix[j + 1] = pix[j + 2] = water * (1 - land) + white * land;
      pix[j + 3] = 255;
    }
    ctx.putImageData(frame, 0, 0);
    window.dispatchEvent(
      new CustomEvent('atlas:globe-view', { detail: { longitude: theta, tilt: axialTilt } }),
    );
  }
  function queue() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(paint);
    }
  }
  function rotate(delta) {
    if (Math.abs(delta) < 1e-6) return;
    theta = (theta + delta) % T;
    queue();
  }
  window.stepAtlasIdleGlobe = (delta) => {
    if (!grab) rotate(delta);
  };
  let globeSettle = 0;
  window.aimAtlasGlobe = (longitude, animate = true) => {
    if (!Number.isFinite(longitude)) return;
    if (globeSettle) cancelAnimationFrame(globeSettle);
    globeSettle = 0;
    const origin = theta,
      delta = Math.atan2(Math.sin(longitude - origin), Math.cos(longitude - origin));
    if (!animate || reduce.matches || Math.abs(delta) < 0.015) {
      theta = longitude;
      queue();
      return;
    }
    const start = performance.now();
    const step = (ts) => {
      const t = Math.min(1, (ts - start) / 520);
      theta = origin + delta * (1 - (1 - t) ** 3);
      queue();
      globeSettle = t < 1 ? requestAnimationFrame(step) : 0;
    };
    globeSettle = requestAnimationFrame(step);
  };
  pad.addEventListener('pointerdown', (e) => {
    if (grab || e.button !== 0 || e.target.closest('.social-pin')) return;
    if (globeSettle) cancelAnimationFrame(globeSettle);
    globeSettle = 0;
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY };
    pad.setPointerCapture(e.pointerId);
  });
  pad.addEventListener('pointermove', (e) => {
    if (grab?.id !== e.pointerId) return;
    const d = pad.clientWidth;
    const alongEquator = (grab.x - e.clientX) * ctAxis + (grab.y - e.clientY) * stAxis;
    rotate((alongEquator * 2.8) / d);
    grab.x = e.clientX;
    grab.y = e.clientY;
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
    pad.addEventListener(n, (e) => {
      if (grab?.id === e.pointerId) grab = null;
    });
  pad.addEventListener('keydown', (e) => {
    const m = { ArrowLeft: 0.25, ArrowRight: -0.25 };
    if (m[e.key]) {
      e.preventDefault();
      rotate(m[e.key]);
    }
  });
  const map = new Image();
  map.onload = () => {
    const b = document.createElement('canvas');
    TW = b.width = map.naturalWidth;
    TH = b.height = map.naturalHeight;
    const c = b.getContext('2d');
    c.drawImage(map, 0, 0);
    texture = c.getImageData(0, 0, TW, TH).data;
    paint();
    pad.dataset.ready = 'true';
  };
  map.onerror = () => {
    const status = document.querySelector('#status');
    status.dataset.mapError = 'true';
    status.textContent =
      window.atlasLanguage?.current === 'en'
        ? 'The Earth map could not load.'
        : 'نقشهٔ زمین بارگیری نشد.';
  };
  map.src = './land.png';
})();
