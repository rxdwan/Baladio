# Third-Party Licenses and Notice Audit

This document provides a factual, in-depth licensing audit of third-party software, libraries, binary distributions, external tools, fonts, and assets bundled with or utilized by **Baladio**.

---

## 1. Baladio Core Software License
**Baladio's original source code** is licensed under the **MIT License**.
See the [LICENSE](LICENSE) file for the full text.

> **Important Licensing Distinction**:  
> Baladio's own application code is permissively licensed under MIT. However, binary release packages (e.g. Windows `.exe` installers, macOS `.dmg`, Linux `.deb`/`.AppImage`) bundle third-party software—most notably a statically-linked **FFmpeg** binary under **GNU GPL v3** and **lamejs** under **GNU LGPL-3.0**. Distribution of these packaged releases is therefore governed by the combined terms of those licenses.

---

## 2. Deep Dive: Bundled FFmpeg Binaries (`ffmpeg-static@5.3.0`)

### A. Redistribution Verification
- **Does Baladio redistribute FFmpeg binaries?**  
  **YES.** In [`package.json`](package.json), the `build` configuration includes:
  ```json
  "files": [ "node_modules/**/*" ],
  "asarUnpack": [ "node_modules/ffmpeg-static/**/*" ]
  ```
  During CI builds (`.github/workflows/build.yml`), `npm ci` triggers `node install.js`, downloading the platform-specific FFmpeg binary into `node_modules/ffmpeg-static/`. `electron-builder` packs this binary directly into the distributed Windows NSIS `.exe` installer, macOS `.dmg`, and Linux `.deb` packages inside `app.asar.unpacked/node_modules/ffmpeg-static/`.
- **Verdict**: Baladio **does not** merely download FFmpeg at runtime. Release installers physically redistribute compiled FFmpeg binaries to end users.

---

### B. Binary Provenance & Build Configurations Across Platforms

`ffmpeg-static@5.3.0` resolves to GitHub release tag **`b6.1.1`** (`https://github.com/eugeneware/ffmpeg-static/releases/tag/b6.1.1`), which supplies pre-compiled static FFmpeg **6.1.1** binaries:

| Platform / Architecture | Upstream Source & Builder | Version | Build Configuration & GPL Components | Effective License |
| :--- | :--- | :--- | :--- | :--- |
| **Windows x64 (`win32-x64`)** | [Gyan.dev](https://www.gyan.dev/ffmpeg/builds/) | `6.1.1-essentials_build` | Built from commit [`e38092ef93`](https://github.com/FFmpeg/FFmpeg/commit/e38092ef93). Configured with `--enable-gpl`. Includes `libx264`, `libx265`, `libxvid`, `libvidstab`, `postproc`. | **GNU GPL v3** |
| **Windows x86 (`win32-ia32`)** | [sudo-nautilus/FFmpeg-Builds-Win32](https://github.com/sudo-nautilus/FFmpeg-Builds-Win32/) | `6.1.1` | Static build with GPL libraries enabled. | **GNU GPL v3** |
| **Linux (`linux-x64`, `arm64`, `armhf`, `ia32`)** | [John Van Sickle](https://johnvansickle.com/ffmpeg/) | `6.1.1-static` | Built with `--enable-gpl`. Statically links `libx264`, `libx265`, `postproc`, etc. | **GNU GPL v3** |
| **macOS (`darwin-x64` Intel)** | [Evermeet](https://evermeet.cx/pub/ffmpeg/) | `6.1.1` | Static build compiled with `--enable-gpl`. | **GNU GPL v3** |
| **macOS (`darwin-arm64` / ARM64)** | [OSXExperts](https://osxexperts.net/) | `6.1.1` | Static build compiled with `--enable-gpl`. | **GNU GPL v3** |

*All binaries distributed across Windows, Linux, and macOS contain GPL-licensed modules. None of these builds are LGPL-only.*

---

### C. GPL v3 Redistribution Obligations for Release Packages
Because the release installers convey compiled GPL v3 binaries, redistributors must satisfy **Section 6 of GNU GPL v3 ("Conveying Non-Source Forms")**:
1. **License Text**: Every recipient of the binary package must receive a copy of the **GNU General Public License v3**.
2. **Copyright & Warranty Notices**: The package must retain all notices stating that the GPL applies and disclaiming warranties.
3. **Corresponding Source Code Access**: Under Section 6(b) or 6(d), because binaries are distributed over a network (e.g. GitHub Releases), the distributor **must provide equivalent access to the Corresponding Source code of FFmpeg 6.1.1 in the same way, through the same place, at no further charge**, or provide a valid written offer.

---

### D. Current Compliance Status for FFmpeg: **[ACTION REQUIRED / UNRESOLVED]**
- **Missing from GitHub Releases**: The release notes and release assets on GitHub currently do not provide a clear link or offer to the exact corresponding source code of FFmpeg 6.1.1 (commit `e38092ef93` / Gyan.dev / John Van Sickle sources).
- **Installer License Notice**: The NSIS installer and DMG do not display or present the bundled GPL-3.0 license alongside Baladio's MIT notice.
- **Architectural Separation**: Baladio's application code invokes FFmpeg via `child_process.spawn()` (`fluent-ffmpeg`), which avoids in-memory C-level linking. However, redistributing the binary inside the installer still triggers binary distribution obligations under GPL v3 Section 6.

---

## 3. Deep Dive: Bundled `lamejs` Script (`LGPL-3.0`)

### A. Upstream Provenance
- **Upstream Project**: [`lamejs`](https://github.com/zhuker/lamejs) by Alex Zhukov.
- **Lineage**: A JavaScript port of `jump3r` (Java), which is a port of the LAME MP3 encoder (`libmp3lame`, `http://lame.sourceforge.net/`).
- **Declared License**: **GNU Lesser General Public License, version 3.0 (LGPL-3.0)**.

### B. Upstream Licensing Terms
As specified in `node_modules/lamejs/LICENSE`:
1. Use as a separate file/script (`lame.min.js`).
2. Acknowledge the use of LAME and link to `http://lame.sourceforge.net/` and `https://github.com/zhuker/lamejs`.
3. Retain copyright notices and LGPL-3.0 declaration.
4. Any modifications made to `lamejs` must be released under LGPL-3.0.

### C. Current Compliance Status for `lamejs`: **[RESOLVED]**
- [x] **Attribution Header**: Added the required copyright and LGPL-3.0 attribution header to [`public/vendor/lame.min.js`](public/vendor/lame.min.js).
- [x] **Library Replaceability**: `lame.min.js` is loaded as an unbundled, separate client-side script file, allowing end users to inspect or replace the component as required by LGPL-3.0.
- [x] **Modifications**: No core algorithmic modifications were made to the encoder logic (only a global window assignment fallback).

---

## 4. External CLI Tools & AI Engines (Runtime Download / Invocation)

| Tool / Engine | License | Provenance & Upstream | Bundled in Installer? | Compliance Status |
| :--- | :--- | :--- | :--- | :--- |
| **`yt-dlp`** | **The Unlicense** (Public Domain) | [yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp) | **NO.** Downloaded at runtime into user `AppData` upon first YouTube action. | **COMPLIANT** (Unrestricted public domain dedication). |
| **`demucs`** | **MIT** | [facebookresearch/demucs](https://github.com/facebookresearch/demucs) | **NO.** Invoked via user's local Python environment (`pip install demucs`). | **COMPLIANT** (Permissive MIT license, separate environment). |

---

## 5. Web Assets, Fonts, & Media

| Asset | License | Attribution | Compliance Status |
| :--- | :--- | :--- | :--- |
| **Inter Font** | **SIL Open Font License 1.1 (OFL-1.1)** | Rasmus Andersson / Google Fonts | **COMPLIANT** (Permits embedding & bundling). |
| **Noto Sans Fonts** | **SIL Open Font License 1.1 (OFL-1.1)** | Google Fonts | **COMPLIANT** (Permits embedding & bundling). |
| **Lucide / Feather Icons** | **MIT** | Lucide Contributors / Cole Bemis | **COMPLIANT** (Permissive MIT license). |
| **Update Chime (`update-sound.wav`)** | **Mixkit License** (Free for use in video, game, podcast, and application projects) | Mixkit / bundled in `public/assets/` | **COMPLIANT** (Permissive royalty-free usage). |

---

## 6. Complete Direct Dependencies Table

| Package | Version | Declared License | Bundled in Releases? | Compliance Notes |
| :--- | :--- | :--- | :--- | :--- |
| `better-sqlite3` | `13.0.3` | **MIT** | Yes (`asarUnpack`) | Fully permissive |
| `cors` | `2.8.6` | **MIT** | Yes | Fully permissive |
| `express` | `4.22.1` | **MIT** | Yes | Fully permissive |
| `ffmpeg-static` | `5.3.0` | **GPL-3.0-or-later** | Yes (`asarUnpack`) | **Requires GPL v3 source offer and license distribution** |
| `fluent-ffmpeg` | `2.1.3` | **MIT** | Yes | Fully permissive wrapper |
| `jintr` | `3.3.1` | **MIT** | Yes | Fully permissive |
| `lamejs` | `1.2.1` | **LGPL-3.0** | Yes (`public/vendor`) | LGPL-3.0 terms apply; header notice added |
| `multer` | `1.4.5-lts.2` | **MIT** | Yes | Fully permissive |
| `music-metadata` | `7.14.0` | **MIT** | Yes | Fully permissive |
| `node-id3` | `0.2.9` | **MIT** | Yes | Fully permissive |
| `cross-env` | `7.0.3` | **MIT** | Dev only (No) | Permissive build tool |
| `electron` | `44.5.1` | **MIT** | Dev only (Framework) | Permissive framework |
| `electron-builder` | `25.1.8` | **MIT** | Dev only (No) | Permissive packager |

---

## 7. Transitive Dependencies Audit (367 Packages)

- **Permissive Licenses (365 packages / 99.5%)**:
  - MIT: 283
  - ISC: 51
  - Apache-2.0: 11
  - BSD-2-Clause: 6
  - BlueOak-1.0.0: 6
  - BSD-3-Clause: 3
  - Public Domain / WTFPL: 3
  - Python-2.0: 1
  - BSD: 1
- **Copyleft / Weak-Copyleft (2 packages / 0.5%)**:
  - `lamejs`: LGPL-3.0 (Weak copyleft)
  - `ffmpeg-static`: GPL-3.0-or-later (Strong copyleft binary)

---

## 8. Concrete Pre-Release Compliance Checklist

Before publishing release packages (e.g. `.exe`, `.dmg`, `.deb`), the following steps must be completed:

### Immediate Action Items
- [x] **Add attribution header to `public/vendor/lame.min.js`**: Crediting Alex Zhukov, LAME, and declaring LGPL-3.0.
- [x] **Verify `update-sound.wav` Audio Asset**: Verified as covered by the royalty-free Mixkit License.
- [x] **Include `THIRD_PARTY_LICENSES.md` in Release Builds**: Bundled via `package.json` `files` configuration alongside `LICENSE`.
- [x] **Add a "Third-Party Licenses" button in About Settings**: Accessible directly in the Baladio desktop interface with offline viewing.
- [ ] **Publish FFmpeg Source Code Offer in GitHub Releases**:  
  On every GitHub Release where installer binaries are distributed, add an explicit notice under the release description:
  > **Third-Party Open Source Notice:**
  > This release packages pre-compiled binaries of FFmpeg 6.1.1 licensed under the GNU General Public License v3.0 (GPLv3). In accordance with GPLv3 Section 6, the corresponding source code for these builds is available at:
  > - FFmpeg 6.1.1 source code: https://github.com/FFmpeg/FFmpeg/commit/e38092ef93
  > - Windows builds (Gyan.dev): https://www.gyan.dev/ffmpeg/builds/
  > - Linux static builds (John Van Sickle): https://johnvansickle.com/ffmpeg/
  > - macOS static builds (Evermeet): https://evermeet.cx/pub/ffmpeg/

---

## 9. Architectural Alternatives & Trade-Offs for FFmpeg

If you wish to eliminate all GPL redistribution obligations entirely in future releases, consider the following architectural options:

| Strategy | Implementation | Trade-Offs |
| :--- | :--- | :--- |
| **Option 1: Keep Current Architecture (Bundled `ffmpeg-static`)** | Continue bundling FFmpeg in `asarUnpack`. Comply with GPLv3 Section 6 by providing the license text and source code offer on GitHub Releases and in the app. | **Pros**: Completely offline; works immediately out-of-the-box on all machines.<br>**Cons**: Release packages are ~80MB larger; requires active GPL compliance maintenance for binary redistribution. |
| **Option 2: Dynamic Runtime Download (Same as `yt-dlp`)** | Remove `ffmpeg-static` from `package.json` dependencies. On first launch or first export/normalization, download the platform binary into user `AppData` from an external URL. | **Pros**: Baladio's installer never redistributes a GPL binary; installer size drops by ~80MB; 100% pure MIT distribution.<br>**Cons**: First launch requires internet connection to download FFmpeg (~80MB); features requiring FFmpeg fail offline until downloaded. |
| **Option 3: System-Installed FFmpeg Detection** | Check `PATH` for system `ffmpeg`. If missing, prompt user to install FFmpeg or click a button to download it. | **Pros**: Purest architectural decoupling; zero licensing burden on Baladio.<br>**Cons**: Poor out-of-the-box user experience for non-technical users. |
