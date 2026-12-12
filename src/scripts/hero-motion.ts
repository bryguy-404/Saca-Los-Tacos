export function initHeroMotion() {
  const es = document.documentElement.lang === 'es';
  const hero = document.querySelector<HTMLElement>('.hero');
  const stage = hero?.querySelector<HTMLElement>('.hero-stage');
  const stack = hero?.querySelector<HTMLElement>('.hero-stack');
  const next = hero?.querySelector<HTMLButtonElement>('.deck-next');
  if (!hero || !stage || !stack || !next) return;

  const cards = Array.from(stack.querySelectorAll<HTMLElement>('.hero-photo'));
  const words = Array.from(hero.querySelectorAll<HTMLElement>('.hero-word'));
  const sticker = stack.querySelector<HTMLElement>('.hero-sticker');
  const tilt = hero.querySelector<HTMLElement>('.deck-tilt');
  const drift = hero.querySelector<HTMLElement>('.deck-drift');
  const status = hero.querySelector<HTMLElement>('.deck-status');
  const count = hero.querySelector<HTMLElement>('[data-deck-current]');
  const toolbar = hero.querySelector<HTMLElement>('.deck-toolbar');
  const autoplay = hero.querySelector<HTMLButtonElement>('.deck-autoplay');
  const countdown = hero.querySelector<HTMLElement>('.count-fill');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const animations = new Set<Animation>();
  let front = 0;
  let visible = true;
  let scrollFrame = 0;
  let gesture: { x: number; y: number } | null = null;
  let entrancePending = !reduced.matches;
  let autoTimer: number | undefined;
  let countdownAnimation: Animation | undefined;
  let pausedByUser = false;
  let hovered = false;
  let keyboardFocus = false;
  let photoVisible = true;
  const dwellTime = 6000;

  function stopAutoplay() {
    window.clearTimeout(autoTimer);
    autoTimer = undefined;
    countdownAnimation?.cancel();
    countdownAnimation = undefined;
  }
  function scheduleAutoplay() {
    stopAutoplay();
    if (pausedByUser || hovered || keyboardFocus || reduced.matches || !photoVisible || document.hidden) return;
    countdownAnimation = countdown?.animate?.([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: dwellTime, easing: 'linear' });
    autoTimer = window.setTimeout(() => {
      shuffle(false);
      scheduleAutoplay();
    }, dwellTime);
  }
  function syncAutoplayControl() {
    if (!autoplay) return;
    autoplay.hidden = reduced.matches;
    autoplay.classList.toggle('is-paused', pausedByUser);
    const label = pausedByUser
      ? (es ? 'Reproducir presentación de fotos' : 'Play photo slideshow')
      : (es ? 'Pausar presentación de fotos' : 'Pause photo slideshow');
    autoplay.setAttribute('aria-label', label);
    autoplay.title = label;
  }

  const play = (element: Element | null | undefined, frames: Keyframe[], duration: number, delay = 0) => {
    if (!element || reduced.matches || !element.animate) return;
    const animation = element.animate(frames, { duration, delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    animations.add(animation);
    animation.finished.catch(() => {}).finally(() => animations.delete(animation));
  };
  const settle = () => {
    animations.forEach(animation => { animation.finish(); animation.cancel(); });
    animations.clear();
  };
  const resetTilt = () => {
    tilt?.style.removeProperty('--tilt-x');
    tilt?.style.removeProperty('--tilt-y');
  };

  if (toolbar) toolbar.hidden = false;
  // The ordinary page is fully visible before this progressive enhancement runs.
  function entrance() {
    if (!entrancePending || document.hidden) return;
    entrancePending = false;
    if (reduced.matches || window.scrollY >= 80) return;
    words.forEach((word, index) => play(word, [
      { transform: 'translate3d(0,110%,0) rotate(6deg)', opacity: .3 },
      { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1 }
    ], 850, index * 110));
    const starts = [
      'translate3d(0,100px,0) rotate(-14deg) scale(.88)',
      'translate3d(-100px,65px,0) rotate(-22deg) scale(.88)',
      'translate3d(90px,-55px,0) rotate(24deg) scale(.86)'
    ];
    cards.forEach((card, index) => play(card, [
      { transform: starts[index], opacity: .15 },
      { transform: getComputedStyle(card).transform, opacity: 1 }
    ], 1100, 100 + (2 - index) * 110));
    play(sticker, [
      { transform: 'rotate(18deg) scale(1.65)', opacity: 0 },
      { transform: 'rotate(-18deg) scale(.94)', opacity: 1, offset: .72 },
      { transform: 'rotate(-15deg) scale(1)', opacity: 1 }
    ], 620, 680);
    [hero.querySelector('.hero-copy p'), hero.querySelector('.hero-copy .button'), toolbar].forEach((element, index) => play(element, [
      { transform: 'translateY(15px)', opacity: .25 },
      { transform: 'translateY(0)', opacity: 1 }
    ], 700, 220 + index * 100));
  }
  entrance();

  function shuffle(announce = true) {
    settle();
    const before = cards.map(card => getComputedStyle(card).transform);
    const outgoing = front;
    front = (front + 1) % cards.length;
    cards.forEach((card, index) => {
      const slot = (index - front + cards.length) % cards.length;
      card.dataset.slot = String(slot);
      card.setAttribute('aria-hidden', String(slot !== 0));
      const after = getComputedStyle(card).transform;
      play(card, index === outgoing ? [
        { transform: before[index], zIndex: 4 },
        { transform: 'translate3d(38%,-10%,0) rotate(19deg) scale(.95)', zIndex: 4, offset: .43 },
        { transform: 'translate3d(34%,-8%,0) rotate(17deg) scale(.94)', zIndex: 1, offset: .51 },
        { transform: after, zIndex: 1 }
      ] : [{ transform: before[index] }, { transform: after }], index === outgoing ? 850 : 720);
    });
    if (count) count.textContent = String(front + 1).padStart(2, '0');
    if (status) {
      const prefix = es ? `Foto ${front + 1} de ${cards.length}` : `Photo ${front + 1} of ${cards.length}`;
      status.textContent = announce ? `${prefix}: ${cards[front].querySelector('figcaption')?.textContent?.trim()}.` : '';
    }
    play(sticker, [{ transform: 'rotate(-9deg) scale(.96)' }, { transform: 'rotate(-15deg) scale(1)' }], 650);
  }
  const advance = () => { shuffle(); scheduleAutoplay(); };
  next.addEventListener('click', advance);
  autoplay?.addEventListener('click', () => {
    pausedByUser = !pausedByUser;
    if (pausedByUser) settle();
    syncAutoplayControl();
    scheduleAutoplay();
  });
  stage.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovered = true; stopAutoplay(); }
  });
  stage.addEventListener('pointerleave', () => { hovered = false; scheduleAutoplay(); });
  stage.addEventListener('focusin', event => {
    keyboardFocus = event.target instanceof Element && event.target.matches(':focus-visible');
    if (keyboardFocus) stopAutoplay();
  });
  stage.addEventListener('focusout', event => {
    if (!(event.relatedTarget instanceof Node) || !stage.contains(event.relatedTarget)) {
      keyboardFocus = false;
      scheduleAutoplay();
    }
  });
  syncAutoplayControl();
  // A horizontal gesture works on touch screens without taking over vertical scrolling.
  stack.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') {
      gesture = { x: event.clientX, y: event.clientY };
      stack.setPointerCapture(event.pointerId);
    }
  });
  stack.addEventListener('pointerup', event => {
    if (gesture && Math.abs(event.clientX - gesture.x) > 45 && Math.abs(event.clientY - gesture.y) < 35) advance();
    gesture = null;
  });
  stack.addEventListener('pointercancel', () => { gesture = null; });
  stack.addEventListener('pointermove', event => {
    if (reduced.matches || !finePointer.matches || event.pointerType !== 'mouse' || !tilt) return;
    const bounds = stack.getBoundingClientRect();
    const x = Math.max(-.5, Math.min(.5, (event.clientX - bounds.left) / bounds.width - .5));
    const y = Math.max(-.5, Math.min(.5, (event.clientY - bounds.top) / bounds.height - .5));
    tilt.style.setProperty('--tilt-x', `${-y * 6}deg`);
    tilt.style.setProperty('--tilt-y', `${x * 7}deg`);
  });
  stack.addEventListener('pointerleave', resetTilt);

  const updateDrift = () => {
    scrollFrame = 0;
    if (!drift || reduced.matches || !visible || document.hidden) return;
    const distance = Math.max(0, -hero.getBoundingClientRect().top + 100);
    const progress = Math.min(1, distance / hero.offsetHeight);
    drift.style.setProperty('--deck-drift', `${progress * 25}px`);
    drift.style.setProperty('--deck-turn', `${progress * -2}deg`);
  };
  window.addEventListener('scroll', () => {
    if (!scrollFrame && visible && !reduced.matches && !document.hidden) scrollFrame = requestAnimationFrame(updateDrift);
  }, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      photoVisible = entry.isIntersecting;
      scheduleAutoplay();
    }, { threshold: .25 }).observe(stack);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) { settle(); resetTilt(); }
      else updateDrift();
    }).observe(hero);
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      stopAutoplay();
      settle(); resetTilt();
      drift?.style.removeProperty('--deck-drift');
      drift?.style.removeProperty('--deck-turn');
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
    }
    syncAutoplayControl();
    scheduleAutoplay();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { settle(); resetTilt(); stopAutoplay(); }
    else { entrance(); scheduleAutoplay(); }
  });
  scheduleAutoplay();
}
