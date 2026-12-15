import Lenis from 'lenis';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

interface SmoothScrollContextValue {
  scrollTo: (target: string | number | HTMLElement) => void;
  acquireScrollLock: (id: string) => void;
  releaseScrollLock: (id: string) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: () => {},
  acquireScrollLock: () => {},
  releaseScrollLock: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

function applyScrollLockToDom(lenis: Lenis | null, locked: boolean) {
  if (locked) {
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  } else {
    document.documentElement.style.removeProperty('overflow');
    document.body.style.removeProperty('overflow');
    document.documentElement.classList.remove('lenis-stopped');
    document.body.classList.remove('lenis-stopped');
    lenis?.start();
    lenis?.resize();
  }
}

interface SmoothScrollProviderProps {
  reducedMotion: boolean;
  children: ReactNode;
}

export function SmoothScrollProvider({ reducedMotion, children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const lockIdsRef = useRef<Set<string>>(new Set());
  const [isScrollLocked, setIsScrollLocked] = useState(false);
  const isScrollLockedRef = useRef(false);

  const syncLockState = useCallback(() => {
    const nextLocked = lockIdsRef.current.size > 0;
    isScrollLockedRef.current = nextLocked;
    setIsScrollLocked(nextLocked);
  }, []);

  const acquireScrollLock = useCallback(
    (id: string) => {
      if (lockIdsRef.current.has(id)) return;
      lockIdsRef.current.add(id);
      syncLockState();
    },
    [syncLockState],
  );

  const releaseScrollLock = useCallback(
    (id: string) => {
      if (!lockIdsRef.current.has(id)) return;
      lockIdsRef.current.delete(id);
      syncLockState();
    },
    [syncLockState],
  );

  // Initialize / tear down Lenis smooth scrolling
  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      applyScrollLockToDom(null, isScrollLockedRef.current);
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.25,
    });

    lenisRef.current = lenis;

    // Immediately apply current lock state right after Lenis is created
    applyScrollLockToDom(lenis, isScrollLockedRef.current);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.style.removeProperty('overflow');
      document.body.style.removeProperty('overflow');
      document.documentElement.classList.remove('lenis-stopped');
      document.body.classList.remove('lenis-stopped');
    };
  }, [reducedMotion]);

  // Single authoritative sync effect whenever active lock set changes
  useEffect(() => {
    applyScrollLockToDom(lenisRef.current, isScrollLocked);
  }, [isScrollLocked]);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement) => {
      const offset = -72;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { offset, duration: 1.05 });
        return;
      }

      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'auto' });
      } else if (typeof target === 'string') {
        const el = document.querySelector(target);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
        }
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
      }
    },
    [reducedMotion],
  );

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, acquireScrollLock, releaseScrollLock }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
