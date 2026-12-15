import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import {
  playPaper as synthPaper,
  playStamp as synthStamp,
  playTick as synthTick,
  unlockAudioEngine,
} from '../lib/sound';

interface SoundContextValue {
  soundEnabled: boolean;
  toggleSound: () => void;
  playTick: () => void;
  playPaper: () => void;
  playStamp: () => void;
}

const SoundContext = createContext<SoundContextValue>({
  soundEnabled: false,
  toggleSound: () => {},
  playTick: () => {},
  playPaper: () => {},
  playStamp: () => {},
});

export function useSound() {
  return useContext(SoundContext);
}

/**
 * Opt-in micro-sound provider. Strictly muted by default (soundEnabled = false)
 * so AudioContext is never instantiated on page load.
 */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const enabledRef = useRef(false);

  const toggleSound = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setSoundEnabled(next);

    if (next) {
      unlockAudioEngine();
      synthTick();
    }
  }, []);

  const playTick = useCallback(() => {
    if (!enabledRef.current) return;
    synthTick();
  }, []);

  const playPaper = useCallback(() => {
    if (!enabledRef.current) return;
    synthPaper();
  }, []);

  const playStamp = useCallback(() => {
    if (!enabledRef.current) return;
    synthStamp();
  }, []);

  return (
    <SoundContext.Provider value={{ soundEnabled, toggleSound, playTick, playPaper, playStamp }}>
      {children}
    </SoundContext.Provider>
  );
}
