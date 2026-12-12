import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { Heart } from 'lucide-react';

export interface WelcomeSectionProps {
  groom: string;
  bride: string;
  scrollerRef: RefObject<HTMLDivElement | null>;
  prefersReducedMotion: boolean;
}

function WelcomeDivider({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`welcome-divider ${className}`}>
      <span className="welcome-divider-line" />
      <Heart
        className="welcome-divider-heart"
        fill="currentColor"
        stroke="none"
      />
      <span className="welcome-divider-line" />
    </div>
  );
}

export default function WelcomeSection({
  groom,
  bride,
  scrollerRef,
  prefersReducedMotion,
}: WelcomeSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const block1Ref = useRef<HTMLDivElement>(null);
  const block2Ref = useRef<HTMLParagraphElement>(null);
  const block3Ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const blocks = [block1Ref.current, block2Ref.current, block3Ref.current].filter(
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
    const blocks = [block1Ref.current, block2Ref.current, block3Ref.current].filter(
      (el): el is NonNullable<typeof el> => el !== null
    );
    if (!section || blocks.length === 0) return;

    let tween: gsap.core.Tween | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || !entry.isIntersecting) return;
        observer.disconnect();
        tween = gsap.to(blocks, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.15,
          ease: 'power2.out',
        });
      },
      {
        root: scrollerRef.current ?? null,
        threshold: 0.25,
      }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [prefersReducedMotion, scrollerRef]);

  return (
    <section ref={sectionRef} className="welcome-section">
      <img
        src="/assets/rose-cluster.png"
        alt=""
        draggable={false}
        aria-hidden="true"
        className="welcome-rose-cluster welcome-rose-cluster--left"
      />
      <img
        src="/assets/rose-cluster.png"
        alt=""
        draggable={false}
        aria-hidden="true"
        className="welcome-rose-cluster welcome-rose-cluster--right"
      />

      <div className="welcome-content">
        <div ref={block1Ref}>
          <WelcomeDivider />
        </div>

        <p ref={block2Ref} className="welcome-paragraph">
          We are honored to welcome you to the Wedding ceremony of {groom} &amp;{' '}
          {bride}. As they begin their journey together in faith and love,
          <br />
          we thank you for being part of this blessed occasion
          <Heart
            className="welcome-inline-heart"
            fill="currentColor"
            stroke="none"
            aria-hidden="true"
          />
        </p>

        <div ref={block3Ref} className="welcome-divider--bottom">
          <WelcomeDivider />
        </div>
      </div>
    </section>
  );
}
