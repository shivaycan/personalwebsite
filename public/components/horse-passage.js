/** Paper-cut horse passage: one scene clipped through three windows, then into the header. */
class HorsePassage extends HTMLElement {
  connectedCallback() {
    this.innerHTML = '<div class="horse-windows" aria-hidden="true"><canvas></canvas><canvas></canvas><canvas></canvas></div>';
    this.setAttribute('role', 'img');
    this.setAttribute('aria-label', 'A small black paper-cut horse with a Surya sun engraved across its flank and belly races right to left through three windows, looks directly at the viewer and circles slowly in the middle window with swirling dust, then breaks out onto the page and exits at the left edge, then runs along the header at a measured pace and remains suspended in a majestic airborne gallop at the center.');
    this.panels = [...this.querySelectorAll('canvas')];
    this.entryTitle = document.querySelector('#entryTitle');
    this.intro = this.entryTitle.closest('.intro');
    this.defaultPlaceholder = this.entryTitle.dataset.placeholder;
    this.header = document.querySelector('.header-horse');
    this.rest = this.header.querySelector('canvas');
    this.flight = document.createElement('canvas');
    this.flight.className = 'horse-flight';
    this.flight.setAttribute('aria-hidden', 'true');
    document.body.append(this.flight);
    this.abort = new AbortController();
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    const options = {signal: this.abort.signal};
    this.image = new Image();
    this.victory = new Image();
    this.airborne = new Image();
    this.turn = new Image();
    this.image.src = this.getAttribute('src');
    this.victory.src = this.getAttribute('victory-src');
    this.airborne.src = this.getAttribute('airborne-src');
    this.turn.src = this.getAttribute('turn-src');
    Promise.all([this.image.decode(), this.victory.decode(), this.airborne.decode(), this.turn.decode()])
      .then(() => { if (this.isConnected) { this.ready = true; this.start(); } })
      .catch(() => this.finish());
    this.header.addEventListener('click', () => this.start(), options);
    document.querySelector('#entryTitle').addEventListener('input', () => this.finish(), options);
    this.motion.addEventListener('change', () => { if (this.motion.matches) this.finish(); }, options);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.pausedAt = performance.now();
      else if (this.pausedAt) { this.started += performance.now() - this.pausedAt; this.pausedAt = null; }
    }, options);
    this.observer = new ResizeObserver(() => this.measure());
    this.observer.observe(this);
    this.measure();
  }
  measure() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    for (const canvas of [...this.panels, this.rest]) {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * ratio));
      canvas.height = Math.max(1, Math.round(rect.height * ratio));
    }
    this.flight.width = Math.round(innerWidth * ratio);
    this.flight.height = Math.round(innerHeight * ratio);
    if (this.done && this.ready) this.drawRest();
  }
  horse(ctx, frame, x, y, width, height, flip = false) {
    const turning = typeof frame === 'object';
    const index = turning ? frame.turn : frame % 14;
    const sheet = turning ? this.turn : index < 8 ? this.image : this.airborne;
    const columns = !turning && index >= 8 ? 3 : 4;
    const cell = !turning && index >= 8 ? index - 8 : index;
    const sw = sheet.naturalWidth / columns, sh = sheet.naturalHeight / 2;
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(sheet, (cell % columns) * sw, Math.floor(cell / columns) * sh, sw, sh, -width / 2, -height / 2, width, height);
    ctx.restore();
  }
  restingPose(ctx, x, y, width, height) {
    const aspect = this.victory.naturalWidth / this.victory.naturalHeight;
    const h = Math.min(height * .9, width / aspect), w = h * aspect;
    ctx.drawImage(this.victory, x + (width - w) / 2, y + (height - h) / 2 - height * .02, w, h);
  }
  drawRest() {
    const ctx = this.rest.getContext('2d');
    ctx.clearRect(0, 0, this.rest.width, this.rest.height);
    this.restingPose(ctx, 0, 0, this.rest.width, this.rest.height);
  }

  start() {
    if (!this.ready) return;
    cancelAnimationFrame(this.frame);
    this.done = false;
    this.entryTitle.dataset.placeholder = 'अश्वमेध';
    this.intro.classList.add('horse-intro');
    this.dataset.phase = 'gallop';
    delete this.dataset.turnFrame;
    this.closest('figure').classList.add('horse-playing');
    this.header.classList.remove('settled');
    this.header.disabled = true;
    this.flight.style.display = 'block';
    this.dust = [];
    this.started = performance.now();
    this.last = 0;
    this.lastRenderedStep = -1;
    this.pausedAt = null;
    if (this.motion.matches) { this.finish(); return; }
    this.measure();
    this.frame = requestAnimationFrame(time => this.render(time));
  }
  finish() {
    cancelAnimationFrame(this.frame);
    this.done = true;
    this.entryTitle.dataset.placeholder = this.defaultPlaceholder;
    this.intro.classList.remove('horse-intro');
    this.dataset.phase = 'rest';
    delete this.dataset.turnFrame;
    this.closest('figure').classList.remove('horse-playing');
    this.flight.style.display = 'none';
    if (this.ready) { this.drawRest(); this.header.classList.add('settled'); this.header.disabled = false; }
  }
  render(time) {
    if (this.pausedAt) { this.frame = requestAnimationFrame(t => this.render(t)); return; }
    const elapsed = (time - this.started) / 1000;
    if (elapsed >= 73 / 6) { this.finish(); return; }
    // Preserve the six-fps paper-cut rhythm, with each turning view held for two beats.
    const step = Math.floor(elapsed * 6);
    if (step === this.lastRenderedStep) {
      this.frame = requestAnimationFrame(next => this.render(next));
      return;
    }
    this.lastRenderedStep = step;
    const t = step / 6;
    const bounds = this.getBoundingClientRect();
    const width = bounds.width, height = bounds.height;
    const dpr = this.flight.width / innerWidth;
    const horseH = height * .58;
    const aspect = (this.image.naturalWidth / 4) / (this.image.naturalHeight / 2);
    const horseW = horseH * aspect;
    const middle = this.panels[1].getBoundingClientRect();
    const turnX = middle.left - bounds.left + (middle.width - horseW) / 2;
    // Keep the entire turning silhouette inside the middle window, including its slight depth lift.
    const turnRadius = Math.max(0, (middle.width - horseW * 1.08) / 2) * .8;
    const turning = step >= 18 && step < 34;
    this.dataset.phase = turning ? 'turn' : step < 52 ? 'gallop' : step < 54 ? 'exit' : step < 69 ? 'header' : 'victory';
    if (turning) this.dataset.turnFrame = String(Math.floor((step - 18) / 2));
    else delete this.dataset.turnFrame;
    const turnProgress = (step - 18) / 16;
    let x, y = height * .92 - horseH + (step % 2 ? 2 : 0);
    let drawW = horseW, drawH = horseH;
    const stride = step % 14;
    let pose = stride;
    if (step < 18) {
      const p = Math.max(0, Math.min(1, (t - .2) / 2.8));
      x = width + (turnX - width) * p;
    } else if (turning) {
      // Eight real angle drawings: left -> viewer -> right -> rear -> left.
      pose = {turn: Math.floor((step - 18) / 2)};
      const angle = turnProgress * Math.PI * 2;
      const scale = 1 + Math.sin(turnProgress * Math.PI) * .08;
      drawW *= scale; drawH *= scale;
      x = turnX - Math.sin(angle) * turnRadius + (horseW - drawW) / 2;
      y += horseH - drawH + Math.sin(angle) * horseH * .05;
    } else {
      const p = Math.max(0, Math.min(1, (t - 34 / 6) / 3));
      x = turnX + (-bounds.left - horseW - 12 - turnX) * p;
    }
    const crossing = step < 52;
    if (crossing && t > .2 && t - this.last >= 1 / 7) {
      this.last = t;
      for (let n = 0; n < (turning ? 7 : 3); n++) {
        const angle = Math.random() * Math.PI * 2;
        this.dust.push({x:x + drawW * (turning ? .5 : .72),y:height * .86,life:t,seed:Math.random(),spread:(Math.random() - .5) * (turning ? 32 : 22),vx:turning ? Math.cos(angle) * 38 : 32,vy:turning ? Math.sin(angle) * 13 - 12 : -12});
      }
    }
    this.dust = this.dust.filter(p => t - p.life < 2.8);
    for (const canvas of this.panels) {
      const r = canvas.getBoundingClientRect(), ctx = canvas.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(canvas.width / r.width, 0, 0, canvas.height / r.height, 0, 0);
      ctx.translate(-(r.left - bounds.left), 0);
      for (const p of this.dust) {
        const age = t - p.life, size = 1 + age * (3 + p.seed * 5);
        ctx.globalAlpha = Math.max(0, (1 - age / 2.8) * .09);
        ctx.fillStyle = p.seed > .45 ? '#8a8275' : '#555759';
        ctx.beginPath(); ctx.ellipse(p.x + age * p.vx,p.y + age * p.vy + p.spread,size * 2,size,.3,0,Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (crossing) this.horse(ctx, pose, x, y, drawW, drawH);
    }
    const ctx = this.flight.getContext('2d');
    ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,this.flight.width,this.flight.height);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if (crossing && x < 0) {
      // Draw only the portion outside the left box; its tail stays clipped inside the window.
      // Both layers share the exact position and frame, so breaking the border has no teleport.
      ctx.save(); ctx.beginPath(); ctx.rect(0,0,Math.max(0,bounds.left),innerHeight); ctx.clip();
      this.horse(ctx,pose,bounds.left + x,bounds.top + y,drawW,drawH);
      ctx.restore();
    }
    const target = this.header.getBoundingClientRect();
    if (step >= 54 && step < 69) {
      const p = Math.min(1, (step - 54) / 15);
      const h = target.height, w = h * aspect;
      const endX = target.left + (target.width - w) / 2;
      const hx = innerWidth + w + (endX - innerWidth - w) * p;
      this.horse(ctx,stride,hx,target.bottom - h,w,h);
    } else if (step >= 69) {
      // A brief lift into the suspended gallop, then a completely still airborne pose.
      const lift = step < 71 ? 2 : 0;
      this.restingPose(ctx,target.left,target.top - lift,target.width,target.height);
    }
    this.frame = requestAnimationFrame(next => this.render(next));
  }
  disconnectedCallback() {
    this.abort?.abort();this.observer?.disconnect();cancelAnimationFrame(this.frame);this.flight?.remove();
    if (this.entryTitle) this.entryTitle.dataset.placeholder = this.defaultPlaceholder;
    this.intro?.classList.remove('horse-intro');
  }
}
customElements.define('horse-passage', HorsePassage);
