import { ArrowDown } from 'lucide-react';
import { motion } from 'motion/react';
import { IDENTITY } from '../data/portfolio';
import { MaskedWords } from './KineticText';
import { Magnetic } from './Magnetic';
import { useSmoothScroll } from './SmoothScrollProvider';
import { SplitRollText } from './SplitRollText';

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface HeroSectionProps {
  onOpenPalette: (viaPointer?: boolean) => void;
  isRevealed: boolean;
  reducedMotion: boolean;
}

export function HeroSection({ onOpenPalette, isRevealed, reducedMotion }: HeroSectionProps) {
  const { scrollTo } = useSmoothScroll();

  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative flex min-h-[calc(100svh-54px)] flex-col justify-center pt-[124px] pb-[132px] md:py-16"
    >
      <div id="hero-content-box" className="mx-auto w-full text-left md:text-center">
        {/* Warm Human Eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
          animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: reducedMotion ? 0 : 8 }}
          transition={{ duration: reducedMotion ? 0.2 : 0.55, ease: EDITORIAL_EASE }}
          className="m-0 mb-4 text-[15px] font-medium tracking-[-0.01em] text-[var(--ink-secondary)]"
        >
          Greetings, I am
        </motion.p>

        {/* Lead: Word-by-Word Masked Upward Display Headline */}
        <h1 className="font-display m-0 text-[clamp(2.65rem,5.7vw,4.85rem)] font-semibold leading-[1.0] text-[var(--ink)]">
          <MaskedWords
            text={IDENTITY.displayName}
            immediate
            ready={isRevealed}
            baseDelay={0.04}
            staggerStep={0.065}
            duration={0.8}
            reducedMotion={reducedMotion}
          />
        </h1>

        {/* Support: Expressive Word-by-Word Role Claim */}
        <p className="mx-auto mt-6 max-w-[34rem] text-[clamp(1.08rem,1.95vw,1.38rem)] font-normal leading-[1.46] text-[var(--ink-secondary)] md:mt-7">
          <MaskedWords
            text="Software Developer crafting interactive frontends, mobile systems, and bulletproof QA."
            immediate
            ready={isRevealed}
            baseDelay={0.22}
            staggerStep={0.028}
            duration={0.72}
            reducedMotion={reducedMotion}
          />
        </p>

        {/* Natural Open Metadata Line */}
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: reducedMotion ? 0 : 12 }}
          transition={{
            duration: reducedMotion ? 0.2 : 0.6,
            delay: reducedMotion ? 0 : 0.42,
            ease: EDITORIAL_EASE,
          }}
          className="mt-8 flex flex-wrap items-center justify-start gap-x-3 gap-y-1.5 text-[13px] text-[var(--ink-secondary)] md:justify-center"
        >
          <span>Seri Kembangan, Malaysia</span>
          <span aria-hidden="true" className="opacity-45">
            •
          </span>
          <span>UniKL MIIT Software Engineering</span>
          <span aria-hidden="true" className="opacity-45">
            •
          </span>
          <span>Frontend, Mobile &amp; QA</span>
        </motion.div>

        {/* Two Borderless Editorial Actions */}
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: reducedMotion ? 0 : 14 }}
          transition={{
            duration: reducedMotion ? 0.2 : 0.62,
            delay: reducedMotion ? 0 : 0.5,
            ease: EDITORIAL_EASE,
          }}
          className="mt-9 flex flex-wrap items-center justify-start gap-5 md:justify-center"
        >
          <Magnetic reducedMotion={reducedMotion}>
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#work');
              }}
              className="pressable split-roll-trigger inline-flex min-h-[46px] items-center gap-2.5 rounded-full border-0 bg-[var(--ink)] px-6 text-sm font-medium text-[var(--bg)] no-underline hover:opacity-88"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--bg)]" aria-hidden="true" />
              <SplitRollText text="Explore Work" />
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            </a>
          </Magnetic>

          <Magnetic reducedMotion={reducedMotion}>
            <button
              type="button"
              onClick={() => onOpenPalette(true)}
              className="pressable editorial-link split-roll-trigger inline-flex min-h-[44px] cursor-pointer items-center gap-2 border-0 bg-transparent px-1 py-1.5 text-sm font-medium text-[var(--ink)]"
            >
              <SplitRollText text="Quick jump" />
              <span className="font-mono text-[11px] text-[var(--ink-secondary)]">· ⌘K</span>
            </button>
          </Magnetic>
        </motion.div>
      </div>
    </section>
  );
}
