# Changelog

## [5.0.0] - 2027-01-01
### Added
- **Discord Rich Presence**: Optional local IPC integration displaying track metadata, live playback progress timestamps, play/pause status badges, and optional iTunes cover art (privacy-first, opt-in).
- **Collections & Year Recaps**: Offline local analytics recap generator featuring horizontal story slides, listening age, monthly mood/behavioral chapters, relationship-style Sound Statuses, shareable text summaries, and PNG/ZIP card exports.
- **Evolving Streak Flames**: Duolingo-inspired daily streak tracker with a procedural Three.js evolving flame, rolling 7-day timeline, expandable streak calendar, streak freezes, and flame archive under Collections.
- **Discover View & Taste Suggestions**: Dedicated **Discover** sidebar view with personalized search keyword suggestions derived from local listening habits, skeleton loading states, infinite scroll pagination, download speed metrics, and **Try Again** retry support for failed downloads.
- **Interactive Walkthrough**: One-time guided visual walkthrough for new users highlighting core app features, replayable anytime from **Collections**.
- **Artist Tag Bank**: Individual artist pill cards in the track metadata editor with an offline artist name and portrait bank for instant autocomplete across tracks.
- **New Track Indicator**: Displays a temporary **New** badge for 24 hours on recently downloaded or imported songs.
- **Console Shortcut**: Added `C` shortcut to toggle the Developer Console and enabled text selection inside console logs.

### Changed
- **React.js UI Migration**: Migrated the entire frontend—including the main player, desktop widgets, and startup splash screen—to React 19, Vite, Zustand, TanStack Query/Virtual, Radix UI, Lucide icons, and Framer Motion.
- **Modernized Settings Workspace**: Redesigned Settings with searchable sidebar navigation (**General**, **Playback & Visuals**, **Desktop Widget**, **Privacy & Data**, **Updates & About**), grouped preference cards, and formatted Third-Party Licenses rendering.
- **Redesigned Audio Effects Popover**: Replaced the vertical range wall with grouped horizontal Radix UI sliders for Spatial 8D, Reverb (`Plate` / `Room`), and center-zero bipolar EQ (`Bass` / `Treble`), plus inline toggles and double-click reset.
- **Audio Visualizers**: Updated canvas visualizers with center-weighted harmonic bar placement across **Standard**, **Oscilloscope**, **Minimal**, and **Mirrored** modes, leaving the canvas clean when paused.
- **Fullscreen & Synced Lyrics**: Polished fullscreen lyrics typography, spacing, and scroll tracking, and filtered out blank/`null` lyric results from upstream providers.
- **Manage & Discovery Split**: Separated YouTube **Discover** into its own page and unified **Manage** tools for lyrics and cover art.
- **Explore & Playlist Performance**: Virtualized the Explore song grid for smooth fast-wheel scrolling, refined playlist cards, and improved drag-to-reorder playlist arrangement.
- **Theme Switch Reveal**: Circular View Transition animation expanding smoothly from the theme toggle button without post-transition flicker.
- **Apple-Style Emojis**: Unified iOS-style emoji rendering across playlists, track titles, artists, and interface labels.
- **Player Bar Alignment**: Fixed-width current playback timestamp so the seek bar stays stationary during playback, and matched the standard seek bar thickness to the paused wavy seek bar.

### Removed
- **Incognito Mode & Extra Visual Presets**: Removed the Incognito toggle, Spectrum visualizer, and extra alternate fullscreen shader backgrounds.

### Fixed
- **Desktop Widgets**: Fixed Pill and Mini widget sizing constraints so widgets align flush against screen edges and taskbars, improved light-theme readability, and calibrated dominant cover-art contrast for controls.
- **Notifications**: Standardized notification cards and automatically dismissed lyric-picker notifications once a match is chosen.

## [4.0.0] - 2026-11-28
### Added
- **Split 8D Audio**: Separates vocals and instruments with Demucs (when installed) for 8D panning, with normal 8D as a fallback.
- **Incognito Mode**: Toggle in Settings to pause saving listening history, analytics, and download records.
- **Downloads Center**: Dedicated Downloads modal and badge with a flash animation when downloads start.
- **Queue Shuffle**: Added a Shuffle button to the Play Queue modal and made the modal wider.
- **Notification Toasts**: Slide-in toasts when new notifications arrive.
- **Multiple Exports at Once**: Export several songs at the same time with separate progress toasts.
- **Minimize to Tray Button**: Added a tray button to the title bar and fixed the maximize/restore icon state.
- **Random Song Button**: Added a random track button to the player bar (`R` shortcut).
- **Desktop Mini Player**: Floating always-on-top widget when minimized (Pill, Card, and Mini Player layouts) with wavy seek bar, handle-only dragging, and 5 themes.
- **Search Keyboard Controls**: Use `ArrowUp`, `ArrowDown`, `Enter`, and `Escape` in search results, and `/` to focus search.
- **Developer Tools**: Added test toast buttons, Force Notifications, live client log capture, and `.log` file export.
- **MIT License**: Switched the project to the MIT License and added third-party license notices.

### Changed
- **Material You Splash Screen**: Updated the startup splash screen to match Material You styling.
- **Embedded Cover Art**: Uploaded cover art is now saved directly into MP3 file tags.

### Fixed
- **Settings Radio Highlights**: Fixed multiple radio options lighting up at once.
- **Widget Screen Bounds**: Kept the widget inside the taskbar/dock area across monitors.
- **Silent Startup**: Fixed "Launch on System Startup" opening the window instead of starting in the tray.
- **Slow Seeking**: Fixed the 1-second delay when skipping or seeking through a track.
- **Split 8D Freeze**: Fixed instrument audio freezing when minimizing the app.
- **Loudness & Playback Persistence**: Fixed loudness normalization and playback stats not reliably saving and loading from the database.

## [3.1.0] - 2026-10-18
### Added
- **Revised Build Detection**: Detects updated builds released under the same version tag.
- **Update Progress Details**: Shows download speed and time remaining in the updater.
- **More Languages in Lyrics**: Added font support for Japanese, Korean, Chinese, Malayalam, Hindi, and Arabic lyrics.
- **Cinematic Lyrics**: Bigger word-by-word lyrics with glow and smoother scaling.

### Changed
- **Update Banner & Light Mode**: Matched the update banner to the app theme, including light mode.
- **About Logo**: Replaced the placeholder note icon with the Baladio logo.

### Fixed
- **Update Downloads**: Fixed GitHub release download redirects failing.
- **Top Lyrics Sizing**: Kept top lyrics to 3 lines with proper cover art size.
- **Update Relaunch**: Fixed the app closing early before the installer finished.

## [3.0.0] - 2026-10-17
### Added
- **Desktop App**: Moved Baladio from a browser app to a standalone desktop app (Windows, macOS, Linux).
- **Custom Title Bar**: Added a compact title bar with page title and window controls.
- **System Tray**: Added tray icon, menu, and silent startup option.
- **Close to Tray**: Toggle in Settings to minimize to tray on close instead of quitting.
- **Play Queue**: Added a queue drawer (`Q` to open) with a "Next in Queue" list.
- **Smooth Top Lyrics**: Reworked top lyrics scrolling to animate smoothly like side lyrics.
- **Startup Splash Screen**: Shows loading progress while the app starts up.
- **Auto-Updater**: Check for, download, and install updates right from Settings.
- **Built-in yt-dlp**: Downloads and manages `yt-dlp` automatically for YouTube search and downloads.
- **Shortcuts**: Added `Ctrl+Shift+O` to open the songs folder and disabled accidental `Ctrl+R`/`F5` reloads.
- **Custom Folders**: Pick your own songs and export folders in Settings.
- **Export Toasts**: Stackable progress toasts while songs export.
- **In-App Changelog & License**: View release notes and license info in About.
- **Auto Builds**: Builds Windows, macOS, and Linux installers automatically on release.

### Fixed
- **Offline MP3 Export**: Fixed MP3 exports crashing when offline.
- **Default Cover Reset**: Fixed old default cover art sticking around after resetting it.
- **Search Queue Order**: Playing from search, playlists, or explore no longer jumps back into alphabetical library order.
- **Server Restart**: Fixed the old background server staying alive during restarts.
- **Missing License Info**: Fixed the license showing as "Unknown" in packaged builds.
- **Back Button History**: Pressing previous now steps back through songs you actually played.
- **Empty Library Button**: Fixed the "Discover Music" button not opening Discovery when the library is empty.
- **Default Songs Folder**: Standardized the default songs folder to `Music/songs`.
- **Offline Window Controls**: Kept window controls working even if the local server stops.
- **Audio Routing**: Fixed spatial audio setup across Windows and Linux.

## [2.5.0] - 2026-08-29
### Added
- **Better Reverb**: Tuned the reverb sound for cleaner spatial depth.
- **Room & Plate Modes**: Switch between Room and Plate reverb styles.
- **Reset Effects Button**: Added a button to reset all audio effects at once.

### Fixed
- **YouTube Downloads**: Improved fallback formats and error messages when a download fails.

## [2.4.0] - 2026-08-19
### Added
- **Settings Menu**: Added a centralized Settings modal.
- **Resume Playback**: Option to auto-play where you left off on startup.
- **iTunes Cover Art**: Automatically grabs high-res album art for songs without covers.
- **Cover Art Priority**: Option to prefer online art over local file covers.
- **Custom Default Cover**: Upload or reset a fallback cover image for artwork-free songs.
- **Reset Analytics**: Clear listening history and stats from Settings.

### Fixed
- **Cover Art Editor**: Added a modal to upload custom covers or revert iTunes art per song.

## [2.3.0] - 2026-08-18
### Added
- **Synced Lyrics**: Fetches synced lyrics automatically (local `.lrc` files still come first).
- **Lyrics Layout**: Choose between Side and Top lyrics layouts.
- **Notification Center**: Added a bell menu for background updates and alerts.
- **Lyrics Match Picker**: Lets you pick from close lyric matches when an exact match isn't found.

### Fixed
- **Home Stats**: Fixed home page stats showing `-` after switching pages.
- **Back Button Overlap**: Fixed the Back button clipping behind the search bar on hover.
- **Lyrics Layout Jump**: Stopped fullscreen cover art from shifting while lyrics load.
- **Duplicate Alerts**: Stopped repeat notifications from piling up for the same song.

## [2.2.0] - 2026-08-15
### Added
- **Media Keys**: Added support for keyboard media keys and lock screen controls.
- **Up Next Toast**: Shows what's playing next 10 seconds before a track ends.
- **Loading Animations**: Added startup loading animations and cursor glow polish.
- **Volume Normalization**: Evens out loudness across tracks.
- **Volume Snap**: Volume slider snaps cleanly to 100%.
- **Dynamic Accent Color**: Player controls match the colors of the current album art.

### Fixed
- **Media Metadata**: Fixed lock screen and OS media info not updating reliably.

## [2.1.0] - 2026-08-12
### Added
- **SQLite Storage**: Switched analytics storage from JSON to SQLite.
- **Stable Song IDs**: Tracked songs by ID instead of filename.
- **Play Threshold**: Only counts a song as played after 20 seconds of listening.
- **Artist Splitting**: Splits multi-artist tags (`&`, `,`) for top artist stats.
- **Tag Editor**: Edit song title and artist in-app, with optional file renaming.

### Fixed
- **Empty Stats**: Fixed empty stats showing `undefined` instead of `0`.
- **Playlist Reordering**: Reduced cover art flicker when dragging songs in playlists.

## [2.0.1] - 2026-07-31
### Added
- **Mobile Layout**: Improved layout on smaller screens.

### Fixed
- **Rename Checkbox**: Cleaned up the rename-on-save checkbox styling.
- **Download Artifact**: Fixed a blue flash on the banner during downloads.

### Changed
- **Logo & Banner**: Updated the app logo and header banner.
- **Cursor Glow**: Adjusted the default cursor glow size.

## [2.0.0] - 2026-07-20
### Added
- **Local Music Player**: Play local `.mp3` and `.mp4` files offline.
- **Audio Effects**: 8D Audio, Reverb, and playback speed (`0.5x` - `2x`).
- **Light & Dark Themes**: Glass-style UI with theme switching.
- **Playlists**: Create, rename, delete, and add custom covers to playlists.
- **Cover Art Support**: Reads embedded art, grabs MP4 thumbnails, or uses a default cover.
- **Home Stats**: Streaks, top playlists, and top artists.
- **Explore View**: Browse and sort your full library.
- **Fullscreen Player**: Fullscreen mode with lyrics, effects, and album backdrop.
- **Tag Editor**: Edit track title and artist directly in the app.
- **Cursor Glow**: Ambient cursor glow in fullscreen mode.

### Fixed
- **Initial Volume**: Fixed volume not initializing properly on first load.
