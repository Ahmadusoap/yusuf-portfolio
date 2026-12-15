import { ArrowDown, Minus, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import {
  EXPERIENCES,
  QA_DISCIPLINE,
  RESUME_DOWNLOAD_FILENAME,
  RESUME_PDF_PATH,
} from '../data/portfolio';
import { MaskedWords } from './KineticText';
import { useSound } from './SoundProvider';
import { SplitRollText } from './SplitRollText';

interface ExperienceSectionProps {
  reducedMotion: boolean;
}

export function ExperienceSection({ reducedMotion }: ExperienceSectionProps) {
  const { playTick } = useSound();
  const [expandedId, setExpandedId] = useState<string>('softpillow');

  const toggleItem = (id: string) => {
    playTick();
    setExpandedId((prev) => (prev === id ? '' : id));
  };

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="py-20 md:py-28"
    >
      <div className="grid grid-cols-1 gap-12 md:grid-cols-[235px_1fr] md:gap-12">
        {/* Sticky Left Column: Human Heading + QA Craft */}
        <div className="md:sticky md:top-[86px] md:self-start">
          <h2
            id="experience-heading"
            className="font-display m-0 text-[clamp(1.95rem,3.5vw,2.6rem)] font-semibold leading-[1.06] text-[var(--ink)]"
          >
            <MaskedWords text="Where I've been" reducedMotion={reducedMotion} />
          </h2>

          <div className="mt-9">
            <p className="m-0 mb-4 flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
              <span aria-hidden="true">•</span>
              <span>How I test &amp; ship</span>
            </p>
            <ul className="m-0 list-none space-y-5 p-0">
              {QA_DISCIPLINE.map((item) => (
                <li key={item.id}>
                  <span className="block text-xs font-semibold text-[var(--ink)]">
                    {item.label}
                  </span>
                  <p className="mt-1 mb-0 text-xs leading-[1.58] text-[var(--ink-secondary)]">
                    {item.detail}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-7">
              <a
                href={RESUME_PDF_PATH}
                download={RESUME_DOWNLOAD_FILENAME}
                onClick={playTick}
                className="pressable editorial-link split-roll-trigger inline-flex min-h-[38px] items-center gap-1.5 py-1 text-xs font-medium text-[var(--ink)] no-underline"
              >
                <SplitRollText text="Resume (PDF)" />
                <ArrowDown className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Expandable Editorial Archive */}
        <div>
          {EXPERIENCES.map((exp, idx) => {
            const isOpen = expandedId === exp.id;
            const panelId = `exp-panel-${exp.id}`;

            return (
              <motion.article
                key={exp.id}
                initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  type: 'spring',
                  duration: 0.7,
                  bounce: 0.06,
                  delay: reducedMotion ? 0 : idx * 0.05,
                }}
                className="border-b border-[var(--border)]"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(exp.id)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="pressable group flex w-full cursor-pointer items-start justify-between gap-4 border-0 bg-transparent px-0 py-6 text-left text-[var(--ink)]"
                >
                  <div className="min-w-0">
                    <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--ink-secondary)]">
                      <span>{exp.period}</span>
                      {exp.location && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{exp.location}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display m-0 text-[1.18rem] font-semibold leading-[1.25] text-[var(--ink)] sm:text-[1.3rem]">
                      {exp.role}
                    </h3>
                    <p className="mt-1 mb-0 text-sm font-medium text-[var(--ink-secondary)]">
                      {exp.organization}
                    </p>
                    <p className="mt-2.5 mb-0 text-sm leading-[1.6] text-[var(--ink-secondary)]">
                      {exp.summary}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors group-hover:bg-[var(--surface-hover)] group-hover:text-[var(--ink)]"
                  >
                    {isOpen ? (
                      <Minus className="h-4 w-4" strokeWidth={1.6} />
                    ) : (
                      <Plus className="h-4 w-4" strokeWidth={1.6} />
                    )}
                  </span>
                </button>

                <div id={panelId} hidden={!isOpen} className="pb-7">
                  <ul className="m-0 list-none space-y-2.5 pt-1 pl-0">
                    {exp.details.map((line, i) => (
                      <li
                        key={i}
                        className="grid grid-cols-[18px_1fr] items-baseline gap-2 text-sm leading-[1.62] text-[var(--ink)]"
                      >
                        <span className="text-xs text-[var(--ink-secondary)]">•</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-[var(--ink-secondary)]">
                    {exp.tags.map((tag, i) => (
                      <span key={tag} className="inline-flex items-center gap-2.5">
                        <span>{tag}</span>
                        {i < exp.tags.length - 1 && (
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
