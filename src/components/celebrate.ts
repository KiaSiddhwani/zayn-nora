import gsap from 'gsap';

export const CELEBRATE = {
  confettiColors: ['#5A5B3A', '#B79A52', '#E2BD73', '#F0C9C0', '#FFF1E0'],
  heartColors: ['#C98E80', '#D9A79C', '#E2BD73', '#9F6B60'],
  sparkleColor: '#E2BD73',
  centerBurstCount: 38,
  sideBurstCount: 18,
  floatingHeartCount: 10,
  sparkleCount: 14,
  confettiDurationSec: 2.8,
  shineRepeatDelaySec: 3.4,
} as const;

export function celebrate(
  sectionEl: HTMLElement | null,
  cardEl: HTMLElement | null,
  headingEl: HTMLElement | null,
  newHeading: string,
  lines: Array<HTMLElement | null>
): void {
  if (!sectionEl || !cardEl) return;

  const validLines = lines.filter((el): el is HTMLElement => el !== null);
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Check music state contract (safe optional read)
  void (typeof window !== 'undefined' && window.musicIsOn?.());

  if (headingEl) {
    if (reducedMotion) {
      headingEl.textContent = newHeading;
      headingEl.classList.add('shimmer');
    } else {
      gsap.to(headingEl, {
        opacity: 0,
        duration: 0.2,
        ease: 'power1.in',
        onComplete: () => {
          headingEl.textContent = newHeading;
          headingEl.classList.add('shimmer');
          gsap.fromTo(
            headingEl,
            { opacity: 0, y: 4, backgroundPosition: '130% 0' },
            {
              opacity: 1,
              y: 0,
              backgroundPosition: '-60% 0',
              duration: 1.1,
              ease: 'power2.out',
            }
          );
        },
      });
    }
  }

  if (reducedMotion) return;

  // 1) Spring pop on the heart card
  gsap
    .timeline()
    .to(cardEl, {
      scale: 1.09,
      duration: 0.18,
      ease: 'power2.out',
    })
    .to(cardEl, {
      scale: 1,
      duration: 0.65,
      ease: 'elastic.out(1.1, 0.45)',
      clearProps: 'transform',
    });

  // 2) Text lines pop in sequentially (never setting opacity: 0)
  if (validLines.length > 0) {
    gsap.fromTo(
      validLines,
      { scale: 0.86, y: 4 },
      {
        scale: 1,
        y: 0,
        duration: 0.45,
        stagger: 0.11,
        delay: 0.14,
        ease: 'back.out(2.2)',
        clearProps: 'transform',
      }
    );
  }

  // 3) Golden glow + light rays + two expanding gold rings behind the heart
  const glowEl = document.createElement('div');
  glowEl.setAttribute('aria-hidden', 'true');
  Object.assign(glowEl.style, {
    position: 'absolute',
    inset: '-38%',
    zIndex: '0',
    pointerEvents: 'none',
    borderRadius: '9999px',
    background:
      'radial-gradient(circle, rgba(226,189,115,0.62) 0%, rgba(240,201,192,0.28) 45%, transparent 72%)',
    opacity: '0',
  });
  cardEl.appendChild(glowEl);

  gsap
    .timeline({ onComplete: () => glowEl.remove() })
    .fromTo(
      glowEl,
      { scale: 0.45, opacity: 0 },
      { scale: 1.25, opacity: 0.95, duration: 0.45, ease: 'power2.out' }
    )
    .to(glowEl, { opacity: 0, duration: 1.85, ease: 'power1.out' });

  const raysEl = document.createElement('div');
  raysEl.setAttribute('aria-hidden', 'true');
  Object.assign(raysEl.style, {
    position: 'absolute',
    inset: '-45%',
    zIndex: '0',
    pointerEvents: 'none',
    borderRadius: '9999px',
    background:
      'repeating-conic-gradient(from 0deg, rgba(226,189,115,0.28) 0deg 9deg, transparent 9deg 24deg)',
    WebkitMaskImage:
      'radial-gradient(circle, rgba(0,0,0,1) 18%, rgba(0,0,0,0) 70%)',
    maskImage:
      'radial-gradient(circle, rgba(0,0,0,1) 18%, rgba(0,0,0,0) 70%)',
    opacity: '0',
  });
  cardEl.appendChild(raysEl);

  gsap
    .timeline({ onComplete: () => raysEl.remove() })
    .fromTo(
      raysEl,
      { scale: 0.4, rotation: -12, opacity: 0 },
      {
        scale: 1.28,
        rotation: 24,
        opacity: 0.8,
        duration: 1.1,
        ease: 'power2.out',
      }
    )
    .to(raysEl, {
      rotation: 42,
      opacity: 0,
      duration: 1.3,
      ease: 'power1.in',
    });

  [0, 0.18].forEach((delay, idx) => {
    const ring = document.createElement('div');
    ring.setAttribute('aria-hidden', 'true');
    Object.assign(ring.style, {
      position: 'absolute',
      top: '50%',
      left: '50%',
      width: '92%',
      height: '92%',
      transform: 'translate(-50%, -50%) scale(0.45)',
      zIndex: '0',
      pointerEvents: 'none',
      borderRadius: '9999px',
      border:
        idx === 0
          ? '1.5px solid rgba(226,189,115,0.85)'
          : '1px solid rgba(212,175,95,0.7)',
      opacity: '0',
    });
    cardEl.appendChild(ring);

    gsap.fromTo(
      ring,
      { scale: 0.45, opacity: 0.9 },
      {
        scale: idx === 0 ? 2.15 : 2.4,
        opacity: 0,
        duration: 1.2,
        delay,
        ease: 'power2.out',
        onComplete: () => ring.remove(),
      }
    );
  });

  // 4) Diagonal shine sweep masked to the heart, repeating softly afterward
  const shineMask = document.createElement('div');
  shineMask.setAttribute('aria-hidden', 'true');
  Object.assign(shineMask.style, {
    position: 'absolute',
    inset: '0',
    zIndex: '2',
    pointerEvents: 'none',
    overflow: 'hidden',
    WebkitMaskImage: "url('/assets/heart-blush.webp')",
    maskImage: "url('/assets/heart-blush.webp')",
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
  });

  const shineBand = document.createElement('div');
  Object.assign(shineBand.style, {
    position: 'absolute',
    top: '-25%',
    left: '-70%',
    width: '55%',
    height: '150%',
    background:
      'linear-gradient(105deg, transparent 15%, rgba(255,250,235,0.72) 50%, transparent 85%)',
    transform: 'skewX(-18deg)',
    willChange: 'left, opacity',
  });
  shineMask.appendChild(shineBand);
  cardEl.appendChild(shineMask);

  gsap.fromTo(
    shineBand,
    { left: '-70%', opacity: 0.9 },
    {
      left: '140%',
      duration: 0.9,
      delay: 0.12,
      ease: 'power2.inOut',
      onComplete: () => {
        gsap.fromTo(
          shineBand,
          { left: '-70%', opacity: 0.36 },
          {
            left: '140%',
            duration: 1.15,
            delay: CELEBRATE.shineRepeatDelaySec,
            repeat: -1,
            repeatDelay: CELEBRATE.shineRepeatDelaySec,
            ease: 'sine.inOut',
          }
        );
      },
    }
  );

  // 5) Small hearts floating up around the card
  for (let i = 0; i < CELEBRATE.floatingHeartCount; i++) {
    const heart = document.createElement('div');
    heart.setAttribute('aria-hidden', 'true');
    const sizePct = 6.5 + Math.random() * 4.5;
    const startLeft = 10 + Math.random() * 80;
    const startTop = 25 + Math.random() * 55;
    const color =
      CELEBRATE.heartColors[i % CELEBRATE.heartColors.length];
    Object.assign(heart.style, {
      position: 'absolute',
      left: `${startLeft}%`,
      top: `${startTop}%`,
      width: `${sizePct}%`,
      height: `${sizePct}%`,
      zIndex: '4',
      pointerEvents: 'none',
      color,
      opacity: '0',
    });
    heart.innerHTML =
      '<svg viewBox="0 0 24 22" fill="currentColor" style="width:100%;height:100%;display:block"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
    cardEl.appendChild(heart);

    const driftX = (Math.random() - 0.5) * 46;
    const riseY = -(70 + Math.random() * 75);
    const delay = 0.08 + i * 0.09;
    gsap
      .timeline({ delay, onComplete: () => heart.remove() })
      .fromTo(
        heart,
        { opacity: 0, scale: 0.4, x: 0, y: 0 },
        { opacity: 0.9, scale: 1, x: driftX * 0.35, y: riseY * 0.3, duration: 0.45, ease: 'power2.out' }
      )
      .to(heart, {
        opacity: 0,
        scale: 0.8,
        x: driftX,
        y: riseY,
        rotation: (Math.random() - 0.5) * 32,
        duration: 1.55,
        ease: 'power1.out',
      });
  }

  // 6) Twinkling edge sparkles around the heart perimeter
  const edgePoints: Array<[number, number]> = [
    [18, 12],
    [34, 4],
    [66, 4],
    [82, 12],
    [95, 28],
    [98, 48],
    [88, 68],
    [72, 84],
    [50, 99],
    [28, 84],
    [12, 68],
    [2, 48],
    [5, 28],
    [50, 17],
  ];
  edgePoints.slice(0, CELEBRATE.sparkleCount).forEach(([px, py], i) => {
    const sparkle = document.createElement('div');
    sparkle.setAttribute('aria-hidden', 'true');
    const sizePct = 6 + (i % 3) * 2;
    Object.assign(sparkle.style, {
      position: 'absolute',
      left: `${px}%`,
      top: `${py}%`,
      width: `${sizePct}%`,
      height: `${sizePct}%`,
      transform: 'translate(-50%, -50%) scale(0)',
      zIndex: '4',
      pointerEvents: 'none',
      color: i % 2 === 0 ? CELEBRATE.sparkleColor : '#FFF4DC',
    });
    sparkle.innerHTML =
      '<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%;height:100%;display:block"><path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z"/></svg>';
    cardEl.appendChild(sparkle);

    gsap.fromTo(
      sparkle,
      { scale: 0, rotation: 0, opacity: 0 },
      {
        scale: 1,
        rotation: 45,
        opacity: 1,
        duration: 0.45,
        delay: 0.05 + (i % 7) * 0.09,
        yoyo: true,
        repeat: 3,
        ease: 'sine.inOut',
        onComplete: () => sparkle.remove(),
      }
    );
  });

  // 7) Confetti canvas burst from heart center + both sides of sectionEl
  const secRect = sectionEl.getBoundingClientRect();
  const cardRect = cardEl.getBoundingClientRect();
  if (secRect.width <= 0 || secRect.height <= 0) return;

  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '20',
  });
  sectionEl.appendChild(cv);

  const ctx = cv.getContext('2d');
  if (!ctx) {
    cv.remove();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const Wc = secRect.width;
  const Hc = secRect.height;
  cv.width = Math.max(1, Math.round(Wc * dpr));
  cv.height = Math.max(1, Math.round(Hc * dpr));

  const computedU = parseFloat(
    getComputedStyle(sectionEl).getPropertyValue('--u')
  );
  const uPx =
    Number.isFinite(computedU) && computedU > 0 ? computedU : Wc / 100;

  const heartCx = cardRect.left - secRect.left + cardRect.width / 2;
  const heartCy = cardRect.top - secRect.top + cardRect.height / 2;
  const sideY = heartCy + cardRect.height * 0.15;
  const gravity = 155 * uPx;

  interface ConfettiPiece {
    x: number;
    y: number;
    vx: number;
    vy: number;
    rot: number;
    vRot: number;
    isCircle: boolean;
    w: number;
    h: number;
    color: string;
    drag: number;
  }

  const pieces: ConfettiPiece[] = [];
  const pushPiece = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    idx: number
  ) => {
    const isCircle = idx % 3 === 0;
    const dia = (0.9 + Math.random() * 0.8) * uPx;
    pieces.push({
      x,
      y,
      vx,
      vy,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() * 10 - 5) * (Math.random() < 0.5 ? -1 : 1),
      isCircle,
      w: isCircle ? dia / 2 : (0.75 + Math.random() * 0.35) * uPx,
      h: isCircle ? dia / 2 : (1.8 + Math.random() * 0.8) * uPx,
      color: CELEBRATE.confettiColors[idx % CELEBRATE.confettiColors.length],
      drag: 0.985,
    });
  };

  // Heart center burst
  for (let i = 0; i < CELEBRATE.centerBurstCount; i++) {
    const angle = -Math.PI + Math.random() * Math.PI * 2;
    const speed = (28 + Math.random() * 44) * uPx;
    pushPiece(
      heartCx + (Math.random() - 0.5) * cardRect.width * 0.2,
      heartCy + (Math.random() - 0.5) * cardRect.height * 0.2,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed - 35 * uPx,
      i
    );
  }

  // Left & right side cannons
  for (let i = 0; i < CELEBRATE.sideBurstCount; i++) {
    const leftSpeed = (34 + Math.random() * 34) * uPx;
    const leftAngle = -0.95 - Math.random() * 0.45; // up-right
    pushPiece(
      2 * uPx,
      sideY,
      Math.cos(leftAngle) * leftSpeed,
      Math.sin(leftAngle) * leftSpeed - 25 * uPx,
      i + 1
    );

    const rightSpeed = (34 + Math.random() * 34) * uPx;
    const rightAngle = -Math.PI + 0.95 + Math.random() * 0.45; // up-left
    pushPiece(
      Wc - 2 * uPx,
      sideY,
      Math.cos(rightAngle) * rightSpeed,
      Math.sin(rightAngle) * rightSpeed - 25 * uPx,
      i + 2
    );
  }

  const startTime = performance.now();
  let lastTime = startTime;

  const tick = (now: number) => {
    const elapsed = (now - startTime) / 1000;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (elapsed >= CELEBRATE.confettiDurationSec) {
      cv.remove();
      return;
    }

    const fade = Math.max(
      0,
      1 - Math.pow(elapsed / CELEBRATE.confettiDurationSec, 1.8)
    );
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, Wc, Hc);
    ctx.globalAlpha = fade;

    for (const p of pieces) {
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.isCircle) {
        ctx.beginPath();
        ctx.arc(0, 0, p.w, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}
