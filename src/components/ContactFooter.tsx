import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { IDENTITY, RESUME_DOWNLOAD_FILENAME, RESUME_PDF_PATH } from '../data/portfolio';
import { KineticLines } from './KineticText';
import { Magnetic } from './Magnetic';
import { useSmoothScroll } from './SmoothScrollProvider';
import { useSound } from './SoundProvider';
import { SplitRollText } from './SplitRollText';

interface ContactFooterProps {
  onOpenPostcard: () => void;
  onCopyEmail: () => void;
  emailCopied: boolean;
  reducedMotion: boolean;
}

export function ContactFooter({
  onOpenPostcard,
  onCopyEmail,
  emailCopied,
  reducedMotion,
}: ContactFooterProps) {
  const { scrollTo } = useSmoothScroll();
  const { playTick } = useSound();

  return (
    <footer
      id="contact-footer"
      aria-labelledby="contact-heading"
      className="pt-20 pb-14 md:pt-28"
    >
      <p className="m-0 mb-4 text-sm font-medium text-[var(--ink-secondary)]">
        Say hello
      </p>

      {/* Warm Human Kinetic Display Headline */}
      <h2
        id="contact-heading"
        className="font-display m-0 text-[clamp(2.35rem,5.4vw,4.35rem)] font-semibold leading-[1.02] text-[var(--ink)]"
      >
        <KineticLines
          lines={["Let's make", 'something worth', 'remembering.']}
          stepDelay={0.08}
          duration={0.76}
          reducedMotion={reducedMotion}
        />
      </h2>

      {/* Primary CTA ("Send me a note →" opens Studio Postcard) + One-Click Email Copy */}
      <div className="mt-10 flex flex-wrap items-center gap-6">
        <Magnetic reducedMotion={reducedMotion}>
          <button
            type="button"
            onClick={onOpenPostcard}
            className="pressable split-roll-trigger inline-flex min-h-[50px] cursor-pointer items-center gap-2.5 rounded-full border-0 bg-[var(--ink)] px-7 text-sm font-medium text-[var(--bg)] hover:opacity-88"
          >
            <SplitRollText text="Send me a note" />
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </Magnetic>

        <Magnetic reducedMotion={reducedMotion}>
          <button
            type="button"
            onClick={onCopyEmail}
            aria-label={`Copy email address ${IDENTITY.email}`}
            className="pressable editorial-link inline-flex min-h-[44px] cursor-pointer items-center gap-2 border-0 bg-transparent px-1 py-1.5 text-sm font-medium text-[var(--ink)]"
          >
            {emailCopied ? (
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0 opacity-70" strokeWidth={1.6} aria-hidden="true" />
            )}
            <span>
              {emailCopied ? `Copied — ${IDENTITY.email}` : IDENTITY.email}
            </span>
          </button>
        </Magnetic>

        <span className="sr-only" aria-live="polite">
          {emailCopied ? `Copied ${IDENTITY.email} to clipboard` : ''}
        </span>
      </div>

      {/* Open Borderless Two-Column Contact Directory */}
      <div className="mt-14 grid grid-cols-1 gap-8 border-b border-[var(--border)] pb-10 sm:grid-cols-2 sm:gap-12">
        <div className="space-y-5">
          <div>
            <span className="block text-xs text-[var(--ink-secondary)]">
              Based in
            </span>
            <span className="mt-1 block text-sm font-medium text-[var(--ink)]">
              {IDENTITY.location}
            </span>
          </div>
          <div>
            <span className="block text-xs text-[var(--ink-secondary)]">
              Phone
            </span>
            <a
              href={`tel:${IDENTITY.phone.replace(/-/g, '')}`}
              className="underline-draw split-roll-trigger mt-1 inline-block text-sm font-medium text-[var(--ink)] no-underline"
            >
              <SplitRollText text={IDENTITY.phone} />
            </a>
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-5">
          <a
            href={IDENTITY.github}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable split-roll-trigger group flex min-h-[44px] items-center justify-between text-sm font-medium text-[var(--ink)] no-underline"
          >
            <span className="min-w-0">
              <span className="block text-xs text-[var(--ink-secondary)]">GitHub</span>
              <span className="mt-0.5 block break-all text-sm">
                <SplitRollText text={IDENTITY.githubHandle} />
              </span>
            </span>
            <ArrowUpRight className="ml-2 h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]" strokeWidth={1.6} aria-hidden="true" />
          </a>

          <a
            href={IDENTITY.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable split-roll-trigger group flex min-h-[44px] items-center justify-between text-sm font-medium text-[var(--ink)] no-underline"
          >
            <span className="min-w-0">
              <span className="block text-xs text-[var(--ink-secondary)]">LinkedIn</span>
              <span className="mt-0.5 block break-all text-sm">
                <SplitRollText text="/in/ahmad-yusuf-3b49a3280" />
              </span>
            </span>
            <ArrowUpRight className="ml-2 h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]" strokeWidth={1.6} aria-hidden="true" />
          </a>

          <a
            href={RESUME_PDF_PATH}
            download={RESUME_DOWNLOAD_FILENAME}
            onClick={playTick}
            className="pressable split-roll-trigger group flex min-h-[44px] items-center justify-between text-sm font-medium text-[var(--ink)] no-underline"
          >
            <span className="min-w-0">
              <span className="block text-xs text-[var(--ink-secondary)]">Resume</span>
              <span className="mt-0.5 block text-sm">
                <SplitRollText text="Download Resume (PDF)" />
              </span>
            </span>
            <ArrowDown className="ml-2 h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-[var(--ink)]" strokeWidth={1.6} aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Borderless Closing Line */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-secondary)]">
        <span>© 2026 {IDENTITY.fullName}</span>
        <button
          type="button"
          onClick={() => scrollTo(0)}
          className="pressable split-roll-trigger editorial-link inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border-0 bg-transparent px-0.5 py-1 text-xs font-medium text-[var(--ink)]"
        >
          <SplitRollText text="Back to top" />
          <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
