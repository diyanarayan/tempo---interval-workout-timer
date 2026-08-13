/**
 * Screen Wake Lock helper for TEMPO workout timer
 */

let wakeLock: WakeLockSentinel | null = null;

export const requestScreenWakeLock = async (): Promise<boolean> => {
  if ('wakeLock' in navigator && navigator.wakeLock) {
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => {
        wakeLock = null;
      });
      return true;
    } catch (err) {
      console.warn('Screen Wake Lock error:', err);
      return false;
    }
  }
  return false;
};

export const releaseScreenWakeLock = async () => {
  if (wakeLock) {
    try {
      await wakeLock.release();
      wakeLock = null;
    } catch (err) {
      console.warn('Release Wake Lock error:', err);
    }
  }
};
