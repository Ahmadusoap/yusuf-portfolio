import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useMemo, useRef } from 'react';
import { IDENTITY } from '../data/portfolio';
import { MaskedWords } from './KineticText';

interface ScrubWordProps {
  word: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
}

function ScrubWord({ word, progress, start, end }: ScrubWordProps) {
  const opacity = useTransform(progress, [start, end], [0.22, 1]);
  return (
    <motion.span style={{ opacity }} className="mr-[0.28em] inline-block transition-none">
      {word}
    </motion.span>
  );
}

interface ScrollScrubBioProps {
  reducedMotion: boolean;
}

export function ScrollScrubBio({ reducedMotion }: ScrollScrubBioProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const words = useMemo(() => IDENTITY.bio.split(' ').filter(Boolean), []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.86', 'end 0.44'],
  });

  return (
    <section
      ref={containerRef}
      aria-labelledby="who-am-i-heading"
      className="py-16 md:py-24"
    >
      <h2
        id="who-am-i-heading"
        className="m-0 mb-5 text-sm font-medium tracking-[-0.01em] text-[var(--ink-secondary)]"
      >
        <MaskedWords text="Who am I?" reducedMotion={reducedMotion} />
      </h2>

      <p className="font-display m-0 text-[clamp(1.22rem,2.25vw,1.68rem)] font-medium leading-[1.48] tracking-[-0.025em] text-[var(--ink)]">
        {reducedMotion
          ? IDENTITY.bio
          : words.map((word, idx) => {
              const total = words.length;
              const start = idx / total;
              const end = Math.min(1, start + 2.4 / total);
              return (
                <ScrubWord
                  key={`${word}-${idx}`}
                  word={word}
                  progress={scrollYProgress}
                  start={start}
                  end={end}
                />
              );
            })}
      </p>
    </section>
  );
}
