import { useCallback, useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { ContactFooter } from './components/ContactFooter';
import { ContactPostcard } from './components/ContactPostcard';
import { CredentialsSection } from './components/CredentialsSection';
import { CustomCursor } from './components/CustomCursor';
import { EditorialTicker } from './components/EditorialTicker';
import { ExperienceSection } from './components/ExperienceSection';
import { EyeWallCanvas } from './components/EyeWallCanvas';
import { HeroSection } from './components/HeroSection';
import { NotFoundView } from './components/NotFoundView';
import { OpeningCurtain } from './components/OpeningCurtain';
import { ProjectDrawer } from './components/ProjectDrawer';
import { ProjectedSkillsCanvas } from './components/ProjectedSkillsCanvas';
import { ScrollScrubBio } from './components/ScrollScrubBio';
import { SmoothScrollProvider, useSmoothScroll } from './components/SmoothScrollProvider';
import { SoundProvider, useSound } from './components/SoundProvider';
import { TelemetryBar } from './components/TelemetryBar';
import { WorkIndex } from './components/WorkIndex';
import { IDENTITY, type ProjectItem } from './data/portfolio';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useTabPresence } from './hooks/useTabPresence';
import { useTheme } from './hooks/useTheme';

function normalizePathname(raw: string): string {
  const trimmed = raw.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

interface PortfolioShellProps {
  reducedMotion: boolean;
}

function PortfolioShell({ reducedMotion }: PortfolioShellProps) {
  const { theme, toggleTheme } = useTheme();
  const { scrollTo } = useSmoothScroll();
  const { playTick, playPaper } = useSound();

  const [pathname, setPathname] = useState<string>(() =>
    typeof window === 'undefined' ? '/' : normalizePathname(window.location.pathname),
  );
  const isHome = pathname === '/';

  // Central document.title + background tab "Still watching..." easter egg
  useTabPresence(isHome);

  // Fast opening curtain mounts once on initial load (never replays on 404 -> / return)
  const [isRevealed, setIsRevealed] = useState(false);
  const [curtainUnmounted, setCurtainUnmounted] = useState(false);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [postcardOpen, setPostcardOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);

  // Sync pathname with browser back/forward history
  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleToggleTheme = useCallback(() => {
    playTick();
    toggleTheme();
  }, [playTick, toggleTheme]);

  const handleReturnHome = useCallback(() => {
    playTick();
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setPathname('/');
    requestAnimationFrame(() => {
      scrollTo(0);
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }, [playTick, scrollTo]);

  const handleOpenPostcard = useCallback(() => {
    playPaper();
    setPaletteOpen(false);
    setActiveProject(null);
    setPostcardOpen(true);
  }, [playPaper]);

  const handleOpenPalette = useCallback(() => {
    playTick();
    setActiveProject(null);
    setPostcardOpen(false);
    setPaletteOpen(true);
  }, [playTick]);

  const handleSelectProject = useCallback(
    (project: ProjectItem) => {
      playTick();
      setActiveProject(project);
    },
    [playTick],
  );

  const handleCopyEmail = useCallback(() => {
    const email = IDENTITY.email;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).catch(() => {});
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore fallback copy errors
      }
      document.body.removeChild(textarea);
    }
    setEmailCopied(true);
  }, []);

  useEffect(() => {
    if (!emailCopied) return;
    const t = window.setTimeout(() => setEmailCopied(false), 2600);
    return () => window.clearTimeout(t);
  }, [emailCopied]);

  useEffect(() => {
    if (!isHome) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveProject(null);
        setPostcardOpen(false);
        setPaletteOpen((prev) => {
          if (!prev) playTick();
          return !prev;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isHome, playTick]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      {/* Custom Monochrome Ink & Feathered Quill Cursor (z-[120] pointer-events-none) */}
      <CustomCursor theme={theme} reducedMotion={reducedMotion} />

      {/* Fast Opening Reveal Curtain (z-[110], unmounts completely once lifted) */}
      {!curtainUnmounted && (
        <OpeningCurtain
          reducedMotion={reducedMotion}
          onRevealStart={() => setIsRevealed(true)}
          onRevealComplete={() => setCurtainUnmounted(true)}
        />
      )}

      {/* Dense Perimeter Wall of Eyes (z-0, active on both / and 404) */}
      <EyeWallCanvas
        theme={theme}
        reducedMotion={reducedMotion}
        routeKey={isHome ? 'home' : '404'}
      />

      {isHome ? (
        <>
          {/* Minimal Human Top Bar + Bottom Hairline Scroll Progress (z-40) */}
          <TelemetryBar
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onOpenPalette={handleOpenPalette}
            onOpenPostcard={handleOpenPostcard}
            reducedMotion={reducedMotion}
          />

          {/* Protected Central Editorial Corridor (z-10) */}
          <div
            id="editorial-corridor"
            className="corridor-surface px-5 sm:px-8 md:max-w-[600px] lg:max-w-[680px] xl:max-w-[780px]"
          >
            <main id="main-content">
              <HeroSection
                onOpenPalette={handleOpenPalette}
                isRevealed={isRevealed}
                reducedMotion={reducedMotion}
              />

              <ScrollScrubBio reducedMotion={reducedMotion} />

              <WorkIndex
                onSelectProject={handleSelectProject}
                reducedMotion={reducedMotion}
              />

              <EditorialTicker reducedMotion={reducedMotion} />

              <ProjectedSkillsCanvas reducedMotion={reducedMotion} />

              <ExperienceSection reducedMotion={reducedMotion} />

              <CredentialsSection reducedMotion={reducedMotion} />
            </main>

            <ContactFooter
              onOpenPostcard={handleOpenPostcard}
              onCopyEmail={handleCopyEmail}
              emailCopied={emailCopied}
              reducedMotion={reducedMotion}
            />
          </div>

          {/* Editorial Slide-Over Case Study Drawer (z-[90]) */}
          <ProjectDrawer
            project={activeProject}
            onClose={() => setActiveProject(null)}
            onSelectProject={handleSelectProject}
            reducedMotion={reducedMotion}
          />

          {/* Interactive Theme-Aware Horizontal Studio Postcard Contact View (z-[90]) */}
          <ContactPostcard
            open={postcardOpen}
            onClose={() => setPostcardOpen(false)}
            theme={theme}
            reducedMotion={reducedMotion}
          />

          {/* Instantaneous ⌘K Quick Jump Menu (z-[90]) */}
          <CommandPalette
            open={paletteOpen}
            onClose={() => setPaletteOpen(false)}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectProject={handleSelectProject}
            onOpenPostcard={handleOpenPostcard}
            onCopyEmail={handleCopyEmail}
            emailCopied={emailCopied}
          />
        </>
      ) : (
        <NotFoundView
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onReturnHome={handleReturnHome}
          isRevealed={isRevealed}
          reducedMotion={reducedMotion}
        />
      )}
    </>
  );
}

export function App() {
  const reducedMotion = useReducedMotion();

  return (
    <SoundProvider>
      <SmoothScrollProvider reducedMotion={reducedMotion}>
        <PortfolioShell reducedMotion={reducedMotion} />
      </SmoothScrollProvider>
    </SoundProvider>
  );
}

export default App;
