import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { PROJECTS, type ProjectItem, type ProjectMedia } from '../data/portfolio';
import { Magnetic } from './Magnetic';
import { ProjectPreviewPlate } from './ProjectPreviewPlate';
import { useSmoothScroll } from './SmoothScrollProvider';

function DrawerYouTubeMedia({
  media,
  reducedMotion,
}: {
  media: ProjectMedia;
  reducedMotion: boolean;
}) {
  const [loaded, setLoaded] = useState(false);

  const embedUrl = `https://www.youtube-nocookie.com/embed/${media.videoId}?${
    reducedMotion ? '' : 'autoplay=1&'
  }mute=1&loop=1&playlist=${media.videoId}&controls=1&modestbranding=1&rel=0&playsinline=1`;

  return (
    <div>
      <div className="relative isolate aspect-video w-full overflow-hidden border border-[var(--border)] bg-[#09090B]">
        <iframe
          src={embedUrl}
          title={media.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          loading="eager"
          onLoad={() => setLoaded(true)}
          className="block h-full w-full border-0 transition-opacity duration-300"
          style={{ opacity: loaded ? 1 : 0 }}
        />

        {/* Minimal monochrome loading placeholder above iframe until ready */}
        <div
          aria-hidden={loaded}
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#09090B] transition-opacity duration-300"
          style={{ opacity: loaded ? 0 : 1 }}
        >
          <span className="font-mono animate-pulse text-[11px] tracking-[0.08em] text-[#8E8E93] uppercase">
            Loading preview...
          </span>
        </div>
      </div>

      {/* Borderless horizontal caption + magnetic external Watch link */}
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <p className="m-0 max-w-[36ch] text-xs leading-[1.55] text-[var(--ink-secondary)]">
          {media.caption}
        </p>

        <Magnetic reducedMotion={reducedMotion} maxOffset={4}>
          <a
            href={media.watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link pressable inline-flex shrink-0 items-center gap-1 py-0.5 text-xs font-medium text-[var(--ink)] no-underline"
          >
            <span>Watch on YouTube</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
          </a>
        </Magnetic>
      </div>
    </div>
  );
}

const DRAWER_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];
const EXIT_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  reducedMotion: boolean;
}

export function ProjectDrawer({
  project,
  onClose,
  onSelectProject,
  reducedMotion,
}: ProjectDrawerProps) {
  const { acquireScrollLock, releaseScrollLock } = useSmoothScroll();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  const dragRef = useRef({ active: false, startX: 0, startTime: 0, deltaX: 0 });

  const isOpen = Boolean(project);

  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [project?.id]);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    acquireScrollLock('project-drawer');
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    return () => {
      releaseScrollLock('project-drawer');
      previousFocusRef.current?.focus?.({ preventScroll: true });
    };
  }, [acquireScrollLock, isOpen, releaseScrollLock]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, project]);

  const currentIdx = project ? PROJECTS.findIndex((p) => p.id === project.id) : -1;
  const prevProject =
    currentIdx >= 0 ? PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length] : null;
  const nextProject = currentIdx >= 0 ? PROJECTS[(currentIdx + 1) % PROJECTS.length] : null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || dragRef.current.active) return;
    if (e.target instanceof Element && e.target.closest('button, a')) return;
    dragRef.current = { active: true, startX: e.clientX, startTime: Date.now(), deltaX: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !panelRef.current) return;
    const rawDelta = e.clientX - dragRef.current.startX;
    const applied = rawDelta >= 0 ? rawDelta : rawDelta * 0.14;
    dragRef.current.deltaX = applied;
    panelRef.current.style.transform = `translate3d(${applied.toFixed(1)}px, 0, 0)`;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !panelRef.current) return;
    const elapsed = Math.max(1, Date.now() - dragRef.current.startTime);
    const velocity = dragRef.current.deltaX / elapsed;
    const shouldDismiss = dragRef.current.deltaX > 120 || velocity > 0.11;

    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (shouldDismiss) {
      onClose();
    } else {
      panelRef.current.style.transition = 'transform 260ms cubic-bezier(0.23, 1, 0.32, 1)';
      panelRef.current.style.transform = 'translate3d(0px, 0, 0)';
      window.setTimeout(() => {
        if (panelRef.current) {
          panelRef.current.style.transition = '';
          panelRef.current.style.transform = '';
        }
      }, 270);
    }
  };

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-[90] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-project-title"
        >
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.16 : 0.28, ease: EXIT_EASE }}
            onClick={onClose}
            className="fixed inset-0 bg-[var(--backdrop)]"
            aria-hidden="true"
          />

          <motion.div
            key="drawer-panel"
            ref={panelRef}
            initial={reducedMotion ? { opacity: 0 } : { x: '100%', opacity: 1 }}
            animate={reducedMotion ? { opacity: 1 } : { x: 0, opacity: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : {
                    x: '100%',
                    opacity: 1,
                    transition: { duration: 0.26, ease: EXIT_EASE },
                  }
            }
            transition={{
              duration: reducedMotion ? 0.18 : 0.44,
              ease: DRAWER_EASE,
            }}
            className="relative z-10 isolate flex h-full w-full max-w-[600px] flex-col overflow-hidden border-l border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--ink)]"
          >
            {/* Sticky Drawer Top Bar (frameless circular close button) */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ transform: 'translateZ(0)' }}
              className="relative z-20 flex shrink-0 touch-pan-y items-center justify-between border-b border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-3.5 sm:px-7"
            >
              <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--ink-secondary)]">
                <span>Project {project.index}</span>
                <span aria-hidden="true">·</span>
                <span>{project.period}</span>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onClose}
                aria-label="Close project details"
                className="pressable inline-flex h-[40px] w-[40px] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[var(--ink)] hover:bg-[var(--surface-hover)]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Case Study Content */}
            <div
              ref={scrollBodyRef}
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              style={{ clipPath: 'inset(0)', contain: 'layout paint' }}
              className="relative z-0 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-7 sm:px-7"
            >
              <p className="font-tech m-0 mb-2 text-[var(--ink-secondary)]">{project.category}</p>
              <h3
                id="drawer-project-title"
                className="font-display m-0 text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-[1.1] text-[var(--ink)]"
              >
                {project.title}
              </h3>
              <p className="mt-2.5 text-sm font-medium text-[var(--ink-secondary)]">
                {project.role}
              </p>

              <div className="mt-6">
                {project.media?.type === 'youtube' ? (
                  <DrawerYouTubeMedia
                    key={project.id}
                    media={project.media}
                    reducedMotion={reducedMotion}
                  />
                ) : (
                  <ProjectPreviewPlate plateType={project.plateType} />
                )}
              </div>

              <p className="mt-6 text-[0.98rem] leading-[1.65] text-[var(--ink)]">
                {project.summary}
              </p>

              <div className="mt-6 border-b border-[var(--border)] pb-5">
                <span className="font-tech block text-[10px] text-[var(--ink-secondary)]">
                  ARCHITECTURE &amp; EXECUTION
                </span>
                <p className="mt-2 mb-0 text-sm leading-[1.6] text-[var(--ink-secondary)]">
                  {project.architectureNote}
                </p>
              </div>

              {/* Borderless Soft Tonal Stack Pills */}
              <div className="mt-6">
                <span className="font-tech mb-3 block text-[10px] text-[var(--ink-secondary)]">
                  STACK &amp; DISCIPLINES
                </span>
                <div className="flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="font-tech rounded-full bg-[var(--surface-hover)] px-3 py-1.5 text-[10px] text-[var(--ink)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Key Deliverables */}
              <div className="mt-7">
                <span className="font-tech mb-3 block text-[10px] text-[var(--ink-secondary)]">
                  KEY DELIVERABLES &amp; OUTCOMES
                </span>
                <ul className="m-0 list-none space-y-3 p-0">
                  {project.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="grid grid-cols-[24px_1fr] items-baseline gap-2 border-b border-[var(--border)] pb-3 text-sm leading-[1.6] text-[var(--ink)] last:border-b-0"
                    >
                      <span className="font-tech text-[10px] text-[var(--ink-secondary)]">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {project.links && project.links.length > 0 && (
                <div className="mt-7 flex flex-wrap gap-3 pt-2">
                  {project.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-xs font-medium text-[var(--bg)] no-underline hover:opacity-88"
                    >
                      <span className="font-tech text-[var(--bg)]">{link.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Prev / Next Case Study Switcher */}
            {prevProject && nextProject && (
              <div
                style={{ transform: 'translateZ(0)' }}
                className="relative z-20 grid shrink-0 grid-cols-2 border-t border-[var(--border)] bg-[var(--bg)]"
              >
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => onSelectProject(prevProject)}
                  className="pressable flex min-h-[54px] cursor-pointer items-center gap-2 border-0 bg-transparent px-4 text-left text-[var(--ink)] hover:bg-[var(--surface-hover)] sm:px-6"
                >
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="font-tech block text-[9.5px] text-[var(--ink-secondary)]">
                      PREV · {prevProject.index}
                    </span>
                    <span className="block truncate text-xs font-medium">
                      {prevProject.shortTitle}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => onSelectProject(nextProject)}
                  className="pressable flex min-h-[54px] cursor-pointer items-center justify-end gap-2 border-0 bg-transparent px-4 text-right text-[var(--ink)] hover:bg-[var(--surface-hover)] sm:px-6"
                >
                  <span className="min-w-0">
                    <span className="font-tech block text-[9.5px] text-[var(--ink-secondary)]">
                      NEXT · {nextProject.index}
                    </span>
                    <span className="block truncate text-xs font-medium">
                      {nextProject.shortTitle}
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
