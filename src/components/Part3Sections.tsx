import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import gsap from 'gsap';
import { Heart } from 'lucide-react';
import { celebrate } from './celebrate';

export interface TimelineEntry {
  readonly title: string;
  readonly when: string;
  readonly note: string;
}

export interface Part3Config {
  readonly groom: string;
  readonly bride: string;
  readonly weddingDate: string;
  readonly dateLabel: string;
  readonly weekday: string;
  readonly timeLabel: string;
  readonly venue: string;
  readonly timeline: readonly TimelineEntry[];
}

export interface Part3SectionsProps {
  config: Part3Config;
  scrollerRef: RefObject<HTMLDivElement | null>;
  prefersReducedMotion: boolean;
}

const SCRATCH_W = 720;
const SCRATCH_H = 660;
const SAMPLE_W = 72;
const SAMPLE_H = 66;

function WavySeparator() {
  return (
    <svg
      viewBox="0 0 330 10"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="part3-wavy-sep"
    >
      <path
        d="M0 5 Q 7.5 1 15 5 T 30 5 T 45 5 T 60 5 T 75 5 T 90 5 T 105 5 T 120 5 T 135 5 T 150 5 T 165 5 T 180 5 T 195 5 T 210 5 T 225 5 T 240 5 T 255 5 T 270 5 T 285 5 T 300 5 T 315 5 T 330 5"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Part3HeartDivider() {
  return (
    <div aria-hidden="true" className="part3-heart-divider">
      <span className="part3-heart-divider-line" />
      <Heart
        className="part3-heart-divider-icon"
        fill="currentColor"
        stroke="none"
      />
      <span className="part3-heart-divider-line" />
    </div>
  );
}

function CalendarSvgIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="save-date-icon"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function ClockSvgIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="timeline-clock-icon"
    >
      <circle cx="12" cy="12" r="9.5" />
      <polyline points="12 7 12 12 15.5 14" />
    </svg>
  );
}

function downloadWeddingICS(config: Part3Config) {
  const pad = (n: number) => String(n).padStart(2, '0');
  const formatLocalICS = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(
      d.getHours()
    )}${pad(d.getMinutes())}${pad(d.getSeconds())}`;

  const start = new Date(config.weddingDate);
  if (Number.isNaN(start.getTime())) return;
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const stamp = formatLocalICS(new Date());
  const escapeICS = (s: string) =>
    s.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;');

  const title = `${config.groom} & ${config.bride}'s Wedding`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wedding Invitation//EN',
    'BEGIN:VEVENT',
    `UID:wedding-${start.getTime()}@invitation`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${formatLocalICS(start)}`,
    `DTEND:${formatLocalICS(end)}`,
    `SUMMARY:${escapeICS(title)}`,
    `LOCATION:${escapeICS(config.venue)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wedding.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getCountdownParts(targetIso: string) {
  const targetMs = new Date(targetIso).getTime();
  const diff = Math.max(0, targetMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

function SectionAScratchReveal({
  config,
  scrollerRef,
  prefersReducedMotion,
}: Part3SectionsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const blockHeaderRef = useRef<HTMLDivElement>(null);
  const blockCardRef = useRef<HTMLDivElement>(null);
  const blockButtonRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const youreInvitedRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const weekdayRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLDivElement>(null);

  const scratchCanvasRef = useRef<HTMLCanvasElement>(null);

  const drawingRef = useRef(false);
  const doneRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const intervalRef = useRef<number | null>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heartMaskRef = useRef<Uint8Array | null>(null);
  const totalHeartPixelsRef = useRef(0);

  const [canvasRemoved, setCanvasRemoved] = useState(false);

  // Scroll reveal for Section A blocks
  useLayoutEffect(() => {
    const blocks = [
      blockHeaderRef.current,
      blockCardRef.current,
      blockButtonRef.current,
    ].filter((el): el is NonNullable<typeof el> => el !== null);
    if (blocks.length === 0) return;
    if (prefersReducedMotion) {
      gsap.set(blocks, { opacity: 1, y: 0 });
    } else {
      gsap.set(blocks, { opacity: 0, y: 14 });
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const section = sectionRef.current;
    const blocks = [
      blockHeaderRef.current,
      blockCardRef.current,
      blockButtonRef.current,
    ].filter((el): el is NonNullable<typeof el> => el !== null);
    if (!section || blocks.length === 0) return;

    let tween: gsap.core.Tween | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        tween = gsap.to(blocks, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.15,
          ease: 'power2.out',
        });
      },
      { root: scrollerRef.current ?? null, threshold: 0.25 }
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [prefersReducedMotion, scrollerRef]);

  // Initialize scratch canvas with /assets/scratch-heart.webp and original 72x66 heart mask
  useEffect(() => {
    const cv = scratchCanvasRef.current;
    if (!cv) return;
    const c = cv.getContext('2d');
    if (!c) return;

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled || doneRef.current) return;
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, SCRATCH_W, SCRATCH_H);
      c.drawImage(img, 0, 0, SCRATCH_W, SCRATCH_H);

      const sampleCv = document.createElement('canvas');
      sampleCv.width = SAMPLE_W;
      sampleCv.height = SAMPLE_H;
      const sampleCtx = sampleCv.getContext('2d', { willReadFrequently: true });
      if (sampleCtx) {
        sampleCtx.drawImage(cv, 0, 0, SAMPLE_W, SAMPLE_H);
        const origData = sampleCtx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data;
        const mask = new Uint8Array(SAMPLE_W * SAMPLE_H);
        let count = 0;
        for (let i = 0; i < SAMPLE_W * SAMPLE_H; i++) {
          if (origData[i * 4 + 3] > 0) {
            mask[i] = 1;
            count++;
          }
        }
        sampleCanvasRef.current = sampleCv;
        heartMaskRef.current = mask;
        totalHeartPixelsRef.current = count;
      }
    };
    img.src = '/assets/scratch-heart.webp';

    return () => {
      cancelled = true;
    };
  }, []);

  const complete = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    drawingRef.current = false;
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const cv = scratchCanvasRef.current;
    const triggerCelebrate = () => {
      setCanvasRemoved(true);
      celebrate(
        sectionRef.current,
        blockCardRef.current,
        headingRef.current,
        'Our forever begins',
        [
          youreInvitedRef.current,
          dateRef.current,
          weekdayRef.current,
          timeRef.current,
        ]
      );
    };

    if (!cv || prefersReducedMotion) {
      triggerCelebrate();
      return;
    }

    cv.style.pointerEvents = 'none';
    gsap.to(cv, {
      opacity: 0,
      duration: 0.45,
      ease: 'power1.out',
      onComplete: triggerCelebrate,
    });
  }, [prefersReducedMotion]);

  const sampleCoverage = useCallback(() => {
    if (doneRef.current) return;
    const cv = scratchCanvasRef.current;
    const sampleCv = sampleCanvasRef.current;
    const mask = heartMaskRef.current;
    const total = totalHeartPixelsRef.current;
    if (!cv || !sampleCv || !mask || total <= 0) return;

    const sampleCtx = sampleCv.getContext('2d', { willReadFrequently: true });
    if (!sampleCtx) return;
    sampleCtx.clearRect(0, 0, SAMPLE_W, SAMPLE_H);
    sampleCtx.drawImage(cv, 0, 0, SAMPLE_W, SAMPLE_H);
    const data = sampleCtx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data;

    let cleared = 0;
    for (let i = 0; i < SAMPLE_W * SAMPLE_H; i++) {
      if (mask[i] && data[i * 4 + 3] < 40) {
        cleared++;
      }
    }
    if (cleared / total >= 0.55) {
      complete();
    }
  }, [complete]);

  const scratchAt = useCallback((clientX: number, clientY: number) => {
    const cv = scratchCanvasRef.current;
    if (!cv || doneRef.current) return;
    const c = cv.getContext('2d');
    if (!c) return;

    const rect = cv.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((clientX - rect.left) * SCRATCH_W) / rect.width;
    const y = ((clientY - rect.top) * SCRATCH_H) / rect.height;

    c.globalCompositeOperation = 'destination-out';
    c.lineWidth = 70;
    c.lineCap = 'round';
    c.lineJoin = 'round';

    const prev = lastPointRef.current ?? { x, y };
    c.beginPath();
    c.moveTo(prev.x, prev.y);
    c.lineTo(x === prev.x && y === prev.y ? x + 0.01 : x, y);
    c.stroke();

    lastPointRef.current = { x, y };
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (doneRef.current) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure
      }
      drawingRef.current = true;
      lastPointRef.current = null;
      scratchAt(e.clientX, e.clientY);

      if (intervalRef.current === null) {
        intervalRef.current = window.setInterval(sampleCoverage, 150);
      }
    },
    [sampleCoverage, scratchAt]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!drawingRef.current || doneRef.current) return;
      scratchAt(e.clientX, e.clientY);
    },
    [scratchAt]
  );

  const handlePointerEnd = useCallback(() => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    sampleCoverage();
  }, [sampleCoverage]);

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <section ref={sectionRef} className="part3-section scratch-section">
      <div ref={blockHeaderRef} className="scratch-header-stack">
        <WavySeparator />
        <h2 ref={headingRef} className="part3-script-heading">
          Scratch to Reveal
        </h2>
        <Part3HeartDivider />
      </div>

      <div ref={blockCardRef} className="scratch-card-box">
        <img
          src="/assets/heart-blush.webp"
          alt=""
          draggable={false}
          aria-hidden="true"
          className="scratch-heart-img"
        />
        <div className="scratch-reveal-text">
          <div ref={youreInvitedRef} className="scratch-invited-text">
            You&apos;re Invited!
          </div>
          <div ref={dateRef} className="scratch-date-text">
            {config.dateLabel}
          </div>
          <div ref={weekdayRef} className="scratch-weekday-text">
            {config.weekday}
          </div>
          <div ref={timeRef} className="scratch-time-text">
            {config.timeLabel}
          </div>
        </div>

        {!canvasRemoved && (
          <canvas
            ref={scratchCanvasRef}
            width={SCRATCH_W}
            height={SCRATCH_H}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            aria-label="Scratch off the foil heart to reveal the wedding date"
            className="scratch-canvas"
          />
        )}
      </div>

      <button
        ref={blockButtonRef}
        type="button"
        onClick={() => downloadWeddingICS(config)}
        className="save-date-btn"
      >
        <CalendarSvgIcon />
        <span>SAVE THE DATE</span>
      </button>
    </section>
  );
}

function SectionBPhoto({
  config,
  scrollerRef,
  prefersReducedMotion,
}: {
  config: Part3Config;
  scrollerRef: RefObject<HTMLDivElement | null>;
  prefersReducedMotion: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [photoMissing, setPhotoMissing] = useState(false);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    if (prefersReducedMotion) {
      gsap.set(frame, { opacity: 1, scale: 1 });
    } else {
      gsap.set(frame, { opacity: 0, scale: 0.96 });
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!section || !frame) return;

    let tween: gsap.core.Tween | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        tween = gsap.to(frame, {
          opacity: 1,
          scale: 1,
          duration: 0.9,
          ease: 'power2.out',
        });
      },
      { root: scrollerRef.current ?? null, threshold: 0.25 }
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [prefersReducedMotion, scrollerRef]);

  return (
    <section ref={sectionRef} className="part3-section photo-section">
      <div ref={frameRef} className="couple-photo-frame">
        {photoMissing ? (
          <div className="couple-photo-placeholder">Add couple photo</div>
        ) : (
          <img
            src="/assets/couple.webp"
            alt={`${config.groom} and ${config.bride}`}
            draggable={false}
            onError={() => setPhotoMissing(true)}
            className="couple-photo-img"
          />
        )}
      </div>
    </section>
  );
}

function SectionCCountdown({
  config,
  scrollerRef,
  prefersReducedMotion,
}: Part3SectionsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  const [countdown, setCountdown] = useState(() =>
    getCountdownParts(config.weddingDate)
  );

  useEffect(() => {
    setCountdown(getCountdownParts(config.weddingDate));
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(config.weddingDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [config.weddingDate]);

  useLayoutEffect(() => {
    const blocks = [headerRef.current, rowRef.current].filter(
      (el): el is NonNullable<typeof el> => el !== null
    );
    if (blocks.length === 0) return;
    if (prefersReducedMotion) {
      gsap.set(blocks, { opacity: 1, y: 0 });
    } else {
      gsap.set(blocks, { opacity: 0, y: 14 });
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const section = sectionRef.current;
    const blocks = [headerRef.current, rowRef.current].filter(
      (el): el is NonNullable<typeof el> => el !== null
    );
    if (!section || blocks.length === 0) return;

    let tween: gsap.core.Tween | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        tween = gsap.to(blocks, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.15,
          ease: 'power2.out',
        });
      },
      { root: scrollerRef.current ?? null, threshold: 0.25 }
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [prefersReducedMotion, scrollerRef]);

  const boxes = [
    { label: 'DAYS', value: countdown.days },
    { label: 'HOURS', value: countdown.hours },
    { label: 'MINUTES', value: countdown.minutes },
    { label: 'SECONDS', value: countdown.seconds },
  ];

  return (
    <section ref={sectionRef} className="part3-section countdown-section">
      <div ref={headerRef} className="countdown-header-stack">
        <WavySeparator />
        <h2 className="part3-script-heading">
          Counting Down to
          <br />
          Forever
        </h2>
        <Part3HeartDivider />
      </div>

      <div ref={rowRef} className="countdown-row">
        {boxes.map((box) => (
          <div key={box.label} className="countdown-unit">
            <div className="countdown-box">
              <span key={box.value} className="countdown-number">
                {box.value}
              </span>
            </div>
            <span className="countdown-label">{box.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionDTimeline({
  config,
  scrollerRef,
  prefersReducedMotion,
}: Part3SectionsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useLayoutEffect(() => {
    const blocks = [
      headerRef.current,
      lineRef.current,
      ...itemRefs.current,
    ].filter((el): el is NonNullable<typeof el> => el !== null);
    if (blocks.length === 0) return;
    if (prefersReducedMotion) {
      gsap.set(blocks, { opacity: 1, y: 0 });
    } else {
      gsap.set(blocks, { opacity: 0, y: 14 });
    }
  }, [prefersReducedMotion, config.timeline.length]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const section = sectionRef.current;
    const blocks = [
      headerRef.current,
      lineRef.current,
      ...itemRefs.current,
    ].filter((el): el is NonNullable<typeof el> => el !== null);
    if (!section || blocks.length === 0) return;

    let tween: gsap.core.Tween | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        tween = gsap.to(blocks, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.15,
          ease: 'power2.out',
        });
      },
      { root: scrollerRef.current ?? null, threshold: 0.25 }
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [prefersReducedMotion, scrollerRef, config.timeline.length]);

  return (
    <section ref={sectionRef} className="part3-section timeline-section">
      <div ref={headerRef} className="timeline-header-stack">
        <WavySeparator />
        <ClockSvgIcon />
        <h2 className="part3-script-heading">Program Timeline</h2>
        <Part3HeartDivider />
      </div>

      <div className="timeline-list">
        <div ref={lineRef} aria-hidden="true" className="timeline-line" />
        {config.timeline.map((item, idx) => (
          <div
            key={item.title}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            className="timeline-item"
          >
            <span aria-hidden="true" className="timeline-dot" />
            <h3 className="timeline-title">{item.title}</h3>
            <div className="timeline-when">{item.when}</div>
            {item.note && <div className="timeline-note">{item.note}</div>}
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Part3Sections({
  config,
  scrollerRef,
  prefersReducedMotion,
}: Part3SectionsProps) {
  return (
    <>
      <SectionAScratchReveal
        config={config}
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      />
      <SectionBPhoto
        config={config}
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      />
      <SectionCCountdown
        config={config}
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      />
      <SectionDTimeline
        config={config}
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      />
    </>
  );
}
