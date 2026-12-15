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
import { ProjectDrawer } from './components/ProjectDrawer';
import { ProjectedSkillsCanvas } from './components/ProjectedSkillsCanvas';
import { ScrollScrubBio } from './components/ScrollScrubBio';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { TelemetryBar } from './components/TelemetryBar';
import { WorkIndex } from './components/WorkIndex';
import { IDENTITY, type ProjectItem } from './data/portfolio';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useTheme } from './hooks/useTheme';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const reducedMotion = useReducedMotion();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [postcardOpen, setPostcardOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);

  const handleOpenPostcard = useCallback(() => {
    setPaletteOpen(false);
    setActiveProject(null);
    setPostcardOpen(true);
  }, []);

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
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveProject(null);
        setPostcardOpen(false);
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <SmoothScrollProvider reducedMotion={reducedMotion}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      {/* Custom Monochrome Ink & Feathered Quill Cursor (fine pointer desktop only) */}
      <CustomCursor theme={theme} reducedMotion={reducedMotion} />

      {/* Dense Perimeter Wall of Eyes with Live Cursor Tracking + Mad Red Eyes on Click & Hold */}
      <EyeWallCanvas theme={theme} reducedMotion={reducedMotion} />

      {/* Minimal Human Top Bar + Bottom Hairline Scroll Progress */}
      <TelemetryBar
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenPalette={() => {
          setActiveProject(null);
          setPostcardOpen(false);
          setPaletteOpen(true);
        }}
        onOpenPostcard={handleOpenPostcard}
        reducedMotion={reducedMotion}
      />

      {/* Protected Central Editorial Corridor */}
      <div
        id="editorial-corridor"
        className="corridor-surface px-5 sm:px-8 md:max-w-[600px] lg:max-w-[680px] xl:max-w-[780px]"
      >
        <main id="main-content">
          <HeroSection
            onOpenPalette={() => {
              setActiveProject(null);
              setPostcardOpen(false);
              setPaletteOpen(true);
            }}
            reducedMotion={reducedMotion}
          />

          <ScrollScrubBio reducedMotion={reducedMotion} />

          <WorkIndex
            onSelectProject={(project) => setActiveProject(project)}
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

      {/* Editorial Slide-Over Case Study Drawer */}
      <ProjectDrawer
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onSelectProject={(project) => setActiveProject(project)}
        reducedMotion={reducedMotion}
      />

      {/* Interactive Theme-Aware Horizontal Studio Postcard Contact View */}
      <ContactPostcard
        open={postcardOpen}
        onClose={() => setPostcardOpen(false)}
        theme={theme}
        reducedMotion={reducedMotion}
      />

      {/* Instantaneous ⌘K Quick Jump Menu */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectProject={(project) => setActiveProject(project)}
        onOpenPostcard={handleOpenPostcard}
        onCopyEmail={handleCopyEmail}
        emailCopied={emailCopied}
      />
    </SmoothScrollProvider>
  );
}

export default App;
