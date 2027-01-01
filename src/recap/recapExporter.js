// src/recap/recapExporter.js
// 100% Local High-DPI Widescreen (1920x1080) Canvas Exporter, Pure-JS ZIP Bundler, & Discord Text Summary.

import { buildRecapSlides } from './recapEngine.js';

const CARD_W = 1920;
const CARD_H = 1080;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * Pure-JS Store-mode ZIP builder (zero dependencies, 100% offline).
 */
export function buildZipBlob(files) {
  const encoder = new TextEncoder();
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const data = file.data;
    const crc = crc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localChunks.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralChunks.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralChunks.reduce((s, c) => s + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localChunks, ...centralChunks, eocd], { type: 'application/zip' });
}

function loadImageSafe(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 2500);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 6) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let lineCount = 0;
  let curY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(`${line.slice(0, Math.max(0, line.length - 1))}…`, x, curY);
        return curY + lineHeight;
      }
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

function truncateToWidth(ctx, text, maxWidth) {
  const s = String(text || '');
  if (ctx.measureText(s).width <= maxWidth) return s;
  let lo = 0;
  let hi = s.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (ctx.measureText(`${s.slice(0, mid)}…`).width <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  return `${s.slice(0, Math.max(1, lo))}…`;
}

function drawBaseBackground(ctx, coverImg, blurCovers, accent = '#c084fc') {
  const grad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  grad.addColorStop(0, '#0D0E12');
  grad.addColorStop(0.55, '#16141F');
  grad.addColorStop(1, '#0D0E12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  if (coverImg && !blurCovers) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.filter = 'blur(48px) saturate(1.4)';
    const scale = Math.max(CARD_W / coverImg.width, CARD_H / coverImg.height);
    const dw = coverImg.width * scale;
    const dh = coverImg.height * scale;
    ctx.drawImage(coverImg, (CARD_W - dw) / 2, (CARD_H - dh) / 2, dw, dh);
    ctx.restore();
  }

  const g1 = ctx.createRadialGradient(CARD_W * 0.84, CARD_H * 0.2, 20, CARD_W * 0.84, CARD_H * 0.2, 620);
  g1.addColorStop(0, `${accent}40`);
  g1.addColorStop(1, 'transparent');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const g2 = ctx.createRadialGradient(CARD_W * 0.14, CARD_H * 0.82, 20, CARD_W * 0.14, CARD_H * 0.82, 560);
  g2.addColorStop(0, 'rgba(129, 140, 248, 0.22)');
  g2.addColorStop(1, 'transparent');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const scrim = ctx.createLinearGradient(0, 0, CARD_W, 0);
  scrim.addColorStop(0, 'rgba(13, 14, 18, 0.72)');
  scrim.addColorStop(0.5, 'rgba(13, 14, 18, 0.42)');
  scrim.addColorStop(1, 'rgba(13, 14, 18, 0.68)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
}

function drawChromeHeaderAndFooter(ctx, logoImg, yearLabel, slideNum, totalSlides) {
  ctx.save();
  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, 88, 56, 46, 46, 12);
    ctx.clip();
    ctx.drawImage(logoImg, 88, 56, 46, 46);
    ctx.restore();
  }
  ctx.fillStyle = '#F5F4F8';
  ctx.font = '700 28px Inter, "Segoe UI", sans-serif';
  ctx.fillText('BALADIO', 150, 88);

  ctx.fillStyle = '#C8B6FF';
  ctx.font = '600 22px Inter, "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${yearLabel} YEAR RECAP`, CARD_W - 88, 86);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(200, 182, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(88, CARD_H - 96);
  ctx.lineTo(CARD_W - 88, CARD_H - 96);
  ctx.stroke();

  ctx.fillStyle = 'rgba(245, 244, 248, 0.62)';
  ctx.font = '600 20px Inter, "Segoe UI", sans-serif';
  ctx.fillText('ZERO-SERVER LOCAL RECAP', 88, CARD_H - 52);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(200, 182, 255, 0.8)';
  ctx.fillText(`${slideNum} / ${totalSlides}`, CARD_W - 88, CARD_H - 52);
  ctx.restore();
}

function drawCoverBox(ctx, coverImg, x, y, size, radius, blurCovers) {
  ctx.save();
  drawRoundedRect(ctx, x, y, size, size, radius);
  ctx.clip();
  if (coverImg) {
    if (blurCovers) ctx.filter = 'blur(28px) brightness(0.7)';
    const scale = Math.max(size / coverImg.width, size / coverImg.height);
    const dw = coverImg.width * scale;
    const dh = coverImg.height * scale;
    ctx.drawImage(coverImg, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
  } else {
    const g = ctx.createLinearGradient(x, y, x + size, y + size);
    g.addColorStop(0, '#312e81');
    g.addColorStop(1, '#7e22ce');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, size, size);
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, x, y, size, size, radius);
  ctx.stroke();
  ctx.restore();
}

function drawGlassPanel(ctx, x, y, w, h, radius = 26) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 182, 255, 0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/**
 * Render any slide object at 1920x1080 landscape PNG Blob.
 */
export async function renderRecapSlideToPngBlob(slideIdx, recap, { getCoverUrl } = {}) {
  const slides = buildRecapSlides(recap);
  const slide = slides[Math.min(Math.max(0, slideIdx), slides.length - 1)];
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');

  const blurCovers = Boolean(recap?.privacy?.blurCovers);
  const logoImg = await loadImageSafe('/assets/logo.png');

  let targetSongId = null;
  if (slide.kind === 'first-spin' && recap.introTrack?.songId) targetSongId = recap.introTrack.songId;
  else if (slide.kind === 'top-tracks' && recap.topTracks?.[0]?.songId) targetSongId = recap.topTracks[0].songId;
  else if (slide.kind === 'month' && slide.month?.topTrackId) targetSongId = slide.month.topTrackId;
  else if (slide.kind === 'poster' && recap.topTracks?.[0]?.songId) targetSongId = recap.topTracks[0].songId;

  const coverUrl = targetSongId && typeof getCoverUrl === 'function'
    ? getCoverUrl({ id: targetSongId })
    : targetSongId
      ? `/api/cover/${targetSongId}`
      : null;
  const coverImg = await loadImageSafe(coverUrl);

  const slideAccent = slide.kind === 'month' ? slide.month.accent : '#c084fc';
  drawBaseBackground(ctx, coverImg, blurCovers, slideAccent);
  drawChromeHeaderAndFooter(ctx, logoImg, recap.yearLabel, slideIdx + 1, slides.length);

  const left = 96;
  const rightX = 990;
  const fullW = CARD_W - left * 2;
  const halfW = 820;

  switch (slide.kind) {
    case 'opening': {
      const cx = 490;
      const cy = 540;
      for (let r = 300; r >= 150; r -= 34) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = r === 300 ? 'rgba(192,132,252,0.5)' : 'rgba(200,182,255,0.16)';
        ctx.lineWidth = r === 300 ? 4 : 2;
        ctx.stroke();
      }
      if (logoImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 120, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(logoImg, cx - 120, cy - 120, 240, 240);
        ctx.restore();
      }

      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 26px Inter, "Segoe UI", sans-serif';
      ctx.fillText('LOCAL EDITION · ZERO CLOUD TRACKING', 920, 320);

      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 96px Inter, "Segoe UI", sans-serif';
      ctx.fillText(`Your ${recap.yearLabel}`, 920, 440);
      ctx.fillStyle = '#c084fc';
      ctx.fillText('Year Recap', 920, 548);

      ctx.fillStyle = 'rgba(245, 244, 248, 0.8)';
      ctx.font = '500 32px Inter, "Segoe UI", sans-serif';
      wrapText(
        ctx,
        recap.isEmpty
          ? 'No plays logged yet — enable Sample Preview or listen to tracks to craft your archive.'
          : `${recap.totals.totalPlays} qualified plays across ${recap.totals.uniqueTracks} tracks and ${recap.recordedMonths.length} active months, distilled strictly on-device.`,
        920,
        635,
        880,
        46,
        3
      );
      break;
    }

    case 'first-spin': {
      drawCoverBox(ctx, coverImg, left + 40, 240, 560, 36, blurCovers);
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 26px Inter, "Segoe UI", sans-serif';
      ctx.fillText('WHERE IT ALL BEGAN', 760, 260);
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 68px Inter, "Segoe UI", sans-serif';
      ctx.fillText('Your Opening Needle Drop', 760, 345);

      if (recap.introTrack) {
        ctx.fillStyle = '#F5F4F8';
        ctx.font = '800 50px Inter, "Segoe UI", sans-serif';
        ctx.fillText(truncateToWidth(ctx, recap.introTrack.title, 1020), 760, 455);
        ctx.fillStyle = '#C8B6FF';
        ctx.font = '600 34px Inter, "Segoe UI", sans-serif';
        ctx.fillText(`${truncateToWidth(ctx, recap.introTrack.artist, 800)} · ${recap.introTrack.dateStr}`, 760, 515);

        drawGlassPanel(ctx, 760, 575, 1040, 255, 28);
        ctx.fillStyle = 'rgba(245, 244, 248, 0.9)';
        ctx.font = '500 32px Inter, "Segoe UI", sans-serif';
        wrapText(ctx, recap.introTrack.copy, 805, 655, 950, 48, 4);
      } else {
        drawGlassPanel(ctx, 760, 450, 1040, 260, 28);
        ctx.fillStyle = 'rgba(245, 244, 248, 0.82)';
        ctx.font = '500 32px Inter, "Segoe UI", sans-serif';
        wrapText(ctx, recap.totals.copy, 805, 540, 950, 48, 3);
      }
      break;
    }

    case 'totals': {
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 26px Inter, "Segoe UI", sans-serif';
      ctx.fillText('TIME SPENT LISTENING', left, 240);
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 144px Inter, "Segoe UI", sans-serif';
      ctx.fillText(recap.totals.totalMinutes.toLocaleString(), left, 405);
      ctx.fillStyle = '#c084fc';
      ctx.font = '700 48px Inter, "Segoe UI", sans-serif';
      ctx.fillText('Minutes Logged Offline', left, 480);

      drawGlassPanel(ctx, left, 545, halfW, 200, 24);
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '600 30px Inter, "Segoe UI", sans-serif';
      wrapText(ctx, recap.totals.timeCapsule, left + 36, 620, halfW - 72, 44, 3);

      ctx.fillStyle = 'rgba(245,244,248,0.82)';
      ctx.font = '500 28px Inter, "Segoe UI", sans-serif';
      wrapText(ctx, recap.totals.copy, left, 815, halfW, 42, 3);

      const gridStats = [
        ['Qualified Plays', String(recap.totals.totalPlays)],
        ['Unique Tracks', String(recap.totals.uniqueTracks)],
        ['Unique Artists', String(recap.totals.uniqueArtists)],
        ['Completion Rate', `${recap.totals.completionRate}%`],
      ];
      gridStats.forEach(([label, val], idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bw = 395;
        const bh = 270;
        const bx = rightX + col * (bw + 30);
        const by = 240 + row * (bh + 30);
        drawGlassPanel(ctx, bx, by, bw, bh, 26);
        ctx.fillStyle = '#C8B6FF';
        ctx.font = '600 24px Inter, "Segoe UI", sans-serif';
        ctx.fillText(label, bx + 34, by + 76);
        ctx.fillStyle = '#F5F4F8';
        ctx.font = '800 72px Inter, "Segoe UI", sans-serif';
        ctx.fillText(val, bx + 34, by + 185);
      });
      break;
    }

    case 'top-tracks': {
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 26px Inter, "Segoe UI", sans-serif';
      ctx.fillText('ON CONSTANT ROTATION', left, 230);
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 66px Inter, "Segoe UI", sans-serif';
      ctx.fillText('Your Top 5 Tracks', left, 315);

      if (recap.topTracks.length) {
        drawCoverBox(ctx, coverImg, left, 365, 320, 26, blurCovers);
        ctx.fillStyle = '#C8B6FF';
        ctx.font = '700 22px Inter, "Segoe UI", sans-serif';
        ctx.fillText('#1 ANTHEM', left + 355, 415);
        ctx.fillStyle = '#F5F4F8';
        ctx.font = '800 42px Inter, "Segoe UI", sans-serif';
        wrapText(ctx, recap.topTracks[0].title, left + 355, 475, 450, 52, 2);
        ctx.fillStyle = 'rgba(245,244,248,0.72)';
        ctx.font = '600 28px Inter, "Segoe UI", sans-serif';
        ctx.fillText(truncateToWidth(ctx, recap.topTracks[0].artist, 450), left + 355, 610);

        ctx.fillStyle = 'rgba(245,244,248,0.82)';
        ctx.font = '500 28px Inter, "Segoe UI", sans-serif';
        wrapText(ctx, recap.topTrackCopy, left, 765, halfW, 42, 3);

        recap.topTracks.forEach((t, idx) => {
          const y = 215 + idx * 140;
          drawGlassPanel(ctx, rightX, y, halfW, 120, 20);
          ctx.fillStyle = idx === 0 ? '#c084fc' : '#C8B6FF';
          ctx.font = '800 38px Inter, "Segoe UI", sans-serif';
          ctx.fillText(`#${t.rank}`, rightX + 30, y + 73);
          ctx.fillStyle = '#F5F4F8';
          ctx.font = '700 28px Inter, "Segoe UI", sans-serif';
          ctx.fillText(truncateToWidth(ctx, t.title, 470), rightX + 112, y + 54);
          ctx.fillStyle = 'rgba(245,244,248,0.6)';
          ctx.font = '500 22px Inter, "Segoe UI", sans-serif';
          ctx.fillText(truncateToWidth(ctx, t.artist, 470), rightX + 112, y + 92);

          ctx.textAlign = 'right';
          ctx.fillStyle = '#C8B6FF';
          ctx.font = '700 26px Inter, "Segoe UI", sans-serif';
          ctx.fillText(`${t.plays} plays`, rightX + halfW - 30, y + 56);
          ctx.fillStyle = 'rgba(245,244,248,0.52)';
          ctx.font = '500 20px Inter, "Segoe UI", sans-serif';
          ctx.fillText(`${t.completionRate}% done`, rightX + halfW - 30, y + 90);
          ctx.textAlign = 'left';
        });
      }
      break;
    }

    case 'top-artists': {
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 26px Inter, "Segoe UI", sans-serif';
      ctx.fillText(`VOICES OF ${recap.yearLabel.toUpperCase()}`, left, 230);
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 66px Inter, "Segoe UI", sans-serif';
      ctx.fillText('Your Top 5 Artists', left, 315);

      if (recap.topArtists.length) {
        drawGlassPanel(ctx, left, 370, halfW, 310, 28);
        ctx.fillStyle = '#c084fc';
        ctx.font = '700 24px Inter, "Segoe UI", sans-serif';
        ctx.fillText(`#1 ARTIST · ${recap.topArtists[0].badge.toUpperCase()}`, left + 38, 438);
        ctx.fillStyle = '#F5F4F8';
        ctx.font = '800 64px Inter, "Segoe UI", sans-serif';
        ctx.fillText(truncateToWidth(ctx, recap.topArtists[0].artist, halfW - 76), left + 38, 526);
        ctx.fillStyle = '#C8B6FF';
        ctx.font = '700 32px Inter, "Segoe UI", sans-serif';
        ctx.fillText(`${recap.topArtists[0].share}% of plays · ${recap.topArtists[0].plays} spins`, left + 38, 608);

        ctx.fillStyle = 'rgba(245,244,248,0.82)';
        ctx.font = '500 28px Inter, "Segoe UI", sans-serif';
        wrapText(ctx, recap.topArtistCopy, left, 755, halfW, 42, 3);

        recap.topArtists.forEach((a, idx) => {
          const y = 215 + idx * 140;
          drawGlassPanel(ctx, rightX, y, halfW, 120, 20);
          ctx.fillStyle = idx === 0 ? '#c084fc' : '#C8B6FF';
          ctx.font = '800 38px Inter, "Segoe UI", sans-serif';
          ctx.fillText(`#${a.rank}`, rightX + 30, y + 73);
          ctx.fillStyle = '#F5F4F8';
          ctx.font = '700 28px Inter, "Segoe UI", sans-serif';
          ctx.fillText(truncateToWidth(ctx, a.artist, 470), rightX + 112, y + 54);
          ctx.fillStyle = 'rgba(200,182,255,0.75)';
          ctx.font = '600 22px Inter, "Segoe UI", sans-serif';
          ctx.fillText(a.badge, rightX + 112, y + 92);

          ctx.textAlign = 'right';
          ctx.fillStyle = '#F5F4F8';
          ctx.font = '800 30px Inter, "Segoe UI", sans-serif';
          ctx.fillText(`${a.share}%`, rightX + halfW - 30, y + 56);
          ctx.fillStyle = 'rgba(245,244,248,0.55)';
          ctx.font = '500 20px Inter, "Segoe UI", sans-serif';
          ctx.fillText(`${a.plays} plays`, rightX + halfW - 30, y + 90);
          ctx.textAlign = 'left';
        });
      }
      break;
    }

    case 'month': {
      const m = slide.month;
      ctx.fillStyle = m.accent || '#C8B6FF';
      ctx.font = '700 26px Inter, "Segoe UI", sans-serif';
      ctx.fillText(
        `LISTENING ARC · CHAPTER ${slide.chapterNumber} OF ${slide.totalChapters}${m.plotTwist ? ' · PLOT TWIST' : ''}`,
        left,
        245
      );
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 84px Inter, "Segoe UI", sans-serif';
      ctx.fillText(m.name, left, 345);
      ctx.fillStyle = m.accent || '#c084fc';
      ctx.font = '800 50px Inter, "Segoe UI", sans-serif';
      ctx.fillText(truncateToWidth(ctx, m.nickname, halfW + 80), left, 428);

      drawGlassPanel(ctx, left, 490, halfW + 40, 270, 28);
      ctx.fillStyle = 'rgba(245,244,248,0.9)';
      ctx.font = '500 32px Inter, "Segoe UI", sans-serif';
      wrapText(ctx, m.story, left + 40, 575, halfW - 40, 48, 4);

      if (slide.skippedMonths?.length) {
        ctx.fillStyle = 'rgba(245,244,248,0.56)';
        ctx.font = '500 22px Inter, "Segoe UI", sans-serif';
        ctx.fillText(
          `Skipped quiet months with no recorded plays: ${slide.skippedMonths.join(', ')}`,
          left,
          845
        );
      }

      drawGlassPanel(ctx, rightX + 40, 245, 780, 600, 30);
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 22px Inter, "Segoe UI", sans-serif';
      ctx.fillText('MONTHLY SNAPSHOT', rightX + 82, 315);

      const rows = [
        ['Minutes Listened', `${m.minutes.toLocaleString()} min`],
        ['Qualified Plays', `${m.plays} plays`],
        ['Month Top Track', m.topTrack || '—'],
        ['Month Top Artist', `${m.topArtist || '—'}${m.artistShare ? ` (${m.artistShare}%)` : ''}`],
      ];
      rows.forEach(([lbl, val], idx) => {
        const ry = 390 + idx * 112;
        ctx.fillStyle = 'rgba(245,244,248,0.58)';
        ctx.font = '600 22px Inter, "Segoe UI", sans-serif';
        ctx.fillText(lbl, rightX + 82, ry);
        ctx.fillStyle = '#F5F4F8';
        ctx.font = '700 34px Inter, "Segoe UI", sans-serif';
        ctx.fillText(truncateToWidth(ctx, val, 690), rightX + 82, ry + 44);
      });
      break;
    }

    case 'month-empty': {
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 26px Inter, "Segoe UI", sans-serif';
      ctx.fillText('LISTENING ARC', left, 270);
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 68px Inter, "Segoe UI", sans-serif';
      ctx.fillText('No Recorded Months Yet', left, 360);
      drawGlassPanel(ctx, left, 430, fullW, 250, 28);
      ctx.fillStyle = 'rgba(245,244,248,0.85)';
      ctx.font = '500 32px Inter, "Segoe UI", sans-serif';
      wrapText(
        ctx,
        'All 12 months were skipped because no qualified plays are recorded yet. Play music in Baladio or switch on Sample Preview.',
        left + 44,
        525,
        fullW - 88,
        48,
        3
      );
      break;
    }

    case 'status': {
      drawGlassPanel(ctx, left, 220, fullW, 650, 36);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 28px Inter, "Segoe UI", sans-serif';
      ctx.fillText(`YOUR RELATIONSHIP WITH SOUND · ${recap.soundStatus.badge}`, CARD_W / 2, 330);

      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 96px Inter, "Segoe UI", sans-serif';
      ctx.fillText(recap.soundStatus.title, CARD_W / 2, 465);

      ctx.fillStyle = 'rgba(245,244,248,0.86)';
      ctx.font = '500 36px Inter, "Segoe UI", sans-serif';
      wrapText(ctx, recap.soundStatus.subtitle, CARD_W / 2, 570, 1280, 52, 2);

      ctx.fillStyle = '#c084fc';
      ctx.font = '600 32px Inter, "Segoe UI", sans-serif';
      wrapText(ctx, recap.soundStatus.reason, CARD_W / 2, 740, 1280, 48, 2);
      ctx.textAlign = 'left';
      break;
    }

    case 'age': {
      const ageObj = recap.listeningAge || {};
      const ageDisplay = ageObj.age !== null && ageObj.age !== undefined ? String(ageObj.age) : '—';
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 26px Inter, "Segoe UI", sans-serif';
      ctx.fillText('SONIC TIMELINE · LISTENING AGE', left, 240);

      ctx.fillStyle = '#F5F4F8';
      ctx.font = '900 184px Inter, "Segoe UI", sans-serif';
      ctx.fillText(ageDisplay, left, 435);

      ctx.fillStyle = '#c084fc';
      ctx.font = '800 42px Inter, "Segoe UI", sans-serif';
      ctx.fillText(`${ageObj.eraLabel || 'Timeless Ear'} · ${ageObj.badge || ''}`, left, 505);

      drawGlassPanel(ctx, left, 560, halfW, 270, 26);
      ctx.fillStyle = 'rgba(245, 244, 248, 0.9)';
      ctx.font = '500 30px Inter, "Segoe UI", sans-serif';
      wrapText(ctx, ageObj.copy || '', left + 36, 638, halfW - 72, 46, 4);

      const ageCards = [
        ['Era Anchor', ageObj.avgReleaseYear ? String(ageObj.avgReleaseYear) : 'Behavior-Modeled'],
        ['Peak Decade', ageObj.dominantDecade || (ageObj.nightPct >= 50 ? 'After-Dark Mix' : 'Mixed Eras')],
        ['Completion Soul', `${recap.totals.completionRate}%`],
        ['Sound Signal', ageObj.source === 'tags' ? `${ageObj.taggedSharePct}% Tag Match` : 'Listening Rhythm'],
      ];
      ageCards.forEach(([label, val], idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bw = 395;
        const bh = 270;
        const bx = rightX + col * (bw + 30);
        const by = 240 + row * (bh + 30);
        drawGlassPanel(ctx, bx, by, bw, bh, 26);
        ctx.fillStyle = '#C8B6FF';
        ctx.font = '600 24px Inter, "Segoe UI", sans-serif';
        ctx.fillText(label, bx + 34, by + 76);
        ctx.fillStyle = '#F5F4F8';
        ctx.font = '800 44px Inter, "Segoe UI", sans-serif';
        ctx.fillText(truncateToWidth(ctx, val, bw - 68), bx + 34, by + 175);
      });
      break;
    }

    case 'place': {
      drawGlassPanel(ctx, left, 220, halfW, 650, 32);
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 24px Inter, "Segoe UI", sans-serif';
      ctx.fillText(`VIBE-MATCHED PLACE (NO GPS) · ${recap.listeningPlace.badge}`, left + 42, 300);
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 62px Inter, "Segoe UI", sans-serif';
      wrapText(ctx, recap.listeningPlace.name, left + 42, 410, halfW - 84, 76, 3);
      ctx.fillStyle = 'rgba(245,244,248,0.82)';
      ctx.font = '500 32px Inter, "Segoe UI", sans-serif';
      wrapText(ctx, recap.listeningPlace.description, left + 42, 650, halfW - 84, 48, 3);

      drawGlassPanel(ctx, rightX, 220, halfW, 650, 32);
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '700 36px Inter, "Segoe UI", sans-serif';
      ctx.fillText(`Daily Rhythm · ${recap.dopamine.clockSplit.dominantLabel}`, rightX + 42, 305);

      const hist = recap.dopamine.clockSplit.histogram;
      const maxH = Math.max(1, ...hist);
      const chartX = rightX + 42;
      const chartW = halfW - 84;
      const chartBaseY = 670;
      const barStep = chartW / 24;
      hist.forEach((v, hr) => {
        const bh = Math.max(12, Math.round((v / maxH) * 280));
        const bx = chartX + hr * barStep + 4;
        ctx.fillStyle = hr >= 21 || hr < 5 ? '#c084fc' : '#818cf8';
        drawRoundedRect(ctx, bx, chartBaseY - bh, barStep - 8, bh, 6);
        ctx.fill();
      });

      ctx.fillStyle = 'rgba(245,244,248,0.84)';
      ctx.font = '500 28px Inter, "Segoe UI", sans-serif';
      wrapText(ctx, recap.dopamine.clockSplit.copy, rightX + 42, 745, halfW - 84, 42, 2);
      break;
    }

    case 'deep-cuts': {
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 26px Inter, "Segoe UI", sans-serif';
      ctx.fillText('DOPAMINE DEEP CUTS', left, 230);
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 66px Inter, "Segoe UI", sans-serif';
      ctx.fillText('Streaks & Obsessions', left, 312);

      const cards = [
        {
          kicker: 'DEEPEST RABBIT HOLE',
          headline: recap.dopamine.rabbitHole
            ? `${recap.dopamine.rabbitHole.minutes} min\n${recap.dopamine.rabbitHole.dateStr}`
            : 'No marathon day yet',
          body: recap.dopamine.rabbitHole?.copy || 'Play a marathon session to unlock your deepest day.',
        },
        {
          kicker: 'LONGEST STREAK',
          headline: `${recap.dopamine.longestStreak.days} Consecutive\nDays`,
          body: recap.dopamine.longestStreak.copy || 'Spin daily to build a streak.',
        },
        {
          kicker: 'ONE-HIT OBSESSION (24H)',
          headline: recap.dopamine.oneHitObsession
            ? `${recap.dopamine.oneHitObsession.count} Plays\nin 24 Hours`
            : 'No replay frenzy yet',
          body: recap.dopamine.oneHitObsession?.copy || 'Replay a track multiple times in 24h to claim this crown.',
        },
      ];

      const colW = (fullW - 56) / 3;
      cards.forEach((c, idx) => {
        const cx = left + idx * (colW + 28);
        drawGlassPanel(ctx, cx, 380, colW, 500, 30);
        ctx.fillStyle = '#c084fc';
        ctx.font = '700 22px Inter, "Segoe UI", sans-serif';
        ctx.fillText(c.kicker, cx + 36, 445);

        ctx.fillStyle = '#F5F4F8';
        ctx.font = '800 44px Inter, "Segoe UI", sans-serif';
        const lines = c.headline.split('\n');
        lines.forEach((ln, li) => {
          ctx.fillText(truncateToWidth(ctx, ln, colW - 72), cx + 36, 525 + li * 56);
        });

        ctx.fillStyle = 'rgba(245,244,248,0.82)';
        ctx.font = '500 26px Inter, "Segoe UI", sans-serif';
        wrapText(ctx, c.body, cx + 36, 680, colW - 72, 40, 4);
      });
      break;
    }

    case 'poster':
    default: {
      drawCoverBox(ctx, coverImg, left, 200, 260, 28, blurCovers);
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 24px Inter, "Segoe UI", sans-serif';
      ctx.fillText(`${recap.yearLabel.toUpperCase()} SOUND IDENTITY`, left + 298, 252);
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 58px Inter, "Segoe UI", sans-serif';
      ctx.fillText(truncateToWidth(ctx, recap.soundStatus.title, 780), left + 298, 326);
      ctx.fillStyle = '#c084fc';
      ctx.font = '800 44px Inter, "Segoe UI", sans-serif';
      ctx.fillText(`${recap.totals.totalMinutes.toLocaleString()} minutes`, left + 298, 392);
      ctx.fillStyle = 'rgba(245,244,248,0.72)';
      ctx.font = '500 26px Inter, "Segoe UI", sans-serif';
      ctx.fillText(
        `${recap.totals.totalPlays} plays · ${recap.listeningAge?.age ? `Age ${recap.listeningAge.age} · ` : ''}${recap.dopamine.longestStreak.days}d streak · ${recap.recordedMonths.length} active months`,
        left + 298,
        444
      );

      // Right poster summary block
      drawGlassPanel(ctx, 1180, 200, 644, 260, 26);
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 22px Inter, "Segoe UI", sans-serif';
      ctx.fillText('LISTENING PLACE', 1218, 262);
      ctx.fillStyle = '#F5F4F8';
      ctx.font = '800 38px Inter, "Segoe UI", sans-serif';
      ctx.fillText(truncateToWidth(ctx, recap.listeningPlace.name, 568), 1218, 320);
      ctx.fillStyle = '#c084fc';
      ctx.font = '600 24px Inter, "Segoe UI", sans-serif';
      ctx.fillText('https://rxdwan.github.io/baladio-product-page/', 1218, 412);

      // Top Artists & Top Tracks side by side
      const colW = (fullW - 32) / 2;
      drawGlassPanel(ctx, left, 505, colW, 405, 28);
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 24px Inter, "Segoe UI", sans-serif';
      ctx.fillText('TOP ARTISTS', left + 36, 565);
      recap.topArtists.slice(0, 5).forEach((a, i) => {
        ctx.fillStyle = '#F5F4F8';
        ctx.font = '600 28px Inter, "Segoe UI", sans-serif';
        ctx.fillText(truncateToWidth(ctx, `${i + 1}. ${a.artist} (${a.share}%)`, colW - 72), left + 36, 628 + i * 54);
      });

      const rx = left + colW + 32;
      drawGlassPanel(ctx, rx, 505, colW, 405, 28);
      ctx.fillStyle = '#C8B6FF';
      ctx.font = '700 24px Inter, "Segoe UI", sans-serif';
      ctx.fillText('TOP TRACKS', rx + 36, 565);
      recap.topTracks.slice(0, 5).forEach((t, i) => {
        ctx.fillStyle = '#F5F4F8';
        ctx.font = '600 28px Inter, "Segoe UI", sans-serif';
        ctx.fillText(truncateToWidth(ctx, `${i + 1}. ${t.title} — ${t.plays} plays`, colW - 72), rx + 36, 628 + i * 54);
      });
      break;
    }
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
  });
}

export function triggerBlobDownload(blob, filename) {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function exportSingleSlidePng(slideIdx, recap, opts = {}) {
  const blob = await renderRecapSlideToPngBlob(slideIdx, recap, opts);
  const safeYear = String(recap.yearLabel || '2026').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
  triggerBlobDownload(blob, `baladio-recap-${safeYear}-card-${slideIdx + 1}.png`);
}

export async function exportAllSlidesZip(recap, opts = {}) {
  const slides = buildRecapSlides(recap);
  const entries = [];
  for (let i = 0; i < slides.length; i++) {
    const blob = await renderRecapSlideToPngBlob(i, recap, opts);
    if (!blob) continue;
    const buf = new Uint8Array(await blob.arrayBuffer());
    entries.push({
      name: `${String(i + 1).padStart(2, '0')}-${slides[i].id}.png`,
      data: buf,
    });
  }
  const zipBlob = buildZipBlob(entries);
  const safeYear = String(recap.yearLabel || '2026').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
  triggerBlobDownload(zipBlob, `baladio-recap-${safeYear}-all-cards.zip`);
}

export function buildDiscordMarkdownSummary(recap) {
  if (!recap || recap.isEmpty) {
    return `**Baladio ${recap?.yearLabel || '2026'} Recap** — Zero-Server Local Recap\nNo qualified plays yet!\nhttps://rxdwan.github.io/baladio-product-page/`;
  }

  const lines = [
    `**My Baladio ${recap.yearLabel} Year Recap** *(Zero-Server Local Recap)*`,
    `- **${recap.totals.totalMinutes.toLocaleString()} minutes** across **${recap.totals.totalPlays} plays** (${recap.totals.completionRate}% completion)`,
    `- Sound Status: **${recap.soundStatus.title}** — ${recap.soundStatus.badge}`,
    ...(recap.listeningAge?.age ? [`- Listening Age: **${recap.listeningAge.age}** (${recap.listeningAge.eraLabel})`] : []),
    `- Listening Place: **${recap.listeningPlace.name}**`,
  ];

  if (recap.topTracks.length) {
    lines.push('', '**Top Tracks:**');
    recap.topTracks.forEach((t) => {
      lines.push(`${t.rank}. **${t.title}** — ${t.artist} (${t.plays} plays)`);
    });
  }

  if (recap.topArtists.length) {
    lines.push('', '**Top Artists:**');
    recap.topArtists.forEach((a) => {
      lines.push(`${a.rank}. **${a.artist}** — ${a.plays} plays (${a.share}%)`);
    });
  }

  if (recap.dopamine.longestStreak?.days) {
    lines.push('', `- Longest Streak: **${recap.dopamine.longestStreak.days} days**`);
  }
  if (recap.dopamine.rabbitHole) {
    lines.push(`- Deepest Rabbit Hole: **${recap.dopamine.rabbitHole.minutes} min** on ${recap.dopamine.rabbitHole.dateStr}`);
  }

  lines.push('', 'https://rxdwan.github.io/baladio-product-page/');
  return lines.join('\n');
}
