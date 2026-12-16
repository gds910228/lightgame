import { useMemo, useRef, useState } from 'react';
import SEO from '../components/SEO';
import Modal from '../components/Modal';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../contexts/I18nContext';
import { translate } from '../i18n';
import {
  createBackup,
  deleteAllLocalData,
  getStorageStats,
  importBackup,
  parseBackupJson,
  type BackupEnvelope,
  type ImportMode,
} from '../services/backupService';
import { defaultSettings, type ReduceMotionSetting } from '../services/settingsStorage';

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const SettingsPage = () => {
  const { t, locale, language, setLanguage } = useI18n();
  const {
    settings,
    effectiveVolume,
    resolvedReduceMotion,
    systemPrefersReducedMotion,
    setVolume,
    toggleMute,
    setReduceMotion,
    updateSettings,
  } = useSettings();
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<BackupEnvelope | null>(null);
  const [exportedJson, setExportedJson] = useState('');
  const [importMode, setImportMode] = useState<ImportMode>('replace');
  // Non-empty after a restore or a delete: tells the user to reload so every
  // provider re-reads localStorage instead of its in-memory copy.
  const [reloadPrompt, setReloadPrompt] = useState('');
  const [stats, setStats] = useState(() => getStorageStats());
  const [fileName, setFileName] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const volumePercent = Math.round(settings.volume * 100);

  const systemLabel = useMemo(
    () => (systemPrefersReducedMotion ? t('settings.systemReduce') : t('settings.systemFull')),
    [systemPrefersReducedMotion, t],
  );

  const announce = (message: string) => {
    setStatus(message);
    setError('');
    window.setTimeout(() => setStatus(''), 4500);
  };

  const handleVolume = (value: number) => {
    setVolume(value / 100);
  };

  const testVolume = () => {
    const AudioCtor = window.AudioContext
      ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) {
      setError(t('settings.errorAudio'));
      return;
    }
    if (effectiveVolume === 0) {
      setError(t('settings.errorMuted'));
      return;
    }
    try {
      const context = new AudioCtor();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      gain.gain.value = effectiveVolume;
      oscillator.frequency.value = 440;
      oscillator.type = 'sine';
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.25);
      window.setTimeout(() => void context.close(), 400);
      announce(t('settings.previewTone', { percent: Math.round(effectiveVolume * 100) }));
    } catch {
      setError(t('settings.errorTone'));
    }
  };

  const handleExport = () => {
    const backup = createBackup();
    const json = JSON.stringify(backup, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `lightgame-backup-${backup.exportedAt.slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setStats(getStorageStats());
    setExportedJson(json);
    announce(t('settings.exported', { count: backup.entryCount }));
  };

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const text = await file.text();
    setFileName(file.name);
    setReloadPrompt('');
    const validation = parseBackupJson(text);
    // Clear the input either way so picking the same file again fires onChange.
    input.value = '';
    if (!validation.ok || !validation.backup) {
      setPreview(null);
      setStatus('');
      setError(t('settings.invalidBackup', { detail: validation.errors.join(' ') }));
      return;
    }
    setPreview(validation.backup);
    setError('');
    announce(t('settings.statusValidated', { count: validation.backup.entryCount, date: new Date(validation.backup.exportedAt).toLocaleString(locale) }));
  };

  const handleImport = () => {
    if (!preview) {
      setError(t('settings.errorChooseBackup'));
      return;
    }
    const result = importBackup(preview, undefined, importMode);
    if (!result.ok) {
      setError(t('settings.unknownError', { detail: result.errors.join(' ') }));
      return;
    }
    setReloadPrompt(t('settings.reloadPrompt'));
    setStats(getStorageStats());
    announce(t('settings.statusRestored', { count: result.imported, mode: t(importMode === 'replace' ? 'settings.modeReplace' : 'settings.modeMerge'), removed: result.removed }));
  };

  const handleDelete = () => {
    const result = deleteAllLocalData();
    setConfirmDelete(false);
    if (!result.ok) {
      setError(t('settings.unknownError', { detail: result.errors.join(' ') }));
      return;
    }
    setPreview(null);
    setFileName('');
    setExportedJson('');
    setStats(getStorageStats());
    setReloadPrompt(t('settings.deletedPrompt'));
    announce(t('settings.deleted', { count: result.removed }));
  };

  return (
    <div className="animate-fade-in">
      <SEO
        title={t('settings.seoTitle')}
        description={t('settings.seoDesc')}
        url="https://games.misitebo.win/settings"
      />

      <section className="relative overflow-hidden rounded-2xl border border-neon-blue/25 bg-gradient-to-br from-dark-card via-dark-bg to-neon-purple/10 px-5 py-8 sm:px-9 sm:py-10 mb-8">
        <div className="absolute -right-20 -top-16 h-52 w-52 rounded-full bg-neon-blue/10 blur-3xl" aria-hidden="true"></div>
        <div className="relative">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-neon-blue">{t('settings.eyebrow')}</p>
          <h1 className="mb-3 text-3xl font-bold text-white sm:text-4xl">{t('settings.title')}</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
            {t('settings.heroDesc')}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-dark-border bg-dark-card p-5" aria-labelledby="settings-sound">
          <h2 id="settings-sound" className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <i className="fas fa-volume-high text-neon-blue" aria-hidden="true"></i>
            {t('settings.sound')}
          </h2>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="global-volume" className="text-sm text-gray-300">{t('settings.volume')}</label>
            <span className="text-sm font-semibold text-neon-blue" aria-live="polite">{Math.round(settings.volume * 100)}%</span>
          </div>
          <input
            id="global-volume"
            type="range"
            min={0}
            max={100}
            step={1}
            value={volumePercent}
            onChange={(event) => handleVolume(Number(event.target.value))}
            className="range-neon mt-2 w-full cursor-pointer"
            style={{ '--fill': `${volumePercent}%` } as React.CSSProperties}
            aria-valuetext={t('settings.volumeAria', { percent: volumePercent })}
          />
          <div className="mt-2 flex justify-between text-[11px] text-gray-400">
            <span>0%</span>
            <span>{t('settings.effective', { percent: Math.round(effectiveVolume * 100) })}</span>
            <span>100%</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={settings.mute}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-3 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue ${
                settings.mute
                  ? 'border-neon-pink/50 bg-neon-pink/10 text-neon-pink'
                  : 'border-dark-border bg-dark-bg/60 text-gray-300 hover:text-white'
              }`}
            >
              <i className={`fas ${settings.mute ? 'fa-volume-xmark' : 'fa-volume-high'}`} aria-hidden="true"></i>
              {settings.mute ? t('settings.muted') : t('settings.mute')}
            </button>
            <button type="button" onClick={testVolume} className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-neon-blue/40 bg-neon-blue/10 px-3 text-sm text-neon-blue hover:bg-neon-blue/20">
              <i className="fas fa-play" aria-hidden="true"></i>
              {t('settings.testVolume')}
            </button>
            <button type="button" onClick={() => updateSettings({ volume: defaultSettings().volume, mute: false })} className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-dark-border px-3 text-sm text-gray-400 hover:text-white">
              {t('settings.resetSound')}
            </button>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-gray-400">
            {t('settings.soundNote')}
          </p>
        </section>

        <section className="rounded-xl border border-dark-border bg-dark-card p-5" aria-labelledby="settings-motion">
          <h2 id="settings-motion" className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <i className="fas fa-wand-sparkles text-neon-purple" aria-hidden="true"></i>
            {t('settings.motion')}
          </h2>
          <fieldset>
            <legend className="mb-2 text-sm text-gray-300">{t('settings.reducedMotion')}</legend>
            <div className="space-y-2">
              {([
                { value: 'system', label: t('settings.followSystem'), hint: systemLabel },
                { value: 'on', label: t('settings.reduceMotion'), hint: t('settings.reduceHint') },
                { value: 'off', label: t('settings.allowMotion'), hint: t('settings.allowHint') },
              ] as Array<{ value: ReduceMotionSetting; label: string; hint: string }>).map((option) => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                    settings.reduceMotion === option.value
                      ? 'border-neon-purple/50 bg-neon-purple/10'
                      : 'border-dark-border bg-dark-bg/40 hover:border-neon-purple/30'
                  }`}
                >
                  <input
                    type="radio"
                    name="reduce-motion"
                    value={option.value}
                    checked={settings.reduceMotion === option.value}
                    onChange={() => setReduceMotion(option.value)}
                    className="mt-1 accent-neon-purple focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-purple"
                  />
                  <span>
                    <span className="block text-sm font-medium text-white">{option.label}</span>
                    <span className="block text-[11px] text-gray-400">{option.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="mt-3 rounded-lg border border-dark-border bg-dark-bg/60 px-3 py-2 text-xs text-gray-400" role="status" aria-live="polite">
            {t('settings.systemReports', { label: systemLabel, state: resolvedReduceMotion ? t('settings.currentReduced') : t('settings.currentFull') })}
          </p>
          <p className="mt-2 text-[11px] text-gray-400">
            {t('settings.motionApplied')}
          </p>
        </section>

        <section className="rounded-xl border border-dark-border bg-dark-card p-5 lg:col-span-2" aria-labelledby="settings-language">
          <h2 id="settings-language" className="mb-3 flex items-center gap-2 text-xl font-bold text-white">
            <i className="fas fa-language text-neon-blue" aria-hidden="true"></i>
            {t('settings.language')}
          </h2>
          <p className="mb-4 text-sm text-gray-400">{t('settings.languageDesc')}</p>
          <fieldset>
            <legend className="sr-only">{t('settings.language')}</legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                // Announce in the language being switched to, not the one being left.
                onClick={() => { setLanguage('en'); announce(translate('en', 'settings.languageChanged')); }}
                aria-pressed={language === 'en'}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue ${language === 'en' ? 'border-neon-blue/60 bg-neon-blue/15 text-neon-blue' : 'border-dark-border bg-dark-bg/60 text-gray-300 hover:text-white'}`}
              >
                <i className="fas fa-globe" aria-hidden="true"></i>
                {t('settings.langEnglish')}
              </button>
              <button
                type="button"
                onClick={() => { setLanguage('zh'); announce(translate('zh', 'settings.languageChanged')); }}
                aria-pressed={language === 'zh'}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue ${language === 'zh' ? 'border-neon-blue/60 bg-neon-blue/15 text-neon-blue' : 'border-dark-border bg-dark-bg/60 text-gray-300 hover:text-white'}`}
              >
                <i className="fas fa-globe" aria-hidden="true"></i>
                {t('settings.langChinese')}
              </button>
            </div>
          </fieldset>
          <p className="mt-3 text-xs text-gray-400" role="status" aria-live="polite">
            {t('settings.languageCurrent', { language: language === 'zh' ? t('settings.langChinese') : t('settings.langEnglish') })}
          </p>
        </section>

        <section className="rounded-xl border border-dark-border bg-dark-card p-5 lg:col-span-2" aria-labelledby="settings-backup">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="settings-backup" className="flex items-center gap-2 text-xl font-bold text-white">
                <i className="fas fa-database text-neon-green" aria-hidden="true"></i>
                {t('settings.backup')}
              </h2>
              <p className="text-sm text-gray-400">{t('settings.backupDesc')}</p>
            </div>
            <span className="rounded-full border border-dark-border bg-dark-bg/60 px-3 py-1.5 text-xs text-gray-400">
              {t('settings.keysBytes', { keys: stats.keys, bytes: formatBytes(stats.bytes) })}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-dark-border bg-dark-bg/40 p-4">
              <h3 className="mb-2 text-sm font-bold text-white">{t('settings.export')}</h3>
              <p className="mb-3 text-xs text-gray-400">
                {t('settings.exportDesc')}
              </p>
              <button type="button" onClick={handleExport} className="btn btn-primary inline-flex items-center text-sm">
                <i className="fas fa-download mr-2" aria-hidden="true"></i>
                {t('settings.exportButton')}
              </button>
              {exportedJson && (
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs text-neon-blue hover:underline">{t('settings.showJson')}</summary>
                  <label htmlFor="backup-json-preview" className="sr-only">{t('settings.jsonAria')}</label>
                  <textarea
                    id="backup-json-preview"
                    readOnly
                    value={exportedJson}
                    rows={6}
                    className="mt-2 w-full resize-y rounded-lg border border-dark-border bg-dark-bg px-2 py-2 font-mono text-[11px] text-gray-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                  />
                </details>
              )}
            </div>

            <div className="rounded-lg border border-dark-border bg-dark-bg/40 p-4">
              <h3 className="mb-2 text-sm font-bold text-white">{t('settings.import')}</h3>
              {/* Styled button + file name: the native control's button text
                  follows the browser UI language, not the site language. */}
              <span id="backup-file-label" className="mb-1 block text-xs text-gray-300">{t('settings.fileLabel')}</span>
              <input
                id="backup-file"
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFile}
                className="hidden"
                tabIndex={-1}
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-labelledby="backup-file-label"
                  aria-describedby="backup-file-name"
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-neon-blue/50 bg-neon-blue/15 px-3 text-xs font-semibold text-neon-blue hover:bg-neon-blue/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
                >
                  <i className="fas fa-folder-open" aria-hidden="true"></i>
                  {t('settings.chooseFile')}
                </button>
                <span id="backup-file-name" className="min-w-0 break-all text-xs text-gray-400" aria-live="polite">
                  {fileName || t('settings.noFileChosen')}
                </span>
              </div>
              <fieldset className="mt-3">
                <legend className="mb-1 text-xs text-gray-300">{t('settings.mode')}</legend>
                <div className="flex flex-wrap gap-3 text-xs text-gray-300">
                  <label className="inline-flex items-center gap-1.5">
                    <input type="radio" name="import-mode" value="replace" checked={importMode === 'replace'} onChange={() => setImportMode('replace')} className="accent-neon-pink" />
                    {t('settings.replace')}
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input type="radio" name="import-mode" value="merge" checked={importMode === 'merge'} onChange={() => setImportMode('merge')} className="accent-neon-blue" />
                    {t('settings.merge')}
                  </label>
                </div>
              </fieldset>
              {importMode === 'replace' && (
                <p className="mt-2 text-[11px] text-neon-pink/90">
                  {t('settings.replaceWarning')}
                </p>
              )}
              {preview && (
                <div className="mt-3 rounded-lg border border-neon-green/30 bg-neon-green/10 p-2 text-[11px] text-gray-300">
                  <p className="font-semibold text-neon-green">{t('settings.validated')}</p>
                  <p>{t('settings.entriesDate', { count: preview.entryCount, date: new Date(preview.exportedAt).toLocaleString(locale) })}</p>
                  <p className="break-all text-gray-400">{t('settings.checksum', { checksum: preview.checksum })}</p>
                </div>
              )}
              <button
                type="button"
                onClick={handleImport}
                disabled={!preview}
                className="mt-3 inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-neon-green/50 bg-neon-green/10 px-3 text-sm text-neon-green hover:bg-neon-green/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <i className="fas fa-rotate-left" aria-hidden="true"></i>
                {t('settings.restoreButton')}
              </button>
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-lg border border-red-500/30 bg-red-900/20 px-3 py-2 text-sm text-red-300" role="alert">{error}</p>
          )}
          {status && (
            <p className="mt-4 rounded-lg border border-neon-green/30 bg-neon-green/10 px-3 py-2 text-sm text-neon-green" role="status" aria-live="polite">{status}</p>
          )}
          {reloadPrompt && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-3 py-2 text-sm text-neon-blue">
              <span role="status" aria-live="polite">{reloadPrompt}</span>
              <button type="button" onClick={() => window.location.reload()} className="rounded-lg border border-neon-blue/50 px-3 py-1.5 text-xs font-semibold hover:bg-neon-blue/20">
                {t('settings.reloadNow')}
              </button>
            </div>
          )}
          <p className="mt-3 text-[11px] text-gray-400">
            {t('settings.checksumNote')}
          </p>

          <div className="mt-6 rounded-lg border border-red-500/30 bg-red-950/20 p-4" role="group" aria-labelledby="settings-danger">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h3 id="settings-danger" className="text-sm font-bold text-red-200">{t('settings.dangerTitle')}</h3>
                <p className="mt-0.5 text-xs text-gray-400">{t('settings.dangerDesc')}</p>
              </div>
              <button
                type="button"
                onClick={() => { setError(''); setConfirmDelete(true); }}
                disabled={stats.keys === 0}
                className="inline-flex min-h-[42px] flex-shrink-0 items-center gap-2 rounded-lg border border-red-500/50 bg-red-500/10 px-3 text-sm font-semibold text-red-200 hover:bg-red-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <i className="fas fa-trash-can" aria-hidden="true"></i>
                {t('settings.deleteAll')}
              </button>
            </div>
          </div>
        </section>
      </div>

      <Modal isOpen={confirmDelete} onClose={() => setConfirmDelete(false)} ariaLabel={t('settings.deleteTitle')}>
        <div className="p-6">
          <h2 className="text-xl font-bold text-white">{t('settings.deleteTitle')}</h2>
          <p className="mt-3 text-sm leading-relaxed text-gray-300">{t('settings.deleteDesc')}</p>
          <p className="mt-2 text-xs text-gray-400">
            {t('settings.deleteScope', { keys: stats.keys, bytes: formatBytes(stats.bytes) })}
          </p>
          {/* Cancel is first so it receives the initial focus, not the destructive action. */}
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="inline-flex min-h-[42px] items-center rounded-lg border border-dark-border bg-dark-bg/60 px-4 text-sm font-medium text-gray-200 hover:border-white/30 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-red-500/60 bg-red-500/20 px-4 text-sm font-semibold text-red-100 hover:bg-red-500/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <i className="fas fa-trash-can" aria-hidden="true"></i>
              {t('settings.deleteConfirm')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SettingsPage;
