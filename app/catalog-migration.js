'use strict';

// Versioned append-only catalogue migration. The caller must commit result.state
// with one localStorage.setItem and replace live state only after that succeeds.
(function (root) {
  const VERSION = 'spotify-public-playlists-2026-12-24-v1';

  function normPart(value) {
    return String(value || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en');
  }
  function songKey(song) {
    return JSON.stringify([normPart(song && song.title), normPart(song && song.artist)]);
  }
  function trackUrl(value) {
    try {
      const url = new URL(String(value || ''));
      const match = url.hostname === 'open.spotify.com' && url.pathname.match(/^\/track\/([A-Za-z0-9]+)\/?$/);
      return match ? `https://open.spotify.com/track/${match[1]}` : '';
    } catch (error) { return ''; }
  }
  function trackId(song) {
    const direct = trackUrl(song && song.spotifyTrackUrl);
    if (direct) return direct;
    for (const source of Array.isArray(song && song.sources) ? song.sources : []) {
      const url = trackUrl(source && source.track_url);
      if (url) return url;
    }
    return '';
  }
  function playlistSources(value, track) {
    if (!Array.isArray(value)) return [];
    return value.slice(0, 12).flatMap(source => {
      if (!source || typeof source !== 'object') return [];
      let url;
      try {
        url = new URL(String(source.playlist_url || ''));
        if (url.hostname !== 'open.spotify.com' || !/^\/playlist\/[A-Za-z0-9]+\/?$/.test(url.pathname)) return [];
      } catch (error) { return []; }
      return [{
        playlist: String(source.playlist || 'Spotify playlist').slice(0, 240),
        playlist_id: String(source.playlist_id || url.pathname.split('/')[2] || '').slice(0, 80),
        playlist_url: `https://open.spotify.com${url.pathname.replace(/\/$/, '')}`,
        position: Number.isInteger(source.position) && source.position > 0 ? source.position : null,
        track_url: track
      }];
    });
  }
  function validState(state) {
    return !!(state && Array.isArray(state.songs) && state.sessions && typeof state.sessions === 'object' && !Array.isArray(state.sessions) && state.exerciseSessions && typeof state.exerciseSessions === 'object' && !Array.isArray(state.exerciseSessions));
  }
  function prepare(state, update, options) {
    options = options || {};
    if (!validState(state)) throw new TypeError('Expected a readable Guitar Crypt saved state');
    if (!update || update.id !== VERSION || !Array.isArray(update.songs)) throw new TypeError('Catalogue update ID or songs are invalid');
    const applied = new Set(Array.isArray(state.catalogUpdates) ? state.catalogUpdates.filter(id => typeof id === 'string') : []);
    if (state.seedUpdatesDisabled === true || applied.has(VERSION)) return { state, added: 0, changed: false, reason: 'already-applied-or-disabled' };

    const next = { ...state, songs: state.songs.slice(), catalogUpdates: [...applied] };
    next.catalogUpdates.push(VERSION);
    if (state.songs.length === 0) {
      // An empty saved shelf is intentional (especially after Reset all). Mark
      // this snapshot without inserting anything, so later personal songs stay safe.
      next.seedUpdatesDisabled = true;
      return { state: next, added: 0, changed: true, reason: 'empty-library-opt-out' };
    }

    const knownTrackIds = new Set();
    const usedSongIds = new Set(state.songs.map(song => String(song && song.id || '')));
    const titleArtistFallback = new Set();
    for (const song of state.songs) {
      const id = trackId(song);
      if (id) knownTrackIds.add(id);
      else titleArtistFallback.add(songKey(song));
    }
    const makeId = typeof options.makeId === 'function' ? options.makeId : url => `spotify-${url.split('/').pop()}`;
    const addedAt = Number.isFinite(options.now) ? options.now : Date.now();
    let added = 0;
    for (const row of update.songs) {
      if (!row || typeof row.title !== 'string' || !row.title.trim() || typeof row.artist !== 'string' || !row.artist.trim()) continue;
      const url = trackUrl(row.spotifyTrackUrl);
      if (!url) continue;
      // Exact Spotify recording URI is authoritative. Fall back to normalized
      // title+artist only when the old saved song has no Spotify recording ID.
      // This avoids duplicate old entries without conflating known alternate
      // recordings which share a display title and artist.
      if (knownTrackIds.has(url) || titleArtistFallback.has(songKey(row))) continue;
      const sources = playlistSources(row.sources, url);
      if (!sources.length) continue;
      const baseId = String(makeId(url, row));
      let songId = baseId, suffix = 1;
      while (usedSongIds.has(songId)) songId = `${baseId}:${suffix++}`;
      usedSongIds.add(songId);
      next.songs.push({
        id: songId, title: row.title, artist: row.artist, difficulty: null,
        tab: '', tuning: 'Not checked yet', notes: '', plan: '',
        added: addedAt, practiceDates: [], spotifyTrackUrl: url, catalogUpdateId: VERSION, sources
      });
      knownTrackIds.add(url);
      added++;
    }
    return { state: next, added, changed: true, reason: 'catalogue-applied' };
  }

  const api = { VERSION, normPart, songKey, trackUrl, trackId, prepare };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GUITAR_CRYPT_CATALOG_MIGRATION = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
