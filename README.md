<div align="center">

<img src="public/assets/banner.png" alt="logo" width="90%">

# Baladio
In French, *baladeur* means a personal stereo or portable music player. `Baladio` is a combination of "baladeur" and "audio" (**bah-LAH-dee-oh**).

**Local-first desktop music player with spatial 8D audio, synced lyrics, desktop widgets, and listening analytics.**

![Electron](https://img.shields.io/badge/Electron-Desktop-47848F?logo=electron&logoColor=white)
![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express)
![yt-dlp](https://img.shields.io/badge/yt--dlp-Integrated-red?logo=youtube&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-blue)

[Getting Started](#getting-started) · [Demucs Setup](#demucs-setup-optional) · [Keyboard Shortcuts](#keyboard-shortcuts) · [Acknowledgements](#acknowledgements) · [License](#license)

</div>

**Product Page**: [rxdwan.github.io/baladio-product-page](https://rxdwan.github.io/baladio-product-page)

<div align="center">

<a href="https://github.com/rxdwan/baladio/releases/latest" target="_blank">
  <img src="https://img.shields.io/badge/↓_Download_Latest_Release-41b467?style=for-the-badge&logo=github&logoColor=white" alt="Latest Release" />
</a>

</div>

>★ Please star this repo and support this project as I've worked really hard for it! Thank you 🫶.

---

## Getting Started

### Prebuilt Desktop App (Recommended)

Download the latest installer for your OS from **[Releases](https://github.com/rxdwan/baladio/releases)**:

* **Windows**: `.exe` installer
* **macOS**: `.dmg` (drag to Applications)
* **Linux**: `.AppImage` / `.deb`

> **Note:** On first launch, Baladio initializes its local database and downloads `yt-dlp` automatically.

### Running from Source

```bash
git clone https://github.com/rxdwan/baladio.git
cd baladio
npm install
npm run vite:build
npm run electron
```

### Adding Your Music

By default, Baladio reads music from `~/Music/songs` (you can change this anytime in **Settings > Data & Storage**). Supported formats include `.mp3`, `.m4a`, `.flac`, `.wav`, and `.ogg`.

> **Tip:** Press `Ctrl + Shift + O` (`Cmd + Shift + O` on macOS) to open your songs folder.

### Building Packages Locally

```bash
npm run electron:build:win    # Windows (.exe)
npm run electron:build:mac    # macOS (.dmg)
npm run electron:build:linux  # Linux (.AppImage / .deb)
```

---

## Demucs Setup (Optional)

Baladio's **Split 8D** mode can separate vocals and instruments using [Demucs](https://github.com/facebookresearch/demucs) (`htdemucs`). Without Demucs, Split 8D falls back to standard Mid/Side separation.

1. Make sure **Python** (`3.8+`) is installed and available on your `PATH`.
2. Install Demucs:
   ```bash
   pip install demucs
   ```
3. Verify the installation:
   ```bash
   python -m demucs --help
   ```
4. Restart Baladio, open **Audio Effects**, enable **8D**, and turn on **Split 8D**. Stems are cached locally after the first run per song.

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Play / Pause |
| `F` | Toggle fullscreen view |
| `L` | Toggle lyrics (fullscreen view) |
| `Q` | Toggle play queue |
| `R` | Play random song |
| `C` | Toggle developer console |
| `/` | Focus search |
| `M` | Mute / Unmute |
| `Esc` | Go back / Close overlay |
| `→` / `←` | Seek 5s forward / backward |
| `Shift` + `→` / `←` | Next / Previous track |
| `Ctrl` + `Shift` + `O` | Open songs folder |

---

## Acknowledgements

- [Electron](https://www.electronjs.org/)
- [React](https://react.dev/) & [Vite](https://vite.dev/)
- [Three.js](https://threejs.org/) & [Framer Motion](https://www.framer.com/motion/)
- [Express.js](https://expressjs.com/)
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
- [yt-dlp](https://github.com/yt-dlp/yt-dlp)
- [Demucs](https://github.com/facebookresearch/demucs)
- [LRCLIB](https://lrclib.net/)
- [music-metadata](https://github.com/borewit/music-metadata)
- [node-id3](https://github.com/Zazama/node-id3)
- [fluent-ffmpeg](https://github.com/fluent-ffmpeg/node-fluent-ffmpeg)

---

>★ Please star this repo and support this project as I've worked really hard for it! Thank you 🫶.

## License

Licensed under the MIT License. See [LICENSE](LICENSE) for details.  
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
