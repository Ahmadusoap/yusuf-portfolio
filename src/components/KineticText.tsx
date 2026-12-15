import { motion } from 'motion/react';
import type { ReactNode } from 'react';

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface MaskedLineProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  immediate?: boolean;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Masked upward line reveal with subtle 1.5deg editorial tilt settle and [0.16, 1, 0.3, 1] curve.
 * Observes the stationary outer mask element via whileInView so translated inner children
 * near the bottom of the document always trigger reliably.
 */
export function MaskedLine({
  children,
  delay = 0,
  duration = 0.75,
  immediate = false,
  reducedMotion = false,
  className = '',
}: MaskedLineProps) {
  if (reducedMotion) {
    return (
      <motion.span
        className={`block ${className}`}
        initial={{ opacity: 0 }}
        {...(immediate
          ? { animate: { opacity: 1 } }
          : { whileInView: { opacity: 1 }, viewport: { once: true, amount: 0.15 } })}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        {children}
      </motion.span>
    );
  }

  return (
    <motion.span
      className={`block overflow-hidden pb-[0.1em] -mb-[0.1em] ${className}`}
      initial="hidden"
      {...(immediate
        ? { animate: 'visible' }
        : { whileInView: 'visible', viewport: { once: true, amount: 0.15 } })}
    >
      <motion.span
        className="block origin-bottom-left will-change-transform"
        variants={{
          hidden: { y: '115%', rotate: 1.6, opacity: 0 },
          visible: {
            y: '0%',
            rotate: 0,
            opacity: 1,
            transition: {
              duration,
              delay,
              ease: EDITORIAL_EASE,
            },
          },
        }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

interface MaskedWordsProps {
  text: string;
  baseDelay?: number;
  staggerStep?: number;
  duration?: number;
  immediate?: boolean;
  ready?: boolean;
  reducedMotion?: boolean;
  className?: string;
  wordClassName?: string;
}

/**
 * Expressive word-by-word masked upward reveal (y: 115% -> 0%, rotate: 2deg -> 0deg).
 */
export function MaskedWords({
  text,
  baseDelay = 0,
  staggerStep = 0.045,
  duration = 0.76,
  immediate = false,
  ready = true,
  reducedMotion = false,
  className = '',
  wordClassName = '',
}: MaskedWordsProps) {
  const words = text.split(' ').filter(Boolean);

  if (reducedMotion) {
    return (
      <motion.span
        className={`inline ${className}`}
        initial={{ opacity: 0 }}
        {...(immediate
          ? { animate: { opacity: ready ? 1 : 0 } }
          : { whileInView: { opacity: 1 }, viewport: { once: true, amount: 0.25 } })}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        {text}
      </motion.span>
    );
  }

  return (
    <motion.span
      className={`inline ${className}`}
      initial="hidden"
      {...(immediate
        ? { animate: ready ? 'visible' : 'hidden' }
        : { whileInView: 'visible', viewport: { once: true, amount: 0.25 } })}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em] mr-[0.26em] last:mr-0"
        >
          <motion.span
            className={`inline-block origin-bottom-left will-change-transform ${wordClassName}`}
            variants={{
              hidden: { y: '115%', rotate: 2.2, opacity: 0 },
              visible: {
                y: '0%',
                rotate: 0,
                opacity: 1,
                transition: {
                  duration,
                  delay: baseDelay + idx * staggerStep,
                  ease: EDITORIAL_EASE,
                },
              },
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

interface KineticLinesProps {
  lines: string[];
  baseDelay?: number;
  stepDelay?: number;
  duration?: number;
  immediate?: boolean;
  reducedMotion?: boolean;
  lineClassName?: string;
}

/**
 * Renders non-uniformly staggered masked kinetic lines triggered when scrolled into view.
 */
export function KineticLines({
  lines,
  baseDelay = 0,
  stepDelay = 0.08,
  duration = 0.75,
  immediate = false,
  reducedMotion = false,
  lineClassName = '',
}: KineticLinesProps) {
  let cumulative = baseDelay;
  return (
    <>
      {lines.map((line, i) => {
        const delay = i === 0 ? baseDelay : cumulative;
        cumulative += stepDelay * Math.max(0.65, 1 - i * 0.12);
        return (
          <MaskedLine
            key={`${i}-${line.slice(0, 12)}`}
            delay={delay}
            duration={duration}
            immediate={immediate}
            reducedMotion={reducedMotion}
            className={lineClassName}
          >
            {line}
          </MaskedLine>
        );
      })}
    </>
  );
}
