import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
  SETTINGS_EVENT,
  effectiveVolume as computeEffectiveVolume,
  loadSettings,
  resolveReduceMotion,
  sanitizeReduceMotion,
  sanitizeSettings,
  sanitizeVolume,
  saveSettings,
  type LightGameSettings,
  type ReduceMotionSetting,
} from '../services/settingsStorage';

interface SettingsContextType {
  settings: LightGameSettings;
  effectiveVolume: number;
  resolvedReduceMotion: boolean;
  systemPrefersReducedMotion: boolean;
  updateSettings: (patch: Partial<LightGameSettings>) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setReduceMotion: (setting: ReduceMotionSetting) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

function systemPrefersReduced(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<LightGameSettings>(() => loadSettings());
  const [systemPrefersReducedMotion, setSystemPrefersReducedMotion] = useState<boolean>(systemPrefersReduced);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setSystemPrefersReducedMotion(media.matches);
    handleChange();
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', handleChange);
      return () => media.removeEventListener('change', handleChange);
    }
    media.addListener(handleChange);
    return () => media.removeListener(handleChange);
  }, []);

  const resolvedReduceMotion = resolveReduceMotion(settings.reduceMotion, systemPrefersReducedMotion);
  const effectiveVolume = useMemo(() => computeEffectiveVolume(settings), [settings]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dataset.reducedMotion = String(resolvedReduceMotion);
    root.style.setProperty('--lg-volume', String(effectiveVolume));

    const apply = () => {
      document.querySelectorAll<HTMLMediaElement>('audio, video').forEach((element) => {
        try {
          element.volume = effectiveVolume;
        } catch {
          // Some media elements can reject volume changes; never break the page.
        }
      });
      document.querySelectorAll<HTMLIFrameElement>('iframe').forEach((frame) => {
        try {
          frame.contentWindow?.postMessage(
            {
              type: 'lightgame:settings',
              volume: effectiveVolume,
              mute: settings.mute,
              reduceMotion: resolvedReduceMotion,
            },
            '*',
          );
        } catch {
          // Cross-origin iframe access is expected to fail; postMessage above is the bridge.
        }
      });
    };

    apply();
    let scheduled = false;
    const observer = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(() => {
        scheduled = false;
        apply();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [effectiveVolume, resolvedReduceMotion, settings.mute]);

  const updateSettings = (patch: Partial<LightGameSettings>) => {
    setSettings((previous) => sanitizeSettings({ ...previous, ...patch, version: 1 }));
  };

  const value: SettingsContextType = {
    settings,
    effectiveVolume,
    resolvedReduceMotion,
    systemPrefersReducedMotion,
    updateSettings,
    setVolume: (volume: number) => updateSettings({ volume: sanitizeVolume(volume) }),
    toggleMute: () => setSettings((previous) => ({ ...previous, mute: !previous.mute })),
    setReduceMotion: (setting: ReduceMotionSetting) => updateSettings({ reduceMotion: sanitizeReduceMotion(setting) }),
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
};

export { SETTINGS_EVENT };
