import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SKILLS,
  type SkillCategory,
  type SkillNode,
} from '../data/skillIcons';
import { MaskedWords } from './KineticText';
import { useSound } from './SoundProvider';

const FILTER_TABS: { id: SkillCategory; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'FRONTEND', label: 'Frontend' },
  { id: 'MOBILE', label: 'Mobile' },
  { id: 'BACKEND', label: 'Backend' },
  { id: 'QA', label: 'QA' },
  { id: 'DESIGN', label: 'Design' },
];

interface SkillIconGlyphProps {
  skill: SkillNode;
  size?: number;
}

/**
 * Pure borderless monochrome SVG glyph for each technology (zero outer boxes).
 */
function SkillIconGlyph({ skill, size = 30 }: SkillIconGlyphProps) {
  if (skill.customBadge) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <text
          x="14"
          y="20.5"
          textAnchor="middle"
          fill="currentColor"
          fontSize="18.5"
          fontWeight="700"
          fontFamily="Instrument Sans, sans-serif"
          letterSpacing="-0.9"
        >
          {skill.customBadge}
        </text>
        <circle cx="24" cy="7.5" r="1.6" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={skill.svgPath} />
    </svg>
  );
}

interface NodePhysics {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  opacity: number;
  rot: number;
  seedX: number;
  seedY: number;
  restOffsetX: number;
  restOffsetY: number;
}

interface ProjectedSkillsCanvasProps {
  reducedMotion: boolean;
}

export function ProjectedSkillsCanvas({ reducedMotion }: ProjectedSkillsCanvasProps) {
  const { playTick } = useSound();
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('ALL');
  const [selectedId, setSelectedId] = useState<string>('react');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const fieldRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const matchingIds = useMemo(() => {
    const set = new Set<string>();
    for (const s of SKILLS) {
      if (activeCategory === 'ALL' || s.categories.includes(activeCategory)) {
        set.add(s.id);
      }
    }
    return set;
  }, [activeCategory]);

  useEffect(() => {
    if (!matchingIds.has(selectedId)) {
      const firstMatch = SKILLS.find((s) => matchingIds.has(s.id));
      if (firstMatch) setSelectedId(firstMatch.id);
    }
  }, [matchingIds, selectedId]);

  const inspectedSkill = useMemo(() => {
    const targetId = hoveredId ?? selectedId;
    return SKILLS.find((s) => s.id === targetId) ?? SKILLS[0];
  }, [hoveredId, selectedId]);

  // Organic staggered resting offsets so the 20 icons feel freely projected on open canvas
  const physicsRef = useRef<NodePhysics[]>(
    SKILLS.map((_, i) => {
      const row = Math.floor(i / 5);
      const staggerX = (row % 2 === 1 ? 8 : -8) + Math.sin(i * 2.1) * 5;
      const staggerY = Math.cos(i * 1.7) * 6;
      return {
        x: staggerX,
        y: staggerY,
        vx: 0,
        vy: 0,
        scale: 1,
        opacity: 1,
        rot: 0,
        seedX: 0.7 + (i % 5) * 0.21,
        seedY: 0.9 + (i % 7) * 0.17,
        restOffsetX: staggerX,
        restOffsetY: staggerY,
      };
    }),
  );

  const pointerRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    active: false,
  });

  const hoveredIdRef = useRef<string | null>(null);
  const matchingIdsRef = useRef<Set<string>>(matchingIds);
  hoveredIdRef.current = hoveredId;
  matchingIdsRef.current = matchingIds;

  useEffect(() => {
    const nodes = physicsRef.current;

    if (reducedMotion) {
      for (let i = 0; i < SKILLS.length; i++) {
        const el = buttonRefs.current[i];
        if (!el) continue;
        const skill = SKILLS[i];
        const isMatch = matchingIdsRef.current.has(skill.id);
        const isHovered = hoveredIdRef.current === skill.id;
        const hasAnyHover = hoveredIdRef.current !== null;
        const targetOpacity = !isMatch ? 0.18 : isHovered ? 1 : hasAnyHover ? 0.3 : 1;
        const targetScale = isHovered ? 1.24 : 1;
        el.style.transform = `translate3d(0px, 0px, 0) scale(${targetScale})`;
        el.style.opacity = String(targetOpacity);
      }
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now * 0.001;

      const ptr = pointerRef.current;
      ptr.vx *= 0.9;
      ptr.vy *= 0.9;

      const matchSet = matchingIdsRef.current;
      const currentHover = hoveredIdRef.current;
      const hasHover = currentHover !== null;

      for (let i = 0; i < SKILLS.length; i++) {
        const el = buttonRefs.current[i];
        if (!el) continue;
        const skill = SKILLS[i];
        const p = nodes[i];
        const isMatch = matchSet.has(skill.id);
        const isThisHovered = currentHover === skill.id;

        // Ambient organic dual-sine float
        const driftX = p.restOffsetX + Math.sin(t * p.seedX + i * 1.3) * 4.5;
        const driftY = p.restOffsetY + Math.cos(t * p.seedY + i * 0.9) * 5.2;

        let targetX = driftX;
        let targetY = driftY;
        let targetRot = Math.sin(t * 0.7 + i) * 1.4;

        // Fluid cursor repulsion/magnetic wake ripple across the open field
        if (ptr.active && isMatch) {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dx = cx - ptr.x;
          const dy = cy - ptr.y;
          const dist = Math.hypot(dx, dy);
          const radius = 195;

          if (dist < radius && dist > 0.5) {
            const influence = Math.pow(1 - dist / radius, 1.65);
            if (isThisHovered) {
              // Hovered icon pulls magnetically toward pointer
              targetX = driftX - dx * 0.16;
              targetY = driftY - dy * 0.16;
              targetRot = clamp(-dx * 0.08, -5, 5);
            } else {
              // Surrounding icons ripple outward softly with cursor velocity wake
              const push = influence * 20;
              targetX += (dx / dist) * push + ptr.vx * influence * 0.16;
              targetY += (dy / dist) * push + ptr.vy * influence * 0.16;
              targetRot += (dx / dist) * influence * 6;
            }
          }
        }

        // Damped spring integration
        const stiffness = 135;
        const damping = 16;
        const ax = (targetX - p.x) * stiffness - p.vx * damping;
        const ay = (targetY - p.y) * stiffness - p.vy * damping;
        p.vx += ax * dt;
        p.vy += ay * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const targetScale = isThisHovered ? 1.28 : isMatch ? 1 : 0.86;
        const targetOpacity = !isMatch
          ? 0.15
          : isThisHovered
            ? 1
            : hasHover
              ? 0.3
              : 0.92;

        const smoothRate = 1 - Math.exp(-13 * dt);
        p.scale += (targetScale - p.scale) * smoothRate;
        p.opacity += (targetOpacity - p.opacity) * smoothRate;
        p.rot += (targetRot - p.rot) * smoothRate;

        el.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) scale(${p.scale.toFixed(3)}) rotate(${p.rot.toFixed(2)}deg)`;
        el.style.opacity = p.opacity.toFixed(3);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeCategory, hoveredId, reducedMotion]);

  const handleFieldPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const prevX = pointerRef.current.x || e.clientX;
    const prevY = pointerRef.current.y || e.clientY;
    pointerRef.current.vx = e.clientX - prevX;
    pointerRef.current.vy = e.clientY - prevY;
    pointerRef.current.x = e.clientX;
    pointerRef.current.y = e.clientY;
    pointerRef.current.active = true;
  };

  const handleFieldPointerLeave = () => {
    pointerRef.current.active = false;
    setHoveredId(null);
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="py-20 md:py-28"
    >
      {/* Borderless Editorial Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="skills-heading"
            className="font-display m-0 text-[clamp(1.95rem,3.8vw,2.85rem)] font-semibold leading-[1.05] text-[var(--ink)]"
          >
            <MaskedWords text="Tools of the trade" reducedMotion={reducedMotion} />
          </h2>
        </div>

        <p className="m-0 text-sm text-[var(--ink-secondary)]">
          20 tools I build and ship with
        </p>
      </div>

      {/* Borderless Horizontal Text Filter Nav with Sliding layoutId Underline */}
      <nav
        role="tablist"
        aria-label="Filter skills by discipline"
        className="mb-12 flex flex-wrap items-center gap-x-5 gap-y-2"
      >
        {FILTER_TABS.map((tab, idx) => {
          const isActive = activeCategory === tab.id;
          return (
            <div key={tab.id} className="inline-flex items-center gap-5">
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  playTick();
                  setActiveCategory(tab.id);
                }}
                className={`pressable relative min-h-[38px] cursor-pointer border-0 bg-transparent px-0.5 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[var(--ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="skills-filter-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute right-0 bottom-0.5 left-0 h-[1.5px] bg-[var(--ink)]"
                  />
                )}
              </button>
              {idx < FILTER_TABS.length - 1 && (
                <span aria-hidden="true" className="text-xs text-[var(--ink-secondary)] opacity-35">
                  ·
                </span>
              )}
            </div>
          );
        })}
      </nav>

      {/* Open Borderless Floating Monochrome Icon Field */}
      <div
        ref={fieldRef}
        onPointerMove={handleFieldPointerMove}
        onPointerLeave={handleFieldPointerLeave}
        className="relative py-6 sm:py-10"
      >
        <div className="grid grid-cols-4 place-items-center gap-x-3 gap-y-10 sm:grid-cols-5 sm:gap-x-6 sm:gap-y-12">
          {SKILLS.map((skill, idx) => {
            const isMatch = matchingIds.has(skill.id);
            const isActive = inspectedSkill.id === skill.id;

            return (
              <button
                key={skill.id}
                ref={(el) => {
                  buttonRefs.current[idx] = el;
                }}
                type="button"
                tabIndex={isMatch ? 0 : -1}
                aria-label={`${skill.name} — ${skill.categoryLabel}. ${skill.appliedAt}`}
                aria-pressed={isActive}
                onMouseEnter={() => {
                  if (isMatch) {
                    setHoveredId(skill.id);
                    setSelectedId(skill.id);
                  }
                }}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => {
                  if (isMatch) {
                    setHoveredId(skill.id);
                    setSelectedId(skill.id);
                  }
                }}
                onBlur={() => setHoveredId(null)}
                onClick={() => {
                  if (isMatch) {
                    playTick();
                    setSelectedId(skill.id);
                  }
                }}
                style={{ pointerEvents: isMatch ? 'auto' : 'none' }}
                className="group flex min-h-[64px] min-w-[64px] cursor-pointer flex-col items-center justify-center gap-2.5 border-0 bg-transparent p-2 text-[var(--ink)] will-change-transform focus-visible:rounded-full"
              >
                <SkillIconGlyph skill={skill} size={31} />
                <span
                  className={`font-tech whitespace-nowrap text-[10px] tracking-[0.07em] transition-opacity duration-200 ${
                    isActive
                      ? 'text-[var(--ink)] opacity-100'
                      : 'text-[var(--ink-secondary)] opacity-75 group-hover:text-[var(--ink)] group-hover:opacity-100'
                  }`}
                >
                  {skill.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Borderless Typographic Inspection Readout */}
      <div aria-live="polite" className="mt-10 pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${inspectedSkill.id}-${activeCategory}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="flex flex-col gap-2"
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-2.5">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--ink)]" aria-hidden="true" />
                <span className="font-display text-xl font-semibold text-[var(--ink)]">
                  {inspectedSkill.name}
                </span>
              </span>
              <span aria-hidden="true" className="text-[var(--ink-secondary)] opacity-45">
                ·
              </span>
              <span className="font-tech text-[10.5px] text-[var(--ink-secondary)]">
                {inspectedSkill.categoryLabel}
              </span>
            </div>

            <p className="m-0 max-w-[38rem] text-[0.98rem] leading-[1.6] text-[var(--ink-secondary)]">
              {inspectedSkill.appliedAt}
            </p>

            {activeCategory === 'QA' && inspectedSkill.qaNote && (
              <p className="font-tech m-0 mt-1 text-[10.5px] tracking-[0.04em] text-[var(--ink)] normal-case">
                QA Verification — {inspectedSkill.qaNote}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}
