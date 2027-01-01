// src/components/AppleEmoji.jsx
// Renders Apple iOS color emojis across all OSes using the local offline sprite sheet
// (/assets/apple-emoji-64.png + src/utils/appleEmojiData.json).
import React from 'react';
import emojiData from '../utils/appleEmojiData.json';

const { cols, rows, map } = emojiData;
const MAYBE_EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{2B00}-\u{2BFF}\u{203C}\u{2049}\u{3030}\u{303D}\u{3297}\u{3299}\u200D\uFE0F\u20E3]/u;
const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null;

function toHexSequence(str) {
  const parts = [];
  for (const ch of str) {
    parts.push(ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'));
  }
  return parts.join('-');
}

function lookupCoords(grapheme) {
  const hex = toHexSequence(grapheme);
  if (map[hex]) return map[hex];
  const stripped = hex
    .split('-')
    .filter((c) => c !== 'FE0F')
    .join('-');
  if (stripped && map[stripped]) return map[stripped];
  return null;
}

export function EmojiText({ text, children }) {
  const value = text !== undefined ? text : children;
  if (value === null || value === undefined || value === false) return null;
  const str = String(value);
  if (!str || !MAYBE_EMOJI_RE.test(str)) return str;

  const segments = segmenter
    ? Array.from(segmenter.segment(str), (s) => s.segment)
    : Array.from(str);

  const out = [];
  let textBuf = '';

  const flushText = (keyPrefix) => {
    if (textBuf) {
      out.push(<React.Fragment key={keyPrefix}>{textBuf}</React.Fragment>);
      textBuf = '';
    }
  };

  segments.forEach((seg, idx) => {
    const coords = seg.length > 1 || MAYBE_EMOJI_RE.test(seg) ? lookupCoords(seg) : null;
    if (coords) {
      flushText(`t-${idx}`);
      const [x, y] = coords;
      const posX = cols > 1 ? `${(x / (cols - 1)) * 100}%` : '0%';
      const posY = rows > 1 ? `${(y / (rows - 1)) * 100}%` : '0%';
      out.push(
        <span
          key={`e-${idx}`}
          className="apple-emoji"
          role="img"
          aria-label={seg}
          style={{
            backgroundSize: `${cols * 100}% ${rows * 100}%`,
            backgroundPosition: `${posX} ${posY}`,
          }}
        />
      );
    } else {
      textBuf += seg;
    }
  });
  flushText('t-end');

  return out.length === 1 ? out[0] : <>{out}</>;
}

export default EmojiText;
