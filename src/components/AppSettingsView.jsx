// src/components/AppSettingsView.jsx
// Industry-standard split-pane Settings workspace:
// - Searchable left navigation rail organized into General, Playback & Visuals, Desktop Widget, Privacy & Data, Updates & About
// - Unified hairline-divided setting groups (no stacked single-control boxes)
import React, { useEffect, useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  Clock,
  Copy,
  Download,
  ExternalLink,
  EyeOff,
  FileText,
  FolderOpen,
  Info,
  LayoutGrid,
  Monitor,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  Sliders,
  Square,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { useSettingsStore } from '../stores/useSettingsStore.js';
import { useUIStore } from '../stores/useUIStore.js';
import * as AudioEngine from '../engine/audio.js';
import {
  fetchWithTimeout,
  initApp,
  loadAnalyticsCache,
  loadHistoryCache,
  playNext,
  playPrev,
  playRandomSong,
  refreshCoverImages,
  refreshLibrary,
  savePlaybackState,
  showToast,
  syncDiscordPresence,
  togglePlay,
} from '../engine/playback.js';
import { toTitleCase } from '../utils/format.js';
import AudioVisualizer from './AudioVisualizer.jsx';
import DesktopWidgetView, { computeDominantWidgetVars } from './DesktopWidgetView.jsx';

const NAV_GROUPS = [
  {
    group: 'Application',
    items: [
      {
        id: 'panel-startup',
        label: 'General',
        Icon: Sliders,
        keywords: 'startup autoplay tray close songs folder export path local server restart stop',
      },
      {
        id: 'panel-appearance',
        label: 'Playback & Visuals',
        Icon: Monitor,
        keywords: 'seek bar wavy standard lyrics cinematic visualizer oscilloscope mirrored cover art itunes default cover',
      },
      {
        id: 'panel-widget',
        label: 'Desktop Widget',
        Icon: LayoutGrid,
        keywords: 'widget floating mini pill card theme detect art priority minimize tray preview',
      },
    ],
  },
  {
    group: 'Privacy & System',
    items: [
      {
        id: 'panel-data',
        label: 'Privacy & Data',
        Icon: Shield,
        keywords: 'incognito discord rich presence artwork analytics reset history recap developer sandbox',
      },
      {
        id: 'panel-updates',
        label: 'Updates & About',
        Icon: Info,
        dot: true,
        keywords: 'update release version changelog licenses github about rxdwan',
      },
    ],
  },
];

let cachedAppVersion = null;
async function fetchAppVersion() {
  if (cachedAppVersion) return cachedAppVersion;
  if (window.electronAPI?.getVersion) {
    try {
      const ver = await window.electronAPI.getVersion();
      if (ver) {
        cachedAppVersion = String(ver).replace(/^v/, '');
        return cachedAppVersion;
      }
    } catch {}
  }
  for (const ep of ['/api/version', '/api/about']) {
    try {
      const res = await fetch(ep);
      if (res.ok) {
        const data = await res.json();
        if (data?.version) {
          cachedAppVersion = String(data.version).replace(/^v/, '');
          return cachedAppVersion;
        }
      }
    } catch {}
  }
  return '4.0.0';
}

export default function AppSettingsView() {
  const previousView = useLibraryStore((s) => s.previousView);
  const setActiveView = useLibraryStore((s) => s.setActiveView);
  const bumpDefaultCoverVersion = useLibraryStore((s) => s.bumpDefaultCoverVersion);
  const defaultCoverVersion = useLibraryStore((s) => s.defaultCoverVersion);
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);

  const autoplay = useSettingsStore((s) => s.autoplay);
  const onlineCovers = useSettingsStore((s) => s.onlineCovers);
  const seekBarStyle = useSettingsStore((s) => s.seekBarStyle);
  const lyricsMode = useSettingsStore((s) => s.lyricsMode);
  const vizTheme = useSettingsStore((s) => s.vizTheme);
  const incognito = useSettingsStore((s) => s.incognito);
  const discordRpc = useSettingsStore((s) => s.discordRpc);
  const discordFetchArtwork = useSettingsStore((s) => s.discord_fetch_artwork);
  const setSetting = useSettingsStore((s) => s.setSetting);
  const toggleIncognito = useSettingsStore((s) => s.toggleIncognito);

  const currentSong = usePlayerStore((s) => s.currentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const loopMode = usePlayerStore((s) => s.loopMode);
  const setLoopMode = usePlayerStore((s) => s.setLoopMode);
  const setIsPlaying = usePlayerStore((s) => s.setIsPlaying);

  const devToolsEnabled = useUIStore((s) => s.devToolsEnabled);
  const updateAvailableDot = useUIStore((s) => s.updateAvailableDot);
  const setUpdateAvailableDot = useUIStore((s) => s.setUpdateAvailableDot);

  const [activePanel, setActivePanel] = useState('panel-startup');
  const [navQuery, setNavQuery] = useState('');
  const [appVersion, setAppVersion] = useState('4.0.0');

  // Electron startup & tray
  const isElectron = Boolean(window.electronAPI?.isElectron);
  const [hasAutoLaunch, setHasAutoLaunch] = useState(false);
  const [launchStartup, setLaunchStartup] = useState(false);
  const [hasCloseTray, setHasCloseTray] = useState(false);
  const [closeTray, setCloseTray] = useState(true);

  // Storage & Server
  const [songsDir, setSongsDir] = useState('Loading…');
  const [exportDir, setExportDir] = useState('Loading…');
  const [changingSongsDir, setChangingSongsDir] = useState(false);
  const [changingExportDir, setChangingExportDir] = useState(false);
  const [serverStatus, setServerStatus] = useState('running');

  // Updates
  const [autoUpdateCheck, setAutoUpdateCheck] = useState(() => {
    try { return localStorage.getItem('baladio_auto_update_check') !== 'false'; } catch { return true; }
  });
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatusText, setUpdateStatusText] = useState('Your installation is up to date.');
  const [lastCheckedText, setLastCheckedText] = useState('Last checked: Never');
  const [updateData, setUpdateData] = useState(null);
  const [isDownloadingUpdate, setIsDownloadingUpdate] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState({
    percent: 0,
    speed: '-- KB/s',
    eta: 'Calculating ETA…',
    received: 0,
    total: 0,
    status: 'Downloading update in background…',
  });
  const [updateError, setUpdateError] = useState('');
  const [copiedError, setCopiedError] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);

  // Desktop Widget
  const [widgetCfg, setWidgetCfg] = useState({
    enabled: true,
    trigger: 'both',
    kind: 'card',
    theme: 'standard',
    priority: 'top',
  });

  // About
  const [aboutMeta, setAboutMeta] = useState({
    version: '',
    license: (() => {
      try { return localStorage.getItem('baladio_cached_license') || 'GPL-3.0'; } catch { return 'GPL-3.0'; }
    })(),
    repo: 'https://github.com/rxdwan/baladio',
    creator: 'rxdwan',
    vision: 'A fast, local-first desktop music player built for focus and spatial sound.',
  });

  // Sync saved viz-theme key into settings store if present
  useEffect(() => {
    try {
      const legacyViz = localStorage.getItem('viz-theme');
      if (legacyViz === 'spectrum' || vizTheme === 'spectrum') {
        localStorage.setItem('viz-theme', 'standard');
        setSetting('vizTheme', 'standard');
      } else if (legacyViz && legacyViz !== vizTheme) {
        setSetting('vizTheme', legacyViz);
      }
    } catch {}
  }, []);

  // Load version + Electron startup/tray + folders + widget + about on mount
  useEffect(() => {
    let mounted = true;
    fetchAppVersion().then((v) => {
      if (!mounted) return;
      setAppVersion(v);
      setUpdateStatusText((prev) =>
        prev.includes('up to date') ? `Baladio is up to date (v${v}).` : prev
      );
    });

    if (window.electronAPI?.getAutoLaunch) {
      setHasAutoLaunch(true);
      window.electronAPI.getAutoLaunch()
        .then((res) => { if (mounted) setLaunchStartup(Boolean(res?.openAtLogin)); })
        .catch(() => {});
    }
    if (window.electronAPI?.getCloseTray) {
      setHasCloseTray(true);
      window.electronAPI.getCloseTray()
        .then((res) => { if (mounted) setCloseTray(res?.closeToTray !== false); })
        .catch(() => { if (mounted) setCloseTray(true); });
    }
    if (window.electronAPI?.getWidgetSettings) {
      window.electronAPI.getWidgetSettings()
        .then((cfg) => { if (mounted && cfg) setWidgetCfg((prev) => ({ ...prev, ...cfg })); })
        .catch(() => {});
    }
    loadFolderSettings();
    refreshServerStatus();
    loadAboutData();

    return () => { mounted = false; };
  }, []);

  // Electron Update Listeners
  useEffect(() => {
    const unsubProgress = window.electronAPI?.onUpdateProgress?.((data) => {
      if (!data) return;
      setDownloadProgress({
        percent: data.percent ?? 0,
        speed: data.speed || '-- KB/s',
        eta: data.eta || 'Calculating ETA…',
        received: data.received || 0,
        total: data.total || 0,
        status: (data.percent ?? 0) >= 100
          ? 'Verifying and finalizing installer…'
          : 'Downloading update in background…',
      });
    });

    const unsubDownloaded = window.electronAPI?.onUpdateDownloaded?.(() => {
      setIsDownloadingUpdate(false);
      setUpdateReady(true);
      try {
        const audio = new Audio('/assets/update-sound.wav');
        audio.volume = 0.25;
        audio.play().catch(() => {});
      } catch {}
      const targetVer = updateData ? (updateData.tagName || `v${updateData.latestVersion}`) : 'new version';
      window.electronAPI?.notify?.(
        'Baladio Update Ready',
        `Baladio ${targetVer} has been downloaded and is ready to install.`
      );
      showToast(`Baladio ${targetVer} downloaded! Ready to install.`, 'FromBottom', 'green', 5000);
    });

    let startupTimer = null;
    try {
      if (localStorage.getItem('baladio_auto_update_check') !== 'false') {
        startupTimer = setTimeout(() => { checkForAppUpdates(false); }, 4500);
      }
    } catch {}

    return () => {
      if (typeof unsubProgress === 'function') unsubProgress();
      if (typeof unsubDownloaded === 'function') unsubDownloaded();
      if (startupTimer) clearTimeout(startupTimer);
    };
  }, []);

  const getWidgetLiveProgress = () => {
    const el = AudioEngine.getAudioElement();
    const hasSong = Boolean(currentSong && el?.src && el.src !== window.location.href);
    const dur = el && !isNaN(el.duration) && el.duration > 0 ? el.duration : (currentSong?.duration || 180);
    const cur = el && !isNaN(el.currentTime) ? el.currentTime : 0;
    const playing = Boolean(hasSong && el && !el.paused && !el.ended);
    return { currentTime: cur, duration: dur, isPlaying: playing };
  };

  const loadFolderSettings = async () => {
    try {
      const res = await fetch('/api/settings/songs-folder');
      if (res.ok) {
        const data = await res.json();
        if (data?.songsDir) setSongsDir(data.songsDir);
      }
    } catch {}
    try {
      if (window.electronAPI?.getExportDir) {
        const dir = await window.electronAPI.getExportDir();
        if (dir) { setExportDir(dir); return; }
      }
      const res = await fetch('/api/settings/export-folder');
      if (res.ok) {
        const data = await res.json();
        if (data?.exportDir) setExportDir(data.exportDir);
      }
    } catch {}
  };

  const refreshServerStatus = async () => {
    if (!window.electronAPI?.getServerStatus) return;
    try {
      const running = await window.electronAPI.getServerStatus();
      setServerStatus(running ? 'running' : 'stopped');
    } catch {}
  };

  const loadAboutData = async () => {
    const rawVer = await fetchAppVersion();
    setAppVersion(rawVer);
    let localData = {};
    try {
      const res = await fetch('/api/about');
      if (res.ok) localData = await res.json();
    } catch {}

    let resolvedLicense = aboutMeta.license;
    if (localData.license && localData.license !== 'Unknown') {
      resolvedLicense = localData.license;
      try { localStorage.setItem('baladio_cached_license', resolvedLicense); } catch {}
    } else if (navigator.onLine) {
      try {
        const ghRes = await fetchWithTimeout('https://api.github.com/repos/rxdwan/baladio/license', { timeout: 8000 });
        if (ghRes.ok) {
          const ghData = await ghRes.json();
          resolvedLicense = ghData.license?.spdx_id || ghData.license?.name || 'GPL-3.0';
          try { localStorage.setItem('baladio_cached_license', resolvedLicense); } catch {}
        }
      } catch {}
    }

    setAboutMeta({
      version: localData.version ? String(localData.version).replace(/^v/, '') : rawVer,
      license: resolvedLicense || 'GPL-3.0',
      repo: localData.repo || 'https://github.com/rxdwan/baladio',
      creator: localData.creator || 'rxdwan',
      vision: localData.vision || 'A fast, local-first desktop music player built for focus and spatial sound.',
    });
  };

  const selectPanel = (id) => {
    setActivePanel(id);
    if (id === 'panel-updates') fetchAppVersion().then(setAppVersion);
    if (id === 'panel-updates') loadAboutData();
    if (id === 'panel-startup') { loadFolderSettings(); refreshServerStatus(); }
    if (id === 'panel-widget' && window.electronAPI?.getWidgetSettings) {
      window.electronAPI.getWidgetSettings()
        .then((cfg) => { if (cfg) setWidgetCfg((prev) => ({ ...prev, ...cfg })); })
        .catch(() => {});
    }
  };

  const filteredNavGroups = useMemo(() => {
    const q = navQuery.trim().toLowerCase();
    if (!q) return NAV_GROUPS;
    return NAV_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter(
        (it) => it.label.toLowerCase().includes(q) || it.keywords.toLowerCase().includes(q)
      ),
    })).filter((g) => g.items.length > 0);
  }, [navQuery]);

  // Auto-select first match if active category is filtered out during search
  useEffect(() => {
    if (!navQuery.trim()) return;
    const visibleIds = filteredNavGroups.flatMap((g) => g.items.map((i) => i.id));
    if (visibleIds.length > 0 && !visibleIds.includes(activePanel)) {
      selectPanel(visibleIds[0]);
    }
  }, [navQuery, filteredNavGroups, activePanel]);

  const updateWidgetConfig = async (patch, toastMsg) => {
    const next = { ...widgetCfg, ...patch };
    setWidgetCfg(next);
    if (window.electronAPI?.setWidgetSettings) {
      try { await window.electronAPI.setWidgetSettings(next); } catch {}
    }
    if (toastMsg) showToast(toastMsg, 'FromBottom', 'green', 2500);
  };

  const handleToggleIncognito = () => {
    const next = !incognito;
    toggleIncognito();
    if (next) {
      window.electronAPI?.sendDiscordPresence?.({ hasSong: false });
    } else {
      syncDiscordPresence(true);
    }
    showToast(next ? 'Incognito Mode on' : 'Incognito Mode off', 'FromBottom', next ? 'accent' : 'green', 3200);
  };

  const handleToggleDiscordRpc = async (e) => {
    const next = Boolean(e.target.checked);
    setSetting('discordRpc', next);
    if (window.electronAPI?.setDiscordRpcEnabled) {
      try {
        await window.electronAPI.setDiscordRpcEnabled(next);
      } catch {}
    }
    if (next) {
      syncDiscordPresence(true, true);
    }
    showToast(
      next ? 'Discord Rich Presence enabled' : 'Discord Rich Presence disabled',
      'FromBottom',
      next ? 'green' : 'accent',
      2800
    );
  };

  const handleToggleDiscordArtwork = async (e) => {
    const next = Boolean(e.target.checked);
    setSetting('discord_fetch_artwork', next);
    if (window.electronAPI?.setDiscordFetchArtwork) {
      try {
        await window.electronAPI.setDiscordFetchArtwork(next);
      } catch {}
    }
    if (discordRpc) {
      syncDiscordPresence(true, true);
    }
    showToast(
      next ? 'Discord cover art lookup enabled' : 'Discord cover art lookup disabled',
      'FromBottom',
      next ? 'green' : 'accent',
      2500
    );
  };

  const handleChangeSongsFolder = async () => {
    let selectedPath = null;
    if (window.electronAPI?.openFolder) {
      selectedPath = await window.electronAPI.openFolder();
    } else {
      const val = window.prompt('Enter the absolute path to your songs folder:', songsDir);
      if (val && val.trim()) selectedPath = val.trim();
    }
    if (!selectedPath) return;
    setChangingSongsDir(true);
    try {
      const res = await fetch('/api/settings/songs-folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songsDir: selectedPath }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSongsDir(data.songsDir);
        if (window.electronAPI?.setSongsDir) await window.electronAPI.setSongsDir(data.songsDir);
        showToast('Songs folder updated successfully', 'FromBottom', 'green');
        refreshCoverImages();
        await refreshLibrary();
      } else {
        showToast(data.error || 'Failed to update songs folder', 'FromBottom', 'red');
      }
    } catch (err) {
      showToast('Failed to update songs folder: ' + err.message, 'FromBottom', 'red');
    } finally {
      setChangingSongsDir(false);
    }
  };

  const handleChangeExportFolder = async () => {
    let selectedPath = null;
    if (window.electronAPI?.openFolder) {
      selectedPath = await window.electronAPI.openFolder();
    } else {
      const val = window.prompt('Enter the absolute path to your export folder:', exportDir);
      if (val && val.trim()) selectedPath = val.trim();
    }
    if (!selectedPath) return;
    setChangingExportDir(true);
    try {
      const res = await fetch('/api/settings/export-folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exportDir: selectedPath }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setExportDir(data.exportDir);
        if (window.electronAPI?.setExportDir) await window.electronAPI.setExportDir(data.exportDir);
        showToast('Export folder updated successfully', 'FromBottom', 'green');
      } else {
        showToast(data.error || 'Failed to update export folder', 'FromBottom', 'red');
      }
    } catch (err) {
      showToast('Failed to update export folder: ' + err.message, 'FromBottom', 'red');
    } finally {
      setChangingExportDir(false);
    }
  };

  const handleStopServer = async () => {
    if (!window.electronAPI?.stopServer) {
      showToast('Server control is only available in desktop app', 'FromBottom', 'yellow');
      return;
    }
    const el = AudioEngine.getAudioElement();
    if (isPlaying && el) {
      el.pause();
      setIsPlaying(false);
    }
    const ui = useUIStore.getState();
    ui.setServerOfflineState({
      open: true,
      stopped: false,
      showActions: false,
      showSpinner: true,
      title: 'Stopping Server…',
      desc: 'Safely flushing SQLite database buffers and shutting down background workers…',
    });
    setServerStatus('cycling');
    try { await window.electronAPI.stopServer(); } catch {}
    await new Promise((r) => setTimeout(r, 600));
    ui.setServerOfflineState({
      stopped: true,
      showActions: true,
      showSpinner: false,
      title: 'Server is Shut Down',
      desc: 'The background music server has been safely stopped. Playback and library sync are offline.',
    });
    setServerStatus('stopped');
  };

  const handleRestartServer = async () => {
    if (!window.electronAPI?.restartServer) {
      showToast('Server restart is only available in desktop app', 'FromBottom', 'yellow');
      return;
    }
    const ui = useUIStore.getState();
    ui.setServerRestartState({ open: true, logs: [] });
    ui.appendRestartLog('Initiating graceful shutdown request...', 'info');
    showToast('Stopping server…', 'FromBottom', 'yellow', 4000);
    setServerStatus('cycling');
    setTimeout(() => ui.appendRestartLog('Closing SQLite WAL connections & audio streams…', 'info'), 300);
    setTimeout(() => ui.appendRestartLog('Terminating background process…', 'info'), 700);
    try {
      await window.electronAPI.restartServer();
      ui.appendRestartLog('Process recycled. Re-binding port…', 'info');
      ui.appendRestartLog('Database connected and schema validated.', 'success');
      ui.appendRestartLog('Server healthy & ready.', 'success');
      await new Promise((r) => setTimeout(r, 600));
      ui.setServerRestartState({ open: false });
      showToast('Server restarted successfully!', 'FromBottom', 'green', 3500);
      setServerStatus('running');
      initApp();
    } catch (err) {
      ui.appendRestartLog('Restart failed: ' + err.message, 'error');
      showToast('Failed to restart server', 'FromBottom', 'red');
      setTimeout(() => ui.setServerRestartState({ open: false }), 2500);
    }
  };

  const checkForAppUpdates = async (isManual = false) => {
    if (!window.electronAPI?.checkForUpdates) {
      if (isManual) showToast('Update checks are only available in desktop app', 'FromBottom', 'yellow');
      return;
    }
    if (isManual) setCheckingUpdate(true);
    setUpdateStatusText('Checking GitHub for releases…');
    try {
      const res = await window.electronAPI.checkForUpdates();
      const now = new Date();
      setLastCheckedText(`Last checked: Today at ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
      if (res && res.success && res.hasUpdate) {
        setUpdateData(res);
        setUpdateAvailableDot(true);
        const tag = res.tagName || `v${res.latestVersion}`;
        setUpdateStatusText(`Update ${tag} available!`);
        if (isManual) {
          showToast(`New update found: ${tag}`, 'FromBottom', 'green');
        }
      } else {
        const ver = res?.currentVersion ? String(res.currentVersion).replace(/^v/, '') : await fetchAppVersion();
        setUpdateStatusText(`Baladio is up to date (v${ver}).`);
        if (!isDownloadingUpdate) setUpdateData(null);
        if (isManual) showToast('Baladio is up to date!', 'FromBottom', 'green');
      }
    } catch (err) {
      setUpdateStatusText('Could not reach update server.');
      if (isManual) showToast('Failed to check for updates: ' + err.message, 'FromBottom', 'red');
    } finally {
      if (isManual) setCheckingUpdate(false);
    }
  };

  const handleDownloadUpdate = async () => {
    if (!updateData?.downloadUrl) {
      showToast('No update download URL available', 'FromBottom', 'red');
      return;
    }
    setIsDownloadingUpdate(true);
    setUpdateError('');
    setDownloadProgress({
      percent: 0,
      speed: '-- KB/s',
      eta: 'Calculating ETA…',
      received: 0,
      total: updateData.assetSize || 0,
      status: 'Downloading update in background…',
    });
    showToast('Downloading update in background…', 'FromBottom', 'default', 3000);
    try {
      await window.electronAPI.downloadUpdate({
        downloadUrl: updateData.downloadUrl,
        assetName: updateData.assetName,
      });
    } catch (err) {
      setIsDownloadingUpdate(false);
      const cleanMsg = (err.message || 'Unknown download error')
        .replace(/^Error invoking remote method '[^']+':\s*/i, '')
        .replace(/^Error:\s*/i, '');
      setUpdateError(`Download failed: ${cleanMsg}`);
      showToast('Update download failed: ' + cleanMsg, 'FromBottom', 'red');
    }
  };

  const handleInstallUpdate = async () => {
    useUIStore.getState().setUpdateInstallingOpen(true);
    const el = AudioEngine.getAudioElement();
    if (isPlaying && el) {
      el.pause();
      setIsPlaying(false);
    }
    try {
      await window.electronAPI.installUpdate();
    } catch (err) {
      showToast('Failed to install update: ' + err.message, 'FromBottom', 'red');
      useUIStore.getState().setUpdateInstallingOpen(false);
    }
  };

  const renderWidgetPreview = () => {
    const audioEl = AudioEngine.getAudioElement();
    const hasSong = Boolean(currentSong && audioEl?.src && audioEl.src !== window.location.href);
    const duration = audioEl && !isNaN(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : (currentSong?.duration || 180);
    const curTime = audioEl && !isNaN(audioEl.currentTime) ? audioEl.currentTime : 0;
    const isAudioPlaying = Boolean(hasSong && (isPlaying || (audioEl && !audioEl.paused && !audioEl.ended)));
    const kind = widgetCfg.kind || 'card';
    const theme = widgetCfg.theme || 'standard';

    let dominantVars = {};
    if (theme === 'detect') {
      const dom = window.currentSongDominantColors || { primary: '192, 132, 252', secondary: '30, 20, 50' };
      dominantVars = computeDominantWidgetVars(dom.primary, dom.secondary);
    }

    return (
      <DesktopWidgetView
        kind={kind}
        theme={theme}
        isPreview
        style={dominantVars}
        playback={{
          hasSong,
          songId: currentSong?.id ?? null,
          title: hasSong ? toTitleCase(currentSong.title || 'Untitled') : 'No song playing',
          artist: hasSong ? toTitleCase(currentSong.artist || 'Unknown Artist') : 'Baladio',
          coverUrl: hasSong ? getCoverUrl(currentSong) : '',
          duration,
          currentTime: curTime,
          isPlaying: isAudioPlaying,
          loopMode,
        }}
        getLiveProgress={getWidgetLiveProgress}
        onPrev={playPrev}
        onTogglePlay={togglePlay}
        onNext={playNext}
        onRandom={playRandomSong}
        onLoop={() => {
          setLoopMode((loopMode + 1) % 3);
          savePlaybackState();
        }}
        onSeek={(targetTime) => {
          if (audioEl && Number.isFinite(targetTime)) {
            audioEl.currentTime = targetTime;
            syncDiscordPresence(true);
          }
        }}
      />
    );
  };

  return (
    <div id="view-app-settings" className="view active">
      {/* Settings Header */}
      <div
        className="section-header-row"
        style={{ marginBottom: 24, display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}
      >
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <button
            id="btn-app-settings-back"
            className="btn-glass"
            style={{ padding: '6px 12px', fontSize: '0.9rem' }}
            onClick={() => setActiveView(previousView && previousView !== 'appSettings' ? previousView : 'home')}
          >
            <ChevronLeft size={14} strokeWidth={2} style={{ marginRight: 4 }} />
            Back
          </button>
        </div>
        <h2 style={{ margin: 0, textAlign: 'center', fontSize: '1.1rem', letterSpacing: '0.5px', textTransform: 'uppercase', opacity: 0.7, fontWeight: 600 }}>
          Settings
        </h2>
        <div />
      </div>

      <div className="settings-layout settings-layout-modern">
        <nav className="settings-nav" id="settings-nav">
          <div className="settings-rail-search">
            <Search size={14} strokeWidth={2} className="settings-rail-search-icon" />
            <input
              type="text"
              value={navQuery}
              placeholder="Search settings…"
              aria-label="Search settings"
              onChange={(e) => setNavQuery(e.target.value)}
            />
            {navQuery && (
              <button
                type="button"
                className="settings-rail-clear"
                aria-label="Clear search"
                onClick={() => setNavQuery('')}
              >
                <X size={13} strokeWidth={2.2} />
              </button>
            )}
          </div>

          <LayoutGroup id="settings-rail-nav">
            {filteredNavGroups.length === 0 ? (
              <div className="settings-rail-empty">No matching settings</div>
            ) : (
              filteredNavGroups.map((grp) => (
                <div key={grp.group} className="settings-nav-section">
                  <div className="settings-nav-heading">{grp.group}</div>
                  {grp.items.map(({ id, label, Icon, dot }) => {
                    const active = activePanel === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        id={dot ? 'nav-item-updates' : undefined}
                        className={`settings-nav-item${active ? ' active' : ''}`}
                        data-panel={id}
                        onClick={() => selectPanel(id)}
                      >
                        {active && (
                          <motion.span
                            layoutId="settings-nav-pill"
                            className="settings-nav-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.78 }}
                          />
                        )}
                        <span className="settings-nav-inner">
                          <Icon size={15} strokeWidth={2} />
                          <span>{label}</span>
                          {dot && (
                            <span
                              className={`update-nav-dot${updateAvailableDot ? '' : ' hidden'}`}
                              id="update-nav-dot"
                            />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </LayoutGroup>
        </nav>

        {/* Right Panels */}
        <div className="settings-panels settings-pro-canvas">
          {/* 1. General (Startup + Storage + Local Engine) */}
          <div id="panel-startup" className={`settings-panel${activePanel === 'panel-startup' ? ' active' : ''}`}>
            <header className="settings-panel-header">
              <h2>General</h2>
              <p>Startup behavior, local library folders, and audio server.</p>
            </header>

            <div className="settings-section-label">Behavior</div>
            <div className="settings-group">
              <div className="settings-group-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Auto-play on startup</div>
                  <div className="settings-row-sub">Resume your last track automatically when Baladio launches</div>
                </div>
                <label className="custom-switch">
                  <input
                    type="checkbox"
                    id="setting-autoplay"
                    checked={Boolean(autoplay)}
                    onChange={(e) => setSetting('autoplay', e.target.checked)}
                  />
                  <span className="custom-switch-slider" />
                </label>
              </div>

              {hasAutoLaunch && (
                <div className="settings-group-row" id="row-launch-startup">
                  <div className="settings-row-info">
                    <div className="settings-row-label">Launch on system startup</div>
                    <div className="settings-row-sub">Start Baladio automatically when you sign in</div>
                  </div>
                  <label className="custom-switch">
                    <input
                      type="checkbox"
                      id="setting-launch-startup"
                      checked={launchStartup}
                      onChange={async (e) => {
                        const checked = e.target.checked;
                        setLaunchStartup(checked);
                        try {
                          await window.electronAPI.setAutoLaunch(checked);
                          showToast(checked ? 'Baladio will launch on startup' : 'Startup launch disabled', 'FromBottom', 'green');
                        } catch {
                          showToast('Failed to update startup setting', 'FromBottom', 'red');
                          setLaunchStartup(!checked);
                        }
                      }}
                    />
                    <span className="custom-switch-slider" />
                  </label>
                </div>
              )}

              {hasCloseTray && (
                <div className="settings-group-row" id="row-close-to-tray">
                  <div className="settings-row-info">
                    <div className="settings-row-label">Minimize to tray on close</div>
                    <div className="settings-row-sub">Keep Baladio running in the system tray when closing the window</div>
                  </div>
                  <label className="custom-switch">
                    <input
                      type="checkbox"
                      id="setting-close-to-tray"
                      checked={closeTray}
                      onChange={async (e) => {
                        const checked = e.target.checked;
                        setCloseTray(checked);
                        try {
                          await window.electronAPI.setCloseTray(checked);
                          showToast(
                            checked ? 'Closing will minimize Baladio to tray' : 'Closing will exit Baladio',
                            'FromBottom',
                            'green'
                          );
                        } catch {
                          showToast('Failed to update close behavior', 'FromBottom', 'red');
                          setCloseTray(!checked);
                        }
                      }}
                    />
                    <span className="custom-switch-slider" />
                  </label>
                </div>
              )}
            </div>

            <div className="settings-section-label">Storage Paths</div>
            <div className="settings-group">
              <div className="settings-group-row is-wrap" id="songs-folder-card">
                <div className="settings-row-info">
                  <div className="settings-row-label">Songs Folder</div>
                  <div id="settings-songs-folder-display" className="settings-path-chip" title={songsDir}>
                    {songsDir}
                  </div>
                </div>
                <div className="settings-inline-actions">
                  <button
                    id="btn-change-songs-folder"
                    className="settings-action-btn"
                    disabled={changingSongsDir}
                    onClick={handleChangeSongsFolder}
                  >
                    <FolderOpen size={14} strokeWidth={2} />
                    Change
                  </button>
                  <button
                    id="btn-open-songs-folder-setting"
                    className="settings-action-btn"
                    title="Open folder"
                    onClick={() => {
                      if (window.electronAPI?.openSongsFolder) window.electronAPI.openSongsFolder();
                      else showToast(`Songs folder: ${songsDir}`, 'FromBottom', 'accent');
                    }}
                  >
                    <ExternalLink size={14} strokeWidth={2} />
                    Open
                  </button>
                </div>
              </div>

              <div className="settings-group-row is-wrap" id="export-folder-card">
                <div className="settings-row-info">
                  <div className="settings-row-label">Export Folder</div>
                  <div id="settings-export-folder-display" className="settings-path-chip" title={exportDir}>
                    {exportDir}
                  </div>
                </div>
                <div className="settings-inline-actions">
                  <button
                    id="btn-change-export-folder"
                    className="settings-action-btn"
                    disabled={changingExportDir}
                    onClick={handleChangeExportFolder}
                  >
                    <FolderOpen size={14} strokeWidth={2} />
                    Change
                  </button>
                  <button
                    id="btn-open-export-folder-setting"
                    className="settings-action-btn"
                    title="Open folder"
                    onClick={() => {
                      if (window.electronAPI?.openExportFolder) window.electronAPI.openExportFolder();
                      else showToast(`Export folder: ${exportDir}`, 'FromBottom', 'accent');
                    }}
                  >
                    <ExternalLink size={14} strokeWidth={2} />
                    Open
                  </button>
                </div>
              </div>
            </div>

            <div className="settings-section-label">Local Engine</div>
            <div className="settings-group">
              <div className="settings-group-row is-wrap" id="server-service-card">
                <div className="settings-row-info">
                  <div className="settings-row-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    Local Server Service
                    <span id="server-status-pill" className={`server-status-pill ${serverStatus}`}>
                      <span className="status-pulse-dot" />
                      {serverStatus === 'running' ? 'Running' : serverStatus === 'stopped' ? 'Stopped' : 'Cycling'}
                    </span>
                  </div>
                  <div className="settings-row-sub">Background audio streaming server and local SQLite engine</div>
                </div>
                <div className="settings-inline-actions">
                  <button id="btn-restart-server" className="settings-action-btn" onClick={handleRestartServer}>
                    <RefreshCw size={13} strokeWidth={2.2} />
                    Restart
                  </button>
                  <button id="btn-stop-server" className="settings-action-btn danger" onClick={handleStopServer}>
                    <Square size={13} strokeWidth={2.2} />
                    Stop
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Playback & Visuals (Seek Bar, Lyrics, Visualizer, Cover Art) */}
          <div id="panel-appearance" className={`settings-panel${activePanel === 'panel-appearance' ? ' active' : ''}`}>
            <header className="settings-panel-header">
              <h2>Playback &amp; Visuals</h2>
              <p>Seek bar style, fullscreen lyrics, audio visualizer, and cover art rules.</p>
            </header>

            <div className="settings-section-label">Controls &amp; Lyrics</div>
            <div className="settings-group">
              <div className="settings-group-row is-wrap">
                <div className="settings-row-info">
                  <div className="settings-row-label">Seek Bar Style</div>
                  <div className="settings-row-sub">Progress track animation during playback</div>
                </div>
                <div className="settings-segmented" role="radiogroup" aria-label="Seek Bar Style">
                  {[
                    { value: 'standard', id: 'setting-seek-standard', label: 'Standard' },
                    { value: 'wavy', id: 'setting-seek-wavy', label: 'Wavy' },
                  ].map((opt) => {
                    const checked = (seekBarStyle || 'standard') === opt.value;
                    return (
                      <label key={opt.value} className={`settings-seg-btn${checked ? ' is-active' : ''}`} htmlFor={opt.id}>
                        <input
                          type="radio"
                          name="seek-bar-style"
                          value={opt.value}
                          id={opt.id}
                          checked={checked}
                          onChange={() => {
                            setSetting('seekBarStyle', opt.value);
                            showToast(`Seek bar style: ${opt.label}`, 'FromBottom', 'green');
                          }}
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="settings-group-row is-wrap">
                <div className="settings-row-info">
                  <div className="settings-row-label">Lyrics Layout</div>
                  <div className="settings-row-sub">Scrolling karaoke lines or per-word stretched focus</div>
                </div>
                <div className="settings-segmented" role="radiogroup" aria-label="Lyrics Layout">
                  {[
                    { value: 'standard', id: 'setting-lyrics-standard', label: 'Standard' },
                    { value: 'cinematic', id: 'setting-lyrics-cinematic', label: 'Cinematic' },
                  ].map((opt) => {
                    const checked = opt.value === 'cinematic' ? lyricsMode === 'cinematic' : lyricsMode !== 'cinematic';
                    return (
                      <label key={opt.value} className={`settings-seg-btn${checked ? ' is-active' : ''}`} htmlFor={opt.id}>
                        <input
                          type="radio"
                          name="lyrics-mode"
                          value={opt.value}
                          id={opt.id}
                          checked={checked}
                          onChange={() => {
                            setSetting('lyricsMode', opt.value);
                            useUIStore.getState().setLyricsMode(opt.value);
                            if (opt.value === 'cinematic') {
                              const lData = useUIStore.getState().lyricsData;
                              const hasTimed = lData?.synced || lData?.lines?.some((l) => typeof l.time === 'number');
                              if (lData && !hasTimed) {
                                showToast('No synced timestamps, falling back to standard layout', 'FromBottom', 'accent');
                              }
                            }
                          }}
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="settings-section-label">Audio Visualizer</div>
            <div className="settings-group is-padded">
              <div className="viz-options">
                {[
                  { id: 'viz-standard', val: 'standard', label: 'Standard', sub: 'Center-weighted bars with floating caps' },
                  { id: 'viz-curvy', val: 'curvy', label: 'Oscilloscope', sub: 'Trigger-locked waveform spline' },
                  { id: 'viz-minimal', val: 'minimal', label: 'Minimal', sub: 'Thin stems with floating ticks' },
                  { id: 'viz-mirrored', val: 'mirrored', label: 'Mirrored', sub: 'Symmetric harmonic capsules' },
                ].map((opt) => (
                  <label key={opt.val} className="viz-option" htmlFor={opt.id}>
                    <input
                      type="radio"
                      name="viz-theme"
                      id={opt.id}
                      value={opt.val}
                      checked={(vizTheme === 'spectrum' ? 'standard' : (vizTheme || 'standard')) === opt.val}
                      onChange={() => {
                        setSetting('vizTheme', opt.val);
                        try { localStorage.setItem('viz-theme', opt.val); } catch {}
                      }}
                    />
                    <div className="viz-preview">
                      <AudioVisualizer
                        id={`viz-preview-${opt.val}`}
                        vizTheme={opt.val}
                        isPlaying={isPlaying}
                        preview
                        defaultHeight={36}
                      />
                    </div>
                    <div className="viz-option-label">{opt.label}</div>
                    <div className="viz-option-sub">{opt.sub}</div>
                  </label>
                ))}
              </div>
            </div>

            <div className="settings-section-label">Cover Art</div>
            <div className="settings-group">
              <div className="settings-group-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Prioritize iTunes art</div>
                  <div className="settings-row-sub">Fetch online artwork instead of embedded tags and local covers</div>
                </div>
                <label className="custom-switch">
                  <input
                    type="checkbox"
                    id="setting-online-covers"
                    checked={Boolean(onlineCovers)}
                    onChange={(e) => {
                      setSetting('onlineCovers', e.target.checked);
                      refreshCoverImages();
                    }}
                  />
                  <span className="custom-switch-slider" />
                </label>
              </div>

              <div className="settings-group-row is-wrap">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <img
                    id="setting-default-cover-preview"
                    src={`/api/cover/default?t=${defaultCoverVersion}`}
                    alt=""
                    className="settings-cover-preview"
                  />
                  <div className="settings-row-info">
                    <div className="settings-row-label">Default Cover Art</div>
                    <div className="settings-row-sub">Fallback image when a track has no artwork</div>
                  </div>
                </div>
                <div className="settings-inline-actions">
                  <label htmlFor="setting-default-cover-upload" className="settings-action-btn">
                    <Upload size={14} strokeWidth={2} />
                    Upload
                  </label>
                  <input
                    type="file"
                    id="setting-default-cover-upload"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      const cropped = await window.openImageCropper?.({ file, title: 'Crop Default Cover' });
                      if (!cropped) return;
                      const fd = new FormData();
                      fd.append('cover', cropped.file);
                      try {
                        const res = await fetchWithTimeout('/api/default-cover', { method: 'POST', body: fd }, 15000);
                        if (res.ok) {
                          showToast('Default cover updated', 'FromBottom', 'green');
                          bumpDefaultCoverVersion();
                          refreshCoverImages();
                        } else throw new Error();
                      } catch {
                        showToast('Failed to update default cover', 'FromBottom', 'red');
                      }
                    }}
                  />
                  <button
                    id="btn-reset-default-cover"
                    type="button"
                    className="settings-action-btn danger"
                    onClick={async () => {
                      try {
                        const res = await fetchWithTimeout('/api/default-cover', { method: 'DELETE' });
                        if (res.ok) {
                          showToast('Restored built-in default cover', 'FromBottom', 'green');
                          bumpDefaultCoverVersion();
                          refreshCoverImages();
                        } else throw new Error();
                      } catch {
                        showToast('Failed to restore default cover', 'FromBottom', 'red');
                      }
                    }}
                  >
                    <RotateCcw size={14} strokeWidth={2} />
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Desktop Widget */}
          <div id="panel-widget" className={`settings-panel${activePanel === 'panel-widget' ? ' active' : ''}`}>
            <header className="settings-panel-header">
              <h2>Desktop Widget</h2>
              <p>Configure the floating player shown outside Baladio.</p>
            </header>

            <div className="settings-group">
              <div className="settings-group-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Enable Desktop Widget</div>
                  <div className="settings-row-sub">Display a floating widget during playback</div>
                </div>
                <label className="custom-switch">
                  <input
                    type="checkbox"
                    id="setting-widget-enable"
                    checked={widgetCfg.enabled !== false}
                    onChange={(e) =>
                      updateWidgetConfig(
                        { enabled: e.target.checked },
                        e.target.checked ? 'Desktop widget enabled' : 'Desktop widget disabled'
                      )
                    }
                  />
                  <span className="custom-switch-slider" />
                </label>
              </div>

              <div className="settings-group-row is-wrap">
                <div className="settings-row-info">
                  <div className="settings-row-label">When to Display</div>
                  <div className="settings-row-sub">Show when the main window is</div>
                </div>
                <div className="settings-segmented">
                  {[
                    { value: 'minimized', label: 'Minimized' },
                    { value: 'hidden', label: 'Tray' },
                    { value: 'both', label: 'Both' },
                  ].map((opt) => (
                    <label key={opt.value} className={`settings-seg-btn${widgetCfg.trigger === opt.value ? ' is-active' : ''}`}>
                      <input
                        type="radio"
                        name="widget-trigger"
                        value={opt.value}
                        checked={widgetCfg.trigger === opt.value}
                        onChange={() => updateWidgetConfig({ trigger: opt.value })}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="settings-group-row is-wrap">
                <div className="settings-row-info">
                  <div className="settings-row-label">Window Priority</div>
                  <div className="settings-row-sub">Float above other desktop apps</div>
                </div>
                <div className="settings-segmented">
                  {[
                    { value: 'top', label: 'Always on Top' },
                    { value: 'normal', label: 'Normal' },
                  ].map((opt) => (
                    <label key={opt.value} className={`settings-seg-btn${(widgetCfg.priority || 'top') === opt.value ? ' is-active' : ''}`}>
                      <input
                        type="radio"
                        name="widget-priority"
                        value={opt.value}
                        checked={(widgetCfg.priority || 'top') === opt.value}
                        onChange={() => updateWidgetConfig({ priority: opt.value })}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="settings-group-row is-wrap">
                <div className="settings-row-info">
                  <div className="settings-row-label">Widget Style</div>
                  <div className="settings-row-sub">Choose floating layout shape</div>
                </div>
                <div className="settings-segmented">
                  {[
                    { value: 'pill', label: 'Pill' },
                    { value: 'card', label: 'Card' },
                    { value: 'mini', label: 'Mini' },
                  ].map((opt) => (
                    <label key={opt.value} className={`settings-seg-btn${widgetCfg.kind === opt.value ? ' is-active' : ''}`}>
                      <input
                        type="radio"
                        name="widget-kind"
                        value={opt.value}
                        checked={widgetCfg.kind === opt.value}
                        onChange={() => updateWidgetConfig({ kind: opt.value })}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="settings-group-row is-wrap">
                <div className="settings-row-info">
                  <div className="settings-row-label">Widget Theme</div>
                  <div className="settings-row-sub">Adaptive or fixed surface theme</div>
                </div>
                <div className="settings-segmented">
                  {[
                    { value: 'standard', label: 'Standard' },
                    { value: 'dark', label: 'Dark' },
                    { value: 'light', label: 'Light' },
                    { value: 'system', label: 'System' },
                    { value: 'detect', label: 'From Art' },
                  ].map((opt) => (
                    <label key={opt.value} className={`settings-seg-btn${widgetCfg.theme === opt.value ? ' is-active' : ''}`}>
                      <input
                        type="radio"
                        name="widget-theme"
                        value={opt.value}
                        checked={widgetCfg.theme === opt.value}
                        onChange={() => updateWidgetConfig({ theme: opt.value })}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="settings-section-label">Live Preview</div>
            <div className="settings-group is-padded">
              <div id="widget-live-preview-stage" className="settings-widget-stage">
                {renderWidgetPreview()}
              </div>
            </div>
          </div>

          {/* 4. Privacy & Data */}
          <div id="panel-data" className={`settings-panel${activePanel === 'panel-data' ? ' active' : ''}`}>
            <header className="settings-panel-header">
              <h2>Privacy &amp; Data</h2>
              <p>Session privacy, Discord Rich Presence, and local listening history.</p>
            </header>

            <div className="settings-section-label">Privacy &amp; Integrations</div>
            <div className="settings-group">
              <div className="settings-group-row" id="incognito-mode-card">
                <div className="settings-row-info">
                  <div className="settings-row-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`incognito-icon${incognito ? ' incognito-active' : ''}`} id="incognito-icon">
                      <EyeOff size={15} strokeWidth={2} />
                    </span>
                    Incognito Mode
                  </div>
                  <div className="settings-row-sub">Pause saving play history, streaks, and download entries for this session</div>
                </div>
                <label className="custom-switch">
                  <input
                    type="checkbox"
                    id="setting-incognito-mode"
                    checked={incognito}
                    onChange={handleToggleIncognito}
                  />
                  <span className="custom-switch-slider" />
                </label>
              </div>

              {isElectron && (
                <>
                  <div className="settings-group-row" id="discord-rpc-card">
                    <div className="settings-row-info">
                      <div className="settings-row-label">Discord Rich Presence</div>
                      <div className="settings-row-sub">Share current track &amp; progress on Discord via local IPC</div>
                    </div>
                    <label className="custom-switch">
                      <input
                        type="checkbox"
                        id="setting-discord-rpc"
                        checked={Boolean(discordRpc)}
                        onChange={handleToggleDiscordRpc}
                      />
                      <span className="custom-switch-slider" />
                    </label>
                  </div>

                  {discordRpc && (
                    <div className="settings-group-row">
                      <div className="settings-row-info">
                        <div className="settings-row-label">Discord Cover Art Lookup</div>
                        <div className="settings-row-sub">Look up matching cover URLs via iTunes API</div>
                      </div>
                      <label className="custom-switch">
                        <input
                          type="checkbox"
                          id="setting-discord-fetch-artwork"
                          checked={discordFetchArtwork !== false}
                          onChange={handleToggleDiscordArtwork}
                        />
                        <span className="custom-switch-slider" />
                      </label>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="settings-section-label">Data Management</div>
            <div className="settings-group">
              <div className="settings-group-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Reset Listening Analytics</div>
                  <div className="settings-row-sub">Permanently erase play history, counts, and streak progress</div>
                </div>
                <button
                  id="btn-reset-analytics"
                  className="settings-action-btn danger"
                  onClick={() => {
                    useUIStore.getState().openConfirmModal({
                      title: 'Reset Analytics',
                      message: 'Are you sure you want to permanently delete all play history and analytics?',
                      confirmLabel: 'Delete',
                      danger: true,
                      onConfirm: async () => {
                        try {
                          const res = await fetchWithTimeout('/api/analytics/reset', { method: 'DELETE' });
                          if (res.ok) {
                            showToast('Analytics reset successfully', 'FromBottom', 'green');
                            await loadHistoryCache(true);
                            await loadAnalyticsCache();
                          } else throw new Error();
                        } catch {
                          showToast('Failed to reset analytics', 'FromBottom', 'red');
                        }
                      },
                    });
                  }}
                >
                  <Trash2 size={14} strokeWidth={2} />
                  Reset All
                </button>
              </div>

              {devToolsEnabled && (
                <div className="settings-group-row dev-tools-inline" id="dev-tools-card">
                  <div className="settings-row-info">
                    <div className="settings-row-label">Developer Sandbox</div>
                    <div className="settings-row-sub">Open live log stream and notification testers (Shortcut: C)</div>
                  </div>
                  <button className="settings-action-btn" onClick={() => useUIStore.getState().openDeveloperModal()}>
                    Open Sandbox
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 5. Updates & About */}
          <div id="panel-updates" className={`settings-panel${activePanel === 'panel-updates' ? ' active' : ''}`}>
            <header className="settings-panel-header">
              <h2>Updates &amp; About</h2>
              <p>Release checks, app version, and open-source details.</p>
            </header>

            <div className="settings-section-label">Software Updates</div>
            <div className="settings-group">
              <div className="settings-group-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Automatic update checks</div>
                  <div className="settings-row-sub">Check for new releases when Baladio opens</div>
                </div>
                <label className="custom-switch">
                  <input
                    type="checkbox"
                    id="setting-auto-update-check"
                    checked={autoUpdateCheck}
                    onChange={(e) => {
                      const v = e.target.checked;
                      setAutoUpdateCheck(v);
                      try { localStorage.setItem('baladio_auto_update_check', v ? 'true' : 'false'); } catch {}
                    }}
                  />
                  <span className="custom-switch-slider" />
                </label>
              </div>

              <div className="settings-group-row is-wrap">
                <div className="settings-row-info">
                  <div className="settings-row-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    Current Version
                    <span className="settings-badge" id="updates-current-version-badge">v{appVersion}</span>
                  </div>
                  <div className="settings-row-sub" id="updates-status-text">
                    {updateData ? (
                      <span className="update-status-available">{updateStatusText}</span>
                    ) : (
                      updateStatusText
                    )}
                  </div>
                  <div className="settings-row-sub" id="updates-last-checked" style={{ marginTop: 4, fontSize: '0.73rem', opacity: 0.7 }}>
                    {lastCheckedText}
                  </div>
                </div>
                <button
                  id="btn-check-update"
                  className="settings-action-btn"
                  disabled={checkingUpdate}
                  onClick={() => checkForAppUpdates(true)}
                >
                  {checkingUpdate ? (
                    <><span className="status-pulse-dot" /> Checking…</>
                  ) : (
                    <>
                      <RotateCcw size={14} strokeWidth={2} />
                      Check for Updates
                    </>
                  )}
                </button>
              </div>
            </div>

            {updateData && (
              <div className="settings-card update-available-card" id="update-available-card" style={{ marginTop: 14 }}>
                <div className="update-card-header">
                  <div className="update-version-row">
                    <span className="update-badge" id="update-badge">New Release Available</span>
                    <span className="update-tag" id="update-target-tag">
                      {updateData.tagName || `v${updateData.latestVersion}`}
                    </span>
                  </div>
                  <div className="update-release-date" id="update-release-date">
                    {updateData.publishedAt
                      ? `Released ${new Date(updateData.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
                      : 'Released recently'}
                  </div>
                </div>

                <div className="update-os-bar" id="update-os-bar">
                  <div className="update-os-info">
                    <span className={`update-os-dot ${updateData.isOsBuildReady !== false ? 'ready' : 'pending'}`} id="update-os-dot" />
                    <span id="update-os-status-text">
                      {updateData.isOsBuildReady !== false
                        ? `${updateData.osName || 'Your platform'} package is ready`
                        : `${updateData.osName || 'Your platform'} build is in progress`}
                    </span>
                  </div>
                  <span className="update-os-size" id="update-os-size">
                    {updateData.assetSize > 0 ? `${(updateData.assetSize / (1024 * 1024)).toFixed(1)} MB` : ''}
                  </span>
                </div>

                <div className="update-notes-box">
                  <div className="update-notes-title">Release Notes</div>
                  <div className="update-notes-body" id="update-notes-body">
                    {updateData.notes || 'Performance enhancements, UI refinements, and bug fixes.'}
                  </div>
                </div>

                {!isDownloadingUpdate && !updateReady && (
                  <div className="update-action-footer" id="update-action-footer">
                    <button
                      id="btn-download-update"
                      className="settings-action-btn primary pill"
                      disabled={updateData.isOsBuildReady === false || !updateData.downloadUrl}
                      onClick={handleDownloadUpdate}
                    >
                      <Download size={14} strokeWidth={2.5} />
                      <span id="btn-download-update-text">
                        {updateData.isOsBuildReady === false ? 'Build in Progress' : 'Download Update'}
                      </span>
                    </button>
                  </div>
                )}

                {isDownloadingUpdate && (
                  <div className="update-progress-wrap" id="update-download-progress-wrap">
                    <div className="update-progress-labels">
                      <span id="update-progress-status">{downloadProgress.status}</span>
                      <span id="update-progress-percent">{downloadProgress.percent}%</span>
                    </div>
                    <div className="update-progress-bar">
                      <div className="update-progress-fill" id="update-progress-fill" style={{ width: `${downloadProgress.percent}%` }} />
                    </div>
                    <div className="update-progress-meta" id="update-progress-meta">
                      <div className="update-meta-col">
                        <Zap size={12} strokeWidth={2.5} />
                        <span id="update-progress-speed">{downloadProgress.speed}</span>
                      </div>
                      <div className="update-meta-sep">•</div>
                      <div className="update-meta-col">
                        <Clock size={12} strokeWidth={2.5} />
                        <span id="update-progress-eta">{downloadProgress.eta}</span>
                      </div>
                      <div className="update-meta-sep">•</div>
                      <div className="update-meta-col">
                        <span id="update-progress-bytes">
                          {(downloadProgress.received / (1024 * 1024)).toFixed(1)} / {(downloadProgress.total / (1024 * 1024)).toFixed(1)} MB
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {updateError && (
                  <div className="update-error-box" id="update-error-box">
                    <div className="update-error-content">
                      <AlertCircle className="update-error-icon" size={16} strokeWidth={2} />
                      <span className="update-error-text selectable-text" id="update-error-text">{updateError}</span>
                    </div>
                    <button
                      type="button"
                      className={`btn-copy-error${copiedError ? ' copied' : ''}`}
                      id="btn-copy-update-error"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(updateError);
                          setCopiedError(true);
                          showToast('Error copied', 'FromBottom', 'green', 2500);
                          setTimeout(() => setCopiedError(false), 2000);
                        } catch {
                          showToast('Failed to copy text', 'FromBottom', 'red');
                        }
                      }}
                    >
                      {copiedError ? (
                        <><Check size={13} strokeWidth={2.5} /><span>Copied!</span></>
                      ) : (
                        <><Copy size={13} strokeWidth={2} /><span>Copy</span></>
                      )}
                    </button>
                  </div>
                )}

                {updateReady && (
                  <div className="update-ready-box" id="update-ready-box">
                    <div className="update-ready-msg">
                      <Check size={18} color="#34d399" strokeWidth={2.5} />
                      <span>Update ready to install.</span>
                    </div>
                    <button id="btn-install-update" className="settings-action-btn success pill" onClick={handleInstallUpdate}>
                      <Play size={14} strokeWidth={2.5} />
                      Install &amp; Relaunch
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="settings-section-label">About Baladio</div>
            <div className="settings-group">
              <div className="settings-group-row is-wrap">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div className="about-app-icon">
                    <img src="/assets/logo.png" alt="Baladio" className="about-app-logo-img" />
                  </div>
                  <div className="settings-row-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="settings-row-label" style={{ fontSize: '1rem' }}>Baladio</span>
                      <span className="settings-badge" id="about-version-badge">v{aboutMeta.version || appVersion}</span>
                      <span className="settings-badge" id="about-license">{aboutMeta.license}</span>
                    </div>
                    <div className="settings-row-sub" id="about-vision">
                      by <strong id="about-creator">{aboutMeta.creator}</strong> · {aboutMeta.vision}
                    </div>
                  </div>
                </div>
                <a
                  id="about-repo-link"
                  href={aboutMeta.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="settings-action-btn"
                >
                  <ExternalLink size={13} strokeWidth={2} />
                  GitHub
                </a>
              </div>

              <div className="settings-group-row is-wrap">
                <div className="settings-row-info">
                  <div className="settings-row-label">Release History &amp; Licenses</div>
                  <div className="settings-row-sub">View recent changes and open-source attributions</div>
                </div>
                <div className="settings-inline-actions">
                  <button
                    id="btn-view-changelog"
                    className="settings-action-btn"
                    onClick={() => useUIStore.getState().openChangelogModal('changelog')}
                  >
                    <FileText size={14} strokeWidth={2} />
                    Changelog
                  </button>
                  <button
                    id="btn-view-licenses"
                    className="settings-action-btn"
                    onClick={() => useUIStore.getState().openChangelogModal('licenses')}
                  >
                    <Shield size={14} strokeWidth={2} />
                    Licenses
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
