console.clear(); // Clear old logs on every server restart
console.log('Baladio server starting...');
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');
const cors = require('cors');
const multer = require('multer');
const mm = require('music-metadata');
const NodeID3 = require('node-id3');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegStatic = require('ffmpeg-static');

// Termux / Android environment detection:
const isTermux = process.platform === 'android' ||
    Boolean(process.env.TERMUX_VERSION) ||
    Boolean(process.env.PREFIX && process.env.PREFIX.includes('com.termux')) ||
    (typeof fs.existsSync === 'function' && fs.existsSync('/data/data/com.termux'));

// Resolve ffmpeg binary path safely across Desktop and Termux (Android):
function findUsableFfmpeg() {
    // In Termux / Android, prefer system ffmpeg (pkg install ffmpeg)
    // because bundled ffmpeg-static binaries are compiled for glibc Linux, not Android Bionic libc.
    if (isTermux) {
        const termuxCandidates = [
            process.env.PREFIX ? path.join(process.env.PREFIX, 'bin', 'ffmpeg') : '',
            '/data/data/com.termux/files/usr/bin/ffmpeg',
            'ffmpeg'
        ].filter(Boolean);

        for (const candidate of termuxCandidates) {
            try {
                require('child_process').execSync(`"${candidate}" -version`, { stdio: 'ignore', timeout: 3000 });
                return candidate;
            } catch {}
        }
    }

    // Try ffmpeg-static (used in Electron & desktop standalone)
    let staticPath = ffmpegStatic;
    if (staticPath && typeof staticPath === 'string' && staticPath.includes('app.asar')) {
        const unpackedPath = staticPath.replace('app.asar', 'app.asar.unpacked');
        if (fs.existsSync(unpackedPath)) staticPath = unpackedPath;
    }
    if (staticPath && fs.existsSync(staticPath)) {
        if (process.platform !== 'win32') {
            try { fs.chmodSync(staticPath, 0o755); } catch {}
        }
        try {
            require('child_process').execSync(`"${staticPath}" -version`, { stdio: 'ignore', timeout: 3000 });
            return staticPath;
        } catch {}
    }

    // Fallback: check system PATH (Linux / macOS / Windows / BSD)
    try {
        const check = process.platform === 'win32' ? 'where' : 'which';
        require('child_process').execSync(`${check} ffmpeg`, { stdio: 'ignore', timeout: 3000 });
        return 'ffmpeg';
    } catch {}

    return null;
}

const usableFfmpeg = findUsableFfmpeg();
if (usableFfmpeg) {
    ffmpeg.setFfmpegPath(usableFfmpeg);
    if (path.isAbsolute(usableFfmpeg)) {
        const ffmpegDir = path.dirname(usableFfmpeg);
        process.env.PATH = ffmpegDir + path.delimiter + (process.env.PATH || '');
    }
    console.log('[BOOT] ffmpeg binary ready:', usableFfmpeg);
} else {
    console.warn('[BOOT] Warning: ffmpeg not found. If running on Termux, install it via: pkg install ffmpeg');
}

function getYtDlpExecutable() {
    if (process.env.BALADIO_USER_DATA_DIR) {
        const binName = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp';
        const p = path.join(process.env.BALADIO_USER_DATA_DIR, 'bin', binName);
        if (fs.existsSync(p)) return p;
    }
    return 'yt-dlp';
}

function hasNodeRuntime() {
    if (process.execPath && fs.existsSync(process.execPath)) return true;
    try {
        const check = process.platform === 'win32' ? 'where' : 'which';
        require('child_process').execSync(`${check} node`, { stdio: 'ignore' });
        return true;
    } catch { return false; }
}

const app = express();

// Secure CORS: Restrict access strictly to local origins (Electron desktop app, localhost, 127.0.0.1)
// Secure CORS: Allow local origins (Electron app, localhost, loopback, and local private LAN IPs for Termux/home servers)
const allowedOrigins = [
    /^http:\/\/localhost(:\d+)?$/,
    /^http:\/\/127\.0\.0\.1(:\d+)?$/,
    /^http:\/\/\[::1\](:\d+)?$/,
    /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$/,
    /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}(:\d+)?$/,
    /^http:\/\/172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}(:\d+)?$/,
    /^http:\/\/[a-zA-Z0-9.-]+\.local(:\d+)?$/
];
app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (Electron desktop window, native same-origin requests)
        if (!origin) return callback(null, true);
        const isAllowed = allowedOrigins.some(re => re.test(origin));
        if (isAllowed) {
            callback(null, true);
        } else {
            callback(new Error('Cross-origin request blocked by Baladio security policy'));
        }
    },
    credentials: true
}));
app.use(express.json({ limit: '5mb' }));

// Cross-platform Baladio User Data (AppData) directory resolver:
// - Windows: %APPDATA%\Baladio (e.g. C:\Users\<user>\AppData\Roaming\Baladio)
// - macOS: ~/Library/Application Support/Baladio
// - Linux: ~/.config/Baladio (or $XDG_CONFIG_HOME/Baladio)
function getBaladioUserDataDir() {
    if (process.env.BALADIO_USER_DATA_DIR) {
        return process.env.BALADIO_USER_DATA_DIR;
    }
    const home = process.env.USERPROFILE || process.env.HOME || '';
    if (process.platform === 'win32') {
        const appData = process.env.APPDATA || (home ? path.join(home, 'AppData', 'Roaming') : '');
        return path.join(appData, 'Baladio');
    }
    if (process.platform === 'darwin') {
        return path.join(home, 'Library', 'Application Support', 'Baladio');
    }
    const xdgConfig = process.env.XDG_CONFIG_HOME || (home ? path.join(home, '.config') : '');
    return path.join(xdgConfig, 'Baladio');
}

function getSavedServerPort() {
    if (process.env.PORT) {
        const p = parseInt(process.env.PORT, 10);
        if (Number.isInteger(p) && p > 0 && p < 65536) return p;
    }
    const userDataDir = getBaladioUserDataDir();
    const possiblePaths = [
        path.join(userDataDir, 'server-config.json'),
        path.join(userDataDir, 'data', 'server-config.json'),
        path.join(__dirname, 'data', 'server-config.json')
    ].filter(Boolean);

    for (const file of possiblePaths) {
        try {
            if (fs.existsSync(file)) {
                const data = JSON.parse(fs.readFileSync(file, 'utf8'));
                if (data.port && Number.isInteger(data.port) && data.port > 0 && data.port < 65536) {
                    return data.port;
                }
            }
        } catch {}
    }
    return 3000;
}

let PORT = getSavedServerPort();

// --- Developer Tools: Log Interceptor & SSE ---
const MAX_LOGS = 2000;
const devLogs = [];
const sseClients = new Set();

function broadcastLog(logEntry) {
    devLogs.push(logEntry);
    if (devLogs.length > MAX_LOGS) devLogs.shift();
    
    const msg = `data: ${JSON.stringify(logEntry)}\n\n`;
    for (const res of sseClients) {
        try { res.write(msg); } catch (e) { sseClients.delete(res); }
    }
}

const originalLog = console.log;
const originalWarn = console.warn;
const originalError = console.error;

function formatArgs(args) {
    return Array.from(args).map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
}

console.log = function(...args) {
    originalLog.apply(console, args);
    broadcastLog({ type: 'info', message: formatArgs(args), timestamp: new Date().toISOString() });
};

console.warn = function(...args) {
    originalWarn.apply(console, args);
    broadcastLog({ type: 'warn', message: formatArgs(args), timestamp: new Date().toISOString() });
};

console.error = function(...args) {
    originalError.apply(console, args);
    broadcastLog({ type: 'error', message: formatArgs(args), timestamp: new Date().toISOString() });
};

app.get('/api/dev/logs', (req, res) => {
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
    });
    
    // Send existing history
    for (const log of devLogs) {
        res.write(`data: ${JSON.stringify(log)}\n\n`);
    }
    
    sseClients.add(res);
    
    req.on('close', () => {
        sseClients.delete(res);
    });
});

app.get('/api/dev/logs/history', (req, res) => {
    res.json(devLogs);
});

app.delete('/api/dev/logs', (req, res) => {
    devLogs.length = 0;
    res.json({ success: true });
});
// ----------------------------------------------

function getDefaultSongsDir() {
    if (process.env.BALADIO_SONGS_DIR) return process.env.BALADIO_SONGS_DIR;
    const home = process.env.USERPROFILE || process.env.HOME || '';
    if (process.platform === 'win32') {
        return path.join(home, 'Music', 'songs');
    }
    if (process.platform === 'darwin') {
        return path.join(home, 'Music', 'songs');
    }
    // Check Termux / Android storage locations first
    if (isTermux) {
        const androidCandidates = [
            path.join(home, 'storage', 'music'),
            path.join(home, 'storage', 'shared', 'Music'),
            '/sdcard/Music',
            '/storage/emulated/0/Music',
            path.join(home, 'Music')
        ];
        for (const candidate of androidCandidates) {
            try {
                if (fs.existsSync(candidate)) return candidate;
            } catch {}
        }
    }
    const musicDir = process.env.XDG_MUSIC_DIR || (home ? path.join(home, 'Music') : '');
    return path.join(musicDir, 'songs');
}

function getDefaultDataDir() {
    if (process.env.BALADIO_DATA_DIR) return process.env.BALADIO_DATA_DIR;
    return path.join(getBaladioUserDataDir(), 'data');
}

function getDefaultCoversDir() {
    if (process.env.BALADIO_COVERS_DIR) return process.env.BALADIO_COVERS_DIR;
    return path.join(getBaladioUserDataDir(), 'covers');
}

function getDefaultExportDir() {
    if (process.env.BALADIO_EXPORT_DIR) return process.env.BALADIO_EXPORT_DIR;
    const home = process.env.USERPROFILE || process.env.HOME || '';
    if (process.platform === 'win32' || process.platform === 'darwin') {
        return path.join(home, 'Music', 'baladio_exports');
    }
    // Check Termux / Android storage locations first
    if (isTermux) {
        const androidExportCandidates = [
            path.join(home, 'storage', 'music', 'baladio_exports'),
            path.join(home, 'storage', 'shared', 'Music', 'baladio_exports'),
            '/sdcard/Music/baladio_exports',
            '/storage/emulated/0/Music/baladio_exports'
        ];
        for (const candidate of androidExportCandidates) {
            try {
                const parent = path.dirname(candidate);
                if (fs.existsSync(parent)) return candidate;
            } catch {}
        }
    }
    const musicDir = process.env.XDG_MUSIC_DIR || (home ? path.join(home, 'Music') : '');
    return path.join(musicDir, 'baladio_exports');
}

const USER_DATA_DIR      = getBaladioUserDataDir();
let SONGS_DIR            = getDefaultSongsDir();
let EXPORT_DIR           = getDefaultExportDir();
const DATA_DIR           = getDefaultDataDir();
const COVERS_DIR         = getDefaultCoversDir();
const SONG_COVERS_DIR    = path.join(COVERS_DIR, 'songs');
const PLAYLIST_COVERS_DIR= path.join(COVERS_DIR, 'playlists');
const ARTIST_COVERS_DIR  = path.join(COVERS_DIR, 'artists');
const PLAYLISTS_FILE     = path.join(DATA_DIR, 'playlists.json');
const METADATA_FILE      = path.join(DATA_DIR, 'metadata.json');
const HISTORY_FILE       = path.join(DATA_DIR, 'history.json');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Automatic migration from legacy project-local folders to AppData
function migrateLegacyData(sourceDir, targetDir) {
    if (!sourceDir || !fs.existsSync(sourceDir) || path.resolve(sourceDir) === path.resolve(targetDir)) return;
    let migratedCount = 0;
    try {
        if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
        const files = fs.readdirSync(sourceDir);
        files.forEach(file => {
            const srcPath = path.join(sourceDir, file);
            const destPath = path.join(targetDir, file);
            const stat = fs.statSync(srcPath);
            if (stat.isFile()) {
                let shouldCopy = !fs.existsSync(destPath);
                if (!shouldCopy && file === 'baladio.db') {
                    const destStat = fs.statSync(destPath);
                    // Overwrite if destination is an empty/initial DB shell (< 64KB) and source has populated data
                    if (destStat.size < 65536 && stat.size > destStat.size) {
                        shouldCopy = true;
                        try { if (fs.existsSync(destPath + '-wal')) fs.unlinkSync(destPath + '-wal'); } catch {}
                        try { if (fs.existsSync(destPath + '-shm')) fs.unlinkSync(destPath + '-shm'); } catch {}
                    }
                }
                if (shouldCopy) {
                    fs.copyFileSync(srcPath, destPath);
                    migratedCount++;
                }
            } else if (stat.isDirectory()) {
                if (!fs.existsSync(destPath)) fs.mkdirSync(destPath, { recursive: true });
                migrateLegacyData(srcPath, destPath);
            }
        });
    } catch (e) {
        console.warn('[Migration] Note:', e.message);
    }
    if (migratedCount > 0) {
        console.log(`[Migration] Migrated ${migratedCount} item(s) from ${sourceDir} → ${targetDir}`);
    }
}

// Cross-platform safe path containment check (case-insensitive on Windows, case-sensitive on POSIX)
function isPathWithin(targetPath, parentDir) {
    if (!targetPath || !parentDir) return false;
    let resolvedTarget = path.resolve(targetPath);
    let resolvedParent = path.resolve(parentDir);
    // Resolve symlinks (critical on Termux where ~/storage/music -> /storage/emulated/0/Music)
    try {
        if (fs.existsSync(resolvedParent)) resolvedParent = fs.realpathSync(resolvedParent);
    } catch {}
    try {
        if (fs.existsSync(resolvedTarget)) resolvedTarget = fs.realpathSync(resolvedTarget);
    } catch {}
    if (process.platform === 'win32') {
        return resolvedTarget.toLowerCase().startsWith(resolvedParent.toLowerCase());
    }
    return resolvedTarget.startsWith(resolvedParent);
}

// Ensure directories exist
[SONGS_DIR, EXPORT_DIR, COVERS_DIR, SONG_COVERS_DIR, PLAYLIST_COVERS_DIR, ARTIST_COVERS_DIR, DATA_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

console.log('[BOOT] Storage paths:');
console.log('  Songs:           ', SONGS_DIR);
console.log('  Exports:         ', EXPORT_DIR);
console.log('  Data:            ', DATA_DIR);
console.log('  Covers:          ', COVERS_DIR);
console.log('    Song covers:   ', SONG_COVERS_DIR);
console.log('    Playlist covers:', PLAYLIST_COVERS_DIR);

console.log('[BOOT] Initializing SQLite database & migrating schema...');
let Database;
try {
    Database = require('better-sqlite3');
} catch (sqliteErr) {
    console.error('\n' + '='.repeat(64));
    console.error('[CRITICAL] Failed to load native better-sqlite3 module:');
    console.error(sqliteErr.message);
    if (isTermux) {
        console.error('\n[TERMUX ENVIRONMENT DETECTED]');
        console.error('Termux requires native build tools to compile better-sqlite3:');
        console.error('  1) Run:  pkg install -y python make clang sqlite');
        console.error('  2) Run:  npm rebuild better-sqlite3');
        console.error('  3) Run:  npm start\n');
    }
    console.error('='.repeat(64) + '\n');
    throw sqliteErr;
}
const DB_FILE = path.join(DATA_DIR, 'baladio.db');
const db = new Database(DB_FILE);
db.pragma('journal_mode = WAL');

// Initialize schema
db.exec(`
    CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        song_id TEXT NOT NULL,
        filename TEXT,
        title TEXT,
        artist TEXT,
        duration INTEGER,
        played_at INTEGER NOT NULL,
        hour INTEGER,
        day_of_week INTEGER,
        week_num INTEGER,
        month INTEGER,
        year INTEGER
    );
    CREATE TABLE IF NOT EXISTS song_stats (
        song_id TEXT PRIMARY KEY,
        play_count INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS artist_stats (
        artist TEXT PRIMARY KEY,
        play_count INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS playlists (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        has_cover INTEGER DEFAULT 0,
        position INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS playlist_songs (
        playlist_id TEXT NOT NULL,
        song_id TEXT NOT NULL,
        position INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (playlist_id, song_id)
    );
    CREATE TABLE IF NOT EXISTS metadata (
        song_id TEXT PRIMARY KEY,
        filename TEXT,
        title TEXT,
        artist TEXT,
        has_custom_cover INTEGER DEFAULT 0,
        ignore_id3_cover INTEGER DEFAULT 0,
        added_at INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS lyrics_cache (
        song_id   TEXT PRIMARY KEY,
        synced    INTEGER DEFAULT 0,
        content   TEXT NOT NULL,
        source    TEXT,
        fetched_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS notifications (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        type       TEXT NOT NULL,
        title      TEXT NOT NULL,
        body       TEXT NOT NULL,
        seen       INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL,
        payload    TEXT
    );
    CREATE TABLE IF NOT EXISTS audio_normalization (
        song_id     TEXT PRIMARY KEY,
        lufs_offset REAL NOT NULL,
        measured_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS app_settings (
        key   TEXT PRIMARY KEY,
        value TEXT
    );
    CREATE TABLE IF NOT EXISTS artists (
        id               TEXT PRIMARY KEY,
        name             TEXT NOT NULL,
        norm_name        TEXT NOT NULL UNIQUE,
        has_image        INTEGER DEFAULT 0,
        image_updated_at INTEGER DEFAULT 0,
        created_at       INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS song_artists (
        song_id   TEXT NOT NULL,
        artist_id TEXT NOT NULL,
        position  INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (song_id, artist_id)
    );
    CREATE TABLE IF NOT EXISTS lyrics_not_found (
        song_id     TEXT PRIMARY KEY,
        title_norm  TEXT NOT NULL,
        artist_norm TEXT NOT NULL,
        checked_at  INTEGER NOT NULL
    );
`);

// Load persisted songs_dir from SQLite database if set
try {
    const row = db.prepare("SELECT value FROM app_settings WHERE key = 'songs_dir'").get();
    if (row && row.value && typeof row.value === 'string' && row.value.trim()) {
        const customDir = path.resolve(row.value.trim());
        if (!fs.existsSync(customDir)) {
            try { fs.mkdirSync(customDir, { recursive: true }); } catch (e) {}
        }
        if (fs.existsSync(customDir)) {
            SONGS_DIR = customDir;
            console.log('[BOOT] Loaded custom songs_dir from SQLite database:', SONGS_DIR);
        }
    }
} catch (e) {
    console.warn('[BOOT] Could not read app_settings for songs_dir:', e.message);
}

// Load persisted export_dir from SQLite database if set
try {
    const exportRow = db.prepare("SELECT value FROM app_settings WHERE key = 'export_dir'").get();
    if (exportRow && exportRow.value && typeof exportRow.value === 'string' && exportRow.value.trim()) {
        const customExport = path.resolve(exportRow.value.trim());
        if (!fs.existsSync(customExport)) {
            try { fs.mkdirSync(customExport, { recursive: true }); } catch (e) {}
        }
        if (fs.existsSync(customExport)) {
            EXPORT_DIR = customExport;
            console.log('[BOOT] Loaded custom export_dir from SQLite database:', EXPORT_DIR);
        }
    }
} catch (e) {
    console.warn('[BOOT] Could not read app_settings for export_dir:', e.message);
}

// Add lufs_offset column if it doesn't exist yet (safe to run every boot)
try { db.exec('ALTER TABLE metadata ADD COLUMN lufs_offset REAL'); } catch(e) { /* already exists */ }
try { db.exec("ALTER TABLE metadata ADD COLUMN cover_source TEXT DEFAULT NULL"); } catch(e) { /* already exists */ }
try { db.exec('ALTER TABLE metadata ADD COLUMN cover_reverted INTEGER DEFAULT 0'); } catch(e) { /* already exists */ }
try { db.exec('ALTER TABLE metadata ADD COLUMN added_at INTEGER DEFAULT 0'); } catch(e) { /* already exists */ }
try { db.exec('ALTER TABLE history ADD COLUMN album TEXT'); } catch(e) { /* already exists */ }
try { db.exec('ALTER TABLE history ADD COLUMN genre TEXT'); } catch(e) { /* already exists */ }
try { db.exec('ALTER TABLE history ADD COLUMN duration_listened REAL'); } catch(e) { /* already exists */ }
try { db.exec('ALTER TABLE history ADD COLUMN skipped INTEGER DEFAULT 0'); } catch(e) { /* already exists */ }

// One-time migration of any existing offsets from metadata to permanent audio_normalization table
try {
    db.exec(`
        INSERT OR IGNORE INTO audio_normalization (song_id, lufs_offset, measured_at)
        SELECT song_id, lufs_offset, ${Date.now()}
        FROM metadata
        WHERE lufs_offset IS NOT NULL;
    `);
} catch(e) {}


// One-time migration from JSON to SQLite
const hasMigrated = db.prepare("SELECT count(*) as c FROM sqlite_master WHERE type='table' AND name='migration_done'").get().c > 0;
if (!hasMigrated) {
    console.log('Running JSON to SQLite migration...');
    db.exec('CREATE TABLE migration_done (migrated INTEGER)');
    
    if (fs.existsSync(METADATA_FILE)) {
        try {
            const meta = JSON.parse(fs.readFileSync(METADATA_FILE, 'utf-8'));
            const stmt = db.prepare('INSERT INTO metadata (song_id, filename, title, artist, has_custom_cover, ignore_id3_cover) VALUES (?, ?, ?, ?, ?, ?)');
            db.transaction(() => {
                for (const [uuid, data] of Object.entries(meta)) {
                    stmt.run(uuid, data.filename, data.title, data.artist, data.hasCustomCover ? 1 : 0, data.ignoreID3Cover ? 1 : 0);
                }
            })();
        } catch(e) { console.error('Metadata migration error', e); }
    }

    if (fs.existsSync(PLAYLISTS_FILE)) {
        try {
            const plList = JSON.parse(fs.readFileSync(PLAYLISTS_FILE, 'utf-8'));
            const insertPl = db.prepare('INSERT INTO playlists (id, name, has_cover, position) VALUES (?, ?, ?, ?)');
            const insertSong = db.prepare('INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES (?, ?, ?)');
            db.transaction(() => {
                plList.forEach((pl, idx) => {
                    insertPl.run(pl.id, pl.name, pl.hasCover ? 1 : 0, idx);
                    pl.songs.forEach((songId, sIdx) => {
                        insertSong.run(pl.id, songId, sIdx);
                    });
                });
            })();
        } catch(e) { console.error('Playlist migration error', e); }
    }

    if (fs.existsSync(HISTORY_FILE)) {
        try {
            const histList = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8'));
            const insertHist = db.prepare('INSERT INTO history (song_id, filename, title, artist, duration, played_at, hour, day_of_week, week_num, month, year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            const upsertSong = db.prepare('INSERT INTO song_stats (song_id, play_count) VALUES (?, 1) ON CONFLICT(song_id) DO UPDATE SET play_count = play_count + 1');
            const upsertArtist = db.prepare('INSERT INTO artist_stats (artist, play_count) VALUES (?, 1) ON CONFLICT(artist) DO UPDATE SET play_count = play_count + 1');
            
            db.transaction(() => {
                // To get accurate play counts, just count the events
                for (const h of histList) {
                    insertHist.run(h.id, h.filename || null, h.title || null, h.artist || null, h.duration || 0, h.playedAt, h.hour, h.dayOfWeek, h.weekNum, h.month, h.year);
                    upsertSong.run(h.id);
                    if (h.artist) {
                        const splitArtists = h.artist.split(/[,&]/).map(a => a.trim()).filter(a => a && a !== 'Unknown Artist');
                        for (const a of splitArtists) {
                            upsertArtist.run(a);
                        }
                    }
                }
            })();
        } catch(e) { console.error('History migration error', e); }
    }
    console.log('Migration complete!');
    db.exec('INSERT INTO migration_done VALUES (1)');
}

function getPlaylistsData() {
    const playlists = db.prepare('SELECT * FROM playlists ORDER BY position ASC').all();
    const songsStmt = db.prepare('SELECT song_id FROM playlist_songs WHERE playlist_id = ? ORDER BY position ASC');
    return playlists.map(pl => {
        const songs = songsStmt.all(pl.id).map(s => s.song_id);
        return {
            id: pl.id,
            name: pl.name,
            hasCover: !!pl.has_cover,
            songs: songs
        };
    });
}

function savePlaylistsData(playlists) {
    const deletePl = db.prepare('DELETE FROM playlists');
    const deleteSongs = db.prepare('DELETE FROM playlist_songs');
    const insertPl = db.prepare('INSERT INTO playlists (id, name, has_cover, position) VALUES (?, ?, ?, ?)');
    const insertSong = db.prepare('INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES (?, ?, ?)');
    
    db.transaction(() => {
        deleteSongs.run();
        deletePl.run();
        playlists.forEach((pl, idx) => {
            insertPl.run(pl.id, pl.name, pl.hasCover ? 1 : 0, idx);
            pl.songs.forEach((songId, sIdx) => {
                insertSong.run(pl.id, songId, sIdx);
            });
        });
    })();
}

function normalizeArtistKey(name) {
    return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function splitLegacyArtists(raw) {
    if (!raw || typeof raw !== 'string') return [];
    const trimmed = raw.trim();
    if (!trimmed || /^(?:unknown|unknown artist|null|none|n\/a|-+)$/i.test(trimmed)) return [];
    // Preserve ", The Creator" style commas; split explicit collaborations
    return trimmed
        .split(/\s*(?:,\s*(?!the\b)|&|\bfeat\.?\b|\bft\.?\b|\bwith\b)\s*/i)
        .map(s => s.trim())
        .filter(s => s && !/^(?:unknown|unknown artist|null|none|n\/a|-+)$/i.test(s));
}

function upsertArtistInBank(name) {
    const clean = String(name || '').trim().replace(/\s+/g, ' ');
    if (!clean) return null;
    const norm = normalizeArtistKey(clean);
    const existing = db.prepare('SELECT * FROM artists WHERE norm_name = ?').get(norm);
    if (existing) return existing;

    const id = crypto.randomUUID();
    const now = Date.now();
    db.prepare(`
        INSERT INTO artists (id, name, norm_name, has_image, image_updated_at, created_at)
        VALUES (?, ?, ?, 0, 0, ?)
    `).run(id, clean, norm, now);
    return { id, name: clean, norm_name: norm, has_image: 0, image_updated_at: 0, created_at: now };
}

function syncSongArtistsInBank(songId, artistsInput) {
    if (!songId) return [];
    const seen = new Set();
    const resolved = [];
    for (const entry of artistsInput) {
        const rawName = typeof entry === 'string' ? entry : entry?.name;
        const rawId = typeof entry === 'object' && entry?.id && UUID_RE.test(entry.id) ? entry.id : null;
        if (!rawName || !String(rawName).trim()) continue;
        const cleanName = String(rawName).trim().replace(/\s+/g, ' ');

        let row = rawId ? db.prepare('SELECT * FROM artists WHERE id = ?').get(rawId) : null;
        if (!row) row = upsertArtistInBank(cleanName);
        else if (row.name !== cleanName && normalizeArtistKey(cleanName) === row.norm_name) {
            db.prepare('UPDATE artists SET name = ? WHERE id = ?').run(cleanName, row.id);
            row.name = cleanName;
        }
        if (!row || seen.has(row.id)) continue;
        seen.add(row.id);
        resolved.push(row);
    }

    const delStmt = db.prepare('DELETE FROM song_artists WHERE song_id = ?');
    const insStmt = db.prepare('INSERT INTO song_artists (song_id, artist_id, position) VALUES (?, ?, ?)');
    db.transaction(() => {
        delStmt.run(songId);
        resolved.forEach((a, idx) => insStmt.run(songId, a.id, idx));
    })();

    return resolved.map((a) => ({
        id: a.id,
        name: a.name,
        hasImage: Boolean(a.has_image),
        imageUpdatedAt: a.image_updated_at || 0,
    }));
}

function backfillArtistsBankFromMetadata() {
    try {
        const existingLinks = new Set(
            db.prepare('SELECT DISTINCT song_id FROM song_artists').all().map(r => r.song_id)
        );
        const rows = db.prepare('SELECT song_id, artist FROM metadata').all();
        db.transaction(() => {
            for (const row of rows) {
                if (!row.song_id || existingLinks.has(row.song_id)) continue;
                const names = splitLegacyArtists(row.artist);
                if (names.length === 0) continue;
                names.forEach((n, idx) => {
                    const art = upsertArtistInBank(n);
                    if (art) {
                        db.prepare('INSERT OR IGNORE INTO song_artists (song_id, artist_id, position) VALUES (?, ?, ?)')
                            .run(row.song_id, art.id, idx);
                    }
                });
            }
        })();
    } catch (e) {
        console.warn('[Artists] Backfill warning:', e.message);
    }
}

backfillArtistsBankFromMetadata();

function getMetadataData() {
    const rows = db.prepare('SELECT * FROM metadata').all();
    const map = {};
    for (const row of rows) {
        map[row.song_id] = {
            filename: row.filename,
            title: row.title,
            artist: row.artist,
            hasCustomCover: !!row.has_custom_cover,
            ignoreID3Cover: !!row.ignore_id3_cover,
            coverSource: row.cover_source || null,
            coverReverted: !!row.cover_reverted,
            addedAt: Number(row.added_at) || 0
        };
    }
    return map;
}


function saveMetadataData(data) {
    const stmt = db.prepare(`
        INSERT INTO metadata (song_id, filename, title, artist, has_custom_cover, ignore_id3_cover, cover_source, cover_reverted, added_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(song_id) DO UPDATE SET
            filename = excluded.filename,
            title = excluded.title,
            artist = excluded.artist,
            has_custom_cover = excluded.has_custom_cover,
            ignore_id3_cover = excluded.ignore_id3_cover,
            cover_source = excluded.cover_source,
            cover_reverted = excluded.cover_reverted,
            added_at = excluded.added_at
    `);
    db.transaction(() => {
        for (const [uuid, entry] of Object.entries(data)) {
            stmt.run(
                uuid,
                entry.filename,
                entry.title,
                entry.artist,
                entry.hasCustomCover ? 1 : 0,
                entry.ignoreID3Cover ? 1 : 0,
                entry.coverSource || null,
                entry.coverReverted ? 1 : 0,
                Number(entry.addedAt) || 0
            );
        }
    })();
}


function buildFilenameToUuid(metadataData) {
    const map = {};
    for (const [uuid, entry] of Object.entries(metadataData)) {
        if (UUID_RE.test(uuid) && entry.filename) {
            map[entry.filename] = uuid;
        }
    }
    return map;
}

// Serve React build as the main app & widget — dist/index.html and dist/widget.html
// Must be registered BEFORE express.static so '/' serves dist/index.html instead of public/index.html
const REACT_DIST_INDEX = path.join(__dirname, 'public', 'dist', 'index.html');
const REACT_DIST_WIDGET = path.join(__dirname, 'public', 'dist', 'widget.html');
if (fs.existsSync(REACT_DIST_INDEX)) {
    app.get(['/', '/index.html'], (req, res) => res.sendFile(REACT_DIST_INDEX));
}
if (fs.existsSync(REACT_DIST_WIDGET)) {
    app.get(['/widgets/widget.html', '/widget.html'], (req, res) => res.sendFile(REACT_DIST_WIDGET));
}

app.use(express.static(path.join(__dirname, 'public')));

const artistStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (!fs.existsSync(ARTIST_COVERS_DIR)) {
            try { fs.mkdirSync(ARTIST_COVERS_DIR, { recursive: true }); } catch (e) {}
        }
        cb(null, ARTIST_COVERS_DIR);
    },
    filename: (req, file, cb) => {
        const artistId = req.params.id;
        if (!artistId || !UUID_RE.test(artistId)) return cb(new Error('Invalid artist ID: UUID required'));
        cb(null, `${artistId}.jpg`);
    }
});
const artistUpload = multer({
    storage: artistStorage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (file.mimetype && file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Only image files are permitted'));
    }
});

// Configure Multer for cover uploads - strictly validates song UUID and MIME type
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (!fs.existsSync(SONG_COVERS_DIR)) {
            try { fs.mkdirSync(SONG_COVERS_DIR, { recursive: true }); } catch (e) {}
        }
        cb(null, SONG_COVERS_DIR);
    },
    filename: (req, file, cb) => {
        const songId = req.body.id;
        if (!songId || !UUID_RE.test(songId)) return cb(new Error('Invalid song ID: UUID required'));
        cb(null, `${songId}.jpg`);
    }
});
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (_req, file, cb) => {
        if (file.mimetype && file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Only image files are permitted'));
    }
});

function isValidImageFile(filePath) {
    try {
        if (!fs.existsSync(filePath)) return false;
        const fd = fs.openSync(filePath, 'r');
        const buffer = Buffer.alloc(12);
        fs.readSync(fd, buffer, 0, 12, 0);
        fs.closeSync(fd);
        // JPEG: FF D8 FF
        const isJpeg = buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
        // PNG: 89 50 4E 47 0D 0A 1A 0A
        const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
        // WebP: RIFF....WEBP
        const isWebp = buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
        return isJpeg || isPng || isWebp;
    } catch {
        return false;
    }
}

// Persistent LUFS Normalization in SQLite (survives restarts, scans strictly once per song)
function getStoredLufsOffset(uuid) {
    if (!uuid) return null;
    try {
        const row = db.prepare('SELECT lufs_offset FROM audio_normalization WHERE song_id = ?').get(uuid);
        if (row && typeof row.lufs_offset === 'number' && isFinite(row.lufs_offset)) {
            return row.lufs_offset;
        }
    } catch {}
    return null;
}

function saveLufsOffset(uuid, offset) {
    if (!uuid || typeof offset !== 'number' || !isFinite(offset)) return;
    try {
        db.prepare(`
            INSERT INTO audio_normalization (song_id, lufs_offset, measured_at)
            VALUES (?, ?, ?)
            ON CONFLICT(song_id) DO UPDATE SET
                lufs_offset = excluded.lufs_offset,
                measured_at = excluded.measured_at
        `).run(uuid, offset, Date.now());

        // Also sync to metadata table for backward compatibility
        try {
            db.prepare('UPDATE metadata SET lufs_offset = ? WHERE song_id = ?').run(offset, uuid);
        } catch {}
    } catch (err) {
        console.error('[lufs] Failed to save offset to DB:', err.message);
    }
}

// Background LUFS scan queue - Map<uuid, filePath> so each song is only queued once
const _lufsQueue = new Map();
let _lufsWorkerRunning = false;

function scheduleLufsScan(uuid, filePath) {
    if (!uuid || !filePath) return;
    // Guaranteed one-time scan: if already stored in SQLite DB, never queue or scan again
    if (getStoredLufsOffset(uuid) !== null) return;
    if (_lufsQueue.has(uuid)) return; // already queued in-memory
    _lufsQueue.set(uuid, filePath);
    if (!_lufsWorkerRunning) runLufsWorker();
}

async function runLufsWorker() {
    _lufsWorkerRunning = true;
    while (_lufsQueue.size > 0) {
        const [uuid, filePath] = _lufsQueue.entries().next().value;
        _lufsQueue.delete(uuid);

        // Double-check persistent DB in case it was normalized in the meantime
        const existingOffset = getStoredLufsOffset(uuid);
        if (existingOffset !== null) {
            console.log(`[lufs] Skip ${uuid} - already normalized (${existingOffset.toFixed(2)} dB)`);
            continue;
        }

        try {
            const offset = await measureLufs(filePath);
            if (offset !== null) {
                saveLufsOffset(uuid, offset);
                console.log(`[lufs] Scanned & permanently normalized ${path.basename(filePath)}: offset ${offset.toFixed(2)} dB`);
            }
        } catch(e) {
            console.error('[lufs] Scan failed for', filePath, e.message);
        }
    }
    _lufsWorkerRunning = false;
}

function measureLufs(filePath) {
    const TARGET_LUFS = -14;
    return new Promise((resolve) => {
        let stderr = '';
        ffmpeg(filePath)
            .audioFilters('ebur128=framelog=verbose')
            .format('null')
            .output('-')
            .on('stderr', (line) => { stderr += line + '\n'; })
            .on('end', () => {
                const match = stderr.match(/I:\s+([\-\d.]+)\s+LUFS/);
                if (match) {
                    const integrated = parseFloat(match[1]);
                    resolve(TARGET_LUFS - integrated);
                } else {
                    resolve(null);
                }
            })
            .on('error', () => resolve(null))
            .run();
    });
}

// GET /api/library
app.get('/api/library', async (req, res) => {
    try {
        const files = fs.readdirSync(SONGS_DIR);
        const validExts = ['.mp3', '.mp4', '.m4a', '.webm', '.wav', '.flac', '.ogg'];
        const musicFiles = files.filter(f => {
            const ext = path.extname(f).toLowerCase();
            return validExts.includes(ext);
        });
        const metadataData = getMetadataData();
        const filenameToUuid = buildFilenameToUuid(metadataData);
        const lyricsMap = new Map();
        try {
            const lRows = db.prepare('SELECT song_id, synced, source FROM lyrics_cache').all();
            for (const lr of lRows) {
                lyricsMap.set(lr.song_id, { synced: Boolean(lr.synced), source: lr.source || null });
            }
        } catch {}
        const songArtistsMap = new Map();
        try {
            const saRows = db.prepare(`
                SELECT sa.song_id, a.id, a.name, a.has_image, a.image_updated_at
                FROM song_artists sa
                JOIN artists a ON a.id = sa.artist_id
                ORDER BY sa.song_id, sa.position ASC
            `).all();
            for (const sar of saRows) {
                if (!songArtistsMap.has(sar.song_id)) songArtistsMap.set(sar.song_id, []);
                songArtistsMap.get(sar.song_id).push({
                    id: sar.id,
                    name: sar.name,
                    hasImage: Boolean(sar.has_image),
                    imageUpdatedAt: sar.image_updated_at || 0,
                });
            }
        } catch {}
        const results = [];

        for (const file of musicFiles) {
            const filePath = path.join(SONGS_DIR, file);
            const ext = path.extname(file).toLowerCase().replace('.', '');
            const stats = fs.statSync(filePath);

            let title = file.replace(/\.[^/.]+$/, "");
            let artist = 'Unknown Artist';
            let album = '';
            let genre = '';
            let releaseYear = null;
            let duration = 0;
            let hasID3Cover = false;
            let _lufsOffsetFromTag = null;

            try {
                const metadata = await mm.parseFile(filePath);
                title = metadata.common.title || title;
                artist = metadata.common.artist || 'Unknown Artist';
                album = metadata.common.album || '';
                genre = Array.isArray(metadata.common.genre) && metadata.common.genre[0]
                    ? String(metadata.common.genre[0])
                    : '';
                const rawYear = metadata.common.year || metadata.common.originalyear;
                if (typeof rawYear === 'number' && rawYear >= 1900 && rawYear <= 2099) {
                    releaseYear = rawYear;
                } else if (metadata.common.date || metadata.common.originaldate) {
                    const yMatch = String(metadata.common.date || metadata.common.originaldate).match(/(19\d{2}|20\d{2})/);
                    if (yMatch) releaseYear = parseInt(yMatch[1], 10);
                }
                duration = metadata.format.duration || 0;
                if (metadata.common.picture && metadata.common.picture.length > 0) {
                    hasID3Cover = true;
                }
                // Tier 1: Read ReplayGain tag if present (instant, zero cost)
                const rg = metadata.common.replaygain_track_gain;
                if (rg && typeof rg.dB === 'number' && isFinite(rg.dB)) {
                    _lufsOffsetFromTag = rg.dB;
                }
            } catch (err) {
                console.error(`Error parsing metadata for ${file}:`, err.message);
            }

            // Look up or create UUID for this file
            let uuid = filenameToUuid[file];
            if (!uuid) {
                // New file downloaded or moved into SONGS_DIR - assign UUID & stamp addedAt for 24h "NEW" badge
                uuid = crypto.randomUUID();
                metadataData[uuid] = { filename: file, addedAt: Date.now() };
                saveMetadataData(metadataData);

    const nextTitleNorm = String(metadataData[id].title || '').trim().toLowerCase();
    const nextArtistNorm = String(metadataData[id].artist || '').trim().toLowerCase();
    if (nextTitleNorm !== prevTitleNorm || nextArtistNorm !== prevArtistNorm) {
        try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(id); } catch {}
    }
                filenameToUuid[file] = uuid;
                console.log(`[library] Auto-assigned UUID ${uuid} to new file: ${file}`);
            }

            const songMeta = metadataData[uuid] || {};
            let ignoreID3Cover = false;
            if (songMeta.title) title = songMeta.title;
            if (songMeta.artist) artist = songMeta.artist;
            if (songMeta.ignoreID3Cover) ignoreID3Cover = true;

            let linkedArtists = songArtistsMap.get(uuid) || [];
            if (linkedArtists.length === 0 && artist && !/^(?:unknown|unknown artist)$/i.test(artist.trim())) {
                const seedNames = splitLegacyArtists(artist);
                if (seedNames.length > 0) {
                    linkedArtists = syncSongArtistsInBank(uuid, seedNames);
                }
            }
            if (linkedArtists.length > 0) {
                artist = linkedArtists.map((a) => a.name).join(', ');
            }

            // Resolve lufsOffset:
            // 1. Check persistent SQLite audio_normalization table (survives restarts, 100% durable)
            let lufsOffset = getStoredLufsOffset(uuid);

            // 2. If not stored, check if the audio file has embedded ReplayGain/LUFS tags
            if (lufsOffset === null && _lufsOffsetFromTag !== null) {
                lufsOffset = _lufsOffsetFromTag;
                saveLufsOffset(uuid, lufsOffset);
            }

            // 3. Fall back to metadata table (if present from legacy DB)
            if (lufsOffset === null) {
                const dbRow = db.prepare('SELECT lufs_offset FROM metadata WHERE song_id = ?').get(uuid);
                if (dbRow && typeof dbRow.lufs_offset === 'number' && isFinite(dbRow.lufs_offset)) {
                    lufsOffset = dbRow.lufs_offset;
                    saveLufsOffset(uuid, lufsOffset);
                }
            }

            // 4. If still not normalized, queue a single one-time background ffmpeg measurement
            if (lufsOffset === null) {
                scheduleLufsScan(uuid, filePath);
            }

            // Custom cover is keyed by UUID. We now separate user and itunes covers.
            const userCoverPath = path.join(SONG_COVERS_DIR, `${uuid}.jpg`);
            const itunesCoverPath = path.join(SONG_COVERS_DIR, `${uuid}_itunes.jpg`);
            const hasCustomCover = fs.existsSync(userCoverPath);
            const hasItunesCover = fs.existsSync(itunesCoverPath);
            const hasAnyCover = hasCustomCover || hasItunesCover || (hasID3Cover && !ignoreID3Cover) || (ext === 'mp4' && !ignoreID3Cover);
            const lyrInfo = lyricsMap.get(uuid) || null;

            const addedAt = Number(songMeta.addedAt) || 0;
            const isNew = addedAt > 0 && (Date.now() - addedAt) < (24 * 60 * 60 * 1000);

            results.push({
                id: uuid,
                filename: file,
                title,
                artist,
                artists: linkedArtists,
                album,
                genre,
                releaseYear,
                duration,
                type: ext,
                hasCustomCover,
                hasItunesCover,
                hasID3Cover: hasID3Cover && !ignoreID3Cover,
                hasAnyCover,
                coverSource: songMeta.coverSource || null,
                coverReverted: songMeta.coverReverted || false,
                hasLyrics: Boolean(lyrInfo),
                lyricsSynced: Boolean(lyrInfo?.synced),
                lyricsSource: lyrInfo?.source || null,
                lufsOffset,
                size: stats.size,
                addedAt,
                isNew
            });
        }
        res.json(results);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to scan library' });
    }
});

// GET /stream/:id - UUID-based, safely streams music file within SONGS_DIR
app.get('/stream/:id', (req, res) => {
    const id = req.params.id;
    if (!id || typeof id !== 'string' || !UUID_RE.test(id)) {
        return res.status(400).send('Invalid song ID');
    }
    const metadataData = getMetadataData();
    const songMeta = metadataData[id];

    if (!songMeta || !songMeta.filename) {
        return res.status(404).send('Song not found');
    }

    const safeFilename = path.basename(songMeta.filename);
    const filePath = path.resolve(SONGS_DIR, safeFilename);

    if (!isPathWithin(filePath, SONGS_DIR) || !fs.existsSync(filePath)) {
        return res.status(404).send('File not found on disk');
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    const ext = path.extname(safeFilename).toLowerCase();
    let mimeType = 'audio/mpeg';
    if (ext === '.mp4' || ext === '.m4a') mimeType = 'audio/mp4';
    else if (ext === '.webm') mimeType = 'audio/webm';
    else if (ext === '.wav') mimeType = 'audio/wav';
    else if (ext === '.ogg') mimeType = 'audio/ogg';
    else if (ext === '.flac') mimeType = 'audio/flac';

    if (range) {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(filePath, { start, end });
        res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${fileSize}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': chunksize,
            'Content-Type': mimeType,
            'Cache-Control': 'private, max-age=86400',
        });
        file.pipe(res);
    } else {
        res.writeHead(200, {
            'Content-Length': fileSize,
            'Content-Type': mimeType,
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'private, max-age=86400',
        });
        fs.createReadStream(filePath).pipe(res);
    }
});

// Helper: resolve bundled default cover image path (works in both dev and packaged ASAR builds)
function resolveBuiltInDefaultCover() {
    // Dev mode: public/assets/default_song_cover.jpg lives alongside server.js
    const devPath = path.join(__dirname, 'public', 'assets', 'default_song_cover.jpg');
    if (fs.existsSync(devPath)) return devPath;
    // Packaged Electron: server.js runs as ELECTRON_RUN_AS_NODE, so ASAR is not transparent to fs.
    // electron-builder unpacks files matching asarUnpack into app.asar.unpacked/
    const unpackedPath = devPath.replace('app.asar', 'app.asar.unpacked');
    if (unpackedPath !== devPath && fs.existsSync(unpackedPath)) return unpackedPath;
    return null;
}
const BUNDLED_DEFAULT_COVER = resolveBuiltInDefaultCover();

// Helper: send default cover image
const coverMemoryCache = new Map();
const MAX_COVER_MEMORY_ENTRIES = 200;

function setCoverMemoryCache(key, entry) {
    if (coverMemoryCache.has(key)) coverMemoryCache.delete(key);
    coverMemoryCache.set(key, entry);
    if (coverMemoryCache.size > MAX_COVER_MEMORY_ENTRIES) {
        const oldestKey = coverMemoryCache.keys().next().value;
        coverMemoryCache.delete(oldestKey);
    }
}

function sendDefaultCover(res, cacheable = false) {
    if (cacheable) {
        res.set('Cache-Control', 'public, max-age=3600');
    } else {
        res.set('Cache-Control', 'no-cache, must-revalidate');
        res.set('Pragma', 'no-cache');
    }

    // 1. User-uploaded custom default cover (in AppData covers dir)
    const customDefaultCover = path.join(COVERS_DIR, 'custom_default_cover.jpg');
    if (fs.existsSync(customDefaultCover)) {
        return res.sendFile(customDefaultCover);
    }
    // 2. Bundled default cover shipped with the app
    if (BUNDLED_DEFAULT_COVER) {
        return res.sendFile(BUNDLED_DEFAULT_COVER);
    }
    // 3. Last resort: 1x1 transparent PNG
    const placeholder = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    res.set('Content-Type', 'image/png');
    return res.send(placeholder);
}

// GET /api/cover/default
app.get('/api/cover/default', (req, res) => {
    sendDefaultCover(res);
});

const defaultCoverStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (!fs.existsSync(COVERS_DIR)) fs.mkdirSync(COVERS_DIR, { recursive: true });
        cb(null, COVERS_DIR);
    },
    filename: (req, file, cb) => {
        cb(null, 'custom_default_cover.jpg');
    }
});
const uploadDefaultCover = multer({
    storage: defaultCoverStorage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (file.mimetype && file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Only image files are permitted'));
    }
});

// POST /api/default-cover
app.post('/api/default-cover', uploadDefaultCover.single('cover'), (req, res) => {
    if (!req.file) return res.status(400).send('No file uploaded');
    if (!isValidImageFile(req.file.path)) {
        try { fs.unlinkSync(req.file.path); } catch(e) {}
        return res.status(400).json({ error: 'Security violation: uploaded file is not a valid image' });
    }
    res.json({ success: true });
});

// DELETE /api/default-cover
app.delete('/api/default-cover', (req, res) => {
    ['custom_default_cover.jpg', 'custom_default_cover.jpeg', 'custom_default_cover.png', 'custom_default_cover.webp'].forEach(filename => {
        const p = path.join(COVERS_DIR, filename);
        if (fs.existsSync(p)) {
            try { fs.unlinkSync(p); } catch(e) {}
        }
    });
    res.json({ success: true });
});


// GET /api/cover/:id - :id validated against alphanumeric identifier
app.get('/api/cover/:id', async (req, res) => {
    const id = String(req.params.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const cacheableDefault = Boolean(req.query.dcv || req.query.t) && req.query.source !== 'id3';
    if (!id) return sendDefaultCover(res, cacheableDefault);

    const onlineOnly = req.query.onlineOnly === '1';
    const sourceOnly = req.query.source; // 'id3', etc.
    const cacheHeader = sourceOnly === 'id3' ? 'no-cache, must-revalidate' : 'public, max-age=86400';

    const userCoverPath = path.join(SONG_COVERS_DIR, `${id}.jpg`);
    const itunesCoverPath = path.join(SONG_COVERS_DIR, `${id}_itunes.jpg`);

    if (onlineOnly) {
        if (fs.existsSync(itunesCoverPath)) {
            res.set('Cache-Control', cacheHeader);
            return res.sendFile(itunesCoverPath);
        }
        return sendDefaultCover(res, cacheableDefault);
    }

    // Normal flow: custom user cover > itunes cover > ID3 tag > default
    // If source=id3 is specified, bypass disk covers (user and itunes) to preview the raw embedded/default cover
    if (sourceOnly !== 'id3') {
        // 1. Check custom user cover
        if (fs.existsSync(userCoverPath)) {
            res.set('Cache-Control', cacheHeader);
            return res.sendFile(userCoverPath);
        }
        
        // 2. Check iTunes cover
        if (fs.existsSync(itunesCoverPath)) {
            res.set('Cache-Control', cacheHeader);
            return res.sendFile(itunesCoverPath);
        }
    }

    // 3. Look up filename from metadata
    const metadataData = getMetadataData();
    const songMeta = metadataData[id];
    if (!songMeta || !songMeta.filename) {
        return sendDefaultCover(res, cacheableDefault);
    }
    const safeFilename = path.basename(songMeta.filename);

    if (songMeta.ignoreID3Cover && sourceOnly !== 'id3') {
        return sendDefaultCover(res, cacheableDefault);
    }

    const filePath = path.resolve(SONGS_DIR, safeFilename);
    let fileStat = null;
    try {
        if (isPathWithin(filePath, SONGS_DIR)) {
            fileStat = fs.statSync(filePath);
        }
    } catch {}
    if (!fileStat) {
        return sendDefaultCover(res, cacheableDefault);
    }

    const cacheKey = `${id}:${fileStat.mtimeMs}`;
    const cachedCover = coverMemoryCache.get(cacheKey);
    if (cachedCover) {
        res.set('Cache-Control', cacheHeader);
        res.set('Content-Type', cachedCover.format);
        return res.send(cachedCover.data);
    }

    // 3. Try embedded cover from MP3 ID3 tags
    if (safeFilename.toLowerCase().endsWith('.mp3')) {
        try {
            const metadata = await mm.parseFile(filePath, { skipPostHeaders: true });
            if (metadata.common.picture && metadata.common.picture.length > 0) {
                const picture = metadata.common.picture[0];
                const format = picture.format || 'image/jpeg';
                setCoverMemoryCache(cacheKey, { format, data: picture.data });
                res.set('Cache-Control', cacheHeader);
                res.set('Content-Type', format);
                return res.send(picture.data);
            }
        } catch (err) {}
        return sendDefaultCover(res, cacheableDefault);
    } else if (safeFilename.toLowerCase().endsWith('.mp4')) {
        // Extract first frame using ffmpeg
        const tempName = `${id}_temp_${Date.now()}.jpg`;
        const command = ffmpeg(filePath)
            .screenshots({
                timestamps: [0],
                size: '320x240',
                folder: SONG_COVERS_DIR,
                filename: tempName
            });

        command.on('end', () => {
            const tempCover = path.join(SONG_COVERS_DIR, tempName);
            if (fs.existsSync(tempCover)) {
                fs.readFile(tempCover, (err, buf) => {
                    fs.unlink(tempCover, () => {});
                    if (err || !buf) return sendDefaultCover(res, cacheableDefault);
                    setCoverMemoryCache(cacheKey, { format: 'image/jpeg', data: buf });
                    res.set('Cache-Control', cacheHeader);
                    res.set('Content-Type', 'image/jpeg');
                    return res.send(buf);
                });
            } else {
                sendDefaultCover(res, cacheableDefault);
            }
        });
        command.on('error', () => {
            sendDefaultCover(res, cacheableDefault);
        });
        return;
    }

    sendDefaultCover(res, cacheableDefault);
});

// GET /api/settings/songs-folder
app.get('/api/settings/songs-folder', (req, res) => {
    res.json({
        songsDir: SONGS_DIR,
        defaultSongsDir: getDefaultSongsDir()
    });
});

// POST /api/settings/songs-folder - persists custom songs folder in SQLite database
app.post('/api/settings/songs-folder', (req, res) => {
    let { songsDir } = req.body;
    if (!songsDir || typeof songsDir !== 'string' || !songsDir.trim()) {
        return res.status(400).json({ error: 'Folder path is required' });
    }
    songsDir = path.resolve(songsDir.trim());
    if (!fs.existsSync(songsDir)) {
        try {
            fs.mkdirSync(songsDir, { recursive: true });
        } catch (err) {
            return res.status(400).json({ error: `Cannot access or create folder: ${err.message}` });
        }
    }
    try {
        db.prepare(`
            INSERT INTO app_settings (key, value)
            VALUES ('songs_dir', ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value
        `).run(songsDir);
        SONGS_DIR = songsDir;
        console.log('[SETTINGS] Updated songs_dir in SQLite database to:', SONGS_DIR);
        res.json({ success: true, songsDir: SONGS_DIR });
    } catch (err) {
        console.error('[SETTINGS] Failed to save songs_dir to DB:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/settings/export-folder
app.get('/api/settings/export-folder', (req, res) => {
    res.json({
        exportDir: EXPORT_DIR,
        defaultExportDir: getDefaultExportDir()
    });
});

// POST /api/settings/export-folder - persists custom export folder in SQLite database
app.post('/api/settings/export-folder', (req, res) => {
    let { exportDir } = req.body;
    if (!exportDir || typeof exportDir !== 'string' || !exportDir.trim()) {
        return res.status(400).json({ error: 'Folder path is required' });
    }
    exportDir = path.resolve(exportDir.trim());
    if (!fs.existsSync(exportDir)) {
        try {
            fs.mkdirSync(exportDir, { recursive: true });
        } catch (err) {
            return res.status(400).json({ error: `Cannot access or create folder: ${err.message}` });
        }
    }
    try {
        db.prepare(`
            INSERT INTO app_settings (key, value)
            VALUES ('export_dir', ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value
        `).run(exportDir);
        EXPORT_DIR = exportDir;
        console.log('[SETTINGS] Updated export_dir in SQLite database to:', EXPORT_DIR);
        res.json({ success: true, exportDir: EXPORT_DIR });
    } catch (err) {
        console.error('[SETTINGS] Failed to save export_dir to DB:', err);
        res.status(500).json({ error: err.message });
    }
});

// POST /api/export/save - saves rendered audio file directly to export directory
app.post('/api/export/save', express.json({ limit: '100mb' }), (req, res) => {
    const { filename, data } = req.body;
    if (!filename || !data) {
        return res.status(400).json({ error: 'Missing filename or audio data' });
    }
    try {
        if (!fs.existsSync(EXPORT_DIR)) fs.mkdirSync(EXPORT_DIR, { recursive: true });
        const safeName = (filename || 'export.mp3').replace(/[/\\?%*:|"<>]/g, '-');
        let targetPath = path.join(EXPORT_DIR, safeName);
        if (fs.existsSync(targetPath)) {
            const ext = path.extname(safeName);
            const base = path.basename(safeName, ext);
            let c = 1;
            while (fs.existsSync(targetPath)) {
                targetPath = path.join(EXPORT_DIR, `${base} (${c})${ext}`);
                c++;
            }
        }
        const buffer = Buffer.from(data, 'base64');
        fs.writeFileSync(targetPath, buffer);
        console.log('[EXPORT] Saved export to:', targetPath);
        res.json({ success: true, filePath: targetPath, filename: path.basename(targetPath), exportDir: EXPORT_DIR });
    } catch (err) {
        console.error('[EXPORT] Failed to save export file:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/exports - list exported audio tracks from EXPORT_DIR
app.get('/api/exports', (req, res) => {
    try {
        if (!fs.existsSync(EXPORT_DIR)) return res.json({ exports: [] });
        const files = fs.readdirSync(EXPORT_DIR);
        const list = files
            .filter(f => !f.startsWith('.') && /\.(mp3|wav|m4a|flac|ogg)$/i.test(f))
            .map(filename => {
                const fullPath = path.join(EXPORT_DIR, filename);
                try {
                    const stat = fs.statSync(fullPath);
                    return {
                        filename,
                        size: stat.size,
                        modifiedAt: Math.floor(stat.mtimeMs)
                    };
                } catch { return null; }
            })
            .filter(Boolean)
            .sort((a, b) => b.modifiedAt - a.modifiedAt);
        res.json({ exports: list });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// GET /api/exports/file/:filename - stream/download an exported audio file
app.get('/api/exports/file/:filename', (req, res) => {
    const filename = path.basename(req.params.filename);
    const filePath = path.join(EXPORT_DIR, filename);
    if (!isPathWithin(filePath, EXPORT_DIR) || !fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'Export file not found' });
    }
    res.download(filePath, filename);
});

// ── Artist Information Bank API ──────────────────────────────────────────────
// GET /api/artists?q=<search>
app.get('/api/artists', (req, res) => {
    try {
        const q = String(req.query.q || '').trim().toLowerCase();
        const rows = db.prepare(`
            SELECT a.id, a.name, a.has_image, a.image_updated_at, a.created_at,
                   COUNT(sa.song_id) AS song_count
            FROM artists a
            LEFT JOIN song_artists sa ON sa.artist_id = a.id
            GROUP BY a.id
            ORDER BY song_count DESC, a.has_image DESC, a.name COLLATE NOCASE ASC
        `).all();
        const filtered = q
            ? rows.filter((r) => r.name.toLowerCase().includes(q))
            : rows;
        res.json(filtered.map((r) => ({
            id: r.id,
            name: r.name,
            hasImage: Boolean(r.has_image),
            imageUpdatedAt: r.image_updated_at || 0,
            songCount: r.song_count || 0,
        })));
    } catch (e) {
        console.error('[Artists] list error:', e.message);
        res.status(500).json({ error: 'Failed to load artists' });
    }
});

// POST /api/artists { name }
app.post('/api/artists', (req, res) => {
    const clean = String(req.body?.name || '').trim().replace(/\s+/g, ' ');
    if (!clean) return res.status(400).json({ error: 'Artist name is required' });
    try {
        const row = upsertArtistInBank(clean);
        res.json({
            id: row.id,
            name: row.name,
            hasImage: Boolean(row.has_image),
            imageUpdatedAt: row.image_updated_at || 0,
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// POST /api/artists/:id/image
app.post('/api/artists/:id/image', artistUpload.single('image'), (req, res) => {
    const artistId = req.params.id;
    if (!UUID_RE.test(artistId || '')) return res.status(400).json({ error: 'Invalid artist ID' });
    if (!req.file) return res.status(400).json({ error: 'No image file uploaded' });
    if (!isValidImageFile(req.file.path)) {
        try { fs.unlinkSync(req.file.path); } catch {}
        return res.status(400).json({ error: 'Uploaded file is not a valid image' });
    }
    const now = Date.now();
    db.prepare('UPDATE artists SET has_image = 1, image_updated_at = ? WHERE id = ?').run(now, artistId);
    res.json({ success: true, id: artistId, hasImage: true, imageUpdatedAt: now });
});

// DELETE /api/artists/:id/image
app.delete('/api/artists/:id/image', (req, res) => {
    const artistId = req.params.id;
    if (!UUID_RE.test(artistId || '')) return res.status(400).json({ error: 'Invalid artist ID' });
    const imgPath = path.join(ARTIST_COVERS_DIR, `${artistId}.jpg`);
    if (fs.existsSync(imgPath)) {
        try { fs.unlinkSync(imgPath); } catch {}
    }
    const now = Date.now();
    db.prepare('UPDATE artists SET has_image = 0, image_updated_at = ? WHERE id = ?').run(now, artistId);
    res.json({ success: true, id: artistId, hasImage: false, imageUpdatedAt: now });
});

// GET /api/artist-image/:id
app.get('/api/artist-image/:id', (req, res) => {
    const artistId = String(req.params.id || '');
    if (!UUID_RE.test(artistId)) return res.status(400).send('Invalid artist ID');
    const imgPath = path.join(ARTIST_COVERS_DIR, `${artistId}.jpg`);
    if (!isPathWithin(imgPath, ARTIST_COVERS_DIR) || !fs.existsSync(imgPath)) {
        return res.status(404).send('Artist image not found');
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(imgPath);
});

// POST /api/save-settings - accepts `id` (UUID) instead of `filename`
app.post('/api/save-settings', (req, res) => {
    const { id, newTitle, newArtist, newArtists, clearCoverReverted } = req.body;
    if (!id) return res.status(400).send('Song id is required');

    const metadataData = getMetadataData();
    const prevTitleNorm = String(metadataData[id]?.title || '').trim().toLowerCase();
    const prevArtistNorm = String(metadataData[id]?.artist || '').trim().toLowerCase();
    metadataData[id] = metadataData[id] || {};

    let resolvedArtists = null;
    let effectiveArtistString = newArtist;

    if (Array.isArray(newArtists)) {
        resolvedArtists = syncSongArtistsInBank(id, newArtists);
        effectiveArtistString = resolvedArtists.length > 0
            ? resolvedArtists.map((a) => a.name).join(', ')
            : 'Unknown Artist';
    } else if (newArtist !== undefined) {
        const split = splitLegacyArtists(newArtist);
        resolvedArtists = syncSongArtistsInBank(id, split);
        effectiveArtistString = resolvedArtists.length > 0
            ? resolvedArtists.map((a) => a.name).join(', ')
            : (String(newArtist).trim() || 'Unknown Artist');
    }

    // Only update title/artist if they were actually sent
    if (newTitle !== undefined) metadataData[id].title = newTitle;
    if (effectiveArtistString !== undefined) metadataData[id].artist = effectiveArtistString;

    // Allow clearing the coverReverted flag so auto-fetch can run again
    if (clearCoverReverted) {
        delete metadataData[id].coverReverted;
    }

    saveMetadataData(metadataData);

    const nextTitleNorm = String(metadataData[id].title || '').trim().toLowerCase();
    const nextArtistNorm = String(metadataData[id].artist || '').trim().toLowerCase();
    if (nextTitleNorm !== prevTitleNorm || nextArtistNorm !== prevArtistNorm) {
        try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(id); } catch {}
    }

    const filename = metadataData[id].filename;
    if (filename && (newTitle !== undefined || effectiveArtistString !== undefined)) {
        const filePath = path.join(SONGS_DIR, filename);
        if (fs.existsSync(filePath)) {
            if (filename.toLowerCase().endsWith('.mp3')) {
                const tags = {};
                if (newTitle !== undefined) tags.title = newTitle;
                if (effectiveArtistString !== undefined) tags.artist = effectiveArtistString;
                NodeID3.update(tags, filePath);
            }
        }
    }

    res.json({ success: true, artist: metadataData[id].artist, artists: resolvedArtists });
});

// POST /api/upload-cover - body now sends `id` (UUID)
app.post('/api/upload-cover', upload.single('cover'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded');
    }
    if (!isValidImageFile(req.file.path)) {
        try { fs.unlinkSync(req.file.path); } catch(e) {}
        return res.status(400).json({ error: 'Security violation: uploaded file is not a valid image' });
    }
    const songId = req.body.id;
    const metadataData = getMetadataData();
    metadataData[songId] = metadataData[songId] || {};
    metadataData[songId].hasCustomCover = true;
    metadataData[songId].ignoreID3Cover = false;
    metadataData[songId].coverSource = 'user';
    saveMetadataData(metadataData);

    const nextTitleNorm = String(metadataData[id].title || '').trim().toLowerCase();
    const nextArtistNorm = String(metadataData[id].artist || '').trim().toLowerCase();
    if (nextTitleNorm !== prevTitleNorm || nextArtistNorm !== prevArtistNorm) {
        try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(id); } catch {}
    }

    // Burn cover art into the MP3's ID3 APIC tag so it's embedded in the file itself
    try {
        const filename = metadataData[songId]?.filename;
        if (filename && filename.toLowerCase().endsWith('.mp3')) {
            const filePath = path.join(SONGS_DIR, filename);
            const coverPath = path.join(SONG_COVERS_DIR, `${songId}.jpg`);
            if (fs.existsSync(filePath) && fs.existsSync(coverPath)) {
                const imgBuffer = fs.readFileSync(coverPath);
                NodeID3.update({
                    image: {
                        mime: 'image/jpeg',
                        type: { id: 3, name: 'front cover' },
                        description: 'Cover',
                        imageBuffer: imgBuffer
                    }
                }, filePath);
                console.log(`[cover] Burned cover into ID3 tags for: ${filename}`);
            }
        }
    } catch (tagErr) {
        console.warn('[cover] Could not burn cover into ID3 tags:', tagErr.message);
    }

    res.json({ success: true });
});


// DELETE /api/cover/:id - :id sanitized
app.delete('/api/cover/:id', (req, res) => {
    const id = String(req.params.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!id) return res.status(400).json({ error: 'Invalid song ID' });
    const userCoverPath = path.join(SONG_COVERS_DIR, `${id}.jpg`);
    if (fs.existsSync(userCoverPath)) {
        fs.unlinkSync(userCoverPath);
    }
    const metadataData = getMetadataData();
    const prevTitleNorm = String(metadataData[id]?.title || '').trim().toLowerCase();
    const prevArtistNorm = String(metadataData[id]?.artist || '').trim().toLowerCase();
    metadataData[id] = metadataData[id] || {};
    metadataData[id].hasCustomCover = false;
    metadataData[id].ignoreID3Cover = true;
    metadataData[id].coverSource = null;
    saveMetadataData(metadataData);

    const nextTitleNorm = String(metadataData[id].title || '').trim().toLowerCase();
    const nextArtistNorm = String(metadataData[id].artist || '').trim().toLowerCase();
    if (nextTitleNorm !== prevTitleNorm || nextArtistNorm !== prevArtistNorm) {
        try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(id); } catch {}
    }
    res.json({ success: true });
});

// DELETE /api/itunes-cover/:id - :id sanitized
app.delete('/api/itunes-cover/:id', (req, res) => {
    const id = String(req.params.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!id) return res.status(400).json({ error: 'Invalid song ID' });
    const metadataData = getMetadataData();
    
    const itunesCoverPath = path.join(SONG_COVERS_DIR, `${id}_itunes.jpg`);
    if (fs.existsSync(itunesCoverPath)) {
        fs.unlinkSync(itunesCoverPath);
    }

    // Permanently mark as reverted - auto-fetch will skip this song forever
    metadataData[id] = metadataData[id] || {};
    metadataData[id].coverSource = null;
    metadataData[id].coverReverted = true;
    saveMetadataData(metadataData);

    const nextTitleNorm = String(metadataData[id].title || '').trim().toLowerCase();
    const nextArtistNorm = String(metadataData[id].artist || '').trim().toLowerCase();
    if (nextTitleNorm !== prevTitleNorm || nextArtistNorm !== prevArtistNorm) {
        try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(id); } catch {}
    }

    res.json({ success: true });
});

// GET /api/song-normalization/:id - get persisted LUFS offset for a song
app.get('/api/song-normalization/:id', (req, res) => {
    const id = String(req.params.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!id) return res.status(400).json({ error: 'Valid song ID required' });
    const offset = getStoredLufsOffset(id);
    res.json({ id, lufsOffset: offset });
});

// GET /api/playlists
app.get('/api/playlists', (req, res) => {
    res.json(getPlaylistsData());
});

// POST /api/playlists
app.post('/api/playlists', (req, res) => {
    const { name } = req.body;
    const playlists = getPlaylistsData();

    const newPlaylist = {
        id: Date.now().toString(),
        name,
        songs: []
    };

    playlists.push(newPlaylist);
    savePlaylistsData(playlists);
    res.json(newPlaylist);
});

// PUT /api/playlists/reorder
app.put('/api/playlists/reorder', (req, res) => {
    const { order } = req.body;
    if (!Array.isArray(order)) return res.status(400).send('order array required');
    const playlists = getPlaylistsData();
    const byId = new Map(playlists.map(p => [p.id, p]));
    const reordered = order.map(id => byId.get(id)).filter(Boolean);
    playlists.forEach(p => { if (!order.includes(p.id)) reordered.push(p); });
    savePlaylistsData(reordered);
    res.json({ success: true, playlists: reordered });
});

// PUT /api/playlists/:id
app.put('/api/playlists/:id', (req, res) => {
    const id = req.params.id;
    const { name, songs } = req.body;
    const playlists = getPlaylistsData();

    const playlist = playlists.find(p => p.id === id);
    if (playlist) {
        if (name !== undefined) playlist.name = name;
        if (songs !== undefined) playlist.songs = songs;
        savePlaylistsData(playlists);
        res.json(playlist);
    } else {
        res.status(404).send('Playlist not found');
    }
});

// DELETE /api/playlists/:id
app.delete('/api/playlists/:id', (req, res) => {
    const id = req.params.id;
    let playlists = getPlaylistsData();
    playlists = playlists.filter(p => p.id !== id);
    savePlaylistsData(playlists);
    res.json({ success: true });
});

// POST /api/playlist-cover/:id
const playlistCoverStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (!fs.existsSync(PLAYLIST_COVERS_DIR)) {
            try { fs.mkdirSync(PLAYLIST_COVERS_DIR, { recursive: true }); } catch (e) {}
        }
        cb(null, PLAYLIST_COVERS_DIR);
    },
    filename: (req, file, cb) => {
        const safeId = String(req.params.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
        if (!safeId) return cb(new Error('Invalid playlist ID'));
        cb(null, `playlist_${safeId}.jpg`);
    }
});
const uploadPlaylistCover = multer({
    storage: playlistCoverStorage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (file.mimetype && file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Only image files are permitted'));
    }
});

app.post('/api/playlist-cover/:id', uploadPlaylistCover.single('cover'), (req, res) => {
    if (!req.file) return res.status(400).send('No file uploaded');
    if (!isValidImageFile(req.file.path)) {
        try { fs.unlinkSync(req.file.path); } catch(e) {}
        return res.status(400).json({ error: 'Security violation: uploaded file is not a valid image' });
    }
    const playlistId = String(req.params.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!playlistId) return res.status(400).send('playlistId required');
    const playlists = getPlaylistsData();
    const pl = playlists.find(p => p.id === playlistId);
    if (pl) { pl.hasCover = true; savePlaylistsData(playlists); }
    res.json({ success: true });
});

// GET /api/playlist-cover/:id
app.get('/api/playlist-cover/:id', (req, res) => {
    const safeId = String(req.params.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!safeId) return sendDefaultCover(res);
    const coverPath = path.join(PLAYLIST_COVERS_DIR, `playlist_${safeId}.jpg`);
    if (fs.existsSync(coverPath)) return res.sendFile(coverPath);
    sendDefaultCover(res);
});

// DELETE /api/playlist-cover/:id
app.delete('/api/playlist-cover/:id', (req, res) => {
    const safeId = String(req.params.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!safeId) return res.status(400).json({ error: 'Invalid playlist ID' });
    const coverPath = path.join(PLAYLIST_COVERS_DIR, `playlist_${safeId}.jpg`);
    if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
    const playlists = getPlaylistsData();
    const pl = playlists.find(p => p.id === safeId);
    if (pl) { pl.hasCover = false; savePlaylistsData(playlists); }
    res.json({ success: true });
});

// POST /api/rename-file - renames the actual file safely within SONGS_DIR
app.post('/api/rename-file', async (req, res) => {
    const { id } = req.body;
    if (!id || typeof id !== 'string' || !UUID_RE.test(id)) return res.status(400).json({ error: 'Valid song UUID required' });

    const metadataData = getMetadataData();
    const songMeta = metadataData[id];
    if (!songMeta || !songMeta.filename) return res.status(404).json({ error: 'Song not found' });

    const filename = path.basename(songMeta.filename);
    const filePath = path.resolve(SONGS_DIR, filename);
    if (!isPathWithin(filePath, SONGS_DIR) || !fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });

    const ext = path.extname(filename);
    let title = songMeta.title, artist = songMeta.artist;
    if (!title) {
        try {
            const meta = await mm.parseFile(filePath);
            title  = title  || meta.common.title  || path.basename(filename, ext);
            if (!artist) artist = meta.common.artist || '';
        } catch(e) {
            title = title || path.basename(filename, ext);
            if (!artist) artist = '';
        }
    } else if (artist === undefined || artist === null) {
        artist = '';
    }

    const sanitize = s => {
        const clean = path.basename((s || '').replace(/[\/\\?%*:|"><]/g, '-').trim());
        return clean.replace(/^\.+/, '');
    };
    const knownArtist = artist && artist.trim() && artist.trim().toLowerCase() !== 'unknown artist';
    const cleanTitle = sanitize(title) || 'track';
    const cleanArtist = sanitize(artist);
    const newBase = (knownArtist && cleanArtist)
        ? `${cleanArtist} - ${cleanTitle}${ext}`
        : `${cleanTitle}${ext}`;
    if (newBase === filename) return res.json({ success: true, newFilename: filename, unchanged: true });

    let newFilename = newBase;
    let counter = 1;
    while (fs.existsSync(path.join(SONGS_DIR, newFilename))) {
        const base = (knownArtist && cleanArtist) ? `${cleanArtist} - ${cleanTitle}` : cleanTitle;
        newFilename = `${base} (${counter++})${ext}`;
    }

    const destPath = path.resolve(SONGS_DIR, newFilename);
    if (!isPathWithin(destPath, SONGS_DIR)) {
        return res.status(400).json({ error: 'Invalid destination path' });
    }

    fs.renameSync(filePath, destPath);

    // Cover image stays named by UUID - no rename needed!
    // Just update the filename field in metadata
    metadataData[id].filename = newFilename;
    saveMetadataData(metadataData);

    const nextTitleNorm = String(metadataData[id].title || '').trim().toLowerCase();
    const nextArtistNorm = String(metadataData[id].artist || '').trim().toLowerCase();
    if (nextTitleNorm !== prevTitleNorm || nextArtistNorm !== prevArtistNorm) {
        try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(id); } catch {}
    }

    // Playlists store UUIDs now - no update needed!

    // History entries use UUID - no update needed!

    res.json({ success: true, newFilename, oldFilename: filename });
});

// GET /api/history
app.get('/api/history', (req, res) => {
    const rows = db.prepare(`
        SELECT h.*, 
               COALESCE(m.title, h.title) as current_title, 
               COALESCE(m.artist, h.artist) as current_artist,
               COALESCE(m.filename, h.filename) as current_filename
        FROM history h
        LEFT JOIN metadata m ON h.song_id = m.song_id
        WHERE COALESCE(h.skipped, 0) = 0
        ORDER BY h.played_at DESC 
        LIMIT 50
    `).all();
    res.json(rows.map(r => ({
        id: r.song_id,
        filename: r.current_filename,
        title: r.current_title,
        artist: r.current_artist,
        album: r.album || '',
        genre: r.genre || '',
        duration: r.duration,
        durationListened: r.duration_listened ?? null,
        skipped: Boolean(r.skipped),
        playedAt: r.played_at,
        hour: r.hour,
        dayOfWeek: r.day_of_week,
        weekNum: r.week_num,
        month: r.month,
        year: r.year
    })));
});

// GET /api/recap - full local playback rows for Year Recap aggregation (up to all 5000 stored rows)
app.get('/api/recap', (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT h.*,
                   COALESCE(m.title, h.title) as current_title,
                   COALESCE(m.artist, h.artist) as current_artist,
                   COALESCE(m.filename, h.filename) as current_filename
            FROM history h
            LEFT JOIN metadata m ON h.song_id = m.song_id
            ORDER BY h.played_at ASC
        `).all();
        res.json({
            plays: rows.map(r => ({
                songId: r.song_id,
                filename: r.current_filename,
                title: r.current_title,
                artist: r.current_artist,
                album: r.album || '',
                genre: r.genre || '',
                duration: r.duration || 0,
                durationListened: r.duration_listened ?? null,
                skipped: Boolean(r.skipped),
                playedAt: r.played_at,
                hour: r.hour,
                dayOfWeek: r.day_of_week,
                weekNum: r.week_num,
                month: r.month,
                year: r.year,
            })),
        });
    } catch (e) {
        console.error('[Recap] history read error:', e.message);
        res.status(500).json({ error: 'Failed to load recap history' });
    }
});

// POST /api/history - append one entry
app.post('/api/history', (req, res) => {
    const entry = req.body;
    if (!entry || !entry.id) return res.status(400).json({ error: 'entry with id required' });
    
    const insertHist = db.prepare('INSERT INTO history (song_id, filename, title, artist, album, genre, duration, duration_listened, skipped, played_at, hour, day_of_week, week_num, month, year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    
    db.transaction(() => {
        insertHist.run(
            entry.id,
            entry.filename || null,
            entry.title || null,
            entry.artist || null,
            entry.album || null,
            entry.genre || null,
            entry.duration || 0,
            entry.durationListened !== undefined && entry.durationListened !== null ? Number(entry.durationListened) : null,
            entry.skipped ? 1 : 0,
            entry.playedAt,
            entry.hour,
            entry.dayOfWeek,
            entry.weekNum,
            entry.month,
            entry.year
        );
    })();
    
    // limit history to 5000
    db.prepare(`
        DELETE FROM history 
        WHERE id NOT IN (
            SELECT id FROM history ORDER BY played_at DESC LIMIT 5000
        )
    `).run();
    
    res.json({ success: true });
});

// Gamified Duolingo-style Streak, XP & Freeze Engine (100% local SQLite)
const STREAK_MILESTONES = [
    { days: 1, title: 'First Spark', desc: 'Started a listening streak', xp: 25 },
    { days: 3, title: '3-Day Pulse', desc: '3 consecutive days spinning tracks', xp: 50 },
    { days: 7, title: 'Week Flame', desc: '7 days strong — earns +1 Streak Freeze', xp: 100 },
    { days: 14, title: 'Fortnight Groove', desc: 'Two unbroken weeks of music', xp: 200 },
    { days: 30, title: 'Obsidian Fire', desc: '30 straight days of listening', xp: 400 },
    { days: 60, title: 'Double Moon', desc: '60-day listening ritual', xp: 750 },
    { days: 100, title: 'Century Club', desc: '100 consecutive days on Baladio', xp: 1200 },
    { days: 180, title: 'Half-Year Aura', desc: '180 days without dropping the beat', xp: 2000 },
    { days: 365, title: 'Immortal Vinyl', desc: 'A full 365-day listening streak', xp: 5000 }
];

const XP_RANKS = [
    { level: 1, minXp: 0, title: 'Crate Rookie' },
    { level: 2, minXp: 250, title: 'Loop Seeker' },
    { level: 3, minXp: 750, title: 'Midnight Regular' },
    { level: 4, minXp: 1500, title: 'Wax Collector' },
    { level: 5, minXp: 3000, title: 'Vinyl Devotee' },
    { level: 6, minXp: 6000, title: 'Sonic Architect' },
    { level: 7, minXp: 12000, title: 'Resonance Master' },
    { level: 8, minXp: 25000, title: 'Audiophile Legend' }
];

function toLocalDateKey(d) {
    const dt = d instanceof Date ? d : new Date(d);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function shiftLocalDate(baseDate, deltaDays) {
    return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + deltaDays, 0, 0, 0, 0);
}

function loadStreakProfile(dbConn) {
    const defaults = {
        dailyGoalTracks: 3,
        freezesAvailable: 1,
        maxFreezes: 2,
        frozenDays: [],
        longestStreak: 0,
        lastFreezeAwardTier: 0,
        lastFreezeSavedDate: null
    };
    try {
        const row = dbConn.prepare("SELECT value FROM app_settings WHERE key = 'streak_profile'").get();
        if (!row || !row.value) return defaults;
        const parsed = JSON.parse(row.value);
        const goal = [1, 3, 5, 10].includes(Number(parsed.dailyGoalTracks)) ? Number(parsed.dailyGoalTracks) : 3;
        return {
            dailyGoalTracks: goal,
            freezesAvailable: Math.max(0, Math.min(2, Number.isFinite(Number(parsed.freezesAvailable)) ? Number(parsed.freezesAvailable) : 1)),
            maxFreezes: 2,
            frozenDays: Array.isArray(parsed.frozenDays) ? parsed.frozenDays.filter(Boolean).slice(-400) : [],
            longestStreak: Math.max(0, Number(parsed.longestStreak) || 0),
            lastFreezeAwardTier: Math.max(0, Number(parsed.lastFreezeAwardTier) || 0),
            lastFreezeSavedDate: parsed.lastFreezeSavedDate || null
        };
    } catch {
        return defaults;
    }
}

function saveStreakProfile(dbConn, profile) {
    dbConn.prepare('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)').run(
        'streak_profile',
        JSON.stringify(profile)
    );
}

function computeGamifiedStreakState(dbConn) {
    const profile = loadStreakProfile(dbConn);
    const beforeSnap = JSON.stringify(profile);

    const rows = dbConn.prepare('SELECT played_at FROM history WHERE COALESCE(skipped, 0) = 0 ORDER BY played_at ASC').all();
    const dayPlayCounts = new Map();
    for (const r of rows) {
        if (!r.played_at) continue;
        const key = toLocalDateKey(r.played_at);
        dayPlayCounts.set(key, (dayPlayCounts.get(key) || 0) + 1);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = toLocalDateKey(today);
    const yesterdayDate = shiftLocalDate(today, -1);
    const yesterdayKey = toLocalDateKey(yesterdayDate);
    const twoDaysAgoKey = toLocalDateKey(shiftLocalDate(today, -2));

    const frozenSet = new Set(profile.frozenDays);

    // Auto-apply a Streak Freeze if user missed yesterday but had an active streak 2 days ago
    if (
        (dayPlayCounts.get(yesterdayKey) || 0) === 0 &&
        !frozenSet.has(yesterdayKey) &&
        ((dayPlayCounts.get(twoDaysAgoKey) || 0) > 0 || frozenSet.has(twoDaysAgoKey)) &&
        profile.freezesAvailable > 0
    ) {
        frozenSet.add(yesterdayKey);
        profile.freezesAvailable = Math.max(0, profile.freezesAvailable - 1);
        profile.lastFreezeSavedDate = yesterdayKey;
    }

    // Count unbroken past days ending yesterday (frozen days bridge without incrementing streak count)
    let pastStreak = 0;
    for (let offset = -1; offset >= -3650; offset--) {
        const key = toLocalDateKey(shiftLocalDate(today, offset));
        const c = dayPlayCounts.get(key) || 0;
        if (c > 0) {
            pastStreak++;
        } else if (frozenSet.has(key)) {
            continue;
        } else {
            break;
        }
    }

    const todayCount = dayPlayCounts.get(todayKey) || 0;
    const currentStreak = todayCount > 0 ? pastStreak + 1 : pastStreak;

    // Historical max streak across all recorded days + frozen bridges
    let historicalMax = currentStreak;
    const sortedKeys = Array.from(dayPlayCounts.keys()).sort();
    if (sortedKeys.length > 0) {
        let run = 0;
        let prevDate = null;
        for (const k of sortedKeys) {
            const [yy, mm, dd] = k.split('-').map(Number);
            const cur = new Date(yy, mm - 1, dd, 0, 0, 0, 0);
            if (!prevDate) {
                run = 1;
            } else {
                const diffDays = Math.round((cur.getTime() - prevDate.getTime()) / 86400000);
                if (diffDays === 1) {
                    run++;
                } else if (diffDays === 2 && frozenSet.has(toLocalDateKey(shiftLocalDate(prevDate, 1)))) {
                    run++;
                } else {
                    run = 1;
                }
            }
            if (run > historicalMax) historicalMax = run;
            prevDate = cur;
        }
    }

    profile.longestStreak = Math.max(profile.longestStreak || 0, historicalMax, currentStreak);
    profile.frozenDays = Array.from(frozenSet).sort().slice(-400);

    // Earn +1 Streak Freeze (up to maxFreezes) on each new 7-day multiple in currentStreak
    const currentTier = Math.floor(currentStreak / 7);
    if (currentStreak === 0) {
        profile.lastFreezeAwardTier = 0;
    } else if (currentTier > (profile.lastFreezeAwardTier || 0)) {
        const gained = currentTier - (profile.lastFreezeAwardTier || 0);
        profile.freezesAvailable = Math.min(profile.maxFreezes, profile.freezesAvailable + gained);
        profile.lastFreezeAwardTier = currentTier;
    }

    if (JSON.stringify(profile) !== beforeSnap) {
        saveStreakProfile(dbConn, profile);
    }

    const dailyGoal = profile.dailyGoalTracks;
    const dailyGoalComplete = todayCount >= dailyGoal;
    const protectedYesterday = frozenSet.has(yesterdayKey);

    let status = 'cold';
    if (todayCount > 0) {
        status = dailyGoalComplete ? 'blazing' : 'sparked';
    } else if (pastStreak > 0) {
        status = protectedYesterday ? 'frozen_at_risk' : 'at_risk';
    }

    // Build Last 7 Days calendar strip
    const weekdayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
    const weekDays = [];
    for (let offset = -6; offset <= 0; offset++) {
        const dt = shiftLocalDate(today, offset);
        const key = toLocalDateKey(dt);
        const plays = dayPlayCounts.get(key) || 0;
        const isFrozen = plays === 0 && frozenSet.has(key);
        const isToday = offset === 0;
        let dayStatus = 'missed';
        if (plays >= dailyGoal) dayStatus = 'blazing';
        else if (plays > 0) dayStatus = 'lit';
        else if (isFrozen) dayStatus = 'frozen';
        else if (isToday) dayStatus = 'pending';

        weekDays.push({
            date: key,
            label: weekdayFmt.format(dt),
            shortLabel: weekdayFmt.format(dt).slice(0, 2),
            dayNum: dt.getDate(),
            isToday,
            plays,
            status: dayStatus
        });
    }

    // Build Duolingo-style 7-spot rolling week timeline (slides left after Day 7 completes)
    const todaySlotIndex = todayCount > 0
        ? (currentStreak > 0 ? (currentStreak - 1) % 7 : 0)
        : (pastStreak % 7);
    const timelineDays = [];
    for (let slot = 0; slot < 7; slot++) {
        const offset = slot - todaySlotIndex;
        const dt = shiftLocalDate(today, offset);
        const key = toLocalDateKey(dt);
        const plays = offset <= 0 ? (dayPlayCounts.get(key) || 0) : 0;
        const isFrozen = offset < 0 && plays === 0 && frozenSet.has(key);
        const isToday = offset === 0;
        const isFuture = offset > 0;
        let slotStatus = 'upcoming';
        if (!isFuture) {
            if (plays > 0) slotStatus = 'lit';
            else if (isFrozen) slotStatus = 'frozen';
            else if (isToday) slotStatus = 'pending';
            else slotStatus = 'missed';
        }
        timelineDays.push({
            slot,
            offset,
            date: key,
            shortLabel: weekdayFmt.format(dt).slice(0, 2),
            dayNum: dt.getDate(),
            isToday,
            isFuture,
            isWeekEnd: slot === 6,
            plays,
            status: slotStatus
        });
    }

    const EVOLUTION_DAYS = [1, 3, 7, 14, 25, 45, 75, 115, 175, 250, 365];
    const getFlameTierForDays = (d) => {
        if (!d || d <= 0) return 0;
        let tier = 0;
        for (let i = 0; i < EVOLUTION_DAYS.length; i++) {
            if (d >= EVOLUTION_DAYS[i]) tier = i + 1;
        }
        if (d > 365) {
            tier = EVOLUTION_DAYS.length + Math.floor((d - 365) / 100);
        }
        return tier;
    };

    const dayInWeek = todayCount > 0
        ? (currentStreak > 0 ? ((currentStreak - 1) % 7) + 1 : 0)
        : (pastStreak % 7);
    const daysRemainingInWeek = 7 - dayInWeek;

    const flameStage = Math.max(1, getFlameTierForDays(currentStreak));
    const bestFlameStage = Math.max(1, getFlameTierForDays(profile.longestStreak));
    const willEvolveTomorrow = currentStreak > 0 && todayCount > 0 && getFlameTierForDays(currentStreak + 1) > getFlameTierForDays(currentStreak);
    const evolvesTodayPending = todayCount === 0 && pastStreak > 0 && getFlameTierForDays(pastStreak + 1) > getFlameTierForDays(pastStreak);
    const evolvedToday = currentStreak > 1 && todayCount > 0 && getFlameTierForDays(currentStreak) > getFlameTierForDays(currentStreak - 1);

    // Optional local timing insight for Streak Calendar ("extended earlier/later than usual")
    let timingInsight = null;
    if (todayCount > 0 && rows.length >= 5) {
        const firstHourByDay = new Map();
        for (const r of rows) {
            if (!r.played_at) continue;
            const dKey = toLocalDateKey(r.played_at);
            if (!firstHourByDay.has(dKey)) {
                const dt = new Date(r.played_at);
                firstHourByDay.set(dKey, dt.getHours() + dt.getMinutes() / 60);
            }
        }
        const todayStartHour = firstHourByDay.get(todayKey);
        const pastHours = [];
        for (const [k, hr] of firstHourByDay.entries()) {
            if (k !== todayKey) pastHours.push(hr);
        }
        if (todayStartHour !== undefined && pastHours.length >= 3) {
            const avgHour = pastHours.reduce((a, b) => a + b, 0) / pastHours.length;
            const diffHours = Math.round(avgHour - todayStartHour);
            if (Math.abs(diffHours) >= 1) {
                timingInsight = diffHours > 0
                    ? `Today you extended your streak ${diffHours} hour${diffHours === 1 ? '' : 's'} earlier than average!`
                    : `Today you kept your flame alive ${Math.abs(diffHours)} hour${Math.abs(diffHours) === 1 ? '' : 's'} later than usual.`;
            }
        }
    }

    // Compute XP & Rank Tier
    const totalQualifiedPlays = rows.length;
    let questDays = 0;
    for (const c of dayPlayCounts.values()) {
        if (c >= dailyGoal) questDays++;
    }
    const milestones = STREAK_MILESTONES.map((m) => ({
        ...m,
        unlocked: profile.longestStreak >= m.days
    }));
    const milestoneXp = milestones.reduce((sum, m) => sum + (m.unlocked ? m.xp : 0), 0);
    const totalXp = totalQualifiedPlays * 10 + questDays * 20 + milestoneXp;

    let rankIdx = 0;
    for (let i = 0; i < XP_RANKS.length; i++) {
        if (totalXp >= XP_RANKS[i].minXp) rankIdx = i;
    }
    const currentRank = XP_RANKS[rankIdx];
    const nextRank = XP_RANKS[rankIdx + 1] || null;
    const rankProgress = nextRank
        ? Math.max(0, Math.min(1, (totalXp - currentRank.minXp) / Math.max(1, nextRank.minXp - currentRank.minXp)))
        : 1;

    const nextMilestone = milestones.find((m) => !m.unlocked) || null;
    const daysToNextFreeze = currentStreak > 0 ? 7 - (currentStreak % 7) : 7;

    return {
        currentStreak,
        longestStreak: profile.longestStreak,
        todayCount,
        todayDate: todayKey,
        dailyGoalTracks: dailyGoal,
        dailyGoalComplete,
        dailyGoalProgress: Math.min(1, todayCount / Math.max(1, dailyGoal)),
        status,
        protectedYesterday,
        lastFreezeSavedDate: profile.lastFreezeSavedDate,
        freezesAvailable: profile.freezesAvailable,
        maxFreezes: profile.maxFreezes,
        daysToNextFreeze,
        dayInWeek,
        daysRemainingInWeek,
        flameStage,
        bestFlameStage,
        willEvolveTomorrow,
        evolvesTodayPending,
        evolvedToday,
        todaySlotIndex,
        timingInsight,
        xp: totalXp,
        questDays,
        rank: {
            level: currentRank.level,
            title: currentRank.title,
            minXp: currentRank.minXp,
            nextTitle: nextRank ? nextRank.title : null,
            nextMinXp: nextRank ? nextRank.minXp : null,
            progress: rankProgress
        },
        weekDays,
        timelineDays,
        playedDates: sortedKeys,
        frozenDays: profile.frozenDays,
        milestones,
        nextMilestone
    };
}

// DELETE /api/analytics/reset - clear all history
app.delete('/api/analytics/reset', (req, res) => {
    const prev = loadStreakProfile(db);
    db.prepare('DELETE FROM history').run();
    saveStreakProfile(db, {
        dailyGoalTracks: prev.dailyGoalTracks,
        freezesAvailable: 1,
        maxFreezes: 2,
        frozenDays: [],
        longestStreak: 0,
        lastFreezeAwardTier: 0,
        lastFreezeSavedDate: null
    });
    res.json({ success: true });
});

// GET /api/streak - fetch detailed gamified streak state
app.get('/api/streak', (req, res) => {
    res.json(computeGamifiedStreakState(db));
});

// PUT /api/streak/settings - update daily goal target (1, 3, 5, or 10 tracks/day)
app.put('/api/streak/settings', (req, res) => {
    const goal = Number(req.body?.dailyGoalTracks);
    if (![1, 3, 5, 10].includes(goal)) {
        return res.status(400).json({ error: 'dailyGoalTracks must be 1, 3, 5, or 10' });
    }
    const profile = loadStreakProfile(db);
    profile.dailyGoalTracks = goal;
    saveStreakProfile(db, profile);
    res.json(computeGamifiedStreakState(db));
});

// GET /api/analytics - fetch pre-computed stats
app.get('/api/analytics', (req, res) => {
    // Top Song
    const topSong = db.prepare(`
        SELECT song_id, COUNT(*) as play_count 
        FROM history 
        WHERE COALESCE(skipped, 0) = 0
        GROUP BY song_id 
        ORDER BY play_count DESC 
        LIMIT 1
    `).get();

    // Top Artist
    const topArtist = db.prepare(`
        SELECT m.artist, COUNT(*) as play_count 
        FROM history h
        JOIN metadata m ON h.song_id = m.song_id
        WHERE COALESCE(h.skipped, 0) = 0 AND m.artist IS NOT NULL AND m.artist != '' AND m.artist != 'Unknown Artist'
        GROUP BY m.artist 
        ORDER BY play_count DESC 
        LIMIT 1
    `).get();

    // Top Playlist
    const topPl = db.prepare(`
        SELECT ps.playlist_id, COUNT(h.id) as pl_plays 
        FROM playlist_songs ps 
        JOIN history h ON ps.song_id = h.song_id 
        WHERE COALESCE(h.skipped, 0) = 0
        GROUP BY ps.playlist_id 
        ORDER BY pl_plays DESC 
        LIMIT 1
    `).get();

    const todayStart = new Date(); todayStart.setHours(0,0,0,0);
    const todayCount = db.prepare('SELECT count(*) as c FROM history WHERE COALESCE(skipped, 0) = 0 AND played_at >= ?').get(todayStart.getTime()).c;
    
    // Unique Artists
    const uniqueArtists = db.prepare(`
        SELECT COUNT(DISTINCT m.artist) as c 
        FROM history h
        JOIN metadata m ON h.song_id = m.song_id
        WHERE COALESCE(h.skipped, 0) = 0 AND m.artist IS NOT NULL AND m.artist != '' AND m.artist != 'Unknown Artist'
    `).get().c;
    const totalPlays = db.prepare('SELECT count(*) as c FROM history WHERE COALESCE(skipped, 0) = 0').get().c;
    
    const streakData = computeGamifiedStreakState(db);

    res.json({
        topSongId: topSong ? topSong.song_id : null,
        topSongPlays: topSong ? topSong.play_count : 0,
        topArtist: topArtist ? topArtist.artist : null,
        topArtistPlays: topArtist ? topArtist.play_count : 0,
        topPlaylistId: topPl ? topPl.playlist_id : null,
        topPlaylistPlays: topPl ? topPl.pl_plays : 0,
        todayCount: streakData.todayCount,
        uniqueArtists,
        streak: streakData.currentStreak,
        totalPlays,
        streakData
    });
});

// --- Lyrics & Notifications API ---
const https = require('https');

function httpsGet(url, timeoutMs = 10000) {
    return new Promise((resolve, reject) => {
        const req = https.get(url, { 
            headers: { 'User-Agent': 'Baladio/3.0.0 (https://github.com/rxdwan/baladio)' },
            timeout: timeoutMs
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve(JSON.parse(data)));
        });

        req.on('timeout', () => {
            req.destroy();
            reject(new Error(`Request timed out after ${timeoutMs}ms`));
        });

        req.on('error', reject);
    });
}

// Download binary data (for cover images)
function httpsGetBinary(url, timeoutMs = 15000) {
    return new Promise((resolve, reject) => {
        const req = https.get(url, {
            headers: { 'User-Agent': 'Baladio/3.0.0 (https://github.com/rxdwan/baladio)' },
            timeout: timeoutMs
        }, (res) => {
            // Follow redirects
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                return httpsGetBinary(res.headers.location, timeoutMs).then(resolve).catch(reject);
            }
            if (res.statusCode !== 200) {
                return reject(new Error(`HTTP ${res.statusCode}`));
            }
            const chunks = [];
            res.on('data', chunk => chunks.push(chunk));
            res.on('end', () => resolve(Buffer.concat(chunks)));
        });
        req.on('timeout', () => { req.destroy(); reject(new Error('Timed out')); });
        req.on('error', reject);
    });
}

// POST /api/fetch-cover - fetch cover from iTunes for songs missing one
// Body: { songs: [{ id, title, artist }] }
// Skips any song that already has a custom cover on disk.
// Returns: { fetched: number, results: [{id, success}] }
app.post('/api/fetch-cover', async (req, res) => {
    const { songs } = req.body;
    if (!Array.isArray(songs) || songs.length === 0) {
        return res.status(400).json({ error: 'songs array required' });
    }

    const results = [];
    let fetched = 0;

    const metadataData = getMetadataData();

    for (const { id, title, artist, forceOnline } of songs) {
        const itunesCoverPath = path.join(SONG_COVERS_DIR, `${id}_itunes.jpg`);

        // Never re-fetch for songs the user explicitly reverted
        const songMeta = metadataData[id] || {};
        if (songMeta.coverReverted && !forceOnline) {
            results.push({ id, success: false, reason: 'user_reverted' });
            continue;
        }

        // If we already have an iTunes cover, no need to refetch unless forced
        if (fs.existsSync(itunesCoverPath) && !forceOnline) {
            results.push({ id, success: false, reason: 'already_has_itunes_cover' });
            continue;
        }

        try {
            const cleanTitle = (title || '').replace(/\s*\([^)]*\)/g, '').trim();
            const query = encodeURIComponent(`${artist} ${cleanTitle}`);
            const searchUrl = `https://itunes.apple.com/search?term=${query}&media=music&entity=song&limit=5`;
            const data = await httpsGet(searchUrl, 10000);

            if (!data || !data.results || data.results.length === 0) {
                results.push({ id, success: false, reason: 'no_results' });
                continue;
            }

            // Pick best match - prioritise results where artist name matches
            const artistLower = (artist || '').toLowerCase();
            let pick = data.results.find(r =>
                r.artistName && r.artistName.toLowerCase().includes(artistLower)
            ) || data.results[0];

            // Get highest-res artwork: replace 100x100 with 600x600
            const artUrl = (pick.artworkUrl100 || '').replace('100x100bb', '600x600bb');
            if (!artUrl) {
                results.push({ id, success: false, reason: 'no_artwork' });
                continue;
            }

            const imgBuffer = await httpsGetBinary(artUrl, 15000);
            fs.writeFileSync(itunesCoverPath, imgBuffer);

            // Mark as having a fetched cover in metadata
            const metadataData = getMetadataData();
            metadataData[id] = metadataData[id] || {};
            metadataData[id].coverSource = 'itunes';
            saveMetadataData(metadataData);

    const nextTitleNorm = String(metadataData[id].title || '').trim().toLowerCase();
    const nextArtistNorm = String(metadataData[id].artist || '').trim().toLowerCase();
    if (nextTitleNorm !== prevTitleNorm || nextArtistNorm !== prevArtistNorm) {
        try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(id); } catch {}
    }

            results.push({ id, success: true });
            fetched++;
        } catch (e) {
            console.error(`[cover-fetch] Failed for ${id} (${title}):`, e.message);
            results.push({ id, success: false, reason: 'error' });
        }
    }

    res.json({ fetched, results });
});

app.post('/api/lyrics/upload/:songId', express.json(), (req, res) => {
    const songId = req.params.songId;
    const { content } = req.body;
    if (!content) return res.status(400).json({ success: false, error: 'No content provided' });

    try {
        db.prepare(`
            INSERT INTO lyrics_cache (song_id, synced, content, source, fetched_at)
            VALUES (?, 1, ?, 'local_upload', ?)
            ON CONFLICT(song_id) DO UPDATE SET synced=1, content=excluded.content, source='local_upload', fetched_at=excluded.fetched_at
        `).run(songId, content, Date.now());
        try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(songId); } catch {}
        res.json({ success: true });
    } catch (e) {
        console.error('Lyrics upload failed:', e);
        res.status(500).json({ success: false, error: e.message });
    }
});

function isNullishLyricsLabel(val) {
    if (typeof val !== 'string') return true;
    const trimmed = val.trim();
    if (!trimmed) return true;
    return /^(?:\(?\s*(?:null|nil|none|undefined|n\/a|na|unknown|unknown\s+(?:artist|title|album)|-+)\s*\)?)$/i.test(trimmed);
}

function hasValidLyricsContent(text) {
    if (typeof text !== 'string') return false;
    // Strip LRC timestamps & metadata tags like [00:12.34], [ti:...]
    const cleaned = text
        .replace(/\[[^\]]*\]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    if (!cleaned || isNullishLyricsLabel(cleaned)) return false;
    if (/^(?:\(?\s*instrumental\s*\)?)$/i.test(cleaned)) return false;
    return cleaned.length >= 8;
}

function isValidLrclibCandidate(r) {
    if (!r || typeof r !== 'object' || !r.id) return false;
    if (r.instrumental) return false;
    if (isNullishLyricsLabel(r.trackName) || isNullishLyricsLabel(r.artistName)) return false;
    return hasValidLyricsContent(r.syncedLyrics) || hasValidLyricsContent(r.plainLyrics);
}

app.get('/api/lyrics/:songId', async (req, res) => {
    const songId = req.params.songId;
    const meta = db.prepare('SELECT title, artist FROM metadata WHERE song_id = ?').get(songId);
    if (!meta) return res.status(404).json({ status: 'not_found' });

    // 2. Cache (from a previous LRCLIB fetch or user confirmation or manual upload)
    const cached = db.prepare('SELECT * FROM lyrics_cache WHERE song_id = ?').get(songId);
    if (cached && hasValidLyricsContent(cached.content)) {
        return res.json({ status: 'found', synced: !!cached.synced, content: cached.content });
    }

    // 2b. Negative lookup cache: skip re-fetching LRCLIB unless title or artist changed
    const curTitleNorm = String(meta.title || '').trim().toLowerCase();
    const curArtistNorm = String(meta.artist || '').trim().toLowerCase();
    const cachedNotFound = db.prepare('SELECT title_norm, artist_norm FROM lyrics_not_found WHERE song_id = ?').get(songId);
    if (cachedNotFound && cachedNotFound.title_norm === curTitleNorm && cachedNotFound.artist_norm === curArtistNorm) {
        return res.json({ status: 'not_found', cached: true });
    }

    // 3. LRCLIB Exact Match
    try {
        const rawTitle = (meta.title || '').trim();
        const strippedTitle = rawTitle.replace(/\s*\([^)]*\)/g, '').trim();
        const cleanTitle = !isNullishLyricsLabel(strippedTitle) ? strippedTitle : (!isNullishLyricsLabel(rawTitle) ? rawTitle : '');
        const cleanArtist = !isNullishLyricsLabel(meta.artist) ? meta.artist.trim() : '';

        if (!cleanTitle) {
            db.prepare(`
                INSERT INTO lyrics_not_found (song_id, title_norm, artist_norm, checked_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(song_id) DO UPDATE SET title_norm=excluded.title_norm, artist_norm=excluded.artist_norm, checked_at=excluded.checked_at
            `).run(songId, curTitleNorm, curArtistNorm, Date.now());
            return res.json({ status: 'not_found' });
        }

        if (cleanArtist) {
            const titleEnc = encodeURIComponent(cleanTitle);
            const artistEnc = encodeURIComponent(cleanArtist);
            const exactUrl = `https://lrclib.net/api/get?artist_name=${artistEnc}&track_name=${titleEnc}`;

            try {
                const exactRes = await httpsGet(exactUrl);
                if (exactRes && !exactRes.instrumental) {
                    const isSynced = hasValidLyricsContent(exactRes.syncedLyrics);
                    const content = isSynced ? exactRes.syncedLyrics : (hasValidLyricsContent(exactRes.plainLyrics) ? exactRes.plainLyrics : null);
                    if (content) {
                        db.prepare('INSERT INTO lyrics_cache (song_id, synced, content, source, fetched_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(song_id) DO UPDATE SET synced=excluded.synced, content=excluded.content, source=excluded.source, fetched_at=excluded.fetched_at')
                            .run(songId, isSynced ? 1 : 0, content, 'lrclib_exact', Date.now());
                        try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(songId); } catch {}
                        return res.json({ status: 'found', synced: isSynced, content });
                    }
                }
            } catch (e) {
                // Ignore errors from exact match, proceed to search
            }
        }

        // 4. LRCLIB Fuzzy Search
        const searchQuery = cleanArtist ? `${cleanArtist} ${cleanTitle}` : cleanTitle;
        const searchUrl = `https://lrclib.net/api/search?q=${encodeURIComponent(searchQuery)}`;
        const searchRes = await httpsGet(searchUrl);

        if (Array.isArray(searchRes) && searchRes.length > 0) {
            const candidates = searchRes.filter(isValidLrclibCandidate).slice(0, 5);
            if (candidates.length > 0) {
                try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(songId); } catch {}
                const existingFuzzy = db.prepare("SELECT id, payload FROM notifications WHERE type = 'lyrics_fuzzy_match' AND payload LIKE ?").get(`%"songId":"${songId}"%`);
                if (existingFuzzy) {
                    return res.json({ status: 'fuzzy_pending', notificationId: existingFuzzy.id });
                }

                const payload = JSON.stringify({ songId, candidates, originalTitle: rawTitle || cleanTitle, originalArtist: cleanArtist || meta.artist });
                const info = db.prepare(`
                    INSERT INTO notifications (type, title, body, created_at, payload)
                    VALUES ('lyrics_fuzzy_match', ?, ?, ?, ?)
                `).run(
                    'Lyrics: similar matches found',
                    `${candidates.length} possible matches found.`,
                    Date.now(),
                    payload
                );
                return res.json({ status: 'fuzzy_pending', notificationId: info.lastInsertRowid });
            }
        }

        // 5. Nothing found — remember for this title+artist so we don't repeat failed lookups
        db.prepare(`
            INSERT INTO lyrics_not_found (song_id, title_norm, artist_norm, checked_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(song_id) DO UPDATE SET title_norm=excluded.title_norm, artist_norm=excluded.artist_norm, checked_at=excluded.checked_at
        `).run(songId, curTitleNorm, curArtistNorm, Date.now());

        const notFoundBody = `No lyrics found online for "${rawTitle || cleanTitle}"${cleanArtist ? ` by ${cleanArtist}` : ''}.`;
        const existingNotFound = db.prepare("SELECT id FROM notifications WHERE type = 'lyrics_not_found' AND body = ?").get(notFoundBody);
        if (!existingNotFound) {
            db.prepare('INSERT INTO notifications (type, title, body, created_at) VALUES (?, ?, ?, ?)').run(
                'lyrics_not_found',
                'Lyrics not found',
                notFoundBody,
                Date.now()
            );
        }
        return res.json({ status: 'not_found' });

    } catch (e) {
        console.error('Lyrics fetch error:', e);
        return res.status(500).json({ status: 'error' });
    }
});

app.post('/api/lyrics/confirm', async (req, res) => {
    const { songId, lrclib_id, notificationId } = req.body;
    try {
        const lrclibRes = await httpsGet(`https://lrclib.net/api/get/${lrclib_id}`);
        if (lrclibRes && !lrclibRes.instrumental) {
            const isSynced = hasValidLyricsContent(lrclibRes.syncedLyrics);
            const content = isSynced ? lrclibRes.syncedLyrics : (hasValidLyricsContent(lrclibRes.plainLyrics) ? lrclibRes.plainLyrics : null);
            if (!content) {
                return res.status(404).json({ error: 'Selected entry contains no valid lyrics' });
            }

            // Upsert cache
            db.prepare(`
                INSERT INTO lyrics_cache (song_id, synced, content, source, fetched_at) 
                VALUES (?, ?, ?, ?, ?) 
                ON CONFLICT(song_id) DO UPDATE SET synced=excluded.synced, content=excluded.content, source=excluded.source, fetched_at=excluded.fetched_at
            `).run(songId, isSynced ? 1 : 0, content, 'user_confirmed', Date.now());
            try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(songId); } catch {}
            
            if (notificationId) {
                db.prepare('DELETE FROM notifications WHERE id = ?').run(notificationId);
            } else if (songId) {
                const fuzzyRows = db.prepare("SELECT id, payload FROM notifications WHERE type = 'lyrics_fuzzy_match'").all();
                for (const nr of fuzzyRows) {
                    try {
                        const p = nr.payload ? JSON.parse(nr.payload) : null;
                        if (p && String(p.songId) === String(songId)) {
                            db.prepare('DELETE FROM notifications WHERE id = ?').run(nr.id);
                        }
                    } catch {}
                }
            }

            return res.json({ status: 'found', synced: isSynced, content, removedNotificationId: notificationId || null });
        }
        res.status(404).json({ error: 'Lyrics not found on LRCLIB' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to fetch lyrics' });
    }
});

app.delete('/api/lyrics/:songId', (req, res) => {
    const songId = req.params.songId;
    try {
        db.prepare('DELETE FROM lyrics_cache WHERE song_id = ?').run(songId);
        res.json({ success: true });
    } catch (e) {
        console.error('Lyrics delete error:', e);
        res.status(500).json({ error: 'Failed to delete lyrics' });
    }
});

app.get('/api/notifications', (req, res) => {
    const rows = db.prepare('SELECT * FROM notifications ORDER BY created_at DESC').all();
    res.json(rows);
});

app.patch('/api/notifications/seen', (req, res) => {
    db.prepare('UPDATE notifications SET seen = 1 WHERE seen = 0').run();
    res.json({ success: true });
});

app.delete('/api/notifications', (req, res) => {
    db.prepare('DELETE FROM notifications').run();
    res.json({ success: true });
});

app.delete('/api/notifications/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid notification ID' });
    db.prepare('DELETE FROM notifications WHERE id = ?').run(id);
    res.json({ success: true });
});

// POST /api/notifications/test - Insert a real test notification for Force Notification btn
app.post('/api/notifications/test', (req, res) => {
    db.prepare('INSERT INTO notifications (type, title, body, created_at) VALUES (?, ?, ?, ?)')
        .run('system', 'Test Notification', 'This is a test notification from the Developer Sandbox.', Date.now());
    console.log('[Dev] Test notification inserted into DB');
    res.json({ success: true });
});

// === Discovery API ==========================================================

const { spawn } = require('child_process');

function runYtDlpSearch(query, start = 1, end = 10, timeoutMs = 20000) {
    return new Promise((resolve, reject) => {
        const ytDlpCmd = getYtDlpExecutable();
        const args = [
            `ytsearch${end}:${query}`,
            '--dump-json',
            '--flat-playlist',
            '--no-playlist',
            '--no-warnings',
            '--ignore-errors',
            '--playlist-start', String(start),
            '--playlist-end', String(end),
        ];
        if (hasNodeRuntime()) {
            args.push('--js-runtimes', 'node');
        }
        const proc = spawn(ytDlpCmd, args);
        let stdout = '';
        let stderr = '';

        const timeoutId = setTimeout(() => {
            proc.kill('SIGKILL');
            reject(new Error(`Search timed out after ${Math.round(timeoutMs / 1000)} seconds`));
        }, timeoutMs);

        proc.stdout.on('data', d => stdout += d.toString());
        proc.stderr.on('data', d => stderr += d.toString());
        proc.on('close', code => {
            clearTimeout(timeoutId);
            if (code !== 0 && !stdout) return reject(new Error(stderr.trim() || 'yt-dlp error'));
            const parsed = stdout.trim().split('\n').filter(Boolean).map(line => {
                try {
                    const r = JSON.parse(line);
                    return {
                        id: r.id,
                        title: r.title,
                        channel: r.channel || r.uploader || '',
                        thumbnail: r.thumbnail || (r.thumbnails && r.thumbnails[0]?.url) || '',
                        duration: r.duration || 0,
                    };
                } catch { return null; }
            }).filter(Boolean);
            resolve(parsed);
        });
        proc.on('error', err => {
            clearTimeout(timeoutId);
            reject(err);
        });
    });
}

function normalizeTasteText(str) {
    return String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[\(\[][^)\]]*(?:official|audio|video|lyric|lyrics|visualizer|hd|4k|hq|explicit|clean|remaster|live|version)[^)\]]*[\)\]]/gi, ' ')
        .replace(/[\(\[][^)\]]*[\)\]]/g, ' ')
        .replace(/[^a-z0-9\s]+/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function splitArtistCredits(artistStr) {
    if (isNullishLyricsLabel(artistStr)) return [];
    return String(artistStr)
        .split(/\s*(?:,|&|\bx\b|\bfeat\.?\b|\bft\.?\b|\bwith\b|\band\b)\s*/i)
        .map(a => a.trim())
        .filter(a => a.length >= 2 && !isNullishLyricsLabel(a));
}

function extractCollaboratorsFromTitle(titleStr, primaryArtistLower) {
    const out = [];
    const m = String(titleStr || '').match(/(?:\(|\[|\s)(?:feat\.?|ft\.?|with)\s+([^\)\]\-]+)/i);
    if (m && m[1]) {
        for (const name of splitArtistCredits(m[1])) {
            if (name.toLowerCase() !== primaryArtistLower) out.push(name);
        }
    }
    return out;
}

function isTrackAlreadyOwned(ytTitle, ytChannel, ownedEntries) {
    const normYt = normalizeTasteText(ytTitle);
    const normChan = normalizeTasteText(ytChannel);
    if (!normYt) return true;
    // Also strip leading "Artist - " prefix when checking bare title
    const dashParts = String(ytTitle || '').split(/\s+[-–—]\s+/);
    const strippedYtTitle = dashParts.length > 1 ? normalizeTasteText(dashParts.slice(1).join(' ')) : normYt;

    for (const owned of ownedEntries) {
        if (!owned.title) continue;
        if (normYt === owned.title || strippedYtTitle === owned.title) {
            if (!owned.artist || owned.title.length >= 6 || normYt.includes(owned.artist) || normChan.includes(owned.artist)) {
                return true;
            }
        }
        if (owned.title.length >= 6 && (normYt.includes(owned.title) || strippedYtTitle.includes(owned.title))) {
            return true;
        }
    }
    return false;
}

async function enrichTasteFromItunes(seedArtists, ownedArtistsSet) {
    const genreScores = new Map();
    const relatedArtists = new Map();
    const unownedCuts = [];

    const targets = seedArtists.slice(0, 3);
    const settled = await Promise.allSettled(
        targets.map((a) =>
            httpsGet(`https://itunes.apple.com/search?term=${encodeURIComponent(a.name)}&entity=song&limit=15`, 4500)
                .then((data) => ({ seed: a.name, results: Array.isArray(data?.results) ? data.results : [] }))
        )
    );

    for (const res of settled) {
        if (res.status !== 'fulfilled') continue;
        const { seed, results } = res.value;
        const seedLower = seed.toLowerCase();

        for (const r of results) {
            if (r.primaryGenreName && !isNullishLyricsLabel(r.primaryGenreName)) {
                const g = r.primaryGenreName.trim();
                genreScores.set(g, (genreScores.get(g) || 0) + 1);
            }
            const credits = [
                ...splitArtistCredits(r.artistName),
                ...extractCollaboratorsFromTitle(r.trackName, seedLower),
            ];
            for (const c of credits) {
                const cl = c.toLowerCase();
                if (cl === seedLower || seedLower.includes(cl) || cl.includes(seedLower)) continue;
                const boost = ownedArtistsSet.has(cl) ? 0.4 : 1.5; // prefer fresh artists user doesn't already spam
                const prev = relatedArtists.get(cl) || { name: c, score: 0, via: seed };
                prev.score += boost;
                relatedArtists.set(cl, prev);
            }
            if (r.trackName && !isNullishLyricsLabel(r.trackName)) {
                unownedCuts.push({ title: r.trackName, artist: r.artistName || seed });
            }
        }
    }

    const topGenres = Array.from(genreScores.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([g]) => g);

    const collaborators = Array.from(relatedArtists.values())
        .sort((a, b) => b.score - a.score);

    return { topGenres, collaborators, unownedCuts };
}

function buildUserTasteProfile() {
    const now = Date.now();
    const artistMap = new Map();
    const genreMap = new Map();
    const trackMap = new Map();
    const ownedEntries = [];
    const ownedArtistsSet = new Set();

    const metaRows = db.prepare('SELECT song_id, title, artist, filename FROM metadata').all();
    const metaById = new Map();
    const bankArtistsBySong = new Map();
    try {
        const saRows = db.prepare(`
            SELECT sa.song_id, a.name
            FROM song_artists sa
            JOIN artists a ON a.id = sa.artist_id
            ORDER BY sa.song_id, sa.position ASC
        `).all();
        for (const r of saRows) {
            if (!bankArtistsBySong.has(r.song_id)) bankArtistsBySong.set(r.song_id, []);
            bankArtistsBySong.get(r.song_id).push(r.name);
        }
    } catch {}

    for (const m of metaRows) {
        metaById.set(m.song_id, m);
        const rawTitle = m.title || (m.filename ? m.filename.replace(/\.[^/.]+$/, '') : '');
        const normT = normalizeTasteText(rawTitle);
        const normA = !isNullishLyricsLabel(m.artist) ? normalizeTasteText(m.artist) : '';
        if (normT && normT.length >= 2) {
            ownedEntries.push({ title: normT, artist: normA });
        }
        const credits = bankArtistsBySong.get(m.song_id) || splitArtistCredits(m.artist);
        for (const cr of credits) {
            ownedArtistsSet.add(cr.toLowerCase());
        }
    }

    const addArtistScore = (artistInput, weight, trackTitle = null, playedAt = 0) => {
        const credits = Array.isArray(artistInput) ? artistInput : splitArtistCredits(artistInput);
        credits.forEach((clean, idx) => {
            const share = idx === 0 ? 1.0 : 0.55;
            const key = clean.toLowerCase();
            const prev = artistMap.get(key) || {
                name: clean,
                score: 0,
                plays: 0,
                recentPlays: 0,
                lastPlayedAt: 0,
                topTrack: trackTitle,
            };
            prev.score += weight * share;
            if (weight > 0) prev.plays += 1;
            if (playedAt && (now - playedAt) < 30 * 86400000 && weight > 0) {
                prev.recentPlays += 1;
            }
            if (playedAt > prev.lastPlayedAt) prev.lastPlayedAt = playedAt;
            if (!prev.topTrack && trackTitle && !isNullishLyricsLabel(trackTitle)) {
                prev.topTrack = trackTitle.trim();
            }
            artistMap.set(key, prev);
        });
    };

    const addGenreScore = (genreRaw, weight) => {
        if (!genreRaw || isNullishLyricsLabel(genreRaw)) return;
        const clean = String(genreRaw).trim();
        const key = clean.toLowerCase();
        const prev = genreMap.get(key) || { name: clean, score: 0 };
        prev.score += weight;
        genreMap.set(key, prev);
    };

    // 1. Playback history signal (recency-decayed + completion duration + skip weighted)
    const histRows = db.prepare(`
        SELECT song_id, title, artist, genre, duration, duration_listened, COALESCE(skipped, 0) as skipped, played_at, hour
        FROM history
        ORDER BY played_at DESC
        LIMIT 2500
    `).all();

    let qualifiedHistCount = 0;
    let nightPlays = 0;
    for (const row of histRows) {
        const meta = metaById.get(row.song_id);
        const bankNames = bankArtistsBySong.get(row.song_id);
        const artist = (bankNames && bankNames.length > 0)
            ? bankNames
            : (!isNullishLyricsLabel(meta?.artist) ? meta.artist : row.artist);
        const title = !isNullishLyricsLabel(meta?.title) ? meta.title : row.title;
        const genre = row.genre || null;

        const ageDays = Math.max(0, (now - (row.played_at || now)) / 86400000);
        const recency = 0.4 + 1.6 * Math.exp(-ageDays / 35);
        const dur = Number(row.duration) || 0;
        const listened = Number(row.duration_listened);
        const completionBoost = !row.skipped && dur > 0 && isFinite(listened)
            ? Math.min(1.35, Math.max(0.7, listened / dur))
            : 1.0;

        const delta = row.skipped ? -0.5 * recency : recency * completionBoost;
        if (!row.skipped) {
            qualifiedHistCount += 1;
            if (row.hour >= 21 || row.hour < 5) nightPlays += 1;
        }

        addArtistScore(artist, delta, title, row.played_at || 0);
        addGenreScore(genre, delta);

        const primaryArtistName = Array.isArray(artist) ? artist[0] : artist;
        if (!row.skipped && !isNullishLyricsLabel(title) && !isNullishLyricsLabel(primaryArtistName)) {
            const tKey = String(row.song_id || `${title}|${primaryArtistName}`);
            const prevT = trackMap.get(tKey) || { title: title.trim(), artist: primaryArtistName.trim(), score: 0 };
            prevT.score += recency * completionBoost;
            trackMap.set(tKey, prevT);
        }
    }

    // 2. Song stats & artist stats aggregate signal
    try {
        const songStatRows = db.prepare('SELECT song_id, play_count FROM song_stats ORDER BY play_count DESC LIMIT 50').all();
        for (const ss of songStatRows) {
            const meta = metaById.get(ss.song_id);
            if (!meta || ss.play_count <= 0) continue;
            const bankNames = bankArtistsBySong.get(ss.song_id);
            addArtistScore(bankNames?.length ? bankNames : meta.artist, Math.min(4.0, Math.log1p(ss.play_count) * 0.8), meta.title);
        }
    } catch {}

    try {
        const statRows = db.prepare('SELECT artist, play_count FROM artist_stats ORDER BY play_count DESC LIMIT 25').all();
        for (const sr of statRows) {
            if (sr.play_count > 0) {
                addArtistScore(sr.artist, Math.min(3.5, Math.log1p(sr.play_count) * 0.7));
            }
        }
    } catch {}

    // 3. Playlist curation boost
    const plRows = db.prepare('SELECT song_id FROM playlist_songs').all();
    for (const pr of plRows) {
        const meta = metaById.get(pr.song_id);
        if (!meta) continue;
        const bankNames = bankArtistsBySong.get(pr.song_id);
        addArtistScore(bankNames?.length ? bankNames : meta.artist, 1.4, meta.title);
    }

    // 4. Cold-start fallback from local library metadata
    if (qualifiedHistCount < 3) {
        for (const m of metaRows) {
            const bankNames = bankArtistsBySong.get(m.song_id);
            addArtistScore(bankNames?.length ? bankNames : m.artist, 1.0, m.title);
        }
    }

    const rankedArtists = Array.from(artistMap.values())
        .filter(a => a.score > 0.2)
        .sort((a, b) => b.score - a.score);

    const topArtists = rankedArtists.slice(0, 6);
    const emergingArtist = rankedArtists
        .slice(2, 12)
        .sort((a, b) => b.recentPlays - a.recentPlays || b.lastPlayedAt - a.lastPlayedAt)[0] || null;

    const topGenres = Array.from(genreMap.values())
        .filter(g => g.score > 0.2)
        .sort((a, b) => b.score - a.score)
        .map(g => g.name);

    const topTracks = Array.from(trackMap.values())
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

    const isNightOwl = qualifiedHistCount >= 6 && (nightPlays / qualifiedHistCount) >= 0.36;

    return {
        topArtists,
        emergingArtist,
        topGenres,
        topTracks,
        isNightOwl,
        ownedEntries,
        ownedArtistsSet,
        hasPersonalTaste: topArtists.length > 0,
        sourceMode: qualifiedHistCount >= 3 ? 'history' : (metaRows.length > 0 ? 'library' : 'starter'),
    };
}

let cachedRecs = { items: [], tasteSummary: null, generatedAt: 0, expiresAt: 0 };

// GET /api/discovery/recommendations?offset=0&limit=18&refresh=0
// Recommends YouTube tracks tailored to local playback history, playlists, collaborators & genre vibes
app.get('/api/discovery/recommendations', async (req, res) => {
    const forceRefresh = req.query.refresh === '1';
    const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
    const limit = Math.max(6, Math.min(30, parseInt(req.query.limit, 10) || 18));

    if (!forceRefresh && cachedRecs.items.length > 0 && Date.now() < cachedRecs.expiresAt) {
        const slice = cachedRecs.items.slice(offset, offset + limit);
        return res.json({
            items: slice,
            offset,
            nextOffset: offset + slice.length,
            hasMore: offset + slice.length < cachedRecs.items.length,
            totalCount: cachedRecs.items.length,
            tasteSummary: cachedRecs.tasteSummary,
            generatedAt: cachedRecs.generatedAt,
        });
    }

    try {
        const taste = buildUserTasteProfile();
        const itunes = taste.topArtists.length > 0
            ? await enrichTasteFromItunes(taste.topArtists, taste.ownedArtistsSet).catch(() => ({ topGenres: [], collaborators: [], unownedCuts: [] }))
            : { topGenres: [], collaborators: [], unownedCuts: [] };

        const mergedGenres = Array.from(new Set([...taste.topGenres, ...itunes.topGenres])).slice(0, 3);
        const queries = [];

        if (taste.topArtists.length > 0) {
            const a1 = taste.topArtists[0];
            const a2 = taste.topArtists[1] || null;
            const a3 = taste.topArtists[2] || null;
            const t1 = taste.topTracks[0] || null;
            const c1 = itunes.collaborators[0] || null;
            const c2 = itunes.collaborators[1] || null;
            const vibeTag = taste.isNightOwl ? 'late night vibe' : 'official audio';

            // 1. Track-seeded vibe similarity
            if (t1) {
                queries.push({
                    q: `songs like ${t1.title} ${t1.artist} ${vibeTag}`,
                    reason: `Similar to ${t1.title}`,
                });
            } else {
                queries.push({
                    q: `artists similar to ${a1.name} ${vibeTag}`,
                    reason: `Similar to ${a1.name}`,
                });
            }

            // 2. Top collaborator / adjacent artist discovery (new voices!)
            if (c1) {
                queries.push({
                    q: `${c1.name} best songs official audio`,
                    reason: `Related to ${c1.via}`,
                });
            } else if (a2) {
                queries.push({
                    q: `songs like ${a1.name} ${a2.name} ${vibeTag}`,
                    reason: `Blend: ${a1.name} & ${a2.name}`,
                });
            }

            // 3. Genre + Top Artist style expansion
            if (mergedGenres[0]) {
                queries.push({
                    q: `${mergedGenres[0]} like ${a1.name} new music official audio`,
                    reason: `${mergedGenres[0]} Discovery`,
                });
            } else {
                queries.push({
                    q: `${a1.name} underrated deep cuts official audio`,
                    reason: `More from ${a1.name}`,
                });
            }

            // 4. Second collaborator or #2/#3 anchor artist
            if (c2) {
                queries.push({
                    q: `${c2.name} popular tracks official audio`,
                    reason: `Connected to ${c2.via}`,
                });
            } else if (a2) {
                queries.push({
                    q: `${a2.name} official audio tracks`,
                    reason: `Because you play ${a2.name}`,
                });
            }

            // 5. #3 anchor or emerging recent favorite
            const freshSeed = taste.emergingArtist && taste.emergingArtist.name !== a1.name
                ? taste.emergingArtist
                : a3 || a2 || a1;
            queries.push({
                q: `${freshSeed.name} best songs official audio`,
                reason: `In your recent rotation: ${freshSeed.name}`,
            });

            // 6. Deep cut / alternate vibe query
            if (taste.isNightOwl) {
                queries.push({
                    q: `${a1.name} ${a2 ? a2.name : ''} late night type songs audio`,
                    reason: 'Late-Night Match',
                });
            } else if (a3 && a3.name !== freshSeed.name) {
                queries.push({
                    q: `${a3.name} official audio`,
                    reason: `Because you play ${a3.name}`,
                });
            } else {
                queries.push({
                    q: `${a1.name} features unreleased best tracks audio`,
                    reason: `More like ${a1.name}`,
                });
            }
        } else {
            queries.push(
                { q: 'lofi chill beats music audio', reason: 'Popular Chill Picks' },
                { q: 'indie pop hits official audio', reason: 'Popular Indie Picks' },
                { q: 'late night r&b essentials audio', reason: 'Late Night Vibes' },
                { q: 'alt hip hop underground hits audio', reason: 'Trending Picks' }
            );
        }

        const settled = await Promise.allSettled(
            queries.map(spec => runYtDlpSearch(spec.q, 1, 16, 18000).then(items => ({ spec, items })))
        );

        const buckets = [];
        for (const r of settled) {
            if (r.status === 'fulfilled' && Array.isArray(r.value.items)) {
                buckets.push(r.value);
            }
        }

        const seenIds = new Set();
        const seenNormalizedTitles = new Set();
        const channelCounts = new Map();
        const merged = [];
        const maxPerBucket = Math.max(0, ...buckets.map(b => b.items.length));

        for (let idx = 0; idx < maxPerBucket; idx++) {
            for (const bucket of buckets) {
                const item = bucket.items[idx];
                if (!item || !item.id || seenIds.has(item.id)) continue;
                // Skip tiny clips (<45s) and long album/mix uploads (>9m)
                if (item.duration && (item.duration < 45 || item.duration > 540)) continue;

                // Skip tracks the user already owns (diacritics & YouTube suffix aware)
                if (isTrackAlreadyOwned(item.title, item.channel, taste.ownedEntries)) continue;

                // Avoid near-duplicate uploads of the exact same song in recommendations
                const normKey = normalizeTasteText(item.title);
                if (normKey && seenNormalizedTitles.has(normKey)) continue;

                // Balance channel diversity so one artist doesn't dominate the whole page
                const chanKey = normalizeTasteText(item.channel) || 'unknown';
                const cCount = channelCounts.get(chanKey) || 0;
                if (cCount >= 5) continue;

                seenIds.add(item.id);
                if (normKey) seenNormalizedTitles.add(normKey);
                channelCounts.set(chanKey, cCount + 1);
                merged.push({ ...item, reason: bucket.spec.reason });
                if (merged.length >= 72) break;
            }
            if (merged.length >= 72) break;
        }

        const chipSeeds = [];
        const chipSeen = new Set();
        for (const a of taste.topArtists) {
            const k = a.name.toLowerCase();
            if (!chipSeen.has(k)) { chipSeen.add(k); chipSeeds.push({ label: a.name, kind: 'artist' }); }
            if (chipSeeds.length >= 4) break;
        }
        for (const c of itunes.collaborators.slice(0, 2)) {
            const k = c.name.toLowerCase();
            if (!chipSeen.has(k)) { chipSeen.add(k); chipSeeds.push({ label: c.name, kind: 'related' }); }
            if (chipSeeds.length >= 6) break;
        }
        for (const g of mergedGenres.slice(0, 2)) {
            const k = g.toLowerCase();
            if (!chipSeen.has(k)) { chipSeen.add(k); chipSeeds.push({ label: g, kind: 'genre' }); }
        }

        const tasteSummary = {
            seedArtists: taste.topArtists.slice(0, 4).map(a => a.name),
            relatedArtists: itunes.collaborators.slice(0, 3).map(c => c.name),
            seedGenres: mergedGenres,
            chips: chipSeeds.slice(0, 7),
            sourceMode: taste.sourceMode,
            label:
                taste.sourceMode === 'history'
                    ? 'Tailored from your listening history & playlists'
                    : taste.sourceMode === 'library'
                        ? 'Tailored from your local library'
                        : 'Starter picks for your library',
        };

        const generatedAt = Date.now();
        if (merged.length > 0) {
            cachedRecs = { items: merged, tasteSummary, generatedAt, expiresAt: generatedAt + 5 * 60 * 1000 };
        }

        const slice = merged.slice(offset, offset + limit);
        res.json({
            items: slice,
            offset,
            nextOffset: offset + slice.length,
            hasMore: offset + slice.length < merged.length,
            totalCount: merged.length,
            tasteSummary,
            generatedAt,
        });
    } catch (err) {
        console.error('[Discovery] recommendations error:', err.message);
        res.status(500).json({ error: 'Failed to generate recommendations' });
    }
});

// GET /api/discovery/search?q=<query>&offset=0&limit=10
// Search YouTube via yt-dlp with paginated slicing
app.get('/api/discovery/search', async (req, res) => {
    let q = (req.query.q || '').trim();
    if (!q) return res.status(400).json({ error: 'Missing query' });
    // Prevent argument injection by stripping leading CLI flags and limiting query length
    q = q.replace(/^-+/, '').slice(0, 150);

    const MAX_RESULTS = 100;
    const offset = Math.max(0, Math.min(MAX_RESULTS, parseInt(req.query.offset, 10) || 0));
    const limit = Math.max(1, Math.min(20, parseInt(req.query.limit, 10) || 10));
    if (offset >= MAX_RESULTS) {
        return res.json({ items: [], nextOffset: offset, hasMore: false });
    }

    const start = offset + 1;
    const end = Math.min(MAX_RESULTS, offset + limit);
    const probeEnd = Math.min(MAX_RESULTS + 1, end + 1);

    try {
        const rawItems = await runYtDlpSearch(q, start, probeEnd, 20000);
        const items = rawItems.slice(0, limit);
        const hasMore = rawItems.length > limit && end < MAX_RESULTS;
        res.json({
            items,
            nextOffset: offset + items.length,
            hasMore,
        });
    } catch (err) {
        console.error('[Discovery] search error:', err.message);
        res.status(500).json({ error: 'Search failed', detail: err.message });
    }
});

// Track active YouTube downloads by jobId so clients can pause or cancel mid-transfer
const activeDiscoveryDownloads = new Map();

function cleanupPartialDownloadFiles(entry) {
    if (!entry) return;
    setTimeout(() => {
        for (const p of entry.partFiles) {
            try {
                if (fs.existsSync(p) && !p.toLowerCase().endsWith('.mp3')) {
                    fs.unlinkSync(p);
                }
            } catch {}
        }
    }, 180);
}

// POST /api/discovery/download  { videoId, title, jobId? }
// Downloads audio as MP3 into SONGS_DIR via yt-dlp (supports --continue resume)
app.post('/api/discovery/download', (req, res) => {
    const { videoId, title, jobId: rawJobId } = req.body;
    // Strictly validate YouTube video ID format (11 base64url characters)
    if (!videoId || typeof videoId !== 'string' || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
        return res.status(400).json({ error: 'Invalid YouTube video ID format' });
    }

    const jobId = typeof rawJobId === 'string' && rawJobId.trim()
        ? rawJobId.trim()
        : `srv_${videoId}_${Date.now()}`;

    res.setHeader('Content-Type', 'application/x-ndjson');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const url = `https://www.youtube.com/watch?v=${videoId}`;
    const outputTemplate = path.join(SONGS_DIR, '%(title)s.%(ext)s');
    const ytDlpCmd = getYtDlpExecutable();

    const buildDownloadArgs = (attempt = 0) => {
        const formatSelector =
            attempt === 1
                ? '234/233/bestaudio[protocol^=m3u8]/bestaudio/best'
                : attempt >= 2
                    ? '18/bestaudio/best'
                    : 'bestaudio/best';
        const args = [
            url,
            '-x',
            '-f', formatSelector,
            '--audio-format', 'mp3',
            '--audio-quality', '0',
            attempt === 0 ? '--continue' : '--no-continue',
            '--embed-thumbnail',
            '--add-metadata',
            '--no-playlist',
            '--no-warnings',
            '--ignore-errors',
            '--no-keep-video',
            '-o', outputTemplate,
            '--newline'
        ];
        if (usableFfmpeg) {
            args.push('--ffmpeg-location', usableFfmpeg);
        }
        if (hasNodeRuntime()) {
            args.push('--js-runtimes', 'node', '--remote-components', 'ejs:github');
        }
        if (attempt === 1) {
            args.push('--rm-cache-dir');
        } else if (attempt >= 2) {
            args.push('--rm-cache-dir', '--extractor-args', 'youtube:player_client=android_vr');
        }
        return args;
    };

    const entry = { proc: null, mode: 'running', partFiles: new Set() };
    activeDiscoveryDownloads.set(jobId, entry);

    let isFinished = false;
    const finishStream = (payload) => {
        if (isFinished) return;
        isFinished = true;
        clearTimeout(timeoutId);
        activeDiscoveryDownloads.delete(jobId);
        try {
            if (!res.writableEnded) {
                res.write(JSON.stringify(payload) + '\n');
                res.end();
            }
        } catch {}
    };

    // Timeout safety
    const timeoutId = setTimeout(() => {
        if (isFinished) return;
        entry.mode = 'error';
        try { entry.proc?.kill('SIGKILL'); } catch {}
        finishStream({ success: false, error: 'Download timed out' });
    }, 180000);

    // Handle client disconnect (e.g., AbortController abort)
    res.on('close', () => {
        if (isFinished) return;
        if (entry.mode === 'running') {
            entry.mode = 'cancelled';
            try { entry.proc?.kill('SIGTERM'); } catch {}
            cleanupPartialDownloadFiles(entry);
        }
        isFinished = true;
        clearTimeout(timeoutId);
        activeDiscoveryDownloads.delete(jobId);
    });

    const spawnAttempt = (attempt) => {
        if (isFinished || entry.mode !== 'running') return;
        const proc = spawn(ytDlpCmd, buildDownloadArgs(attempt));
        entry.proc = proc;

        let stderr = '';
        let downloadedFilename = '';

        proc.stdout.on('data', data => {
            const text = data.toString();
            const match = text.match(/\[download\]\s+([\d\.]+)%/);
            if (match && entry.mode === 'running' && !res.writableEnded) {
                const speedMatch = text.match(/\bat\s+([^\s]+(?:B\/s|iB\/s))/i);
                const etaMatch = text.match(/\bETA\s+([0-9:]+)/i);
                const payload = { progress: parseFloat(match[1]) };
                if (speedMatch && speedMatch[1]) payload.speed = speedMatch[1];
                if (etaMatch && etaMatch[1]) payload.eta = etaMatch[1];
                try { res.write(JSON.stringify(payload) + '\n'); } catch {}
            }
            const destMatch = text.match(/(?:Destination:\s*|\[ExtractAudio\]\s+Destination:\s*)([^\r\n]+)/);
            if (destMatch && destMatch[1]) {
                const destPath = destMatch[1].trim();
                downloadedFilename = path.basename(destPath);
                entry.partFiles.add(destPath);
                entry.partFiles.add(`${destPath}.part`);
                entry.partFiles.add(`${destPath}.ytdl`);
            }
        });

        proc.stderr.on('data', data => stderr += data.toString());

        proc.on('close', (code, signal) => {
            if (entry.mode === 'paused') {
                finishStream({ paused: true });
                return;
            }
            if (entry.mode === 'cancelled') {
                cleanupPartialDownloadFiles(entry);
                finishStream({ cancelled: true });
                return;
            }
            if (code === 0) {
                const safeTitle = (title || 'download').replace(/[/\\?%*:|"<>]/g, '-');
                let finalFilename = downloadedFilename || `${safeTitle}.mp3`;
                if (!finalFilename.toLowerCase().endsWith('.mp3')) {
                    const mp3Candidate = finalFilename.replace(/\.[^.]+$/, '.mp3');
                    if (fs.existsSync(path.join(SONGS_DIR, mp3Candidate))) {
                        finalFilename = mp3Candidate;
                    }
                }
                let fileSize = null;
                try {
                    const fullPath = path.join(SONGS_DIR, finalFilename);
                    if (fs.existsSync(fullPath)) fileSize = fs.statSync(fullPath).size;
                } catch {}
                finishStream({ success: true, filename: finalFilename, size: fileSize });
                return;
            }

            if (attempt < 2 && /HTTP Error 403|Forbidden|Requested format is not available/i.test(stderr)) {
                console.warn(`[Discover] yt-dlp hit HTTP 403 for ${videoId}; retrying cleanly (attempt ${attempt + 2}/3)...`);
                spawnAttempt(attempt + 1);
                return;
            }

            let cleanErr = (stderr || '').trim();
            const errLines = cleanErr.split('\n').map(l => l.trim()).filter(Boolean);
            const errorLine = errLines.find(l => l.startsWith('ERROR:')) || errLines[errLines.length - 1] || (signal ? `Download process received ${signal}` : `yt-dlp exited with code ${code}`);
            finishStream({ success: false, error: errorLine });
        });

        proc.on('error', err => {
            finishStream({ success: false, error: err.message });
        });
    };

    spawnAttempt(0);
});

app.post('/api/discovery/download/:jobId/pause', (req, res) => {
    const entry = activeDiscoveryDownloads.get(req.params.jobId);
    if (!entry) return res.json({ ok: true, missing: true });
    entry.mode = 'paused';
    try { entry.proc.kill('SIGTERM'); } catch {}
    res.json({ ok: true, paused: true });
});

app.post('/api/discovery/download/:jobId/cancel', (req, res) => {
    const entry = activeDiscoveryDownloads.get(req.params.jobId);
    if (!entry) return res.json({ ok: true, missing: true });
    entry.mode = 'cancelled';
    try { entry.proc.kill('SIGTERM'); } catch {}
    cleanupPartialDownloadFiles(entry);
    res.json({ ok: true, cancelled: true });
});

// GET /api/discovery/lyrics-candidates?songId=<id>
// Returns up to 5 LRCLIB candidates for a given song
app.get('/api/discovery/lyrics-candidates', async (req, res) => {
    const { songId } = req.query;
    if (!songId) return res.status(400).json({ error: 'Missing songId' });

    const meta = db.prepare('SELECT title, artist FROM metadata WHERE song_id = ?').get(songId);
    if (!meta) return res.status(404).json({ error: 'Song not found' });

    try {
        const rawTitle = (meta.title || '').trim();
        const strippedTitle = rawTitle.replace(/\s*\([^)]*\)/g, '').trim();
        const cleanTitle = !isNullishLyricsLabel(strippedTitle) ? strippedTitle : (!isNullishLyricsLabel(rawTitle) ? rawTitle : '');
        const cleanArtist = !isNullishLyricsLabel(meta.artist) ? meta.artist.trim() : '';

        if (!cleanTitle) {
            return res.json([]);
        }

        const q = encodeURIComponent(cleanArtist ? `${cleanArtist} ${cleanTitle}` : cleanTitle);
        const searchRes = await httpsGet(`https://lrclib.net/api/search?q=${q}`);
        
        const currentLyrics = db.prepare('SELECT content FROM lyrics_cache WHERE song_id = ?').get(songId);
        const currentContent = currentLyrics ? currentLyrics.content : null;

        const candidates = (Array.isArray(searchRes) ? searchRes : [])
            .filter(isValidLrclibCandidate)
            .slice(0, 15)
            .map(r => ({
                trackId: r.id,
                trackName: r.trackName.trim(),
                artistName: r.artistName.trim(),
                albumName: !isNullishLyricsLabel(r.albumName) ? r.albumName.trim() : null,
                duration: r.duration,
                hasSynced: hasValidLyricsContent(r.syncedLyrics),
                isCurrent: currentContent && (r.syncedLyrics === currentContent || r.plainLyrics === currentContent)
            }));
        res.json(candidates);
    } catch (err) {
        console.error('[Discovery] lyrics-candidates error:', err.message);
        res.status(500).json({ error: 'Failed to fetch candidates' });
    }
});

// POST /api/discovery/lyrics-save  { songId, trackId }
// Fetches full track from LRCLIB and upserts into lyrics_cache
app.post('/api/discovery/lyrics-save', async (req, res) => {
    const { songId, trackId } = req.body;
    if (!songId || !trackId) return res.status(400).json({ error: 'Missing params' });

    try {
        const track = await httpsGet(`https://lrclib.net/api/get/${trackId}`);
        if (!track || track.instrumental) return res.status(404).json({ error: 'Track not found on LRCLIB' });

        const isSynced = hasValidLyricsContent(track.syncedLyrics);
        const content = isSynced ? track.syncedLyrics : (hasValidLyricsContent(track.plainLyrics) ? track.plainLyrics : null);
        if (!content) return res.status(404).json({ error: 'Selected entry contains no valid lyrics' });

        db.prepare(`
            INSERT INTO lyrics_cache (song_id, synced, content, source, fetched_at)
            VALUES (?, ?, ?, 'lrclib_manual', ?)
            ON CONFLICT(song_id) DO UPDATE SET
                synced=excluded.synced,
                content=excluded.content,
                source='lrclib_manual',
                fetched_at=excluded.fetched_at
        `).run(songId, isSynced ? 1 : 0, content, Date.now());
        try { db.prepare('DELETE FROM lyrics_not_found WHERE song_id = ?').run(songId); } catch {}

        try {
            const pending = db.prepare("SELECT id, payload FROM notifications WHERE type IN ('lyrics_fuzzy_match', 'lyrics_not_found')").all();
            for (const nr of pending) {
                try {
                    const p = nr.payload ? JSON.parse(nr.payload) : null;
                    if (p && String(p.songId) === String(songId)) {
                        db.prepare('DELETE FROM notifications WHERE id = ?').run(nr.id);
                    }
                } catch {}
            }
        } catch {}

        res.json({ success: true, synced: isSynced });
    } catch (err) {
        console.error('[Discovery] lyrics-save error:', err.message);
        res.status(500).json({ error: 'Failed to save lyrics' });
    }
});

const pkg = require('./package.json');

// GET /api/version - fast endpoint for app version (reads package.json)
app.get('/api/version', (req, res) => {
    res.json({ version: pkg.version || '3.0.0' });
});

// GET /api/about - app metadata
app.get('/api/about', (req, res) => {
    const licenseFile = path.join(__dirname, 'LICENSE');
    let licenseName = pkg.license || 'MIT';
    if (fs.existsSync(licenseFile)) {
        const content = fs.readFileSync(licenseFile, 'utf8');
        if (/\bMIT\b/i.test(content)) licenseName = 'MIT';
        else if (/\bApache\b/i.test(content)) licenseName = 'Apache-2.0';
        else if (/\bGNU GENERAL PUBLIC LICENSE\b/i.test(content) || /\bGPL\b/i.test(content)) licenseName = 'GPL-3.0';
    }
    res.json({
        version: pkg.version || '3.0.0',
        name: pkg.name || 'Baladio',
        description: pkg.description || 'A self-hosted, privacy-first local music player.',
        license: licenseName,
        repo: 'https://github.com/rxdwan/baladio',
        creator: 'rxdwan',
        vision: 'A premium, self-hosted music experience that respects your privacy - no accounts, no streaming, no tracking. Just your music, beautifully presented.'
    });
});

// GET /api/changelog - serve raw changelog
app.get('/api/changelog', (req, res) => {
    const changelogPath = path.join(__dirname, 'CHANGELOG.md');
    if (fs.existsSync(changelogPath)) {
        res.type('text/plain').send(fs.readFileSync(changelogPath, 'utf8'));
    } else {
        res.status(404).send('');
    }
});

// GET /api/third-party-licenses - serve third-party licensing audit document
app.get('/api/third-party-licenses', (req, res) => {
    const licPath = path.join(__dirname, 'THIRD_PARTY_LICENSES.md');
    if (fs.existsSync(licPath)) {
        res.type('text/plain').send(fs.readFileSync(licPath, 'utf8'));
    } else {
        res.status(404).send('');
    }
});

// GET /api/dev/status - check if dev mode is enabled
app.get('/api/dev/status', (req, res) => {
    res.json({ enabled: true });
});

// === Stems (Demucs AI Source Separation) API ================================

const STEMS_DIR = path.join(USER_DATA_DIR, 'stems');
if (!fs.existsSync(STEMS_DIR)) fs.mkdirSync(STEMS_DIR, { recursive: true });

// Track in-progress separations: songId → { status, progress, error }
const stemJobs = new Map();

// Detect Python executable (try python3 first, then python)
function getPythonExecutable() {
    const check = process.platform === 'win32' ? 'where' : 'which';
    for (const cmd of ['python3', 'python']) {
        try {
            require('child_process').execSync(`${check} ${cmd}`, { stdio: 'ignore' });
            return cmd;
        } catch {}
    }
    return null;
}

// Check if Demucs is installed
function isDemucsInstalled(pythonCmd) {
    try {
        require('child_process').execSync(`${pythonCmd} -m demucs --help`, {
            stdio: 'ignore',
            timeout: 10000
        });
        return true;
    } catch { return false; }
}

// GET /api/stems/availability - Check if Demucs is available
app.get('/api/stems/availability', (req, res) => {
    const pythonCmd = getPythonExecutable();
    if (!pythonCmd) {
        return res.json({ available: false, reason: 'Python not found. Install Python 3.8+ to enable AI stem separation.' });
    }
    const hasDemucs = isDemucsInstalled(pythonCmd);
    if (!hasDemucs) {
        return res.json({
            available: false,
            reason: 'Demucs not installed. Run: pip install demucs',
            pythonFound: true
        });
    }
    return res.json({ available: true, pythonCmd });
});

// GET /api/stems/:songId/status - Check stem separation status
app.get('/api/stems/:songId/status', (req, res) => {
    const songId = req.params.songId;
    if (!UUID_RE.test(songId)) return res.status(400).json({ error: 'Invalid song ID' });

    // Check if stems already exist on disk
    const songStemDir = path.join(STEMS_DIR, songId);
    const vocalsPath = path.join(songStemDir, 'vocals.wav');
    const instrumentsPath = path.join(songStemDir, 'no_vocals.wav');

    if (fs.existsSync(vocalsPath) && fs.existsSync(instrumentsPath)) {
        return res.json({ status: 'ready' });
    }

    // Check if a job is in progress
    const job = stemJobs.get(songId);
    if (job) {
        return res.json({ status: job.status, progress: job.progress || 0, error: job.error || null });
    }

    return res.json({ status: 'none' });
});

// POST /api/stems/:songId - Trigger stem separation
app.post('/api/stems/:songId', (req, res) => {
    const songId = req.params.songId;
    if (!UUID_RE.test(songId)) return res.status(400).json({ error: 'Invalid song ID' });

    // Already ready?
    const songStemDir = path.join(STEMS_DIR, songId);
    const vocalsPath = path.join(songStemDir, 'vocals.wav');
    const instrumentsPath = path.join(songStemDir, 'no_vocals.wav');
    if (fs.existsSync(vocalsPath) && fs.existsSync(instrumentsPath)) {
        return res.json({ status: 'ready' });
    }

    // Already in progress?
    const existing = stemJobs.get(songId);
    if (existing && existing.status === 'processing') {
        return res.json({ status: 'processing', progress: existing.progress || 0 });
    }

    // Resolve the song file
    const metadataData = getMetadataData();
    const songMeta = metadataData[songId];
    if (!songMeta || !songMeta.filename) {
        return res.status(404).json({ error: 'Song not found' });
    }
    const safeFilename = path.basename(songMeta.filename);
    const songPath = path.resolve(SONGS_DIR, safeFilename);
    if (!isPathWithin(songPath, SONGS_DIR) || !fs.existsSync(songPath)) {
        return res.status(404).json({ error: 'Song file not found on disk' });
    }

    // Check Python & Demucs
    const pythonCmd = getPythonExecutable();
    if (!pythonCmd) {
        return res.status(500).json({ error: 'Python not found' });
    }
    if (!isDemucsInstalled(pythonCmd)) {
        return res.status(500).json({ error: 'Demucs not installed. Run: pip install demucs' });
    }

    // Start separation in background
    stemJobs.set(songId, { status: 'processing', progress: 0 });
    res.json({ status: 'processing', progress: 0 });

    // Create temp output dir for Demucs, then move results to our cache
    const tempOutDir = path.join(STEMS_DIR, `_tmp_${songId}_${Date.now()}`);
    if (!fs.existsSync(tempOutDir)) fs.mkdirSync(tempOutDir, { recursive: true });

    // Use htdemucs (fast & high quality). --two-stems=vocals splits into vocals + no_vocals.
    const args = [
        '-m', 'demucs',
        '--two-stems', 'vocals',
        '-n', 'htdemucs',
        '-o', tempOutDir,
        songPath
    ];

    console.log(`[Stems] Starting Demucs separation for ${songMeta.title || safeFilename} (${songId})`);
    const { spawn: spawnProc } = require('child_process');
    const proc = spawnProc(pythonCmd, args, {
        env: { ...process.env },
        stdio: ['ignore', 'pipe', 'pipe']
    });

    let stderrBuf = '';

    proc.stderr.on('data', (data) => {
        const text = data.toString();
        stderrBuf += text;
        // Demucs prints progress like "  3%|...|" to stderr
        const progressMatch = text.match(/(\d+)%\|/);
        if (progressMatch) {
            const pct = parseInt(progressMatch[1], 10);
            const job = stemJobs.get(songId);
            if (job) job.progress = pct;
        }
    });

    proc.stdout.on('data', (data) => {
        // Demucs may also print progress to stdout in some versions
        const text = data.toString();
        const progressMatch = text.match(/(\d+)%\|/);
        if (progressMatch) {
            const pct = parseInt(progressMatch[1], 10);
            const job = stemJobs.get(songId);
            if (job) job.progress = pct;
        }
    });

    proc.on('close', (code) => {
        if (code !== 0) {
            console.error(`[Stems] Demucs failed for ${songId} (exit ${code}):`, stderrBuf.slice(-500));
            stemJobs.set(songId, { status: 'error', error: `Demucs exited with code ${code}` });
            // Cleanup temp dir
            try { fs.rmSync(tempOutDir, { recursive: true, force: true }); } catch {}
            return;
        }

        // Demucs outputs to: <tempOutDir>/htdemucs/<trackname>/vocals.wav and no_vocals.wav
        // Find the output directory (track name = filename without extension)
        try {
            const modelDir = path.join(tempOutDir, 'htdemucs');
            if (!fs.existsSync(modelDir)) {
                throw new Error('Demucs output directory not found');
            }
            const trackDirs = fs.readdirSync(modelDir).filter(d =>
                fs.statSync(path.join(modelDir, d)).isDirectory()
            );
            if (trackDirs.length === 0) {
                throw new Error('No track output directory found');
            }
            const trackDir = path.join(modelDir, trackDirs[0]);
            const srcVocals = path.join(trackDir, 'vocals.wav');
            const srcInstruments = path.join(trackDir, 'no_vocals.wav');

            if (!fs.existsSync(srcVocals) || !fs.existsSync(srcInstruments)) {
                throw new Error('Stem WAV files not found in Demucs output');
            }

            // Move to cache directory
            if (!fs.existsSync(songStemDir)) fs.mkdirSync(songStemDir, { recursive: true });
            fs.renameSync(srcVocals, vocalsPath);
            fs.renameSync(srcInstruments, instrumentsPath);

            console.log(`[Stems] Separation complete for ${songId}`);
            stemJobs.set(songId, { status: 'ready', progress: 100 });

        } catch (moveErr) {
            console.error(`[Stems] Failed to move stem files for ${songId}:`, moveErr.message);
            stemJobs.set(songId, { status: 'error', error: moveErr.message });
        }

        // Cleanup temp dir
        try { fs.rmSync(tempOutDir, { recursive: true, force: true }); } catch {}
    });

    proc.on('error', (err) => {
        console.error(`[Stems] Failed to spawn Demucs for ${songId}:`, err.message);
        stemJobs.set(songId, { status: 'error', error: err.message });
        try { fs.rmSync(tempOutDir, { recursive: true, force: true }); } catch {}
    });
});

// GET /stream/stems/:songId/:stem - Stream a separated stem (vocals or instruments)
app.get('/stream/stems/:songId/:stem', (req, res) => {
    const { songId, stem } = req.params;
    if (!UUID_RE.test(songId)) return res.status(400).send('Invalid song ID');

    const stemFile = stem === 'vocals' ? 'vocals.wav' : 'no_vocals.wav';
    const filePath = path.join(STEMS_DIR, songId, stemFile);

    if (!isPathWithin(filePath, STEMS_DIR) || !fs.existsSync(filePath)) {
        return res.status(404).send('Stem not found');
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(filePath, { start, end });
        res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${fileSize}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': chunksize,
            'Content-Type': 'audio/wav',
            'Cache-Control': 'private, max-age=86400',
        });
        file.pipe(res);
    } else {
        res.writeHead(200, {
            'Content-Length': fileSize,
            'Content-Type': 'audio/wav',
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'private, max-age=86400',
        });
        fs.createReadStream(filePath).pipe(res);
    }
});

// POST /api/server/shutdown - Graceful shutdown for desktop app
app.post('/api/server/shutdown', (req, res) => {
    res.json({ ok: true, message: 'Server shutting down' });
    setTimeout(() => {
        try { if (db && db.close) db.close(); } catch(e) {}
        console.log('[Server] Graceful shutdown complete.');
        process.exit(0);
    }, 50);
});

console.log('[BOOT] Mounting API endpoints & audio streaming...');

function saveServerPort(port) {
    try {
        const targetPath = path.join(USER_DATA_DIR, 'server-config.json');
        const dir = path.dirname(targetPath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(targetPath, JSON.stringify({ port }, null, 2));
    } catch (e) {
        console.warn('[Baladio] Failed to save server port:', e.message);
    }
}

function getLocalIpAddresses() {
    try {
        const interfaces = os.networkInterfaces();
        const addresses = [];
        for (const name of Object.keys(interfaces)) {
            for (const iface of interfaces[name]) {
                if (iface.family === 'IPv4' && !iface.internal) {
                    addresses.push(iface.address);
                }
            }
        }
        return addresses;
    } catch { return []; }
}

function startListening(targetPort) {
    const srv = app.listen(targetPort, () => {
        PORT = targetPort;
        console.log(`[BOOT] Baladio server ready on port ${PORT}`);
        console.log(`  > Local:   http://localhost:${PORT}`);
        const ips = getLocalIpAddresses();
        ips.forEach(ip => console.log(`  > Network: http://${ip}:${PORT}`));
        if (isTermux) {
            console.log('[TERMUX] Server is running in Termux (Android) environment.');
        }
    });

    srv.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.warn(`[BOOT] Port ${targetPort} is occupied by another application. Permanently assigning next port...`);
            const nextPort = targetPort + 1;
            saveServerPort(nextPort);
            startListening(nextPort);
        } else {
            console.error('[Server Error]', err);
        }
    });
}

startListening(PORT);