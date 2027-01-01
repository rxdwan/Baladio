// src/components/PlaylistCover.jsx
// Shared playlist cover renderer: custom cover image, 4-tile mosaic, single cover, or default music note icon.
import React from 'react';
import { Music } from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';

export default function PlaylistCover({ playlist, songs, cacheBust }) {
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);
  const coverBustMap = useLibraryStore((s) => s.coverBustMap);
  const bust = cacheBust || (playlist?.id ? coverBustMap[`playlist_${playlist.id}`] : null) || playlist?.coverUpdatedAt || 1;

  if (playlist?.hasCover) {
    return (
      <img
        src={`/api/playlist-cover/${playlist.id}?t=${bust}`}
        alt=""
        className="playlist-card-cover"
        draggable={false}
        decoding="async"
        onDragStart={(e) => e.preventDefault()}
        onError={(e) => { e.currentTarget.style.display = 'none'; }}
      />
    );
  }

  if (songs.length >= 4) {
    return (
      <div className="mosaic">
        {songs.slice(0, 4).map((song) => (
          <img
            key={song.id}
            src={getCoverUrl(song)}
            alt=""
            draggable={false}
            decoding="async"
            onDragStart={(e) => e.preventDefault()}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/api/cover/default';
            }}
          />
        ))}
      </div>
    );
  }

  if (songs.length > 0) {
    return (
      <img
        src={getCoverUrl(songs[0])}
        alt=""
        className="playlist-card-cover"
        draggable={false}
        decoding="async"
        onDragStart={(e) => e.preventDefault()}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = '/api/cover/default';
        }}
      />
    );
  }

  return (
    <div className="mosaic-default">
      <Music size={28} strokeWidth={1.8} />
    </div>
  );
}
