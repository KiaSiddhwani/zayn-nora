import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { ChevronDown, Heart } from 'lucide-react';
import WelcomeSection from './WelcomeSection';
import Part3Sections from './Part3Sections';
import Part4Sections from './Part4Sections';

const MUSIC: {
  youtubeId: string;
  file: string | null;
  startAt: number;
  volume: number;
} = { youtubeId: 'pBdtsD26_NE', file: null, startAt: 0, volume: 70 };

export const COUPLE_CONFIG = {
  groom: 'Zayn',
  bride: 'Nora',
  groomParents: ['Son of Mr. & Mrs. Malik', 'B.E., M.S.'],
  brideParents: ['Daughter of Mr. & Mrs. Nasser', 'MBBS, M.D'],
  date: 'Monday, 30 November 2026',
  time: '10:30 AM',
  weddingDate: '2026-11-30T10:30:00',
  dateLabel: 'November 30, 2026',
  weekday: 'Monday',
  timeLabel: '10:30 AM',
  venue: 'Grand Palace Hall, City centre, London',
  timeline: [
    {
      title: 'Guest Arrival',
      when: 'Nov 30, 2026, 10:00 AM',
      note: 'We welcome you ♥',
    },
    {
      title: 'Wedding Ceremony',
      when: 'Nov 30, 2026, 10:30 AM',
      note: 'Your presence means a lot!',
    },
    {
      title: 'Reception',
      when: 'Dec 2, 2026, 7:30 PM',
      note: '',
    },
  ],
  venueName: 'Grand Palace Hall',
  venueAddress: 'City centre, London',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Grand Palace Hall, City centre, London'),
  dressCode: {
    women: 'Elegant formal attire in pastel or jewel tones',
    men: 'Suit or traditional formal wear',
  },
  preWedding: [
    {
      title: 'Mahendi',
      when: 'Nov 28, 2026, 8:30 PM',
      where: "At Bride's House",
    },
    {
      title: 'Haldi',
      when: 'Nov 29, 2026, 8:00 PM',
      where: "At Groom's House",
    },
  ],
  transportation:
    'Shuttle service will be available from the city center to the venue. Pickup point: Central Station at 3:30 PM.',
  accommodation:
    'Special rates at The Grand Palace Hotel (5 min from venue). Use code WEDDING2026 when booking.',
  gifts:
    'Your love, blessings, and presence are the greatest gifts we could ever ask for.',
  rsvp: {
    endpoint: '',
    whatsapp: '',
  },
  closing: "We can't wait to celebrate with you!",
} as const;

const W = 941,
  H = 1672,
  CX = 469,
  VH = 230,
  DL = 0.5048,
  DR = 0.4952,
  GATHER = 0.62;
export const T_DOOR = [0.15, 1.75] as const;
export const T_SLIDE = [2.55, 3.95] as const;
export const T_TIE = [3.9, 4.6] as const;
export const T_VAL = [4.6, 5.5] as const;
export const T_END = 5.6;

export const TIMING = {
  shimmerDuration: 3.5,
  pressStart: 0.0,
  pressDuration: 0.2,
  doorsStart: T_DOOR[0],
  doorsDuration: T_DOOR[1] - T_DOOR[0],
  endTime: T_END,
} as const;

const ASSET_URLS = {
  doorLeft: '/assets/door-left.webp',
  doorRight: '/assets/door-right.webp',
  closed: '/assets/curtain-closed-plain.webp?v=2',
  open: '/assets/curtain-drapes.webp?v=2',
  valance: '/assets/valance.webp?v=2',
  scene: '/assets/scene.webp',
  linen: '/assets/linen.webp',
  vineLeft: '/assets/vine-left.webp',
  roseCluster: '/assets/rose-cluster.png',
  scratchHeart: '/assets/scratch-heart.webp',
  heartBlush: '/assets/heart-blush.webp',
  couple: '/assets/couple.webp',
} as const;

const clamp = (x: number, a = 0, b = 1): number =>
  Math.min(b, Math.max(a, x));

const ss = (x: number): number => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};

const eio = (x: number): number => {
  const t = clamp(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

const eob = (x: number): number => {
  const n1 = 7.5625;
  const d1 = 2.75;
  let t = clamp(x);
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
};

interface CurtainImages {
  scene: HTMLImageElement;
  closed: HTMLImageElement;
  drapes: HTMLImageElement;
  val: HTMLImageElement | HTMLCanvasElement;
}

function prepareValanceSource(
  valImg: HTMLImageElement
): HTMLImageElement | HTMLCanvasElement {
  if (valImg.naturalHeight <= VH) return valImg;
  const offscreen = document.createElement('canvas');
  offscreen.width = W;
  offscreen.height = VH;
  const octx = offscreen.getContext('2d');
  if (octx) {
    octx.drawImage(valImg, 0, 0, W, VH, 0, 0, W, VH);
  }
  return offscreen;
}

function draw(
  ctx: CanvasRenderingContext2D,
  img: CurtainImages,
  c: number,
  a: number,
  v: number
) {
  // c: curtain slide 0..1, a: tied-back drapes 0..1, v: valance fall 0..1
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(img.scene, 0, 0, W, H);
  const sx = 1 - GATHER * c;
  const keep = a > 0.85 ? 1 - ss((a - 0.85) / 0.15) : 1;
  if (keep > 0) {
    ctx.globalAlpha = keep;
    ctx.drawImage(img.closed, 0, 0, CX, H, 0, 0, CX * sx, H); // left half slides to the left side
    ctx.drawImage(
      img.closed,
      CX,
      0,
      W - CX,
      H,
      W - (W - CX) * sx,
      0,
      (W - CX) * sx,
      H
    ); // right half slides to the right side
  }
  ctx.globalAlpha = a;
  ctx.drawImage(img.drapes, 0, 0, W, H); // drapes tied back with ropes and tassels
  ctx.globalAlpha = 1;
  if (v > 0) ctx.drawImage(img.val, 0, -VH * (1 - eob(v)), W, VH); // valance falls from the top
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => resolve(img)).catch(() => resolve(img));
      } else {
        resolve(img);
      }
    };
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

// ===== MUSIC =====
interface YTPlayerInstance {
  setVolume: (volume: number) => void;
  unMute: () => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  destroy?: () => void;
}

interface YTPlayerEvent {
  target: YTPlayerInstance;
  data: number;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: {
          width?: number | string;
          height?: number | string;
          videoId: string;
          playerVars: Record<string, string | number>;
          events: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: YTPlayerEvent) => void;
            onError?: (event: YTPlayerEvent) => void;
            onAutoplayBlocked?: (event: YTPlayerEvent) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState: {
        UNSTARTED: number;
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
        CUED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
    musicIsOn?: () => boolean;
  }
}

function useInvitationMusic(enabled: boolean) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isUnavailable, setIsUnavailable] = useState(false);

  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const readyRef = useRef(false);
  const unavailableRef = useRef(false);
  const startWhenReadyRef = useRef(true);
  const userTurnedOffRef = useRef(false);
  const wasPlayingBeforeHideRef = useRef(false);
  const isPlayingRef = useRef(false);
  const fadingOutRef = useRef(false);
  const currentVolumeRef = useRef(0);
  const fadeRafRef = useRef<number | null>(null);

  const syncPlaying = useCallback((next: boolean) => {
    isPlayingRef.current = next;
    setIsPlaying(next);
  }, []);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const applyVolume = useCallback((vol0to100: number) => {
    const clamped = clamp(vol0to100, 0, 100);
    currentVolumeRef.current = clamped;
    try {
      if (MUSIC.file) {
        if (audioRef.current) {
          audioRef.current.volume = clamped / 100;
        }
      } else {
        playerRef.current?.setVolume?.(Math.round(clamped));
      }
    } catch {
      // Ignore player errors
    }
  }, []);

  const fadeVolume = useCallback(
    (
      from: number,
      to: number,
      durationSec: number,
      onComplete?: () => void
    ) => {
      cancelFade();
      const durationMs = Math.max(1, durationSec * 1000);
      const startTime = performance.now();
      applyVolume(from);

      const step = (now: number) => {
        const progress = clamp((now - startTime) / durationMs);
        applyVolume(from + (to - from) * progress);
        if (progress < 1) {
          fadeRafRef.current = requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          onComplete?.();
        }
      };

      fadeRafRef.current = requestAnimationFrame(step);
    },
    [applyVolume, cancelFade]
  );

  const pauseMedia = useCallback(() => {
    try {
      if (MUSIC.file) {
        audioRef.current?.pause();
      } else {
        playerRef.current?.pauseVideo?.();
      }
    } catch {
      // Ignore player errors
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let disposed = false;

    if (MUSIC.file) {
      try {
        const audio = new Audio(MUSIC.file);
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = 0;
        audioRef.current = audio;

        const onMetadata = () => {
          if (MUSIC.startAt > 0) {
            try {
              audio.currentTime = MUSIC.startAt;
            } catch {
              // Ignore seek failure
            }
          }
        };
        const onPlay = () => {
          if (!fadingOutRef.current) syncPlaying(true);
        };
        const onPause = () => {
          syncPlaying(false);
        };
        const onAudioError = () => {
          console.warn('Audio music error code:', audio.error?.code ?? 'unknown');
          cancelFade();
          unavailableRef.current = true;
          startWhenReadyRef.current = false;
          setIsUnavailable(true);
          syncPlaying(false);
        };

        audio.addEventListener('loadedmetadata', onMetadata);
        audio.addEventListener('play', onPlay);
        audio.addEventListener('pause', onPause);
        audio.addEventListener('error', onAudioError);
        readyRef.current = true;

        if (
          startWhenReadyRef.current &&
          !userTurnedOffRef.current &&
          !unavailableRef.current &&
          !document.hidden
        ) {
          startWhenReadyRef.current = false;
          applyVolume(0);
          audio
            .play()
            ?.then(() => {
              if (!disposed && !userTurnedOffRef.current) {
                syncPlaying(true);
                fadeVolume(0, MUSIC.volume, 1.2);
              }
            })
            .catch(() => {
              cancelFade();
              syncPlaying(false);
            });
        }

        return () => {
          disposed = true;
          cancelFade();
          audio.removeEventListener('loadedmetadata', onMetadata);
          audio.removeEventListener('play', onPlay);
          audio.removeEventListener('pause', onPause);
          audio.removeEventListener('error', onAudioError);
          try {
            audio.pause();
          } catch {
            // Ignore cleanup failure
          }
          audioRef.current = null;
          readyRef.current = false;
        };
      } catch (err) {
        console.warn('Music init failed:', err);
        return;
      }
    }

    const createYouTubePlayer = () => {
      if (disposed || playerRef.current) return;
      try {
        const host = ytHostRef.current;
        if (!window.YT?.Player || !host) return;
        host.innerHTML = '';
        const targetEl = document.createElement('div');
        targetEl.id = 'yt-player';
        host.appendChild(targetEl);
        playerRef.current = new window.YT.Player('yt-player', {
          width: 1,
          height: 1,
          videoId: MUSIC.youtubeId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            loop: 1,
            playlist: MUSIC.youtubeId,
            start: MUSIC.startAt,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (disposed) return;
              try {
                event.target.setVolume(0);
                readyRef.current = true;
                if (
                  startWhenReadyRef.current &&
                  !userTurnedOffRef.current &&
                  !unavailableRef.current &&
                  !document.hidden
                ) {
                  startWhenReadyRef.current = false;
                  fadingOutRef.current = false;
                  event.target.unMute();
                  event.target.playVideo();
                }
              } catch {
                // Ignore player ready errors
              }
            },
            onStateChange: (event) => {
              if (disposed) return;
              try {
                const YTS = window.YT?.PlayerState;
                if (!YTS) return;
                if (event.data === YTS.ENDED) {
                  event.target.seekTo(MUSIC.startAt, true);
                  event.target.playVideo();
                  return;
                }
                if (event.data === YTS.PLAYING) {
                  if (!fadingOutRef.current) {
                    startWhenReadyRef.current = false;
                    syncPlaying(true);
                    if (
                      currentVolumeRef.current < MUSIC.volume &&
                      fadeRafRef.current === null
                    ) {
                      fadeVolume(currentVolumeRef.current, MUSIC.volume, 1.2);
                    }
                  }
                } else if (
                  event.data === YTS.PAUSED ||
                  event.data === YTS.CUED ||
                  event.data === YTS.UNSTARTED
                ) {
                  syncPlaying(false);
                }
              } catch {
                // Ignore state change errors
              }
            },
            onAutoplayBlocked: () => {
              if (disposed) return;
              cancelFade();
              startWhenReadyRef.current = false;
              syncPlaying(false);
            },
            onError: (event) => {
              if (disposed) return;
              console.warn('YouTube music error code:', event.data);
              cancelFade();
              unavailableRef.current = true;
              startWhenReadyRef.current = false;
              setIsUnavailable(true);
              syncPlaying(false);
            },
          },
        });
      } catch (err) {
        console.warn('YouTube player creation failed:', err);
      }
    };

    try {
      if (window.YT?.Player) {
        createYouTubePlayer();
      } else {
        const previousReady = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          try {
            previousReady?.();
          } catch {
            // Ignore previous callback error
          }
          createYouTubePlayer();
        };

        if (!document.getElementById('yt-iframe-api')) {
          const script = document.createElement('script');
          script.id = 'yt-iframe-api';
          script.src = 'https://www.youtube.com/iframe_api';
          script.async = true;
          script.onerror = () => {
            console.warn('Failed to load YouTube IFrame API');
          };
          document.head.appendChild(script);
        }
      }
    } catch (err) {
      console.warn('YouTube API loader failed:', err);
    }

    return () => {
      disposed = true;
      cancelFade();
      try {
        playerRef.current?.destroy?.();
      } catch {
        // Ignore cleanup failure
      }
      playerRef.current = null;
      readyRef.current = false;
      if (ytHostRef.current) {
        ytHostRef.current.innerHTML = '';
      }
    };
  }, [enabled, cancelFade, fadeVolume, syncPlaying]);

  useEffect(() => {
    const onVisibilityChange = () => {
      try {
        if (document.hidden) {
          if (isPlayingRef.current && !userTurnedOffRef.current) {
            wasPlayingBeforeHideRef.current = true;
          }
          if (isPlayingRef.current || fadingOutRef.current) {
            cancelFade();
            fadingOutRef.current = false;
            pauseMedia();
            syncPlaying(false);
          }
        } else if (
          wasPlayingBeforeHideRef.current &&
          !userTurnedOffRef.current &&
          !unavailableRef.current
        ) {
          wasPlayingBeforeHideRef.current = false;
          fadingOutRef.current = false;
          if (MUSIC.file) {
            audioRef.current?.play()?.catch(() => {});
          } else {
            playerRef.current?.unMute?.();
            playerRef.current?.playVideo?.();
          }
          syncPlaying(true);
          fadeVolume(currentVolumeRef.current, MUSIC.volume, 0.4);
        }
      } catch {
        // Ignore visibility handler errors
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [cancelFade, fadeVolume, pauseMedia, syncPlaying]);

  const startOnFirstTap = useCallback(() => {
    try {
      if (
        unavailableRef.current ||
        userTurnedOffRef.current ||
        isPlayingRef.current
      ) {
        return;
      }
      fadingOutRef.current = false;
      if (MUSIC.file) {
        const audio = audioRef.current;
        if (!audio) return;
        applyVolume(0);
        audio
          .play()
          ?.then(() => {
            syncPlaying(true);
            fadeVolume(0, MUSIC.volume, 1.2);
          })
          .catch(() => {
            cancelFade();
            syncPlaying(false);
          });
        return;
      }

      if (readyRef.current && playerRef.current) {
        playerRef.current.unMute?.();
        applyVolume(0);
        playerRef.current.playVideo?.();
        fadeVolume(0, MUSIC.volume, 1.2);
      } else {
        startWhenReadyRef.current = true;
      }
    } catch {
      // Ensure door animation always proceeds even if music fails
    }
  }, [applyVolume, cancelFade, fadeVolume, syncPlaying]);

  useEffect(() => {
    if (!enabled) return;

    const unlockOnGesture = (event: Event) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest('[data-music-toggle="true"]')
      ) {
        return;
      }
      if (
        !isPlayingRef.current &&
        !userTurnedOffRef.current &&
        !unavailableRef.current &&
        !document.hidden
      ) {
        startOnFirstTap();
      }
    };

    window.addEventListener('pointerdown', unlockOnGesture, { capture: true });
    window.addEventListener('keydown', unlockOnGesture, { capture: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture, {
        capture: true,
      });
      window.removeEventListener('keydown', unlockOnGesture, { capture: true });
    };
  }, [enabled, startOnFirstTap]);

  const toggleMusic = useCallback(() => {
    try {
      if (unavailableRef.current) return;

      if (isPlayingRef.current) {
        userTurnedOffRef.current = true;
        wasPlayingBeforeHideRef.current = false;
        startWhenReadyRef.current = false;
        fadingOutRef.current = true;
        syncPlaying(false);
        fadeVolume(currentVolumeRef.current, 0, 0.4, () => {
          fadingOutRef.current = false;
          pauseMedia();
        });
      } else {
        userTurnedOffRef.current = false;
        fadingOutRef.current = false;
        if (MUSIC.file) {
          const audio = audioRef.current;
          if (!audio) return;
          audio.play()?.catch(() => {});
          syncPlaying(true);
          fadeVolume(currentVolumeRef.current, MUSIC.volume, 0.8);
          return;
        }

        if (readyRef.current && playerRef.current) {
          playerRef.current.unMute?.();
          playerRef.current.playVideo?.();
          syncPlaying(true);
          fadeVolume(currentVolumeRef.current, MUSIC.volume, 0.8);
        } else {
          startWhenReadyRef.current = true;
        }
      }
    } catch {
      // Ignore toggle errors
    }
  }, [fadeVolume, pauseMedia, syncPlaying]);

  useEffect(() => {
    window.musicIsOn = () => isPlayingRef.current;
    return () => {
      window.musicIsOn = () => false;
    };
  }, []);

  return {
    ytHostRef,
    isPlaying,
    isUnavailable,
    startOnFirstTap,
    toggleMusic,
  };
}
// ===== END MUSIC =====

export interface WeddingInvitationStageProps {
  onOpened?: () => void;
}

function GoldSprig({ flipped = false }: { flipped?: boolean }) {
  return (
    <svg
      viewBox="0 0 36 28"
      fill="none"
      aria-hidden="true"
      className={`h-[5cqw] w-auto shrink-0 ${flipped ? '-scale-y-100' : ''}`}
    >
      <path
        d="M18 26V8.5"
        stroke="#B08A47"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M18 1.5C15.5 5 15.5 8.5 18 11.2C20.5 8.5 20.5 5 18 1.5Z"
        fill="#B08A47"
      />
      <path
        d="M17.4 18.8C12 18.2 7.2 14.6 5.6 9.8C10.8 10 15.2 13.4 17.4 18.8Z"
        fill="#B08A47"
      />
      <path
        d="M18.6 18.8C24 18.2 28.8 14.6 30.4 9.8C25.2 10 20.8 13.4 18.6 18.8Z"
        fill="#B08A47"
      />
    </svg>
  );
}

function PlaqueTapPrompt({
  side,
  textFontSizeCqw,
}: {
  side: 'left' | 'right';
  textFontSizeCqw: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`absolute top-[47.5%] ${
        side === 'left' ? 'left-full' : 'left-0'
      } -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center text-center gap-[1.2cqw] pointer-events-none select-none w-[36cqw] max-h-[22cqw]`}
    >
      <GoldSprig />
      <div className="w-[20cqw] h-[1px] bg-[#B08A47]/60" />
      <span
        className="font-cormorant font-bold uppercase tracking-[0.14em] pl-[0.14em] text-[#4A3722] leading-none whitespace-nowrap plaque-tap-text"
        style={{ fontSize: `${textFontSizeCqw}cqw` }}
      >
        TAP TO OPEN
      </span>
      <div className="w-[20cqw] h-[1px] bg-[#B08A47]/60" />
      <GoldSprig flipped />
    </div>
  );
}

export default function WeddingInvitationStage({
  onOpened,
}: WeddingInvitationStageProps) {
  const [assetsReady, setAssetsReady] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [doorsRemoved, setDoorsRemoved] = useState(false);
  const [textFontSizeCqw, setTextFontSizeCqw] = useState(3.2);
  const [scrollUnlocked, setScrollUnlocked] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);

  const {
    ytHostRef,
    isPlaying: isMusicPlaying,
    isUnavailable: isMusicUnavailable,
    startOnFirstTap,
    toggleMusic,
  } = useInvitationMusic(assetsReady);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hasTriggeredRef = useRef(false);
  const hasRevealedHeroRef = useRef(false);
  const hasScrolledRef = useRef(false);
  const onOpenedRef = useRef(onOpened);
  onOpenedRef.current = onOpened;

  const imagesRef = useRef<CurtainImages | null>(null);
  const shellRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const textMeasureRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const doorLeftRef = useRef<HTMLDivElement>(null);
  const doorRightRef = useRef<HTMLDivElement>(null);
  const shadowLeftRef = useRef<HTMLDivElement>(null);
  const shadowRightRef = useRef<HTMLDivElement>(null);
  const seamFlashRef = useRef<HTMLDivElement>(null);
  const seamShimmerRef = useRef<HTMLDivElement>(null);

  // Part 2 Hero Text refs
  const heroLayerRef = useRef<HTMLDivElement>(null);
  const heroHeartRef = useRef<HTMLDivElement>(null);
  const heroTaglineRef = useRef<HTMLParagraphElement>(null);
  const heroDiamondRef = useRef<HTMLDivElement>(null);
  const heroLineLeftRef = useRef<HTMLSpanElement>(null);
  const heroLineRightRef = useRef<HTMLSpanElement>(null);
  const heroGroomRef = useRef<HTMLHeadingElement>(null);
  const heroGroomParentsRef = useRef<HTMLDivElement>(null);
  const heroAmpRef = useRef<HTMLSpanElement>(null);
  const heroBrideRef = useRef<HTMLHeadingElement>(null);
  const heroBrideParentsRef = useRef<HTMLDivElement>(null);
  const heroScrollHintRef = useRef<HTMLDivElement>(null);

  const masterTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const heroRevealTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const shimmerTweenRef = useRef<gsap.core.Tween | null>(null);

  // Preload all Part 1 & Part 2 images and Google Fonts before showing anything
  useEffect(() => {
    let cancelled = false;
    const fontWait =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise<void>((r) => setTimeout(r, 900)),
          ])
        : Promise.resolve();

    Promise.all([
      loadImage(ASSET_URLS.doorLeft),
      loadImage(ASSET_URLS.doorRight),
      loadImage(ASSET_URLS.closed),
      loadImage(ASSET_URLS.open),
      loadImage(ASSET_URLS.valance),
      loadImage(ASSET_URLS.scene),
      loadImage(ASSET_URLS.linen),
      loadImage(ASSET_URLS.vineLeft),
      loadImage(ASSET_URLS.roseCluster),
      loadImage(ASSET_URLS.scratchHeart),
      loadImage(ASSET_URLS.heartBlush),
      loadImage(ASSET_URLS.couple),
      fontWait,
    ]).then(([, , closed, open, valImg, scene]) => {
      if (cancelled) return;
      imagesRef.current = {
        scene,
        closed,
        drapes: open,
        val: prepareValanceSource(valImg),
      };
      setAssetsReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Define --u = 1% of the visible column width in px via ResizeObserver
  useLayoutEffect(() => {
    if (!assetsReady) return;
    const shell = shellRef.current;
    if (!shell) return;

    const updateUnit = () => {
      const width = shell.clientWidth;
      if (width > 0) {
        shell.style.setProperty('--u', `${width / 100}px`);
      }
    };

    updateUnit();
    const ro = new ResizeObserver(updateUnit);
    ro.observe(shell);
    window.addEventListener('resize', updateUnit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateUnit);
    };
  }, [assetsReady]);

  // Guarantee rendered "TAP TO OPEN" width is <= 28cqw (leaving >= 4cqw clear on both sides)
  useLayoutEffect(() => {
    if (!assetsReady) return;
    const measureTextFit = () => {
      const stageEl = stageRef.current;
      const textEl = textMeasureRef.current;
      if (!stageEl || !textEl) return;
      const stageW = stageEl.getBoundingClientRect().width;
      const textW = textEl.getBoundingClientRect().width;
      if (stageW <= 0 || textW <= 0) return;
      const ratioCqw = (textW / stageW) * 100;
      if (ratioCqw > 28) {
        const scaled = Number(((3.2 * 28) / ratioCqw).toFixed(3));
        setTextFontSizeCqw(scaled);
      } else {
        setTextFontSizeCqw(3.2);
      }
    };

    measureTextFit();
    window.addEventListener('resize', measureTextFit);
    return () => window.removeEventListener('resize', measureTextFit);
  }, [assetsReady]);

  // Set initial hidden state for Part 2 hero text elements (or immediate reveal for reduced motion)
  useLayoutEffect(() => {
    if (!assetsReady || hasRevealedHeroRef.current) return;
    const fadeItems = [
      heroHeartRef.current,
      heroTaglineRef.current,
      heroGroomRef.current,
      heroGroomParentsRef.current,
      heroAmpRef.current,
      heroBrideRef.current,
      heroBrideParentsRef.current,
      heroScrollHintRef.current,
    ].filter((el): el is HTMLElement => el !== null);

    if (prefersReducedMotion) {
      gsap.set(fadeItems, { opacity: 1, y: 0, filter: 'none' });
      if (heroDiamondRef.current) {
        gsap.set(heroDiamondRef.current, { opacity: 1, scale: 1 });
      }
      if (heroLineLeftRef.current && heroLineRightRef.current) {
        gsap.set([heroLineLeftRef.current, heroLineRightRef.current], {
          opacity: 1,
          scaleX: 1,
        });
      }
      return;
    }

    gsap.set(fadeItems, { opacity: 0, y: 10, filter: 'blur(5px)' });
    if (heroDiamondRef.current) {
      gsap.set(heroDiamondRef.current, { opacity: 0, scale: 0 });
    }
    if (heroLineLeftRef.current && heroLineRightRef.current) {
      gsap.set([heroLineLeftRef.current, heroLineRightRef.current], {
        opacity: 0,
        scaleX: 0,
      });
    }
  }, [assetsReady, prefersReducedMotion]);

  const startHeroReveal = useCallback(() => {
    if (hasRevealedHeroRef.current) return;
    hasRevealedHeroRef.current = true;

    if (prefersReducedMotion) {
      setScrollUnlocked(true);
      return;
    }

    const tl = gsap.timeline();
    heroRevealTimelineRef.current = tl;

    const revealBlock = (
      el: HTMLElement | null,
      at: number,
      duration = 0.8
    ) => {
      if (!el) return;
      tl.fromTo(
        el,
        { opacity: 0, y: 10, filter: 'blur(5px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration,
          ease: 'power2.out',
          clearProps: 'filter',
        },
        at
      );
    };

    // R+0.00: divider center diamond scales in (0.3s)
    if (heroDiamondRef.current) {
      tl.fromTo(
        heroDiamondRef.current,
        { opacity: 0, scale: 0 },
        { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' },
        0.0
      );
    }

    // R+0.15 to R+0.80: divider lines grow outward from the diamond
    if (heroLineLeftRef.current && heroLineRightRef.current) {
      tl.fromTo(
        [heroLineLeftRef.current, heroLineRightRef.current],
        { opacity: 0, scaleX: 0 },
        { opacity: 1, scaleX: 1, duration: 0.65, ease: 'power2.out' },
        0.15
      );
    }

    revealBlock(heroHeartRef.current, 0.3, 0.8);
    revealBlock(heroTaglineRef.current, 0.5, 0.8);
    revealBlock(heroGroomRef.current, 1.0, 0.9);
    revealBlock(heroGroomParentsRef.current, 1.2, 0.8);
    revealBlock(heroAmpRef.current, 1.55, 0.8);
    revealBlock(heroBrideRef.current, 1.8, 0.9);
    revealBlock(heroBrideParentsRef.current, 2.0, 0.8);
    revealBlock(heroScrollHintRef.current, 2.4, 0.6);

    tl.call(
      () => {
        setScrollUnlocked(true);
      },
      undefined,
      2.4
    );
  }, [prefersReducedMotion]);

  // Draw initial canvas frame (0,0,0 or 1,1,1 for reduced motion) and start idle seam shimmer
  useEffect(() => {
    if (!assetsReady || !imagesRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      if (prefersReducedMotion) {
        draw(ctx, imagesRef.current, 1, 1, 1);
      } else {
        draw(ctx, imagesRef.current, 0, 0, 0);
      }
    }

    if (prefersReducedMotion) {
      setDoorsRemoved(true);
      setScrollUnlocked(true);
      startHeroReveal();
      onOpenedRef.current?.();
      return;
    }

    if (seamShimmerRef.current && !hasTriggeredRef.current) {
      shimmerTweenRef.current = gsap.fromTo(
        seamShimmerRef.current,
        { yPercent: -100 },
        {
          yPercent: 550,
          duration: TIMING.shimmerDuration,
          ease: 'none',
          repeat: -1,
        }
      );
    }

    return () => {
      shimmerTweenRef.current?.kill();
      masterTimelineRef.current?.kill();
      heroRevealTimelineRef.current?.kill();
    };
  }, [assetsReady, prefersReducedMotion, startHeroReveal]);

  const handleOpen = useCallback(() => {
    if (!assetsReady || hasTriggeredRef.current || prefersReducedMotion) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const img = imagesRef.current;
    const doorLeft = doorLeftRef.current;
    const doorRight = doorRightRef.current;
    const shadowLeft = shadowLeftRef.current;
    const shadowRight = shadowRightRef.current;
    const seamFlash = seamFlashRef.current;

    if (
      !ctx ||
      !img ||
      !doorLeft ||
      !doorRight ||
      !shadowLeft ||
      !shadowRight
    ) {
      return;
    }

    hasTriggeredRef.current = true;
    setIsOpening(true);
    shimmerTweenRef.current?.kill();
    startOnFirstTap();

    const state = { T: 0 };
    const tl = gsap.timeline();
    masterTimelineRef.current = tl;

    // 0.00 - 0.20: Seam highlight brightens to opacity 1 and returns
    if (seamFlash) {
      tl.to(
        seamFlash,
        {
          opacity: 1,
          duration: TIMING.pressDuration * 0.45,
          ease: 'power2.out',
        },
        TIMING.pressStart
      ).to(
        seamFlash,
        {
          opacity: 0,
          duration: TIMING.pressDuration * 0.55,
          ease: 'power2.in',
        },
        TIMING.pressStart + TIMING.pressDuration * 0.45
      );
    }

    // 0.15 - 1.75: Doors and attached shadow strips slide open, then remove from DOM
    tl.to(
      [doorLeft, shadowLeft],
      {
        xPercent: -100,
        duration: TIMING.doorsDuration,
        ease: 'power3.inOut',
      },
      TIMING.doorsStart
    )
      .to(
        [doorRight, shadowRight],
        {
          xPercent: 100,
          duration: TIMING.doorsDuration,
          ease: 'power3.inOut',
        },
        TIMING.doorsStart
      )
      .to(
        [shadowLeft, shadowRight],
        {
          opacity: 0,
          duration: 0.2,
          ease: 'power1.in',
        },
        TIMING.doorsStart + TIMING.doorsDuration - 0.2
      )
      .call(
        () => {
          setDoorsRemoved(true);
        },
        undefined,
        TIMING.doorsStart + TIMING.doorsDuration
      );

    // 1.75 - 5.60: Straight slide -> tied-back drapes fade -> valance bounce fall
    tl.to(
      state,
      {
        T: T_END,
        duration: T_END,
        ease: 'none',
        onUpdate: () => {
          const T = state.T;
          if (T >= T_SLIDE[0] - 0.05) {
            draw(
              ctx,
              img,
              eio(clamp((T - T_SLIDE[0]) / (T_SLIDE[1] - T_SLIDE[0]))),
              ss((T - T_TIE[0]) / (T_TIE[1] - T_TIE[0])),
              clamp((T - T_VAL[0]) / (T_VAL[1] - T_VAL[0]))
            );
          }
        },
      },
      0
    ).call(
      () => {
        draw(ctx, img, 1, 1, 1);
        startHeroReveal();
        onOpenedRef.current?.();
      },
      undefined,
      TIMING.endTime
    );
  }, [assetsReady, prefersReducedMotion, startHeroReveal, startOnFirstTap]);

  const handleScroll = useCallback(() => {
    const scroller = scrollerRef.current;
    const hero = heroRef.current;
    const heroLayer = heroLayerRef.current;
    if (!scroller || !hero || !heroLayer) return;

    const H_hero = hero.clientHeight || window.innerHeight;
    const scrollTop = scroller.scrollTop;
    const fadeProgress = Math.min(
      1,
      Math.max(0, (scrollTop - 0.08 * H_hero) / (0.45 * H_hero))
    );
    heroLayer.style.opacity = String(1 - fadeProgress);

    if (scrollTop > 2 && !hasScrolledRef.current) {
      hasScrolledRef.current = true;
      setHasScrolled(true);
    }
  }, []);

  if (!assetsReady) {
    return <div className="invitation-viewport bg-[#6B6D4A]" aria-busy="true" />;
  }

  return (
    <div className="invitation-viewport">
      {/* Desktop backdrop: blurred scene.webp + dark overlay */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 overflow-hidden pointer-events-none"
      >
        <img
          src={ASSET_URLS.scene}
          alt=""
          draggable={false}
          className="w-full h-full object-cover scale-110 blur-[30px]"
        />
        <div className="absolute inset-0 bg-[rgba(40,30,20,0.35)]" />
      </div>

      {/* Responsive Shell */}
      <main ref={shellRef} className="invitation-shell">
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className={`scroller ${scrollUnlocked ? 'scroller--unlocked' : ''}`}
        >
          <section ref={heroRef} className="hero">
            {/* 941:1672 Stage */}
            <div ref={stageRef} className="invitation-stage">
              {/* Layer 1: Canvas (scene + closed curtain slide -> tied-back drapes -> valance) */}
              <canvas
                ref={canvasRef}
                width={W}
                height={H}
                className="absolute inset-0 w-full h-full pointer-events-none select-none"
              />

              {/* Part 2 Hero Text Layer */}
              <div ref={heroLayerRef} className="hero-text-layer">
                <div className="hero-slot hero-slot--heart">
                  <div ref={heroHeartRef}>
                    <Heart
                      className="hero-heart-icon"
                      fill="currentColor"
                      stroke="none"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="hero-slot hero-slot--tagline">
                  <p ref={heroTaglineRef} className="hero-tagline m-0">
                    We&apos;re getting married
                  </p>
                </div>

                <div className="hero-slot hero-slot--divider" aria-hidden="true">
                  <div className="hero-divider">
                    <span
                      ref={heroLineLeftRef}
                      className="hero-divider-line hero-divider-line--left"
                    />
                    <div ref={heroDiamondRef}>
                      <div className="hero-divider-diamond" />
                    </div>
                    <span
                      ref={heroLineRightRef}
                      className="hero-divider-line hero-divider-line--right"
                    />
                  </div>
                </div>

                <div className="hero-slot hero-slot--groom">
                  <h1 ref={heroGroomRef} className="hero-name m-0">
                    {COUPLE_CONFIG.groom}
                  </h1>
                </div>

                <div className="hero-slot hero-slot--top-aligned hero-slot--groom-parents">
                  <div ref={heroGroomParentsRef} className="hero-parents">
                    {COUPLE_CONFIG.groomParents.map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                </div>

                <div className="hero-slot hero-slot--amp">
                  <span ref={heroAmpRef} className="hero-amp">
                    &amp;
                  </span>
                </div>

                <div className="hero-slot hero-slot--bride">
                  <h2 ref={heroBrideRef} className="hero-name m-0">
                    {COUPLE_CONFIG.bride}
                  </h2>
                </div>

                <div className="hero-slot hero-slot--top-aligned hero-slot--bride-parents">
                  <div ref={heroBrideParentsRef} className="hero-parents">
                    {COUPLE_CONFIG.brideParents.map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className={`hero-slot hero-slot--scroll-hint transition-opacity duration-300 ${
                    hasScrolled ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <div ref={heroScrollHintRef}>
                    <ChevronDown
                      className="hero-scroll-chevron"
                      strokeWidth={1.6}
                    />
                  </div>
                </div>
              </div>

              {/* Layer 2: Door Edge Shadow Strips (below doors, above canvas) */}
              {!doorsRemoved && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                >
                  {/* shadow-left translates lockstep with door-left */}
                  <div
                    ref={shadowLeftRef}
                    className="absolute top-0 left-0 w-[50.48%] h-full will-change-transform"
                  >
                    <div className="absolute top-0 left-full w-[5cqw] h-full door-shadow-left" />
                  </div>

                  {/* shadow-right translates lockstep with door-right */}
                  <div
                    ref={shadowRightRef}
                    className="absolute top-0 left-[50.48%] w-[49.52%] h-full will-change-transform"
                  >
                    <div className="absolute top-0 left-[-5cqw] w-[5cqw] h-full door-shadow-right" />
                  </div>
                </div>
              )}

              {/* Layer 3: Doors + Split Plaque Text + Seam Shimmer */}
              {!doorsRemoved && (
                <button
                  type="button"
                  onClick={handleOpen}
                  aria-label="Tap to open wedding invitation"
                  className={`absolute inset-0 w-full h-full p-0 m-0 border-0 bg-transparent focus-visible:outline-none ${
                    isOpening
                      ? 'cursor-default pointer-events-none'
                      : 'cursor-pointer'
                  }`}
                >
                  {/* Invisible width probe at 3.2cqw to enforce <= 28cqw text width */}
                  <span
                    ref={textMeasureRef}
                    aria-hidden="true"
                    className="invisible absolute pointer-events-none font-cormorant font-bold uppercase tracking-[0.14em] pl-[0.14em] text-[3.2cqw] leading-none whitespace-nowrap"
                  >
                    TAP TO OPEN
                  </span>

                  {/* Left Door Half */}
                  <div
                    ref={doorLeftRef}
                    className="absolute top-0 left-0 w-[50.48%] h-full overflow-hidden will-change-transform"
                  >
                    <img
                      src={ASSET_URLS.doorLeft}
                      alt=""
                      draggable={false}
                      className="block w-full h-full object-fill select-none"
                    />
                    <PlaqueTapPrompt
                      side="left"
                      textFontSizeCqw={textFontSizeCqw}
                    />
                  </div>

                  {/* Right Door Half */}
                  <div
                    ref={doorRightRef}
                    className="absolute top-0 left-[50.48%] w-[49.52%] h-full overflow-hidden will-change-transform"
                  >
                    <img
                      src={ASSET_URLS.doorRight}
                      alt=""
                      draggable={false}
                      className="block w-full h-full object-fill select-none"
                    />
                    <PlaqueTapPrompt
                      side="right"
                      textFontSizeCqw={textFontSizeCqw}
                    />
                  </div>

                  {/* Idle Seam Shimmer */}
                  <div
                    aria-hidden="true"
                    className={`absolute top-0 left-[50.48%] -translate-x-1/2 w-[3px] h-full overflow-hidden pointer-events-none transition-opacity duration-150 ${
                      isOpening ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    <div
                      ref={seamShimmerRef}
                      className="w-full h-[22%] opacity-35 will-change-transform seam-shimmer-gradient"
                    />
                  </div>

                  {/* Tap Seam Flash */}
                  <div
                    ref={seamFlashRef}
                    aria-hidden="true"
                    className="absolute top-0 left-[50.48%] -translate-x-1/2 w-[3px] h-full opacity-0 pointer-events-none seam-flash-gradient"
                  />
                </button>
              )}
            </div>
          </section>

          <div id="sections">
            <WelcomeSection
              groom={COUPLE_CONFIG.groom}
              bride={COUPLE_CONFIG.bride}
              scrollerRef={scrollerRef}
              prefersReducedMotion={prefersReducedMotion}
            />
            <Part3Sections
              config={COUPLE_CONFIG}
              scrollerRef={scrollerRef}
              prefersReducedMotion={prefersReducedMotion}
            />
            <Part4Sections
              config={COUPLE_CONFIG}
              scrollerRef={scrollerRef}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>
        </div>

        {/* Layer 4: Fixed UI Overlay (pinned while scroller scrolls) */}
        <div className="absolute inset-0 pointer-events-none z-20">
          {/* Top-right sound toggle */}
          <button
            type="button"
            data-music-toggle="true"
            onClick={(e) => {
              e.stopPropagation();
              toggleMusic();
            }}
            title={isMusicUnavailable ? 'Music unavailable' : undefined}
            aria-label={isMusicPlaying ? 'Turn music off' : 'Turn music on'}
            aria-pressed={isMusicPlaying}
            className={`pointer-events-auto absolute safe-top-control right-[4%] sound-toggle-btn rounded-[8px] bg-[#4B5334] text-white flex items-center justify-center cursor-pointer transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
              isMusicPlaying ? 'sound-toggle-btn--playing' : ''
            }`}
          >
            {isMusicPlaying ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-[55%] h-[55%]"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-[55%] h-[55%]"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </svg>
            )}
          </button>
        </div>

        {/* Hidden YouTube Player Container */}
        {!MUSIC.file && (
          <div ref={ytHostRef} className="yt-player-hidden" aria-hidden="true" />
        )}
      </main>
    </div>
  );
}
