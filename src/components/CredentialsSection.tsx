import { motion } from 'motion/react';
import { EDUCATION, LANGUAGES } from '../data/portfolio';
import { MaskedWords } from './KineticText';

interface CredentialsSectionProps {
  reducedMotion: boolean;
}

export function CredentialsSection({ reducedMotion }: CredentialsSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-20 md:py-28"
    >
      <div className="mb-12">
        <h2
          id="about-heading"
          className="font-display m-0 text-[clamp(1.95rem,3.8vw,2.85rem)] font-semibold leading-[1.06] text-[var(--ink)]"
        >
          <MaskedWords text="Background & languages" reducedMotion={reducedMotion} />
        </h2>
      </div>

      {/* Education & Dean's List Flow */}
      <div className="mb-14">
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)]">
          <span>Education</span>
          <span className="hidden sm:inline">Dean&apos;s List honors</span>
        </div>

        <div>
          {EDUCATION.map((edu, idx) => (
            <motion.div
              key={edu.id}
              initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                type: 'spring',
                duration: 0.7,
                bounce: 0.06,
                delay: reducedMotion ? 0 : idx * 0.06,
              }}
              className="grid grid-cols-1 gap-4 border-b border-[var(--border)] py-7 sm:grid-cols-[1fr_240px] sm:gap-6"
            >
              <div>
                <div className="mb-1.5 text-xs text-[var(--ink-secondary)]">
                  {edu.period}
                </div>
                <h3 className="font-display m-0 text-[1.2rem] font-semibold text-[var(--ink)]">
                  {edu.institution}
                </h3>
                <p className="mt-1 mb-0 text-sm text-[var(--ink-secondary)]">{edu.program}</p>
              </div>

              <ul className="m-0 list-none space-y-1.5 p-0 sm:text-right">
                {edu.honors.map((honor) => (
                  <li key={honor} className="text-xs font-medium text-[var(--ink)]">
                    {honor}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Borderless Open Languages Flow */}
      <div>
        <div className="mb-5 flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
          <span aria-hidden="true">•</span>
          <span>Spoken &amp; written languages</span>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8">
          {LANGUAGES.map((lang) => (
            <div key={lang.name}>
              <div className="font-display text-lg font-semibold text-[var(--ink)]">
                {lang.name}
              </div>
              <div className="mt-1 text-xs text-[var(--ink-secondary)]">
                {lang.proficiency}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
