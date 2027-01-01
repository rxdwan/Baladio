// src/components/ChangelogModal.jsx
// Changelog & Third-Party Licenses modal built with Radix UI Dialog + Framer Motion.

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  FileText,
  Minus,
  Plus,
  RefreshCw,
  ShieldAlert,
  Square,
  Wrench,
  X,
} from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { useUIStore } from '../stores/useUIStore.js';
import EmojiText from './AppleEmoji.jsx';

const BADGE_MAP = {
  added: ['cl-badge-added', 'Added', Plus],
  fixed: ['cl-badge-fixed', 'Fixed', Wrench],
  changed: ['cl-badge-changed', 'Changed', RefreshCw],
  deprecated: ['cl-badge-deprecated', 'Deprecated', AlertTriangle],
  removed: ['cl-badge-removed', 'Removed', Minus],
  security: ['cl-badge-security', 'Security', ShieldAlert],
};

function parseReleases(md) {
  const lines = md.split('\n');
  const releases = [];
  let currentRelease = null;
  let currentGroup = null;

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const releaseMatch = line.match(/^## \[(.+?)\]\s*-\s*(.+)$/);
    if (releaseMatch) {
      if (currentRelease) releases.push(currentRelease);
      currentRelease = { version: releaseMatch[1], date: releaseMatch[2].trim(), groups: [] };
      currentGroup = null;
      continue;
    }
    if (!currentRelease) continue;

    const groupMatch = line.match(/^### (.+)$/);
    if (groupMatch) {
      currentGroup = { name: groupMatch[1].trim().toLowerCase(), items: [] };
      currentRelease.groups.push(currentGroup);
      continue;
    }

    const itemMatch = line.match(/^- (.+)$/);
    if (itemMatch && currentGroup) {
      const boldMatch = itemMatch[1].match(/^\*\*(.+?)\*\*:\s*(.+)$/);
      currentGroup.items.push(
        boldMatch
          ? { label: boldMatch[1], text: boldMatch[2] }
          : { label: null, text: itemMatch[1] }
      );
    }
  }
  if (currentRelease) releases.push(currentRelease);
  return releases;
}

// Safe inline Markdown renderer (links, code, bold, italic) -> React nodes
function renderInlineMarkdown(text, keyPrefix = 'in') {
  const tokens = [];
  const pattern = /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIdx = 0;
  let match;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIdx) {
      tokens.push(text.slice(lastIdx, match.index));
    }
    const tok = match[0];
    const key = `${keyPrefix}-${idx++}`;
    if (tok.startsWith('[')) {
      const linkMatch = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const label = linkMatch[1];
        const href = linkMatch[2];
        const isHttp = /^https?:\/\//i.test(href);
        if (isHttp) {
          tokens.push(
            <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="md-link">
              {renderInlineMarkdown(label, `${key}-l`)}
            </a>
          );
        } else {
          tokens.push(<code key={key} className="md-inline-code">{label.replace(/`/g, '')}</code>);
        }
      }
    } else if (tok.startsWith('`')) {
      tokens.push(<code key={key} className="md-inline-code">{tok.slice(1, -1)}</code>);
    } else if (tok.startsWith('**')) {
      tokens.push(<strong key={key}>{renderInlineMarkdown(tok.slice(2, -2), `${key}-b`)}</strong>);
    } else if (tok.startsWith('*')) {
      tokens.push(<em key={key}>{tok.slice(1, -1)}</em>);
    }
    lastIdx = match.index + tok.length;
  }

  if (lastIdx < text.length) {
    tokens.push(text.slice(lastIdx));
  }
  return tokens;
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

function isTableSeparator(line) {
  const trimmed = line.trim();
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(trimmed);
}

function MarkdownDocument({ content }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="md-hr" />);
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const codeLines = [];
      const start = i;
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre key={`code-${start}`} className="md-code-block">
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const lvl = headingMatch[1].length;
      const Tag = lvl === 1 ? 'h2' : lvl === 2 ? 'h3' : 'h4';
      blocks.push(
        <Tag key={`h-${i}`} className={`md-heading md-h${lvl}`}>
          {renderInlineMarkdown(headingMatch[2], `h-${i}`)}
        </Tag>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines = [];
      const start = i;
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(
        <blockquote key={`q-${start}`} className="md-blockquote">
          {quoteLines.map((ql, qi) => (
            <p key={qi}>{renderInlineMarkdown(ql, `q-${start}-${qi}`)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Markdown pipe table
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const start = i;
      const headers = splitTableRow(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes('|') && !/^---+$/.test(lines[i].trim())) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div key={`tbl-${start}`} className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi}>{renderInlineMarkdown(h, `th-${start}-${hi}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {headers.map((_, ci) => (
                    <td key={ci}>{renderInlineMarkdown(row[ci] || '', `td-${start}-${ri}-${ci}`)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Bullet or ordered list
    if (/^(?:-|\*|\d+\.)\s+/.test(trimmed)) {
      const start = i;
      const isOrdered = /^\d+\./.test(trimmed);
      const items = [];
      while (i < lines.length) {
        const curTrim = lines[i].trim();
        if (/^(?:-|\*|\d+\.)\s+/.test(curTrim)) {
          items.push(curTrim.replace(/^(?:-|\*|\d+\.)\s+/, ''));
          i += 1;
        } else if (/^\s{2,}\S/.test(lines[i]) && items.length > 0) {
          items[items.length - 1] += ` ${curTrim}`;
          i += 1;
        } else {
          break;
        }
      }
      const ListTag = isOrdered ? 'ol' : 'ul';
      blocks.push(
        <ListTag key={`list-${start}`} className="md-list">
          {items.map((itemText, idx) => {
            const taskMatch = itemText.match(/^\[(x|X| )\]\s+(.+)$/);
            if (taskMatch) {
              const checked = taskMatch[1].toLowerCase() === 'x';
              return (
                <li key={idx} className="md-task-item">
                  {checked
                    ? <CheckSquare size={14} strokeWidth={2.2} className="md-task-icon is-checked" />
                    : <Square size={14} strokeWidth={2} className="md-task-icon" />}
                  <span>{renderInlineMarkdown(taskMatch[2], `li-${start}-${idx}`)}</span>
                </li>
              );
            }
            return <li key={idx}>{renderInlineMarkdown(itemText, `li-${start}-${idx}`)}</li>;
          })}
        </ListTag>
      );
      continue;
    }

    // Normal paragraph
    const pLines = [];
    const start = i;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(?:#{1,4}\s|```|>\s?|---+$|(?:-|\*|\d+\.)\s)/.test(lines[i].trim()) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      pLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={`p-${start}`} className="md-paragraph">
        {renderInlineMarkdown(pLines.join(' '), `p-${start}`)}
      </p>
    );
  }

  return <div className="md-rendered-doc">{blocks}</div>;
}

async function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

export default function ChangelogModal() {
  const { open, mode } = useUIStore((s) => s.changelogModal);
  const closeChangelogModal = useUIStore((s) => s.closeChangelogModal);

  const [releases, setReleases] = useState(null);
  const [licenseText, setLicenseText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setError('');

    if (mode === 'licenses') {
      setReleases(null);
      setLicenseText('');
      setLoading(true);
      fetch('/api/third-party-licenses')
        .then(async (res) => {
          if (!res.ok) throw new Error('Failed to load third-party licenses document.');
          return res.text();
        })
        .then((text) => {
          if (!cancelled) {
            setLicenseText(text);
            setLoading(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setError('Failed to load third-party licenses.');
            setLoading(false);
          }
        });
      return () => { cancelled = true; };
    }

    const cached = localStorage.getItem('baladio_cached_changelog');
    if (cached) {
      setReleases(parseReleases(cached));
      setLoading(false);
    } else {
      setReleases(null);
      setLoading(true);
    }

    if (navigator.onLine || !cached) {
      (async () => {
        let md = null;
        try {
          const gh = await fetchWithTimeout('https://raw.githubusercontent.com/rxdwan/baladio/main/CHANGELOG.md', 8000);
          if (gh.ok) {
            const t = await gh.text();
            if (t && t.trim()) md = t;
          }
        } catch {}

        if (!md) {
          try {
            const local = await fetchWithTimeout('/api/changelog', 3000);
            if (local.ok) {
              const t = await local.text();
              if (t && t.trim()) md = t;
            }
          } catch {}
        }

        if (cancelled) return;
        if (md) {
          localStorage.setItem('baladio_cached_changelog', md);
          setReleases(parseReleases(md));
          setLoading(false);
        } else if (!cached) {
          setError('Could not load changelog. Connect to the internet to view release history.');
          setLoading(false);
        }
      })();
    }

    return () => { cancelled = true; };
  }, [open, mode]);

  const isLicenses = mode === 'licenses';

  return (
    <ModalDialog
      open={open}
      onClose={closeChangelogModal}
      id="changelog-modal"
      backdropClassName="modal-overlay"
      contentClassName="changelog-modal-inner"
      title={isLicenses ? 'Third-Party Licenses & Notices' : "What's New in Baladio"}
    >
      <div className="changelog-modal-header">
        <div className="changelog-header-left">
          <div className="changelog-header-icon">
            <FileText size={18} strokeWidth={2} />
          </div>
          <div>
            <div className="changelog-header-title">
              {isLicenses ? 'Third-Party Licenses & Notices' : "What's New in Baladio"}
            </div>
            <div className="changelog-header-sub">
              {isLicenses ? 'Open-source attribution & notices' : 'Release history & updates'}
            </div>
          </div>
        </div>
        <button
          id="btn-changelog-close"
          className="changelog-close-btn"
          aria-label="Close"
          onClick={closeChangelogModal}
        >
          <X size={16} strokeWidth={2.5} />
        </button>
      </div>

      <div id="changelog-content" className="changelog-body">
        {loading && !releases && !licenseText && (
          <span style={{ color: 'var(--text-secondary)' }}>
            {isLicenses ? 'Loading licenses…' : 'Loading changelog…'}
          </span>
        )}
        {error && <span style={{ color: 'var(--danger-text)' }}>{error}</span>}
        {isLicenses && licenseText && <MarkdownDocument content={licenseText} />}
        {!isLicenses && releases && releases.map((rel) => (
          <div key={`${rel.version}-${rel.date}`} className="cl-release">
            <div className="cl-release-meta">
              <div className="cl-version">v{rel.version}</div>
              <div className="cl-date">{rel.date}</div>
            </div>
            <div className="cl-release-body">
              {rel.groups.map((g, gi) => {
                const [badgeClass, badgeLabel, BadgeIcon] = BADGE_MAP[g.name] || ['cl-badge-changed', g.name, RefreshCw];
                return (
                  <div key={`${g.name}-${gi}`} className="cl-group">
                    <div className="cl-group-header">
                      <span className={`cl-badge ${badgeClass}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <BadgeIcon size={12} strokeWidth={2.4} />
                        {badgeLabel}
                      </span>
                    </div>
                    <ul className="cl-items">
                      {g.items.map((it, ii) => (
                        <li key={ii} className="cl-item">
                          {it.label ? <><strong><EmojiText text={it.label} />:</strong> <EmojiText text={it.text} /></> : <EmojiText text={it.text} />}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </ModalDialog>
  );
}
