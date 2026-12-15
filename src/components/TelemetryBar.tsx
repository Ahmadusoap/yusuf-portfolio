import { Menu, Moon, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { NAV_ITEMS } from '../data/portfolio';
import type { Theme } from '../hooks/useTheme';
import { useSmoothScroll } from './SmoothScrollProvider';
import { useSound } from './SoundProvider';
import { SplitRollText } from './SplitRollText';

function formatMalaysiaTime(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kuala_Lumpur',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function MalaysiaClock() {
  const [timeStr, setTimeStr] = useState<string>(() => formatMalaysiaTime(new Date()));

  useEffect(() => {
    const update = () => setTimeStr(formatMalaysiaTime(new Date()));
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);

  return <span>Kuala Lumpur · {timeStr}</span>;
}

interface TelemetryBarProps {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenPalette: (viaPointer?: boolean) => void;
  onOpenPostcard: () => void;
  reducedMotion: boolean;
}

export function TelemetryBar({
  theme,
  onToggleTheme,
  onOpenPalette,
  onOpenPostcard,
  reducedMotion,
}: TelemetryBarProps) {
  const { scrollTo } = useSmoothScroll();
  const { soundEnabled, toggleSound, playTick } = useSound();
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 34,
    mass: 0.35,
  });

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      Boolean,
    ) as HTMLElement[];
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.25, 0.5] },
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (id === 'contact') {
      onOpenPostcard();
      return;
    }
    playTick();
    scrollTo(`#${id}`);
  };

  return (
    <header className="sticky top-0 z-40 h-[54px] w-full bg-[var(--bg)]/95 backdrop-blur-[2px]">
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Warm Human Name + Local Kuala Lumpur Time */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              playTick();
              scrollTo(0);
            }}
            className="font-display pressable split-roll-trigger inline-flex min-h-[44px] items-center text-[15px] font-semibold tracking-[-0.02em] text-[var(--ink)] no-underline"
            aria-label="Yusuf — Scroll to top"
          >
            <SplitRollText text="Yusuf" />
          </a>

          <span className="hidden text-xs text-[var(--ink-secondary)] opacity-35 sm:inline" aria-hidden="true">
            ·
          </span>

          <div className="hidden text-xs text-[var(--ink-secondary)] sm:block">
            <MalaysiaClock />
          </div>
        </div>

        {/* Center Borderless Split-Roll Nav (Desktop / Tablet >= 768px) */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`pressable split-roll-trigger inline-flex min-h-[44px] items-center gap-1.5 px-3 text-[13.5px] font-medium no-underline transition-colors ${
                  isActive
                    ? 'text-[var(--ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {isActive && (
                  <span className="inline-block h-1 w-1 rounded-full bg-[var(--ink)]" aria-hidden="true" />
                )}
                <SplitRollText text={item.label} />
              </a>
            );
          })}
        </nav>

        {/* Right Borderless Controls: Available for work + Theme Toggle + ⌘K + Mobile Menu */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onOpenPostcard}
            className="pressable hidden cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] lg:inline-flex"
          >
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--ink)]"
              aria-hidden="true"
            />
            <span>Available for work</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute subtle sound effects' : 'Enable subtle sound effects'}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Sound on' : 'Sound muted'}
            className={`pressable inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent hover:bg-[var(--surface-hover)] ${
              soundEnabled ? 'text-[var(--ink)]' : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            )}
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

          <button
            type="button"
            onClick={() => onOpenPalette(true)}
            aria-label="Open command palette (Command K)"
            className="font-tech pressable split-roll-trigger inline-flex h-[34px] cursor-pointer items-center rounded-full border-0 bg-[var(--surface-hover)] px-3 text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)]"
          >
            <SplitRollText text="⌘K" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="pressable inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[var(--ink)] hover:bg-[var(--surface-hover)] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Minimal Bottom Hairline + Scroll Progress Indicator */}
      <div className="relative h-px w-full bg-[var(--border)]">
        <motion.div
          aria-hidden="true"
          style={{ scaleX: reducedMotion ? scrollYProgress : smoothProgress }}
          className="h-[1.5px] w-full origin-left bg-[var(--ink)] will-change-transform"
        />
      </div>

      {/* Borderless Mobile Navigation Sheet (< 768px) */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-b border-[var(--border)] bg-[var(--bg)] px-5 py-5 md:hidden"
        >
          <div className="mb-4 flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--ink)]" aria-hidden="true" />
            <span>Available for work · Kuala Lumpur</span>
          </div>
          <ul className="m-0 list-none space-y-1 p-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className="pressable flex min-h-[44px] items-center justify-between border-b border-[var(--border)] py-2 text-base font-medium text-[var(--ink)] no-underline last:border-b-0"
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-[var(--ink-secondary)]">→</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
