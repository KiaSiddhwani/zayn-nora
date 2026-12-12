import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import gsap from 'gsap';
import { Heart } from 'lucide-react';

export interface PreWeddingEvent {
  readonly title: string;
  readonly when: string;
  readonly where: string;
}

export interface Part4Config {
  readonly groom: string;
  readonly bride: string;
  readonly venueName: string;
  readonly venueAddress: string;
  readonly mapsUrl: string;
  readonly dressCode: {
    readonly women: string;
    readonly men: string;
  };
  readonly preWedding: readonly PreWeddingEvent[];
  readonly transportation: string;
  readonly accommodation: string;
  readonly gifts: string;
  readonly rsvp: {
    readonly endpoint: string;
    readonly whatsapp: string;
  };
  readonly closing: string;
}

export interface Part4SectionsProps {
  config: Part4Config;
  scrollerRef: RefObject<HTMLDivElement | null>;
  prefersReducedMotion: boolean;
}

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

function Part4HeartDivider() {
  return (
    <div aria-hidden="true" className="part3-heart-divider part4-divider-wrap">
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

function MapPinSvgIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="part4-icon"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function ShirtSvgIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="part4-icon"
    >
      <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z" />
    </svg>
  );
}

function PartyPopperSvgIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="part4-icon"
    >
      <path d="M5.8 11.3 2 22l10.7-3.79" />
      <path d="M4 3h.01" />
      <path d="M22 8h.01" />
      <path d="M15 2h.01" />
      <path d="M22 20h.01" />
      <path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10" />
      <path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11-.11.7-.72 1.22-1.43 1.22H17" />
      <path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98-.7.11-1.22.72-1.22 1.43V7" />
      <path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z" />
    </svg>
  );
}

function CarSvgIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="part4-icon"
    >
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
      <circle cx="7" cy="17" r="2" />
      <path d="M9 17h6" />
      <circle cx="17" cy="17" r="2" />
    </svg>
  );
}

function HotelSvgIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="part4-icon"
    >
      <path d="M10 22v-6.57" />
      <path d="M12 11h.01" />
      <path d="M12 7h.01" />
      <path d="M14 15.43V22" />
      <path d="M15 16a5 5 0 0 0-6 0" />
      <path d="M16 11h.01" />
      <path d="M16 7h.01" />
      <path d="M8 11h.01" />
      <path d="M8 7h.01" />
      <rect x="4" y="2" width="16" height="20" rx="2" />
    </svg>
  );
}

function GiftSvgIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="part4-icon"
    >
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
    </svg>
  );
}

function MailSvgIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="part4-icon"
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function UsersSmallSvgIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="rsvp-label-icon"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function SelectChevronSvgIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="rsvp-select-chevron"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function Part4SectionShell({
  icon,
  heading,
  scrollerRef,
  prefersReducedMotion,
  children,
}: {
  icon: ReactNode;
  heading: ReactNode;
  scrollerRef: RefObject<HTMLDivElement | null>;
  prefersReducedMotion: boolean;
  children: ReactNode;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const blocks = [headerRef.current, contentRef.current].filter(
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
    const blocks = [headerRef.current, contentRef.current].filter(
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

  return (
    <section ref={sectionRef} className="part4-section">
      <div ref={headerRef} className="part4-header-stack">
        <WavySeparator />
        {icon}
        <h2 className="part3-script-heading part4-heading">{heading}</h2>
        <Part4HeartDivider />
      </div>

      <div ref={contentRef} className="part4-content">
        {children}
      </div>
    </section>
  );
}

function SectionGRsvp({
  config,
  scrollerRef,
  prefersReducedMotion,
}: Part4SectionsProps) {
  const [name, setName] = useState('');
  const [attending, setAttending] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; attending?: string }>(
    {}
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const nextErrors: { name?: string; attending?: string } = {};
    if (!trimmedName) {
      nextErrors.name = 'Please enter your name';
    }
    if (!attending) {
      nextErrors.attending = 'Please let us know if you will attend';
    }
    if (nextErrors.name || nextErrors.attending) {
      setErrors(nextErrors);
      setSubmitError('');
      return;
    }

    setErrors({});
    setSubmitError('');

    const payload = {
      name: trimmedName,
      attending,
      message: message.trim(),
      at: new Date().toISOString(),
    };

    const endpoint = config.rsvp.endpoint.trim();
    const whatsappDigits = config.rsvp.whatsapp.replace(/\D/g, '');

    if (endpoint) {
      setSubmitting(true);
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error(`RSVP submission failed with status ${res.status}`);
        }
        setSubmittedName(trimmedName);
      } catch {
        setSubmitError('Something went wrong, please try again');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (whatsappDigits) {
      const attendingText =
        attending === 'yes'
          ? 'Yes, I will be there'
          : "Sorry, I can't make it";
      const lines = [
        `RSVP for ${config.groom} & ${config.bride}`,
        `Name: ${trimmedName}`,
        `Attending: ${attendingText}`,
      ];
      if (payload.message) {
        lines.push(`Message: ${payload.message}`);
      }
      const waUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        lines.join('\n')
      )}`;
      const link = document.createElement('a');
      link.href = waUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setSubmittedName(trimmedName);
      return;
    }

    console.log('RSVP submission:', payload);
    setSubmittedName(trimmedName);
  };

  return (
    <Part4SectionShell
      icon={<MailSvgIcon />}
      heading="RSVP"
      scrollerRef={scrollerRef}
      prefersReducedMotion={prefersReducedMotion}
    >
      {submittedName !== null ? (
        <div className="rsvp-thankyou" role="status" aria-live="polite">
          <h3 className="part3-script-heading">
            Thank you, {submittedName}!
          </h3>
          <div className="rsvp-thankyou-body">
            <span>Your response has been received.</span>
            <Heart
              className="rsvp-thankyou-heart"
              fill="currentColor"
              stroke="none"
              aria-hidden="true"
            />
          </div>
        </div>
      ) : (
        <form className="rsvp-form" onSubmit={handleSubmit} noValidate>
          <div className="rsvp-field-group">
            <label htmlFor="rsvp-name" className="rsvp-label">
              Your Name *
            </label>
            <input
              id="rsvp-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.name)}
              className="rsvp-input"
            />
            {errors.name && <p className="rsvp-error">{errors.name}</p>}
          </div>

          <div className="rsvp-field-group">
            <label htmlFor="rsvp-attending" className="rsvp-label">
              <UsersSmallSvgIcon />
              <span>Will you be attending? *</span>
            </label>
            <div className="rsvp-control-wrap">
              <select
                id="rsvp-attending"
                name="attending"
                value={attending}
                onChange={(e) => {
                  setAttending(e.target.value);
                  if (errors.attending) {
                    setErrors((prev) => ({ ...prev, attending: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.attending)}
                className={`rsvp-select ${
                  attending === '' ? 'rsvp-select--placeholder' : ''
                }`}
              >
                <option value="" disabled>
                  Select...
                </option>
                <option value="yes">Yes, I will be there</option>
                <option value="no">Sorry, I can&apos;t make it</option>
              </select>
              <SelectChevronSvgIcon />
            </div>
            {errors.attending && (
              <p className="rsvp-error">{errors.attending}</p>
            )}
          </div>

          <div className="rsvp-field-group">
            <label htmlFor="rsvp-message" className="rsvp-label">
              Your Message
            </label>
            <textarea
              id="rsvp-message"
              name="message"
              placeholder="Write your wishes..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="rsvp-textarea"
            />
          </div>

          {submitError && <p className="rsvp-error">{submitError}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="rsvp-submit-btn"
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      )}
    </Part4SectionShell>
  );
}

function renderClosingText(closing: string) {
  if (closing.includes('\n')) {
    const parts = closing.split('\n');
    return parts.map((line, index) => (
      <span key={index}>
        {line}
        {index < parts.length - 1 && <br />}
      </span>
    ));
  }
  const defaultBreak = "We can't wait to ";
  if (closing.startsWith(defaultBreak)) {
    return (
      <>
        We can&apos;t wait to
        <br />
        {closing.slice(defaultBreak.length)}
      </>
    );
  }
  return closing;
}

function SectionHClosing({
  config,
  scrollerRef,
  prefersReducedMotion,
}: Part4SectionsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const topSepRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const signatureRef = useRef<HTMLDivElement>(null);
  const bottomSepRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const blocks = [
      topSepRef.current,
      messageRef.current,
      signatureRef.current,
      bottomSepRef.current,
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
    const leadBlocks = [topSepRef.current, messageRef.current].filter(
      (el): el is NonNullable<typeof el> => el !== null
    );
    const sigBlocks = [signatureRef.current, bottomSepRef.current].filter(
      (el): el is NonNullable<typeof el> => el !== null
    );
    if (!section || leadBlocks.length === 0) return;

    let tl: gsap.core.Timeline | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        tl = gsap.timeline();
        tl.to(
          leadBlocks,
          {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: 'power2.out',
          },
          0
        );
        if (sigBlocks.length > 0) {
          tl.to(
            sigBlocks,
            {
              opacity: 1,
              y: 0,
              duration: 1.2,
              ease: 'power2.out',
            },
            0.4
          );
        }
      },
      { root: scrollerRef.current ?? null, threshold: 0.25 }
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      tl?.kill();
    };
  }, [prefersReducedMotion, scrollerRef]);

  return (
    <section ref={sectionRef} className="closing-section">
      <div ref={topSepRef}>
        <WavySeparator />
      </div>
      <p ref={messageRef} className="closing-message">
        {renderClosingText(config.closing)}
      </p>
      <div ref={signatureRef} className="closing-signature">
        {config.groom} &amp; {config.bride}
      </div>
      <div ref={bottomSepRef}>
        <WavySeparator />
      </div>
    </section>
  );
}

function SectionFooterCredits({
  scrollerRef,
  prefersReducedMotion,
}: {
  scrollerRef: RefObject<HTMLDivElement | null>;
  prefersReducedMotion: boolean;
}) {
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    if (prefersReducedMotion) {
      gsap.set(content, { opacity: 1, y: 0 });
    } else {
      gsap.set(content, { opacity: 0, y: 14 });
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const footer = footerRef.current;
    const content = contentRef.current;
    if (!footer || !content) return;

    let tween: gsap.core.Tween | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        tween = gsap.to(content, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power2.out',
        });
      },
      { root: scrollerRef.current ?? null, threshold: 0.2 }
    );
    observer.observe(footer);
    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [prefersReducedMotion, scrollerRef]);

  return (
    <footer ref={footerRef} className="credits-footer">
      <div ref={contentRef} className="w-full flex flex-col items-center">
        <p className="credits-label">Design by</p>
        <p className="credits-names">Invite Vid &amp; M.Art Studio</p>
        <div className="credits-logos">
          <div className="credits-logo-card">
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-11-30_at_5.08.39_PM_384f57c7.jpeg"
              alt="Invite Vid logo"
              draggable={false}
              className="credits-logo-img credits-logo-img--invitevid"
            />
          </div>
          <div className="credits-logo-card">
            <img
              src="/assets/aistudio/mart-logo1_d4626084.png"
              alt="M.Art Studio logo"
              draggable={false}
              className="credits-logo-img credits-logo-img--mart"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function Part4Sections({
  config,
  scrollerRef,
  prefersReducedMotion,
}: Part4SectionsProps) {
  return (
    <div id="part4">
      {/* A) Venue */}
      <Part4SectionShell
        icon={<MapPinSvgIcon />}
        heading="Venue"
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      >
        <h3 className="venue-name">{config.venueName}</h3>
        <div className="venue-address">{config.venueAddress}</div>
        <a
          href={config.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="venue-map-btn"
        >
          View on Google Maps
        </a>
      </Part4SectionShell>

      {/* B) Dress Code */}
      <Part4SectionShell
        icon={<ShirtSvgIcon />}
        heading="Dress Code"
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      >
        <div className="dress-groups">
          <div className="dress-group">
            <h3 className="dress-label">Women</h3>
            <span aria-hidden="true" className="dress-hairline" />
            <p className="part4-body-text dress-text">
              {config.dressCode.women}
            </p>
          </div>
          <div className="dress-group">
            <h3 className="dress-label">Men</h3>
            <span aria-hidden="true" className="dress-hairline" />
            <p className="part4-body-text dress-text">{config.dressCode.men}</p>
          </div>
        </div>
      </Part4SectionShell>

      {/* C) Pre-Wedding Events */}
      <Part4SectionShell
        icon={<PartyPopperSvgIcon />}
        heading={
          <>
            Pre-Wedding
            <br />
            Events
          </>
        }
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      >
        <div className="prewedding-list">
          {config.preWedding.map((ev) => (
            <div key={ev.title} className="prewedding-item">
              <h3 className="prewedding-title">{ev.title}</h3>
              <div className="prewedding-meta">
                <div>{ev.when}</div>
                <div>{ev.where}</div>
              </div>
            </div>
          ))}
        </div>
      </Part4SectionShell>

      {/* D) Transportation */}
      <Part4SectionShell
        icon={<CarSvgIcon />}
        heading="Transportation"
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      >
        <p className="part4-body-text">{config.transportation}</p>
      </Part4SectionShell>

      {/* E) Accommodation */}
      <Part4SectionShell
        icon={<HotelSvgIcon />}
        heading="Accommodation"
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      >
        <p className="part4-body-text">{config.accommodation}</p>
      </Part4SectionShell>

      {/* F) Gifts */}
      <Part4SectionShell
        icon={<GiftSvgIcon />}
        heading="Gifts"
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      >
        <p className="part4-body-text">{config.gifts}</p>
      </Part4SectionShell>

      {/* G) RSVP */}
      <SectionGRsvp
        config={config}
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* H) Closing Message & End of Page */}
      <SectionHClosing
        config={config}
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* Footer Credits */}
      <SectionFooterCredits
        scrollerRef={scrollerRef}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* Bottom Rose Clusters closing the side vine borders */}
      <img
        src="/assets/rose-cluster.png"
        alt=""
        draggable={false}
        aria-hidden="true"
        className="bottom-rose-cluster bottom-rose-cluster--left"
      />
      <img
        src="/assets/rose-cluster.png"
        alt=""
        draggable={false}
        aria-hidden="true"
        className="bottom-rose-cluster bottom-rose-cluster--right"
      />
    </div>
  );
}
