import { useEffect } from 'react';

export const HOME_TITLE = 'Ahmad Yusuf Fardeen — Software Developer';
export const NOT_FOUND_TITLE = 'Nothing here — Ahmad Yusuf Fardeen';
const HIDDEN_TITLE = 'Still watching...';

/**
 * Centrally manages document.title for active routes and swaps to
 * "Still watching..." whenever the browser tab moves into the background.
 */
export function useTabPresence(isHome: boolean) {
  useEffect(() => {
    const activeTitle = isHome ? HOME_TITLE : NOT_FOUND_TITLE;

    const syncTitle = () => {
      document.title = document.hidden ? HIDDEN_TITLE : activeTitle;
    };

    syncTitle();
    document.addEventListener('visibilitychange', syncTitle);
    return () => {
      document.removeEventListener('visibilitychange', syncTitle);
    };
  }, [isHome]);
}
