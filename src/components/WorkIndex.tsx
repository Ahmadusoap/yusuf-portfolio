import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';
import { MaskedWords } from './KineticText';
import { ProjectPreviewPlate } from './ProjectPreviewPlate';
import { ScrambleText } from './ScrambleText';
import { SplitRollWords } from './SplitRollText';

interface WorkIndexProps {
  onSelectProject: (project: ProjectItem) => void;
  reducedMotion: boolean;
}

export function WorkIndex({ onSelectProject, reducedMotion }: WorkIndexProps) {
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);
  const [canHover, setCanHover] = useState(false);

  const plateRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0, tilt: 0 });
  const activeRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => {
      const eligible = mq.matches && window.innerWidth >= 768;
      setCanHover(eligible);
      if (!eligible) setHoveredProject(null);
    };
    update();
    mq.addEventListener('change', update);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    activeRef.current = Boolean(hoveredProject) && canHover && !reducedMotion;
    if (!activeRef.current) return;

    let rafId = 0;
    const tick = () => {
      const dx = targetPos.current.x - currentPos.current.x;
      const dy = targetPos.current.y - currentPos.current.y;
      currentPos.current.x += dx * 0.16;
      currentPos.current.y += dy * 0.16;
      const desiredTilt = Math.max(-3.2, Math.min(3.2, dx * 0.08));
      currentPos.current.tilt += (desiredTilt - currentPos.current.tilt) * 0.14;

      if (plateRef.current) {
        plateRef.current.style.transform = `translate3d(${currentPos.current.x.toFixed(1)}px, ${currentPos.current.y.toFixed(1)}px, 0) rotate(${currentPos.current.tilt.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [canHover, hoveredProject, reducedMotion]);

  const handleRowPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!canHover || reducedMotion || e.pointerType !== 'mouse') return;
    const plateW = 320;
    const plateH = 196;
    const offsetX = 24;
    const offsetY = -plateH * 0.5;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let nx = e.clientX + offsetX;
    if (nx + plateW + 16 > vw) {
      nx = e.clientX - plateW - offsetX;
    }
    const ny = Math.max(68, Math.min(vh - plateH - 20, e.clientY + offsetY));

    targetPos.current.x = nx;
    targetPos.current.y = ny;

    if (!hoveredProject) {
      currentPos.current.x = nx;
      currentPos.current.y = ny;
    }
  };

  return (
    <section id="work" aria-labelledby="work-heading" className="py-20 md:py-28">
      {/* Section Header */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="work-heading"
            className="font-display m-0 text-[clamp(1.95rem,3.8vw,2.85rem)] font-semibold leading-[1.05] text-[var(--ink)]"
          >
            <MaskedWords text="Things I've built" reducedMotion={reducedMotion} />
          </h2>
        </div>

        <p className="m-0 text-sm text-[var(--ink-secondary)]">
          Select any project to read the full story
        </p>
      </div>

      {/* Open Editorial List — ONLY minimal 1px horizontal border-b dividers between rows */}
      <div onMouseLeave={() => setHoveredProject(null)}>
        {PROJECTS.map((project, idx) => (
          <motion.button
            key={project.id}
            type="button"
            initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              type: 'spring',
              duration: 0.72,
              bounce: 0.08,
              delay: reducedMotion ? 0 : idx * 0.06,
            }}
            onClick={() => {
              setHoveredProject(null);
              onSelectProject(project);
            }}
            onMouseEnter={(e) => {
              if (!canHover || reducedMotion) return;
              const plateW = 320;
              const plateH = 196;
              let nx = e.clientX + 24;
              if (nx + plateW + 16 > window.innerWidth) nx = e.clientX - plateW - 24;
              const ny = Math.max(
                68,
                Math.min(window.innerHeight - plateH - 20, e.clientY - plateH * 0.5),
              );
              currentPos.current.x = nx;
              currentPos.current.y = ny;
              targetPos.current.x = nx;
              targetPos.current.y = ny;
              setHoveredProject(project);
            }}
            onPointerMove={handleRowPointerMove}
            className="work-row split-roll-trigger pressable group block w-full cursor-pointer border-0 border-b border-[var(--border)] bg-transparent px-0 py-7 text-left text-[var(--ink)] md:grid md:grid-cols-[44px_1fr_205px_120px_24px] md:items-center md:gap-4 md:py-8"
          >
            {/* Mobile Top Meta Row */}
            <div className="mb-2 flex items-center justify-between md:hidden">
              <span className="font-tech text-[var(--ink-secondary)]">{project.index}</span>
              <span className="font-tech text-[var(--ink-secondary)]">{project.period}</span>
            </div>

            {/* Desktop Index */}
            <span className="font-tech hidden text-[var(--ink-secondary)] md:inline-block">
              <ScrambleText text={project.index} trigger="hover" reducedMotion={reducedMotion} />
            </span>

            {/* Title (with Split-Roll + Horizontal Micro-Shift) & Role */}
            <div className="work-row-shift min-w-0">
              <span className="font-display block text-[1.18rem] font-medium leading-[1.26] text-[var(--ink)] sm:text-[1.32rem]">
                <SplitRollWords text={project.title} />
              </span>
              <span className="mt-1.5 block text-sm text-[var(--ink-secondary)]">
                {project.role}
              </span>
              <span className="font-tech mt-2 block text-[10px] text-[var(--ink-secondary)] md:hidden">
                {project.stackSummary}
              </span>
            </div>

            {/* Desktop Stack */}
            <span className="font-tech hidden truncate text-[10.5px] text-[var(--ink-secondary)] md:block">
              {project.stackSummary}
            </span>

            {/* Desktop Period */}
            <span className="font-tech hidden text-right text-[10.5px] text-[var(--ink-secondary)] md:block">
              {project.period}
            </span>

            {/* Arrow Indicator */}
            <span className="hidden justify-end md:flex" aria-hidden="true">
              <ArrowUpRight
                className="work-row-arrow h-4 w-4 text-[var(--ink)] opacity-45"
                strokeWidth={1.6}
              />
            </span>
          </motion.button>
        ))}
      </div>

      {/* Cursor-Following Monochrome Preview Plate (Frameless Elevated Surface) */}
      {canHover && !reducedMotion && (
        <div
          ref={plateRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-40 w-[320px] will-change-transform"
          style={{
            opacity: hoveredProject ? 1 : 0,
            transition: 'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)',
          }}
        >
          {hoveredProject && (
            <div
              className="bg-[var(--bg-elevated)] p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.12)]"
              style={{
                transform: hoveredProject ? 'scale(1)' : 'scale(0.95)',
                transition: 'transform 200ms cubic-bezier(0.23, 1, 0.32, 1)',
              }}
            >
              <ProjectPreviewPlate plateType={hoveredProject.plateType} compact />
              <div className="mt-2 flex items-center justify-between gap-2 whitespace-nowrap px-1 text-xs text-[var(--ink-secondary)]">
                <span className="truncate font-medium text-[var(--ink)]">
                  {hoveredProject.shortTitle}
                </span>
                <span className="shrink-0">Read story →</span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
