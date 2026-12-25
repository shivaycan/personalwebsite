/** Dependency-free, three-window panorama. See panorama-gallery.md for usage. */
class PanoramaGallery extends HTMLElement {
  connectedCallback() {
    let sources;
    try { sources = JSON.parse(this.getAttribute('images') || '[]'); } catch { sources = []; }
    if (!Array.isArray(sources) || !sources.length || sources.some(s => typeof s !== 'string')) return;
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      :host{display:block;--gallery-gap:12px;--gallery-height:clamp(230px,45vw,480px);color:inherit}
      *{box-sizing:border-box}button,input{font:inherit}button{color:inherit}
      .windows{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--gallery-gap);height:var(--gallery-height);cursor:grab;touch-action:pan-y;user-select:none}
      .windows.dragging{cursor:grabbing}.window{position:relative;overflow:hidden;background:#181a16;border-radius:4px}
      .strip{position:absolute;top:0;left:0;display:flex;height:100%;will-change:transform;transition:transform .55s cubic-bezier(.22,.68,.2,1)}
      .autoplay .strip,.dragging .strip,.resizing .strip{transition:none}.strip img{height:100%;width:auto;max-width:none;flex:none;pointer-events:none}
      :host([minimal]) .controls{display:none}
      :host([minimal]):focus-visible{outline:2px solid #d7d3b7;outline-offset:6px}
      .controls{display:flex;align-items:center;gap:16px;margin-top:16px}.hint{font:10px monospace;letter-spacing:.1em;text-transform:uppercase;color:#85877f;white-space:nowrap}
      input{min-width:30px;width:100%;height:32px;accent-color:#b8b8a5;cursor:pointer}button{flex:none;width:44px;height:44px;border:1px solid #ffffff24;border-radius:50%;background:transparent;cursor:pointer;font-size:20px;transition:background .2s}button:hover:not(:disabled){background:#ffffff12}button:disabled{opacity:.25;cursor:default}
      :focus-visible{outline:2px solid #d7d3b7;outline-offset:4px}.arrows{display:flex;gap:8px}.error{font:12px sans-serif;color:#d3b0a4}
      @media(max-width:600px){:host{--gallery-gap:7px}.hint{font-size:8px;letter-spacing:.03em}.controls{gap:10px}.arrows{gap:5px}}
      @media(prefers-reduced-motion:reduce){.strip{transition:none}}
    </style><div class="windows" aria-hidden="true">${Array.from({length:3},()=>'<div class="window"><div class="strip"></div></div>').join('')}</div>
      <div class="controls"><span class="hint">Drag to explore</span><input type="range" min="0" max="1000" value="500" aria-label="Pan across the artwork"><div class="arrows"><button type="button" class="playback" aria-label="Pause automatic panning" aria-pressed="false">Ⅱ</button><button type="button" aria-label="Pan left">←</button><button type="button" aria-label="Pan right">→</button></div></div><p class="error" hidden>Artwork could not load. Please try again later.</p>`;
    this.setAttribute('role', 'group');
    if (this.hasAttribute('minimal')) {
      this.tabIndex = 0;
      this.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight Home End Space');
    }
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Panoramic artwork, viewed through three windows');
    const windows = root.querySelector('.windows');
    const strips = [...root.querySelectorAll('.strip')];
    const range = root.querySelector('input');
    const [playback, prev, next] = root.querySelectorAll('button');
    this.progress = 0;
    this.abort = new AbortController();
    const options = { signal: this.abort.signal };
    const update = () => {
      const width = windows.clientWidth;
      const total = strips[0].scrollWidth;
      this.travel = Math.max(0, total - width);
      strips.forEach(strip => {
        const offset = strip.parentElement.offsetLeft - windows.offsetLeft;
        strip.style.transform = `translate3d(${-offset - this.progress * this.travel}px,0,0)`;
      });
      range.value = Math.round(this.progress * 1000);
      range.setAttribute('aria-valuetext', `${Math.round(this.progress * 100)} percent across the artwork`);
      prev.disabled = !this.travel || this.progress <= 0;
      next.disabled = !this.travel || this.progress >= 1;
      range.disabled = !this.travel;
    };
    const set = value => { this.progress = Math.max(0, Math.min(1, value)); update(); };
    strips.forEach(strip => sources.forEach(src => {
      const img = new Image();
      img.alt = ''; img.draggable = false;
      img.addEventListener('load', update, options);
      img.addEventListener('error', () => { root.querySelector('.error').hidden = false; }, options);
      img.src = src;
      strip.append(img);
    }));
    range.addEventListener('input', () => set(Number(range.value) / 1000), options);
    prev.addEventListener('click', () => set(this.progress - .25), options);
    next.addEventListener('click', () => set(this.progress + .25), options);
    let drag = null;
    let hovered = this.matches(':hover'), focused = false, paused = false;
    let direction = 1, previousTime;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const syncPlayback = () => {
      const stopped = paused || reducedMotion.matches;
      playback.textContent = stopped ? '▷' : 'Ⅱ';
      playback.setAttribute('aria-label', stopped ? 'Resume automatic panning' : 'Pause automatic panning');
      playback.setAttribute('aria-pressed', String(stopped));
      playback.disabled = reducedMotion.matches;
      windows.classList.toggle('autoplay', !stopped && !hovered && !focused && !drag && !document.hidden);
    };
    playback.addEventListener('click', () => { paused = !paused; syncPlayback(); }, options);
    this.addEventListener('keydown', e => {
      if (!this.hasAttribute('minimal')) return;
      if (e.key === 'ArrowLeft') set(this.progress - .05);
      else if (e.key === 'ArrowRight') set(this.progress + .05);
      else if (e.key === 'Home') set(0);
      else if (e.key === 'End') set(1);
      else if (e.key === ' ') { paused = !paused; syncPlayback(); }
      else return;
      e.preventDefault();
    }, options);
    this.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { hovered = true; syncPlayback(); } }, options);
    this.addEventListener('pointerleave', () => { hovered = false; syncPlayback(); }, options);
    this.addEventListener('focusin', () => { focused = true; syncPlayback(); }, options);
    this.addEventListener('focusout', e => {
      focused = !!e.relatedTarget && (this.contains(e.relatedTarget) || root.contains(e.relatedTarget));
      syncPlayback();
    }, options);
    reducedMotion.addEventListener('change', syncPlayback, options);
    document.addEventListener('visibilitychange', () => { previousTime = undefined; syncPlayback(); }, options);
    // Keep a slow, constant speed as the image collection grows. Reverse at the ends.
    const animate = time => {
      const elapsed = previousTime === undefined ? 0 : Math.min(time - previousTime, 64);
      previousTime = time;
      if (windows.classList.contains('autoplay') && this.travel) {
        let value = this.progress + direction * elapsed * 12 / (1000 * this.travel);
        if (value >= 1) { value = 2 - value; direction = -1; }
        if (value <= 0) { value = -value; direction = 1; }
        set(value);
      }
      this.autoplayFrame = requestAnimationFrame(animate);
    };
    syncPlayback();
    this.autoplayFrame = requestAnimationFrame(animate);
    windows.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, progress: this.progress };
      windows.setPointerCapture(e.pointerId);
      windows.classList.add('dragging');
      syncPlayback();
    }, options);
    windows.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId || !this.travel) return;
      set(drag.progress - (e.clientX - drag.x) / this.travel);
    }, options);
    const end = () => { drag = null; windows.classList.remove('dragging'); syncPlayback(); };
    ['pointerup','pointercancel','lostpointercapture'].forEach(type => windows.addEventListener(type, end, options));
    this.observer = new ResizeObserver(() => {
      windows.classList.add('resizing'); update();
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => windows.classList.remove('resizing'));
    });
    this.observer.observe(windows);
    this.update = update;
    update();
  }
  disconnectedCallback() {
    this.abort?.abort(); this.observer?.disconnect(); cancelAnimationFrame(this.frame); cancelAnimationFrame(this.autoplayFrame);
  }
}
customElements.define('panorama-gallery', PanoramaGallery);
