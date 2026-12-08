import { freeImages, pickImage } from '../assets/freeImages'

const imageFrom = (images = []) => images?.[0]?.url || images?.[1]?.url || ''

const extractYoutubeVideoId = (track = {}) => {
  if (track.youtube_video_id || track.youtubeVideoId) {
    return track.youtube_video_id || track.youtubeVideoId
  }
  const preview = track.preview_url || track.previewUrl || ''
  const match = String(preview).match(/(?:v=|youtu\.be\/)([\w-]{11})/)
  return match?.[1] || null
}

export const normalizeTrack = (track = {}) => {
  const youtubeVideoId = extractYoutubeVideoId(track)

  return {
    id: track.id || track.youtubeVideoId || track._id,
    favoriteId: track._id,
    title: track.name || track.title || 'Untitled track',
    artist: track.artists?.map((artist) => artist.name).join(', ') || track.artist || 'Unknown artist',
    artistId: track.artists?.[0]?.id || track.artistId,
    album: track.album?.name || track.album || 'Single',
    albumId: track.album?.id || track.albumId,
    coverArt:
      imageFrom(track.album?.images) ||
      track.snippet?.thumbnails?.high?.url ||
      track.coverArt ||
      pickImage(freeImages.trackFallbacks, track.id || track.title),
    durationMs: track.duration_ms || track.durationMs || 0,
    youtubeVideoId,
    popularity: track.popularity || 0,
    raw: track,
  }
}

export const normalizeArtist = (artist = {}) => ({
  id: artist.id || artist._id,
  name: artist.name || 'Unknown artist',
  image: imageFrom(artist.images) || artist.image || pickImage(freeImages.artistFallbacks, artist.id || artist.name),
  genres: artist.genres || [],
  followers: artist.followers?.total || artist.followers || 0,
  popularity: artist.popularity || 0,
  raw: artist,
})

export const normalizeAlbum = (album = {}) => ({
  id: album.id || album._id,
  title: album.name || album.title || 'Untitled album',
  artist: album.artists?.map((artist) => artist.name).join(', ') || album.artist || 'Various artists',
  image: imageFrom(album.images) || album.coverArt || pickImage(freeImages.albumFallbacks, album.id || album.name),
  releaseDate: album.release_date || album.releaseDate || '',
  totalTracks: album.total_tracks || album.totalTracks || album.tracks?.items?.length || 0,
  tracks: album.tracks?.items?.map(normalizeTrack) || album.tracks?.map(normalizeTrack) || [],
  raw: album,
})

export const normalizeSearchResults = (results = {}) => ({
  tracks: (results.tracks?.items || results.tracks || []).map(normalizeTrack),
  artists: (results.artists?.items || results.artists || []).map(normalizeArtist),
  albums: (results.albums?.items || results.albums || []).map(normalizeAlbum),
  playlists: (results.playlists?.items || results.playlists || []).filter(Boolean),
})

export const trackPayload = (track) => ({
  youtubeVideoId: track.youtubeVideoId || track.id,
  title: track.title,
  artist: track.artist,
  album: track.album,
  coverArt: track.coverArt,
  durationMs: track.durationMs,
})
