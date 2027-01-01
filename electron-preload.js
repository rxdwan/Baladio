'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // File system
    openFolder:      ()   => ipcRenderer.invoke('dialog:open-folder'),
    showItemInFolder: (p)  => ipcRenderer.send('shell:show-item', p),
    openExternal:    (url) => ipcRenderer.send('shell:open-external', url),

    // Window controls
    minimize:       () => ipcRenderer.send('window:minimize'),
    maximize:       () => ipcRenderer.send('window:maximize'),
    minimizeToTray: () => ipcRenderer.send('window:minimize-to-tray'),
    hideWindow:     () => ipcRenderer.send('window:hide'),
    close:          () => ipcRenderer.send('window:close'),
    quit:           () => ipcRenderer.send('window:quit'),
    isMaximized:    () => ipcRenderer.invoke('window:is-maximized'),
    onWindowStateChange: (cb) => {
        const handler = (_e, state) => cb(state);
        ipcRenderer.on('window:state-changed', handler);
        return () => ipcRenderer.removeListener('window:state-changed', handler);
    },
    onWindowMaximized: (cb) => {
        const handler = (_e, state) => cb(typeof state === 'object' && state !== null ? !!state.maximized : !!state);
        ipcRenderer.on('window:state-changed', handler);
        return () => ipcRenderer.removeListener('window:state-changed', handler);
    },
    onFullscreenChange: (cb) => {
        const handler = (_e, isFs) => cb(!!isFs);
        ipcRenderer.on('window:fullscreen-changed', handler);
        return () => ipcRenderer.removeListener('window:fullscreen-changed', handler);
    },

    // Native OS notification
    notify: (title, body) => ipcRenderer.send('notify', { title, body }),

    // Server control
    stopServer:      () => ipcRenderer.invoke('server:stop'),
    startServer:     () => ipcRenderer.invoke('server:start'),
    restartServer:   () => ipcRenderer.invoke('server:restart'),
    getServerStatus: () => ipcRenderer.invoke('server:status'),

    // App info
    getServerUrl:    () => ipcRenderer.invoke('app:server-url'),
    getSongsDir:     () => ipcRenderer.invoke('app:songs-dir'),
    setSongsDir:     (dir) => ipcRenderer.invoke('app:set-songs-dir', dir),
    openSongsFolder: () => ipcRenderer.invoke('app:open-songs-folder'),
    getVersion:      () => ipcRenderer.invoke('app:version'),

    // Software Updater
    checkForUpdates:    () => ipcRenderer.invoke('updater:check'),
    downloadUpdate:     (opts) => ipcRenderer.invoke('updater:download', opts),
    installUpdate:      () => ipcRenderer.invoke('updater:install'),
    onUpdateProgress:   (cb) => ipcRenderer.on('updater:progress', (_e, data) => cb(data)),
    onUpdateDownloaded: (cb) => ipcRenderer.on('updater:downloaded', (_e, data) => cb(data)),

    // Env flags (synchronous, safe to read before async)
    platform:   process.platform,
    isElectron: true,

    // OS startup / login item
    getAutoLaunch:  () => ipcRenderer.invoke('app:get-login-item'),
    setAutoLaunch:  (enabled) => ipcRenderer.invoke('app:set-login-item', { openAtLogin: enabled }),

    // Close-to-tray preference
    getCloseTray:   () => ipcRenderer.invoke('app:get-close-to-tray'),
    setCloseTray:   (enabled) => ipcRenderer.invoke('app:set-close-to-tray', { enabled }),

    // Discord Rich Presence (local IPC, opt-in)
    getDiscordRpcEnabled: () => ipcRenderer.invoke('app:get-discord-rpc'),
    setDiscordRpcEnabled: (enabled) => ipcRenderer.invoke('app:set-discord-rpc', { enabled }),
    setDiscordFetchArtwork: (enabled) => ipcRenderer.invoke('app:set-discord-fetch-artwork', { enabled }),
    sendDiscordPresence:  (state) => ipcRenderer.send('discord:presence-update', state),

    // Export folder & saving
    getExportDir:     () => ipcRenderer.invoke('app:export-dir'),
    setExportDir:     (dir) => ipcRenderer.invoke('app:set-export-dir', dir),
    openExportFolder: () => ipcRenderer.invoke('app:open-export-folder'),
    saveExport:       (opts) => ipcRenderer.invoke('app:save-export', opts),

    // Desktop Widget
    getWidgetSettings:    () => ipcRenderer.invoke('app:get-widget-settings'),
    setWidgetSettings:    (cfg) => ipcRenderer.invoke('app:set-widget-settings', cfg),
    sendPlaybackState:    (state) => ipcRenderer.send('player:state-update', state),
    onWidgetState:        (cb) => ipcRenderer.on('widget:state', (_e, s) => cb(s)),
    onWidgetConfig:       (cb) => ipcRenderer.on('widget:config', (_e, c) => cb(c)),
    onPlayerCommand:      (cb) => ipcRenderer.on('player:command', (_e, cmd, arg) => cb(cmd, arg)),
    widgetTogglePlay:     () => ipcRenderer.send('widget:action', 'play-pause'),
    widgetNext:           () => ipcRenderer.send('widget:action', 'next'),
    widgetPrev:           () => ipcRenderer.send('widget:action', 'prev'),
    widgetRandom:         () => ipcRenderer.send('widget:action', 'random'),
    widgetLoop:           () => ipcRenderer.send('widget:action', 'loop'),
    widgetSeek:           (t) => ipcRenderer.send('widget:action', 'seek', t),
    widgetRestoreMain:    () => ipcRenderer.send('widget:action', 'restore-main'),
    widgetClose:          () => ipcRenderer.send('widget:action', 'close'),
    widgetDragStart:      (data) => ipcRenderer.send('widget:drag-start', data),
    widgetDragMove:       (data) => ipcRenderer.send('widget:drag-move', data),
    widgetDragEnd:        () => ipcRenderer.send('widget:drag-end'),
});
