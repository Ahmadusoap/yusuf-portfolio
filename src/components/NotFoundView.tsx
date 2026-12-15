import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import type { Theme } from '../hooks/useTheme';
import { MaskedWords } from './KineticText';
import { Magnetic } from './Magnetic';
import { SplitRollText } from './SplitRollText';

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface NotFoundViewProps {
  theme: Theme;
  onToggleTheme: () => void;
  onReturnHome: () => void;
  isRevealed: boolean;
  reducedMotion: boolean;
}

export function NotFoundView({
  theme,
  onToggleTheme,
  onReturnHome,
  isRevealed,
  reducedMotion,
}: NotFoundViewProps) {
  return (
    <div className="relative z-10 min-h-[100svh] w-full">
      {/* Minimal Borderless Top Bar for Theme Parity & Direct Home Return */}
      <header className="sticky top-0 z-40 h-[54px] w-full bg-[var(--bg)]/95 backdrop-blur-[2px]">
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onReturnHome}
            className="font-display pressable split-roll-trigger inline-flex min-h-[44px] cursor-pointer items-center border-0 bg-transparent p-0 text-[15px] font-semibold tracking-[-0.02em] text-[var(--ink)]"
          >
            <SplitRollText text="Yusuf" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="pressable inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[var(--ink)] hover:bg-[var(--surface-hover)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </div>
        <div className="h-px w-full bg-[var(--border)]" />
      </header>

      {/* Protected Central Editorial Corridor (measured live by EyeWallCanvas) */}
      <div
        id="editorial-corridor"
        className="corridor-surface px-5 sm:px-8 md:max-w-[600px] lg:max-w-[680px] xl:max-w-[780px]"
      >
        <main
          id="main-content"
          className="relative flex min-h-[calc(100svh-54px)] flex-col justify-center pt-[124px] pb-[132px] md:py-16"
        >
          <div id="hero-content-box" className="mx-auto w-full text-left md:text-center">
            {/* Minimal Hand-Drawn Eye Mark + Quiet 404 Whisper */}
            <motion.div
              initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: reducedMotion ? 0 : 8 }}
              transition={{ duration: reducedMotion ? 0.2 : 0.52, ease: EDITORIAL_EASE }}
              className="mb-6 inline-flex items-center gap-3 text-[var(--ink-secondary)]"
            >
              <svg
                width="36"
                height="18"
                viewBox="0 0 36 18"
                fill="none"
                aria-hidden="true"
                className="text-[var(--ink)]"
              >
                <path
                  d="M 2 9 Q 18 -1, 34 9 Q 18 19, 2 9 Z"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinejoin="round"
                />
                <circle cx="18" cy="9" r="4.2" stroke="currentColor" strokeWidth="1.15" />
                <circle cx="18" cy="9" r="1.9" fill="currentColor" />
              </svg>
              <span className="font-mono text-xs tracking-[0.14em] text-[var(--ink-secondary)]">
                404
              </span>
            </motion.div>

            {/* Kinetic Display Headline */}
            <h1 className="font-display m-0 text-[clamp(2.65rem,5.7vw,4.75rem)] font-semibold leading-[1.02] text-[var(--ink)]">
              <MaskedWords
                text="Nothing here."
                immediate
                ready={isRevealed}
                baseDelay={0.04}
                staggerStep={0.07}
                duration={0.78}
                reducedMotion={reducedMotion}
              />
            </h1>

            {/* Concise Human Subcopy */}
            <motion.p
              initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: reducedMotion ? 0 : 10 }}
              transition={{
                duration: reducedMotion ? 0.2 : 0.56,
                delay: reducedMotion ? 0 : 0.16,
                ease: EDITORIAL_EASE,
              }}
              className="mx-auto mt-6 max-w-[30rem] text-[clamp(1.04rem,1.8vw,1.25rem)] leading-[1.52] text-[var(--ink-secondary)]"
            >
              The page you&apos;re looking for doesn&apos;t exist, or it moved somewhere else.
            </motion.p>

            {/* Single Borderless Magnetic Return Action */}
            <motion.div
              initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: reducedMotion ? 0 : 12 }}
              transition={{
                duration: reducedMotion ? 0.2 : 0.56,
                delay: reducedMotion ? 0 : 0.24,
                ease: EDITORIAL_EASE,
              }}
              className="mt-9 flex justify-start md:justify-center"
            >
              <Magnetic reducedMotion={reducedMotion}>
                <button
                  type="button"
                  onClick={onReturnHome}
                  className="pressable split-roll-trigger inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full border-0 bg-[var(--ink)] px-6 text-sm font-medium text-[var(--bg)] hover:opacity-88"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                  <SplitRollText text="Back to portfolio" />
                </button>
              </Magnetic>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}
