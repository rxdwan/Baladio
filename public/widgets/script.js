// Baladio Desktop Floating Widget Controller
(function() {
    'use strict';

    let currentPlayback = {
        hasSong: false,
        songId: null,
        title: 'No song playing',
        artist: 'Baladio',
        duration: 0,
        currentTime: 0,
        isPlaying: false,
        loopMode: 0,
        coverUrl: '',
        primaryColor: '192, 132, 252',
        secondaryColor: '30, 20, 50'
    };

    let widgetConfig = {
        enabled: true,
        trigger: 'both',
        kind: 'card', // 'pill' | 'card' | 'mini'
        theme: 'standard' // 'standard' | 'detect' | 'system' | 'dark' | 'light'
    };

    let wavePhase = 0;
    let isSeeking = false;
    let animFrameId = null;

    // DOM Elements
    const root = document.getElementById('widget-root');
    const layoutPill = document.getElementById('layout-pill');
    const layoutCard = document.getElementById('layout-card');
    const layoutMini = document.getElementById('layout-mini');

    // Pill Elements
    const pillTitle = document.getElementById('pill-title');
    const pillArtist = document.getElementById('pill-artist');
    const pillCoverImg = document.getElementById('pill-cover-img');
    const pillCoverPlaceholder = document.getElementById('pill-cover-placeholder');
    const pillBtnPlay = document.getElementById('pill-btn-play');
    const pillBtnPrev = document.getElementById('pill-btn-prev');
    const pillBtnNext = document.getElementById('pill-btn-next');
    const pillSeekContainer = document.getElementById('pill-seek-container');
    const pillTrackPlayed = document.getElementById('pill-track-played');
    const pillTrackUnplayed = document.getElementById('pill-track-unplayed');
    const pillKnob = document.getElementById('pill-knob');

    // Card Elements
    const cardTitle = document.getElementById('card-title');
    const cardArtist = document.getElementById('card-artist');
    const cardCoverImg = document.getElementById('card-cover-img');
    const cardCoverPlaceholder = document.getElementById('card-cover-placeholder');
    const cardBtnPlay = document.getElementById('card-btn-play');
    const cardBtnPrev = document.getElementById('card-btn-prev');
    const cardBtnNext = document.getElementById('card-btn-next');
    const cardSeekContainer = document.getElementById('card-seek-container');
    const cardTrackPlayed = document.getElementById('card-track-played');
    const cardTrackUnplayed = document.getElementById('card-track-unplayed');
    const cardKnob = document.getElementById('card-knob');

    // Mini Elements
    const miniTitle = document.getElementById('mini-title');
    const miniArtist = document.getElementById('mini-artist');
    const miniTime = document.getElementById('mini-time');
    const miniCoverImg = document.getElementById('mini-cover-img');
    const miniCoverPlaceholder = document.getElementById('mini-cover-placeholder');
    const miniBtnPlay = document.getElementById('mini-btn-play');
    const miniBtnPrev = document.getElementById('mini-btn-prev');
    const miniBtnNext = document.getElementById('mini-btn-next');
    const miniBtnRandom = document.getElementById('mini-btn-random');
    const miniBtnLoop = document.getElementById('mini-btn-loop');
    const miniSeekContainer = document.getElementById('mini-seek-container');
    const miniTrackPlayed = document.getElementById('mini-track-played');
    const miniTrackUnplayed = document.getElementById('mini-track-unplayed');
    const miniKnob = document.getElementById('mini-knob');



    function formatTime(sec) {
        if (!sec || isNaN(sec) || sec < 0) return '0:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return m + ':' + (s < 10 ? '0' : '') + s;
    }

    function setPlayButtonIcon(btn, isPlaying) {
        if (!btn) return;
        const iconPlay = btn.querySelector('.icon-play');
        const iconPause = btn.querySelector('.icon-pause');
        if (iconPlay) iconPlay.style.display = isPlaying ? 'none' : 'block';
        if (iconPause) iconPause.style.display = isPlaying ? 'block' : 'none';
    }

    function applyKind(kind) {
        widgetConfig.kind = kind;
        // Apply kind class to root, container, and body (body class used for pill clip-path)
        document.body.classList.remove('kind-pill', 'kind-card', 'kind-mini');
        document.body.classList.add('kind-' + kind);
        root.classList.remove('kind-pill', 'kind-card', 'kind-mini');
        root.classList.add('kind-' + kind);
        const container = document.getElementById('widget-container');
        if (container) {
            container.classList.remove('kind-pill', 'kind-card', 'kind-mini');
            container.classList.add('kind-' + kind);
        }

        layoutPill.style.display = kind === 'pill' ? 'flex' : 'none';
        layoutCard.style.display = kind === 'card' ? 'flex' : 'none';
        layoutMini.style.display = kind === 'mini' ? 'flex' : 'none';

        renderWavyTrack();
    }

    function applyTheme(theme, primary, secondary) {
        widgetConfig.theme = theme || 'standard';
        root.classList.remove('theme-standard', 'theme-dark', 'theme-light', 'theme-detect', 'theme-system');
        root.classList.add('theme-' + widgetConfig.theme);
        const container = document.getElementById('widget-container');
        if (container) {
            container.classList.remove('theme-standard', 'theme-dark', 'theme-light', 'theme-detect', 'theme-system');
            container.classList.add('theme-' + widgetConfig.theme);
        }

        if (primary && secondary) {
            document.documentElement.style.setProperty('--dominant-primary', primary);
            document.documentElement.style.setProperty('--dominant-secondary', secondary);
            try {
                const pParts = primary.split(',').map(Number);
                const sParts = secondary.split(',').map(Number);
                if (pParts.length === 3) {
                    const [r, g, b] = pParts;
                    const lr = Math.min(255, Math.floor(r + (255 - r) * 0.45));
                    const lg = Math.min(255, Math.floor(g + (255 - g) * 0.45));
                    const lb = Math.min(255, Math.floor(b + (255 - b) * 0.45));
                    document.documentElement.style.setProperty('--dominant-ui-primary', `rgb(${lr},${lg},${lb})`);
                }
                if (pParts.length === 3 && sParts.length === 3) {
                    // Extract darkest dominant color (or suitable one) for the drag handle dots
                    const pLum = 0.299 * pParts[0] + 0.587 * pParts[1] + 0.114 * pParts[2];
                    const sLum = 0.299 * sParts[0] + 0.587 * sParts[1] + 0.114 * sParts[2];
                    const darkest = sLum <= pLum ? sParts : pParts;
                    const darkestLum = Math.min(pLum, sLum);
                    
                    let handleColor, handleHover;
                    if (darkestLum > 40) {
                        // Deepen slightly for crisp contrast against the gradient
                        const dr = Math.max(0, Math.floor(darkest[0] * 0.65));
                        const dg = Math.max(0, Math.floor(darkest[1] * 0.65));
                        const db = Math.max(0, Math.floor(darkest[2] * 0.65));
                        handleColor = `rgba(${dr}, ${dg}, ${db}, 0.88)`;
                        handleHover = `rgb(${dr}, ${dg}, ${db})`;
                    } else {
                        handleColor = `rgba(${darkest[0]}, ${darkest[1]}, ${darkest[2]}, 0.9)`;
                        handleHover = `rgb(${darkest[0]}, ${darkest[1]}, ${darkest[2]})`;
                    }
                    document.documentElement.style.setProperty('--dominant-handle-color', handleColor);
                    document.documentElement.style.setProperty('--dominant-handle-hover', handleHover);
                }
            } catch {}
        }
    }

    function updateUI() {
        const title = currentPlayback.hasSong ? (currentPlayback.title || 'Untitled') : 'No song playing';
        const artist = currentPlayback.hasSong ? (currentPlayback.artist || 'Unknown Artist') : 'Baladio';
        const hasCover = !!(currentPlayback.hasSong && currentPlayback.coverUrl);

        // Pill
        if (pillTitle) pillTitle.textContent = title;
        if (pillArtist) pillArtist.textContent = artist;
        if (pillCoverImg && pillCoverPlaceholder) {
            if (hasCover) {
                pillCoverImg.src = currentPlayback.coverUrl;
                pillCoverImg.style.display = 'block';
                pillCoverPlaceholder.style.display = 'none';
            } else {
                pillCoverImg.style.display = 'none';
                pillCoverPlaceholder.style.display = 'flex';
            }
        }
        setPlayButtonIcon(pillBtnPlay, currentPlayback.isPlaying);

        // Card
        if (cardTitle) cardTitle.textContent = title;
        if (cardArtist) cardArtist.textContent = artist;
        if (cardCoverImg && cardCoverPlaceholder) {
            if (hasCover) {
                cardCoverImg.src = currentPlayback.coverUrl;
                cardCoverImg.style.display = 'block';
                cardCoverPlaceholder.style.display = 'none';
            } else {
                cardCoverImg.style.display = 'none';
                cardCoverPlaceholder.style.display = 'flex';
            }
        }
        setPlayButtonIcon(cardBtnPlay, currentPlayback.isPlaying);

        // Mini
        if (miniTitle) miniTitle.textContent = title;
        if (miniArtist) miniArtist.textContent = artist;
        if (miniTime) {
            miniTime.textContent = formatTime(currentPlayback.currentTime) + ' / ' + formatTime(currentPlayback.duration);
        }
        if (miniCoverImg && miniCoverPlaceholder) {
            if (hasCover) {
                miniCoverImg.src = currentPlayback.coverUrl;
                miniCoverImg.style.display = 'block';
                miniCoverPlaceholder.style.display = 'none';
            } else {
                miniCoverImg.style.display = 'none';
                miniCoverPlaceholder.style.display = 'flex';
            }
        }
        setPlayButtonIcon(miniBtnPlay, currentPlayback.isPlaying);
        if (miniBtnLoop) {
            miniBtnLoop.classList.toggle('active', currentPlayback.loopMode > 0);
        }

        renderWavyTrack();
    }

    // ========================================================
    //                    Wavy Path Generator 
    // ========================================================
    function buildWavyPath(width, progress, phase, cy = 8, amplitude = 3.2, wavelength = 14) {
        const knobX = Math.max(0, Math.min(width, progress * width));
        if (knobX <= 0) {
            return {
                playedD: `M 0 ${cy}`,
                unplayedD: `M 0 ${cy} L ${width} ${cy}`,
                knobX: 0,
                knobY: cy
            };
        }

        let d = `M 0 ${cy}`;
        const step = 2;
        let lastY = cy;
        for (let x = 0; x <= knobX; x += step) {
            // Taper wave slightly near the start and knob for clean visual integration
            const taper = Math.min(1, x / 8);
            const y = cy + Math.sin((x / wavelength) * 2 * Math.PI + phase) * amplitude * taper;
            d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
            lastY = y;
        }

        return {
            playedD: d,
            unplayedD: `M ${knobX.toFixed(1)} ${cy} L ${width} ${cy}`,
            knobX: knobX,
            knobY: lastY
        };
    }

    function renderWavyTrack() {
        const duration = currentPlayback.duration || 0;
        const current = currentPlayback.currentTime || 0;
        const progress = duration > 0 ? Math.max(0, Math.min(1, current / duration)) : 0;

        let container, trackPlayed, trackUnplayed, knob, cy, amplitude;

        if (widgetConfig.kind === 'pill') {
            container = pillSeekContainer;
            trackPlayed = pillTrackPlayed;
            trackUnplayed = pillTrackUnplayed;
            knob = pillKnob;
            cy = 6;
            amplitude = 2.6;
        } else if (widgetConfig.kind === 'card') {
            container = cardSeekContainer;
            trackPlayed = cardTrackPlayed;
            trackUnplayed = cardTrackUnplayed;
            knob = cardKnob;
            cy = 7;
            amplitude = 3.2;
        } else {
            container = miniSeekContainer;
            trackPlayed = miniTrackPlayed;
            trackUnplayed = miniTrackUnplayed;
            knob = miniKnob;
            cy = 8;
            amplitude = 3.2;
        }

        if (!container || !trackPlayed || !trackUnplayed || !knob) return;

        const width = container.clientWidth || 260;
        const wave = buildWavyPath(width, progress, wavePhase, cy, amplitude);

        trackPlayed.setAttribute('d', wave.playedD);
        trackUnplayed.setAttribute('d', wave.unplayedD);
        knob.setAttribute('cx', wave.knobX);
        knob.setAttribute('cy', wave.knobY);
    }

    // Animation Loop: gently undulate wavy path when music is playing
    function startWaveAnimation() {
        if (animFrameId) return;
        function loop() {
            if (currentPlayback.isPlaying && !isSeeking) {
                // Wave undulation speed (lower = slower, e.g. 0.02 - 0.035; higher = faster, e.g. 0.06 - 0.08)
                wavePhase += 0.016;
                if (wavePhase > Math.PI * 2) wavePhase -= Math.PI * 2;
                renderWavyTrack();
            }
            animFrameId = requestAnimationFrame(loop);
        }
        animFrameId = requestAnimationFrame(loop);
    }

    // ========================================================
    // Interactive Seek Bar Drag / Click Handler
    // ========================================================
    function setupSeekHandler(container) {
        if (!container) return;

        function seekFromEvent(e) {
            const rect = container.getBoundingClientRect();
            const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
            const ratio = rect.width > 0 ? (x / rect.width) : 0;
            const duration = currentPlayback.duration || 0;
            const targetTime = ratio * duration;

            currentPlayback.currentTime = targetTime;
            renderWavyTrack();

            if (window.electronAPI && typeof window.electronAPI.widgetSeek === 'function') {
                window.electronAPI.widgetSeek(targetTime);
            }
        }

        container.addEventListener('pointerdown', (e) => {
            if (e.button !== 0) return; // Only seek on left mouse button
            isSeeking = true;
            container.setPointerCapture(e.pointerId);
            seekFromEvent(e);

            function onMove(me) {
                if (isSeeking) seekFromEvent(me);
            }

            function onUp(ue) {
                if (isSeeking) {
                    seekFromEvent(ue);
                    isSeeking = false;
                }
                container.removeEventListener('pointermove', onMove);
                container.removeEventListener('pointerup', onUp);
                container.removeEventListener('pointercancel', onUp);
            }

            container.addEventListener('pointermove', onMove);
            container.addEventListener('pointerup', onUp);
            container.addEventListener('pointercancel', onUp);
        });
    }

    setupSeekHandler(pillSeekContainer);
    setupSeekHandler(cardSeekContainer);
    setupSeekHandler(miniSeekContainer);

    // ========================================================
    // Button Action Listeners
    // ========================================================
    function bindAction(btn, actionFn) {
        if (!btn) return;
        btn.setAttribute('tabindex', '-1'); // prevent tab focus & Enter key re-trigger
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            btn.blur(); // release focus immediately so Enter won't re-trigger the button
            if (window.electronAPI && typeof actionFn === 'function') {
                actionFn();
            }
        });
    }

    // Play/Pause
    bindAction(pillBtnPlay, () => window.electronAPI.widgetTogglePlay());
    bindAction(cardBtnPlay, () => window.electronAPI.widgetTogglePlay());
    bindAction(miniBtnPlay, () => window.electronAPI.widgetTogglePlay());

    // Next
    bindAction(pillBtnNext, () => window.electronAPI.widgetNext());
    bindAction(cardBtnNext, () => window.electronAPI.widgetNext());
    bindAction(miniBtnNext, () => window.electronAPI.widgetNext());

    // Prev
    bindAction(pillBtnPrev, () => window.electronAPI.widgetPrev());
    bindAction(cardBtnPrev, () => window.electronAPI.widgetPrev());
    bindAction(miniBtnPrev, () => window.electronAPI.widgetPrev());

    // Shuffle & Loop (Mini)
    bindAction(miniBtnRandom, () => window.electronAPI.widgetRandom());
    bindAction(miniBtnLoop, () => window.electronAPI.widgetLoop());

    // ========================================================
    // LEFT-CLICK DRAG TO REPOSITION WIDGET
    // Hold left-click on the .drag-handle dot matrix + move = reposition
    // ========================================================
    let isDragging = false;

    // Suppress native context menu entirely on the widget
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });

    document.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return; // Left-click only
        const handle = e.target.closest('.drag-handle');
        if (!handle) return;
        e.preventDefault();
        e.stopPropagation();
        isDragging = true;
        document.body.classList.add('is-dragging');
        if (window.electronAPI && typeof window.electronAPI.widgetDragStart === 'function') {
            window.electronAPI.widgetDragStart({ screenX: e.screenX, screenY: e.screenY });
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
        if (window.electronAPI && typeof window.electronAPI.widgetDragMove === 'function') {
            window.electronAPI.widgetDragMove({ screenX: e.screenX, screenY: e.screenY });
        }
    });

    document.addEventListener('mouseup', (e) => {
        if (e.button !== 0 || !isDragging) return;
        isDragging = false;
        document.body.classList.remove('is-dragging');
        if (window.electronAPI && typeof window.electronAPI.widgetDragEnd === 'function') {
            window.electronAPI.widgetDragEnd();
        }
    });

    // If the mouse leaves the window mid-drag, end the drag to prevent stuck state
    document.addEventListener('mouseleave', () => {
        if (isDragging) {
            isDragging = false;
            document.body.classList.remove('is-dragging');
            if (window.electronAPI && typeof window.electronAPI.widgetDragEnd === 'function') {
                window.electronAPI.widgetDragEnd();
            }
        }
    });

    // Double-click anywhere on the widget container (except buttons, seek bar, and drag handle) restores main window
    document.getElementById('widget-container').addEventListener('dblclick', (e) => {
        if (e.target.closest('button, .wavy-seek-container, .drag-handle')) return;
        if (window.electronAPI && typeof window.electronAPI.widgetRestoreMain === 'function') {
            window.electronAPI.widgetRestoreMain();
        }
    });

    // ========================================================
    // IPC Listeners (Electron Main <-> Widget Window)
    // ========================================================
    if (window.electronAPI) {
        if (typeof window.electronAPI.onWidgetState === 'function') {
            window.electronAPI.onWidgetState((state) => {
                if (!state) return;
                Object.assign(currentPlayback, state);
                if (widgetConfig.theme === 'detect') {
                    applyTheme('detect', state.primaryColor, state.secondaryColor);
                }
                updateUI();
            });
        }

        if (typeof window.electronAPI.onWidgetConfig === 'function') {
            window.electronAPI.onWidgetConfig((config) => {
                if (!config) return;
                Object.assign(widgetConfig, config);
                applyKind(config.kind || 'card');
                applyTheme(config.theme || 'standard', currentPlayback.primaryColor, currentPlayback.secondaryColor);
                updateUI();
            });
        }

        // Fetch initial config and state
        if (typeof window.electronAPI.getWidgetSettings === 'function') {
            window.electronAPI.getWidgetSettings().then((cfg) => {
                if (cfg) {
                    Object.assign(widgetConfig, cfg);
                    applyKind(cfg.kind || 'card');
                    applyTheme(cfg.theme || 'standard', currentPlayback.primaryColor, currentPlayback.secondaryColor);
                }
                updateUI();
            }).catch(() => {});
        }
    }

    window.addEventListener('resize', () => {
        renderWavyTrack();
    });

    applyKind('card');
    applyTheme('standard', '192, 132, 252', '30, 20, 50');
    updateUI();
    startWaveAnimation();
})();
