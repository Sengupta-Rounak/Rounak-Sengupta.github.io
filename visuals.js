'use strict';

(() => {
  const terrainCanvas = byId('terrain');
  const planeCanvas = byId('cursor-plane');
  const terrain = terrainCanvas.getContext('2d');
  const plane = planeCanvas.getContext('2d');
  if (!terrain || !plane) return;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  const mix = (a, b, ratio) => a.map((channel, i) => Math.round(channel + (b[i] - channel) * ratio));
  const rgb = color => 'rgb(' + color.join(',') + ')';
  const tau = 2 * Math.PI;
  let dark = root.dataset.theme === 'dark';
  let paused = reducedMotion.matches;
  let heroVisible = true;
  let phase = .65;
  let width = 1, height = 1, plotWidth = 1, plotHeight = 1;
  let unit = 45, originX = 0, originY = 0;
  let samples = [];
  let frame = 0, lastDraw = 0, lastTerrain = 0;
  let planeDirty = true, terrainDirty = true;
  const pointer = { x:0, y:0, active:false, label:true };

  function fit(canvas, ctx, w, h) {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  // Jittered strata give even coverage without making the network look like a tile.
  function preparePoints() {
    let seed = 27;
    function random() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; }
    const spacing = width < 700 ? 59 : 79;
    samples = [];
    for (let row = -1; row <= Math.ceil(height / spacing); row++) {
      for (let col = -1; col <= Math.ceil(width / spacing); col++) {
        samples.push({
          x:(col + .18 + random() * .76) * spacing,
          y:(row + .12 + random() * .81) * spacing,
          shift:random() * tau
        });
      }
    }
  }
  function resize() {
    const box = terrainCanvas.getBoundingClientRect();
    const viewport = planeCanvas.getBoundingClientRect();
    width = viewport.width; height = viewport.height;
    plotWidth = box.width; plotHeight = box.height;
    fit(terrainCanvas, terrain, plotWidth, plotHeight);
    fit(planeCanvas, plane, width, height);
    unit = width < 700 ? 38 : 52;
    originX = Math.round(width * (width < 700 ? .63 : .705));
    originY = Math.round(height * (width < 700 ? .70 : .50));
    preparePoints();
    terrainDirty = planeDirty = true;
    schedule();
  }

  function heightAt(x, y, t) { return Math.sin(x + t) * Math.cos(y) + .5 * Math.sin(2 * y - t); }
  function plotPoint(x, y, t) {
    const depth = (y + 3.3) / 6.6;
    const elevation = heightAt(x, y, t);
    return [
      plotWidth * (.55 + x / 9.6 * (.70 + depth * .72) + (.5 - depth) * .18),
      plotHeight * (.43 + depth * .55 + .012 * x - elevation * (.085 + depth * .063))
    ];
  }
  function strokePath(ctx, points) {
    ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  }
  function drawTerrain() {
    terrain.clearRect(0, 0, plotWidth, plotHeight);
    if (!plotWidth || !plotHeight) return;
    const rows = plotWidth < 600 ? 27 : 36;
    const cols = plotWidth < 600 ? 49 : 67;
    const mesh = [];
    for (let row = 0; row <= rows; row++) {
      const y = -3.3 + 6.6 * row / rows;
      const strip = [];
      for (let col = 0; col <= cols; col++) strip.push(plotPoint(-4.8 + 9.6 * col / cols, y, phase));
      mesh.push(strip);
    }
    const back = dark ? [105,51,147] : [217,137,147];
    const middle = dark ? [64,41,118] : [157,85,150];
    const front = dark ? [28,28,77] : [75,52,119];
    const lineBack = dark ? [255,192,238] : [104,54,101];
    const lineFront = dark ? [106,239,222] : [249,195,184];
    // Paint from back to front so ridges hide the grid on the other side.
    for (let row = 0; row < rows; row++) {
      const d = row / rows;
      const ridge = mesh[row], near = mesh[row + 1];
      const fill = d < .55 ? mix(back, middle, d / .55) : mix(middle, front, (d - .55) / .45);
      strokePath(terrain, ridge);
      for (let col = cols; col >= 0; col--) terrain.lineTo(near[col][0], near[col][1]);
      terrain.closePath();
      terrain.fillStyle = rgb(fill); terrain.fill();
      terrain.lineWidth = row % 5 === 0 ? 1.25 : .72;
      terrain.strokeStyle = rgb(mix(lineBack, lineFront, d));
      strokePath(terrain, ridge); terrain.stroke();
      terrain.beginPath();
      for (let col = 0; col <= cols; col += 2) {
        terrain.moveTo(ridge[col][0], ridge[col][1]); terrain.lineTo(near[col][0], near[col][1]);
      }
      terrain.lineWidth = .65; terrain.stroke();
    }
    strokePath(terrain, mesh[rows]); terrain.stroke();
  }

  function drawRulers(color) {
    const left = width < 700 ? width * .42 : width * .54;
    const right = width - (width < 700 ? 12 : 28);
    const top = height * (width < 700 ? .52 : .19);
    const bottom = Math.min(height - 36, originY + unit * 3.4);
    plane.strokeStyle = color; plane.fillStyle = color; plane.lineWidth = .8;
    plane.beginPath();
    plane.moveTo(left, originY); plane.lineTo(right, originY);
    plane.moveTo(originX, top); plane.lineTo(originX, bottom);
    plane.moveTo(right - 5, originY - 3); plane.lineTo(right, originY); plane.lineTo(right - 5, originY + 3);
    plane.moveTo(originX - 3, top + 5); plane.lineTo(originX, top); plane.lineTo(originX + 3, top + 5);
    for (let x = originX - Math.floor((originX-left) / unit) * unit; x < right - 8; x += unit) {
      plane.moveTo(x, originY - 3); plane.lineTo(x, originY + 3);
    }
    for (let y = originY - Math.floor((originY-top) / unit) * unit; y < bottom; y += unit) {
      plane.moveTo(originX - 3, y); plane.lineTo(originX + 3, y);
    }
    plane.stroke();
    plane.font = '10px monospace';
    plane.fillText('0', originX + 5, originY + 12);
    plane.fillText('x', right - 2, originY - 7); plane.fillText('y', originX + 6, top + 5);
    if (originX + unit < right - 10) plane.fillText('1', originX + unit - 2, originY + 12);
    if (originY - unit > top + 10) plane.fillText('1', originX + 6, originY - unit + 3);
    if (width < 760) return;
    // Compass construction of an inscribed triangle in the margin.
    const cx = width * .915, cy = Math.min(height * .54, originY + unit * .75);
    const radius = Math.min(29, width * .02);
    plane.beginPath(); plane.arc(cx, cy, radius, 0, tau); plane.stroke();
    const vertices = [];
    for (let i = 0; i <= 3; i++) {
      const a = i * tau / 3 - Math.PI / 2;
      vertices.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
    }
    strokePath(plane, vertices); plane.stroke();
    plane.fillText('π / 3', cx + radius * .45, cy + radius + 12);
  }
  function drawPlane() {
    plane.clearRect(0, 0, width, height);
    const brightSection = document.body.dataset.chartInk === 'light';
    const ink = dark || brightSection ? '236,230,255' : '70,41,79';
    const accent = dark || brightSection ? '147,243,232' : '99,38,118';
    if (heroVisible) drawRulers('rgba(' + ink + ',.34)');
    const near = [];
    const radius = width < 700 ? 108 : 148;
    for (const p of samples) {
      const x = p.x + 2.3 * Math.sin(phase + p.shift);
      const y = p.y + 2.0 * Math.cos(phase * .8 + p.shift);
      const dist = Math.hypot(x - pointer.x, y - pointer.y);
      const nearby = pointer.active && dist < radius;
      if (!nearby && (!heroVisible || x < width * .49 || y < (width < 700 ? height * .52 : 92))) continue;
      plane.fillStyle = 'rgba(' + (nearby ? accent : ink) + ',' + (nearby ? .6 : .21) + ')';
      plane.beginPath(); plane.arc(x, y, nearby ? 2 : 1.1, 0, tau); plane.fill();
      if (nearby) near.push({x, y, dist});
    }
    if (!pointer.active) return;
    for (const p of near) {
      const weight = 1 - p.dist / radius;
      plane.strokeStyle = 'rgba(' + accent + ',' + (.18 + weight * .51).toFixed(2) + ')';
      plane.lineWidth = .7 + weight * .45;
      plane.beginPath(); plane.moveTo(pointer.x, pointer.y); plane.lineTo(p.x, p.y); plane.stroke();
    }
    plane.strokeStyle = 'rgba(' + accent + ',.82)'; plane.lineWidth = 1;
    plane.beginPath(); plane.moveTo(pointer.x - 5, pointer.y); plane.lineTo(pointer.x + 5, pointer.y);
    plane.moveTo(pointer.x, pointer.y - 5); plane.lineTo(pointer.x, pointer.y + 5); plane.stroke();
    const xText = ((pointer.x - originX) / unit).toFixed(1);
    const yText = ((originY - pointer.y) / unit).toFixed(1);
    const readout = 'x ' + xText + '  y ' + yText;
    if (byId('coordinates').textContent !== readout) byId('coordinates').textContent = readout;
    if (pointer.label && width > 720) {
      const label = '(' + xText + ', ' + yText + ')';
      plane.font = '10px monospace';
      const w = plane.measureText(label).width + 8;
      const x = clamp(pointer.x + 11, 3, width - w - 3), y = clamp(pointer.y - 11, 15, height - 3);
      plane.fillStyle = dark || brightSection ? 'rgba(23,17,40,.88)' : 'rgba(255,242,216,.9)';
      plane.fillRect(x, y - 11, w, 14);
      plane.fillStyle = 'rgb(' + ink + ')'; plane.fillText(label, x + 4, y);
    }
  }
  function animate(now) {
    frame = 0;
    if (document.hidden) return;
    const moving = heroVisible && !paused;
    if (moving && now - lastDraw >= 31) {
      phase += Math.min(60, now - lastDraw) * .00014;
      lastDraw = now; planeDirty = true;
      if (now - lastTerrain >= 46) { terrainDirty = true; lastTerrain = now; }
    }
    if (terrainDirty && heroVisible) { drawTerrain(); terrainDirty = false; }
    if (planeDirty) { drawPlane(); planeDirty = false; }
    if (moving) schedule();
  }
  function schedule() { if (!frame && !document.hidden) frame = requestAnimationFrame(animate); }
  function clearPointer() {
    pointer.active = false; planeDirty = true;
    byId('coordinates').textContent = 'x —  y —'; schedule();
  }
  function readPointer(event) {
    if (event.target.closest?.('.masthead, dialog')) { clearPointer(); return; }
    pointer.active = true;
    pointer.x = event.clientX; pointer.y = event.clientY;
    pointer.label = !event.target.closest?.('a, button, select, textarea, input, label');
    const onResearch = event.target.closest?.('.research');
    document.body.dataset.chartInk = onResearch ? 'light' : '';
    planeDirty = true; schedule();
  }
  function updatePause() {
    byId('motion-label').textContent = paused ? 'Play motion' : 'Pause motion';
    byId('motion-button').setAttribute('aria-pressed', String(paused));
    byId('motion-button').querySelector('.motion-icon').textContent = paused ? '▷' : 'Ⅱ';
    lastDraw = performance.now(); planeDirty = true; schedule();
  }
  window.addEventListener('pointermove', readPointer, {passive:true});
  window.addEventListener('pointerdown', readPointer, {passive:true});
  window.addEventListener('pointerup', event => { if (event.pointerType === 'touch') clearPointer(); }, {passive:true});
  document.documentElement.addEventListener('pointerleave', clearPointer);
  window.addEventListener('blur', clearPointer);
  window.addEventListener('pointercancel', clearPointer);
  window.addEventListener('scroll', clearPointer, {passive:true});
  document.addEventListener('visibilitychange', () => { lastDraw = performance.now(); clearPointer(); });
  document.addEventListener('portfolio-palette', () => {
    dark = root.dataset.theme === 'dark'; planeDirty = terrainDirty = true; schedule();
  });
  byId('motion-button').addEventListener('click', () => { paused = !paused; updatePause(); });
  reducedMotion.addEventListener('change', event => { paused = event.matches; updatePause(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      lastDraw = performance.now(); planeDirty = terrainDirty = true; schedule();
    }, {rootMargin:'-92px 0px 0px 0px'}).observe(byId('top'));
  }
  window.addEventListener('resize', resize, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(terrainCanvas);
  resize(); updatePause();
})();

// The tram stays in the academic-route margin and returns to its starting place.
document.querySelectorAll('.draggable').forEach(sticker => {
  let dx = 0, dy = 0, active = null, fromX = 0, fromY = 0;
  function move(x, y) {
    const rect = sticker.getBoundingClientRect();
    const baseX = rect.left - dx, baseY = rect.top - dy;
    const area = sticker.closest('.journey').getBoundingClientRect();
    dx = Math.min(area.right - rect.width - baseX, Math.max(area.left - baseX, x));
    dy = Math.min(area.bottom - rect.height - baseY, Math.max(Math.min(0,area.top - baseY), y));
    sticker.style.setProperty('--dx', dx + 'px'); sticker.style.setProperty('--dy', dy + 'px');
  }
  sticker.addEventListener('pointerdown', event => {
    if (event.button !== 0 || active !== null) return;
    active = event.pointerId; fromX = event.clientX - dx; fromY = event.clientY - dy;
    sticker.setPointerCapture(active);
  });
  sticker.addEventListener('pointermove', event => {
    if (event.pointerId === active) move(event.clientX - fromX, event.clientY - fromY);
  });
  sticker.addEventListener('lostpointercapture', () => { active = null; });
  sticker.addEventListener('dblclick', () => move(0,0));
  sticker.addEventListener('keydown', event => {
    const offsets = {ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};
    if (offsets[event.key]) {
      event.preventDefault(); const [x,y] = offsets[event.key]; move(dx + x, dy + y);
    } else if (['Home','Enter',' '].includes(event.key)) { event.preventDefault(); move(0,0); }
  });
  window.addEventListener('resize', () => move(0,0), {passive:true});
});
