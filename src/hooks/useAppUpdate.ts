import { useCallback, useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

export const CURRENT_APP_VERSION = 'v4.3.0';
const INSTALLED_BUILD_KEY = 'geocimetiere_installed_build';
const DISMISSED_UPDATE_KEY = 'geocimetiere_dismissed_update_build';

interface VersionMeta {
  version?: string;
  buildTime?: string;
  name?: string;
}

function getVersionToken(meta: VersionMeta): string | null {
  if (meta.buildTime && meta.buildTime.trim()) return meta.buildTime.trim();
  if (meta.version && meta.version.trim()) return meta.version.trim();
  return null;
}

export function useAppUpdate() {
  const [isChecking, setIsChecking] = useState(false);
  const [isUpToDateNotice, setIsUpToDateNotice] = useState(false);
  const [lastCheckedTime, setLastCheckedTime] = useState<Date | null>(null);
  const [customUpdateAvailable, setCustomUpdateAvailable] = useState(false);
  const [availableVersion, setAvailableVersion] = useState<string | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const latestTokenRef = useRef<string | null>(null);
  const upToDateTimerRef = useRef<number | null>(null);
  const swCleanupRef = useRef<(() => void) | null>(null);
  const hasMountedCheckRef = useRef(false);

  const {
    needRefresh: [needRefreshSW, setNeedRefreshSW],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, r) {
      if (!r) return;
      registrationRef.current = r;

      if (swCleanupRef.current) {
        swCleanupRef.current();
      }

      // Periodic background update check every 45 minutes
      const intervalId = window.setInterval(() => {
        if (navigator.onLine) {
          r.update().catch(() => {});
        }
      }, 45 * 60 * 1000);

      // Also check when app/tab becomes visible again
      const handleVisibilityChange = () => {
        if (document.visibilityState === 'visible' && navigator.onLine) {
          r.update().catch(() => {});
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

      swCleanupRef.current = () => {
        window.clearInterval(intervalId);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    },
    onRegisterError(error) {
      console.warn('[PWA] Service Worker registration failed:', error);
    },
  });

  const needRefresh = needRefreshSW || customUpdateAvailable;

  const checkForUpdates = useCallback(
    async (manual = false) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (manual) {
          setIsUpToDateNotice(false);
        }
        return;
      }

      setIsChecking(true);
      setIsUpToDateNotice(false);
      if (upToDateTimerRef.current) {
        window.clearTimeout(upToDateTimerRef.current);
        upToDateTimerRef.current = null;
      }

      let foundNewVersion = needRefreshSW;

      // 1. Check Service Worker update via registration
      try {
        if (registrationRef.current) {
          await registrationRef.current.update();
          if (registrationRef.current.waiting) {
            foundNewVersion = true;
          }
        } else if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            registrationRef.current = reg;
            await reg.update();
            if (reg.waiting) {
              foundNewVersion = true;
            }
          }
        }
      } catch {
        // Ignore SW errors in unsupported environments or offline
      }

      // 2. Cross-verify against server /version.json (bypassing HTTP & SW caches)
      try {
        const res = await fetch(`/version.json?_t=${Date.now()}`, {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache' },
        });
        if (res.ok) {
          const meta = (await res.json()) as VersionMeta;
          const remoteToken = getVersionToken(meta);
          if (remoteToken) {
            latestTokenRef.current = remoteToken;
            if (meta.version) {
              setAvailableVersion(meta.version.startsWith('v') ? meta.version : `v${meta.version}`);
            }

            let installedToken: string | null = null;
            let dismissedToken: string | null = null;
            try {
              installedToken = window.localStorage.getItem(INSTALLED_BUILD_KEY);
              dismissedToken = window.localStorage.getItem(DISMISSED_UPDATE_KEY);
            } catch {
              // ignore storage errors
            }

            if (!installedToken) {
              // First visit on this build: store current baseline so future deploys trigger an update prompt
              try {
                window.localStorage.setItem(INSTALLED_BUILD_KEY, remoteToken);
              } catch {
                // ignore storage errors
              }
            } else if (installedToken !== remoteToken) {
              // Remote build differs from the installed/cached build
              if (manual || dismissedToken !== remoteToken) {
                foundNewVersion = true;
              }
            }
          }
        }
      } catch {
        // Ignore network errors when offline
      }

      setLastCheckedTime(new Date());
      setIsChecking(false);

      if (foundNewVersion) {
        setCustomUpdateAvailable(true);
      } else if (manual) {
        setIsUpToDateNotice(true);
        upToDateTimerRef.current = window.setTimeout(() => {
          setIsUpToDateNotice(false);
        }, 4000);
      }
    },
    [needRefreshSW],
  );

  const applyUpdate = useCallback(() => {
    try {
      if (latestTokenRef.current) {
        window.localStorage.setItem(INSTALLED_BUILD_KEY, latestTokenRef.current);
      }
      window.localStorage.removeItem(DISMISSED_UPDATE_KEY);
    } catch {
      // ignore storage errors
    }

    setNeedRefreshSW(false);
    setCustomUpdateAvailable(false);

    try {
      if (needRefreshSW || registrationRef.current?.waiting) {
        void updateServiceWorker(true);
      }
      // Guarantee fresh reload even when triggered via /version.json without a waiting SW
      window.setTimeout(() => {
        window.location.reload();
      }, 450);
    } catch {
      window.location.reload();
    }
  }, [needRefreshSW, setNeedRefreshSW, updateServiceWorker]);

  const dismissUpdate = useCallback(() => {
    setNeedRefreshSW(false);
    setCustomUpdateAvailable(false);
    try {
      if (latestTokenRef.current) {
        window.localStorage.setItem(DISMISSED_UPDATE_KEY, latestTokenRef.current);
      }
    } catch {
      // ignore storage errors
    }
  }, [setNeedRefreshSW]);

  // Run an automatic update check shortly after mount and when coming back online
  useEffect(() => {
    if (!hasMountedCheckRef.current) {
      hasMountedCheckRef.current = true;
      const timerId = window.setTimeout(() => {
        void checkForUpdates(false);
      }, 2500);
      return () => window.clearTimeout(timerId);
    }
  }, [checkForUpdates]);

  useEffect(() => {
    const handleOnline = () => {
      void checkForUpdates(false);
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkForUpdates(false);
      }
    };
    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (upToDateTimerRef.current) {
        window.clearTimeout(upToDateTimerRef.current);
      }
      if (swCleanupRef.current) {
        swCleanupRef.current();
        swCleanupRef.current = null;
      }
    };
  }, [checkForUpdates]);

  return {
    needRefresh,
    isChecking,
    isUpToDateNotice,
    lastCheckedTime,
    checkForUpdates,
    applyUpdate,
    dismissUpdate,
    currentVersion: CURRENT_APP_VERSION,
    availableVersion: availableVersion ?? CURRENT_APP_VERSION,
  };
}
