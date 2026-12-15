import {
  ArrowUpRight,
  Check,
  Copy,
  CornerDownLeft,
  Download,
  Mail,
  Moon,
  Search,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  IDENTITY,
  PROJECTS,
  RESUME_DOWNLOAD_FILENAME,
  RESUME_PDF_PATH,
  type ProjectItem,
} from '../data/portfolio';
import type { Theme } from '../hooks/useTheme';
import { useSmoothScroll } from './SmoothScrollProvider';
import { useSound } from './SoundProvider';

interface CommandAction {
  id: string;
  group: 'Sections' | 'Projects' | 'Actions';
  label: string;
  meta: string;
  keywords: string;
  onRun: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onOpenPostcard: () => void;
  onCopyEmail: () => void;
  emailCopied: boolean;
}

export function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
  onSelectProject,
  onOpenPostcard,
  onCopyEmail,
  emailCopied,
}: CommandPaletteProps) {
  const { scrollTo, acquireScrollLock, releaseScrollLock } = useSmoothScroll();
  const { soundEnabled, toggleSound, playTick } = useSound();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const actions = useMemo<CommandAction[]>(() => {
    const navActions: CommandAction[] = [
      {
        id: 'action-postcard',
        group: 'Actions',
        label: 'Send me a note (Studio Postcard)',
        meta: 'Postcard',
        keywords: 'contact note message postcard write hello hire email',
        onRun: () => {
          onClose();
          onOpenPostcard();
        },
      },
      {
        id: 'nav-top',
        group: 'Sections',
        label: 'Introduction',
        meta: 'Top',
        keywords: 'home hero top start greetings',
        onRun: () => {
          onClose();
          scrollTo(0);
        },
      },
      {
        id: 'nav-work',
        group: 'Sections',
        label: "Things I've built",
        meta: 'Work',
        keywords: 'work projects portfolio case studies',
        onRun: () => {
          onClose();
          scrollTo('#work');
        },
      },
      {
        id: 'nav-skills',
        group: 'Sections',
        label: 'Tools of the trade',
        meta: 'Skills',
        keywords: 'skills stack tools tech react flutter',
        onRun: () => {
          onClose();
          scrollTo('#skills');
        },
      },
      {
        id: 'nav-experience',
        group: 'Sections',
        label: "Where I've been",
        meta: 'Experience',
        keywords: 'experience work history internship qa',
        onRun: () => {
          onClose();
          scrollTo('#experience');
        },
      },
      {
        id: 'nav-about',
        group: 'Sections',
        label: 'Background & languages',
        meta: 'About',
        keywords: 'about education languages unikl ptss deans list',
        onRun: () => {
          onClose();
          scrollTo('#about');
        },
      },
    ];

    const projectActions: CommandAction[] = PROJECTS.map((project) => ({
      id: `project-${project.id}`,
      group: 'Projects',
      label: project.shortTitle,
      meta: project.period,
      keywords: `${project.title} ${project.stack.join(' ')} ${project.role}`.toLowerCase(),
      onRun: () => {
        onClose();
        onSelectProject(project);
      },
    }));

    const utilityActions: CommandAction[] = [
      {
        id: 'action-copy-email',
        group: 'Actions',
        label: emailCopied ? `Copied ${IDENTITY.email}` : `Copy email (${IDENTITY.email})`,
        meta: 'Clipboard',
        keywords: 'email mail contact copy address ahmadajhar22',
        onRun: () => {
          onCopyEmail();
        },
      },
      {
        id: 'action-theme',
        group: 'Actions',
        label: theme === 'dark' ? 'Switch to light paper theme' : 'Switch to dark obsidian theme',
        meta: 'Theme',
        keywords: 'dark light mode theme invert colors',
        onRun: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'action-sound',
        group: 'Actions',
        label: soundEnabled ? 'Mute subtle sound effects' : 'Enable subtle sound effects',
        meta: soundEnabled ? 'On' : 'Off',
        keywords: 'sound audio mute unmute volume sfx micro-sound toggle',
        onRun: () => {
          toggleSound();
          onClose();
        },
      },
      {
        id: 'action-resume',
        group: 'Actions',
        label: 'Download Resume (PDF)',
        meta: 'PDF',
        keywords: 'resume cv pdf download curriculum vitae',
        onRun: () => {
          playTick();
          onClose();
          const link = document.createElement('a');
          link.href = RESUME_PDF_PATH;
          link.download = RESUME_DOWNLOAD_FILENAME;
          link.rel = 'noopener noreferrer';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        },
      },
      {
        id: 'action-github',
        group: 'Actions',
        label: 'Open GitHub (Ahmadusoap)',
        meta: 'External',
        keywords: 'github code repos source',
        onRun: () => {
          onClose();
          window.open(IDENTITY.github, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'action-linkedin',
        group: 'Actions',
        label: 'Open LinkedIn profile',
        meta: 'External',
        keywords: 'linkedin profile network career',
        onRun: () => {
          onClose();
          window.open(IDENTITY.linkedin, '_blank', 'noopener,noreferrer');
        },
      },
    ];

    return [navActions[0], ...utilityActions, ...navActions.slice(1), ...projectActions];
  }, [
    emailCopied,
    onClose,
    onCopyEmail,
    onOpenPostcard,
    onSelectProject,
    onToggleTheme,
    playTick,
    scrollTo,
    soundEnabled,
    theme,
    toggleSound,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.meta.toLowerCase().includes(q) ||
        a.keywords.includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    acquireScrollLock('command-palette');
    requestAnimationFrame(() => inputRef.current?.focus());

    return () => {
      releaseScrollLock('command-palette');
      previousFocusRef.current?.focus?.({ preventScroll: true });
    };
  }, [acquireScrollLock, open, releaseScrollLock]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length,
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].onRun();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filtered, onClose, open, selectedIndex]);

  if (!open) return null;

  const groups: Array<'Actions' | 'Sections' | 'Projects'> = ['Actions', 'Sections', 'Projects'];

  const getIcon = (id: string) => {
    if (id === 'action-postcard') {
      return <Mail className="h-3.5 w-3.5" strokeWidth={1.6} />;
    }
    if (id === 'action-copy-email') {
      return emailCopied ? (
        <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
      ) : (
        <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
      );
    }
    if (id === 'action-theme') {
      return theme === 'dark' ? (
        <Sun className="h-3.5 w-3.5" strokeWidth={1.6} />
      ) : (
        <Moon className="h-3.5 w-3.5" strokeWidth={1.6} />
      );
    }
    if (id === 'action-sound') {
      return soundEnabled ? (
        <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
      ) : (
        <VolumeX className="h-3.5 w-3.5" strokeWidth={1.6} />
      );
    }
    if (id === 'action-resume') {
      return <Download className="h-3.5 w-3.5" strokeWidth={1.6} />;
    }
    if (id === 'action-github' || id === 'action-linkedin') {
      return <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />;
    }
    return <CornerDownLeft className="h-3.5 w-3.5 opacity-55" strokeWidth={1.5} />;
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-[var(--backdrop)] px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Quick jump menu"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[76vh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl bg-[var(--bg-elevated)] text-[var(--ink)] shadow-[0_24px_64px_rgba(0,0,0,0.22)]">
        <div className="flex shrink-0 items-center gap-3 border-b border-[var(--border)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--ink-secondary)]" strokeWidth={1.6} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, project, or send a note..."
            aria-label="Filter commands"
            className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-secondary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-2"
          role="listbox"
          aria-label="Available commands"
        >
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-[var(--ink-secondary)]">
              Nothing matched that search
            </p>
          ) : (
            groups.map((group) => {
              const items = filtered.filter((a) => a.group === group);
              if (items.length === 0) return null;

              return (
                <div key={group} className="mb-1 last:mb-0">
                  <div className="px-4 py-1.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                    {group}
                  </div>
                  {items.map((action) => {
                    const flatIndex = filtered.findIndex((x) => x.id === action.id);
                    const isSelected = flatIndex === selectedIndex;
                    return (
                      <button
                        key={action.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setSelectedIndex(flatIndex)}
                        onClick={action.onRun}
                        className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between border-0 px-4 py-2 text-left text-sm transition-colors ${
                          isSelected
                            ? 'bg-[var(--ink)] text-[var(--bg)]'
                            : 'bg-transparent text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <span aria-hidden="true">{getIcon(action.id)}</span>
                          <span className="truncate font-medium">{action.label}</span>
                        </span>
                        <span
                          className={`ml-3 shrink-0 text-xs ${
                            isSelected ? 'text-[var(--bg)] opacity-80' : 'text-[var(--ink-secondary)]'
                          }`}
                        >
                          {action.meta}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between border-t border-[var(--border)] px-4 py-2.5 text-[11px] text-[var(--ink-secondary)]">
          <span>↑↓ Navigate · ↵ Select · Esc Close</span>
          <span>Yusuf — Quick Jump</span>
        </div>
      </div>
    </div>
  );
}
