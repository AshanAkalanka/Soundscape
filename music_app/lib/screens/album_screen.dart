import 'package:cached_network_image/cached_network_image.dart';
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../core/formatters.dart';
import '../core/theme.dart';
import '../data/api_client.dart';
import '../data/models.dart';
import '../services/palette.dart';
import '../state/library_provider.dart';
import '../state/player_provider.dart';
import '../widgets/glass.dart';
import '../widgets/favorite_action.dart';
import '../widgets/mini_player.dart';

class AlbumScreen extends StatefulWidget {
  const AlbumScreen({super.key, required this.album, this.playlistId});

  final Album album;
  final String? playlistId;

  @override
  State<AlbumScreen> createState() => _AlbumScreenState();
}

class _AlbumScreenState extends State<AlbumScreen> {
  Album? _fullAlbum;
  bool _loading = false;
  bool _detailsFailed = false;
  ArtPalette _palette = ArtPalette.fallback;

  bool get _isPlaylist => widget.playlistId != null;

  @override
  void initState() {
    super.initState();
    _fullAlbum = widget.album;
    _fetchDetails();
    _extractPalette();
  }

  void _extractPalette() {
    if (widget.album.artworkUrl.isNotEmpty) {
      PaletteService.of(widget.album.artworkUrl).then((p) {
        if (mounted) setState(() => _palette = p);
      });
    }
  }

  Future<void> _fetchDetails() async {
    if (_isPlaylist) {
      setState(() {
        _loading = widget.album.tracks.isEmpty;
        _detailsFailed = false;
      });
      try {
        final pl = await context.read<LibraryProvider>().fetchPlaylist(
          widget.playlistId!,
        );
        if (mounted) {
          setState(() {
            _fullAlbum = Album(
              id: pl.id,
              title: pl.name,
              artist: pl.description.isNotEmpty
                  ? pl.description
                  : 'Your Playlist',
              artworkUrl: pl.coverUrls.isNotEmpty ? pl.coverUrls.first : '',
              totalTracks: pl.tracks.length,
              tracks: pl.tracks,
            );
            _loading = false;
          });
        }
      } catch (_) {
        if (mounted) {
          setState(() {
            _loading = false;
            _detailsFailed = widget.album.tracks.isEmpty;
          });
        }
      }
      return;
    }

    if (widget.album.tracks.isNotEmpty) return;
    setState(() {
      _loading = true;
      _detailsFailed = false;
    });
    final api = context.read<ApiClient>();
    try {
      final res = await api.album(widget.album.id);
      if (mounted) {
        setState(() {
          _fullAlbum = res;
          _loading = false;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _loading = false;
          _detailsFailed = true;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final player = context.read<PlayerProvider>();
    final library = context.watch<LibraryProvider>();
    final livePlaylist = _isPlaylist
        ? library.playlistById(widget.playlistId!)
        : null;
    final album = livePlaylist != null
        ? Album(
            id: livePlaylist.id,
            title: livePlaylist.name,
            artist: livePlaylist.description.isNotEmpty
                ? livePlaylist.description
                : 'Your Playlist',
            artworkUrl: livePlaylist.coverUrls.isNotEmpty
                ? livePlaylist.coverUrls.first
                : '',
            totalTracks: livePlaylist.tracks.length,
            tracks: livePlaylist.tracks,
          )
        : (_fullAlbum ?? widget.album);

    return Scaffold(
      backgroundColor: AppColors.background,
      body: Stack(
        children: [
          // Dynamic ambient gradient header
          Container(
            height: 380,
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  _palette.primary.withValues(alpha: 0.6),
                  _palette.dark,
                  AppColors.background,
                ],
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
              ),
            ),
          ),

          // Scrollable Album details
          CustomScrollView(
            physics: const BouncingScrollPhysics(),
            slivers: [
              SliverAppBar(
                backgroundColor: Colors.transparent,
                elevation: 0,
                pinned: true,
                leading: IconButton(
                  icon: const Icon(
                    CupertinoIcons.chevron_back,
                    color: Colors.white,
                  ),
                  onPressed: () => Navigator.pop(context),
                ),
              ),

              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 24),
                  child: Column(
                    children: [
                      // Large Album Art Cover
                      Container(
                        width: 220,
                        height: 220,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(20),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.45),
                              blurRadius: 28,
                              offset: const Offset(0, 14),
                            ),
                          ],
                        ),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(20),
                          child: CachedNetworkImage(
                            imageUrl: album.artworkUrl,
                            fit: BoxFit.cover,
                            errorWidget: (context, url, error) => Container(
                              color: AppColors.surfaceHigh,
                              child: const Icon(
                                CupertinoIcons.music_albums,
                                size: 64,
                              ),
                            ),
                          ),
                        ),
                      ),

                      const SizedBox(height: 20),

                      // Album Title
                      Text(
                        album.title,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontFamily: AppTheme.fontFamily,
                          fontSize: 24,
                          fontWeight: FontWeight.w700,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 6),

                      // Artist
                      Text(
                        album.artist,
                        style: const TextStyle(
                          fontFamily: AppTheme.fontFamily,
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                          color: AppColors.accent,
                        ),
                      ),

                      const SizedBox(height: 6),

                      // Metadata supplied by the music service.
                      Wrap(
                        alignment: WrapAlignment.center,
                        children: [
                          if (album.year.isNotEmpty)
                            Text(
                              album.year,
                              style: const TextStyle(
                                color: AppColors.textSecondary,
                                fontSize: 12,
                              ),
                            ),
                          if (album.tracks.isNotEmpty)
                            Text(
                              '${album.year.isNotEmpty ? ' · ' : ''}${album.tracks.length} tracks',
                              style: const TextStyle(
                                fontFamily: AppTheme.fontFamily,
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: AppColors.textSecondary,
                              ),
                            ),
                        ],
                      ),

                      const SizedBox(height: 20),

                      // Playback actions
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          GlassIconButton(
                            icon: CupertinoIcons.shuffle,
                            onPressed: album.tracks.isEmpty
                                ? null
                                : () => player.playQueue(
                                    album.tracks,
                                    shuffled: true,
                                    source: album.title,
                                  ),
                          ),
                          const SizedBox(width: 14),
                          CupertinoButton(
                            color: Colors.white,
                            borderRadius: AppTheme.pillRadius,
                            padding: const EdgeInsets.symmetric(
                              horizontal: 36,
                              vertical: 12,
                            ),
                            onPressed: album.tracks.isEmpty
                                ? null
                                : () => player.playQueue(
                                    album.tracks,
                                    source: album.title,
                                  ),
                            child: Row(
                              children: const [
                                Icon(
                                  CupertinoIcons.play_fill,
                                  color: Colors.black,
                                  size: 18,
                                ),
                                SizedBox(width: 6),
                                Text(
                                  'Play',
                                  style: TextStyle(
                                    fontFamily: AppTheme.fontFamily,
                                    color: Colors.black,
                                    fontWeight: FontWeight.w800,
                                    fontSize: 15,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),

                      const SizedBox(height: 24),
                    ],
                  ),
                ),
              ),

              // Tracks List
              if (_loading)
                const SliverToBoxAdapter(
                  child: Center(
                    child: Padding(
                      padding: EdgeInsets.all(32),
                      child: CupertinoActivityIndicator(radius: 12),
                    ),
                  ),
                )
              else if (_isPlaylist && album.tracks.isEmpty)
                const SliverToBoxAdapter(
                  child: Padding(
                    padding: EdgeInsets.symmetric(horizontal: 24, vertical: 36),
                    child: Column(
                      children: [
                        Icon(
                          CupertinoIcons.music_note_list,
                          color: AppColors.textSecondary,
                          size: 42,
                        ),
                        SizedBox(height: 12),
                        Text(
                          'No songs in this playlist yet.',
                          style: TextStyle(
                            fontFamily: AppTheme.fontFamily,
                            fontSize: 15,
                            fontWeight: FontWeight.w700,
                            color: Colors.white,
                          ),
                        ),
                        SizedBox(height: 6),
                        Text(
                          'Add songs from the player or web app and they will sync here automatically.',
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontFamily: AppTheme.fontFamily,
                            fontSize: 13,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                )
              else if (_detailsFailed && album.tracks.isEmpty)
                SliverToBoxAdapter(
                  child: Center(
                    child: Column(
                      children: [
                        const Text('Could not load album tracks.'),
                        TextButton(
                          onPressed: _fetchDetails,
                          child: const Text('Try again'),
                        ),
                      ],
                    ),
                  ),
                )
              else
                SliverList(
                  delegate: SliverChildBuilderDelegate((context, index) {
                    final track = album.tracks[index];
                    final isPlaying = player.current?.id == track.id;
                    final isFav = library.isFavorite(track.id);

                    return ListTile(
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 24,
                        vertical: 2,
                      ),
                      onTap: () => player.playTrack(
                        track,
                        context: album.tracks,
                        source: album.title,
                      ),
                      leading: SizedBox(
                        width: 28,
                        child: Text(
                          '${index + 1}',
                          style: TextStyle(
                            fontFamily: AppTheme.fontFamily,
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                            color: isPlaying
                                ? AppColors.accent
                                : Colors.white54,
                          ),
                        ),
                      ),
                      title: Text(
                        track.title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontFamily: AppTheme.fontFamily,
                          fontSize: 15,
                          fontWeight: FontWeight.w700,
                          color: isPlaying ? AppColors.accent : Colors.white,
                        ),
                      ),
                      subtitle: _isPlaylist && track.artist.isNotEmpty
                          ? Text(
                              track.durationMs > 0
                                  ? '${track.artist} · ${Fmt.durationMs(track.durationMs)}'
                                  : track.artist,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontFamily: AppTheme.fontFamily,
                                fontSize: 12,
                                color: AppColors.textSecondary,
                              ),
                            )
                          : track.durationMs > 0
                          ? Text(
                              Fmt.durationMs(track.durationMs),
                              style: const TextStyle(
                                fontFamily: AppTheme.fontFamily,
                                fontSize: 12,
                                color: AppColors.textSecondary,
                              ),
                            )
                          : null,
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          IconButton(
                            icon: Icon(
                              isFav
                                  ? CupertinoIcons.heart_fill
                                  : CupertinoIcons.heart,
                              color: isFav ? AppColors.accent : Colors.white38,
                              size: 18,
                            ),
                            onPressed: () =>
                                toggleFavoriteAction(context, track),
                          ),
                          if (_isPlaylist &&
                              (track.entryId ?? track.id).isNotEmpty)
                            IconButton(
                              icon: const Icon(
                                CupertinoIcons.minus_circle,
                                color: Colors.white38,
                                size: 18,
                              ),
                              tooltip: 'Remove from playlist',
                              onPressed: () async {
                                try {
                                  await context
                                      .read<LibraryProvider>()
                                      .removeFromPlaylist(
                                        widget.playlistId!,
                                        track,
                                      );
                                } catch (e) {
                                  if (!context.mounted) return;
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(
                                      content: Text('Could not remove: $e'),
                                    ),
                                  );
                                }
                              },
                            ),
                        ],
                      ),
                    );
                  }, childCount: album.tracks.length),
                ),

              const SliverToBoxAdapter(child: SizedBox(height: 140)),
            ],
          ),

          // Mini player at bottom
          const Positioned(left: 0, right: 0, bottom: 12, child: MiniPlayer()),
        ],
      ),
    );
  }
}
