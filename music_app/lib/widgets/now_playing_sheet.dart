import 'dart:math';
import 'dart:ui';

import 'package:cached_network_image/cached_network_image.dart';
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../core/formatters.dart';
import '../core/theme.dart';
import '../data/models.dart';
import '../services/palette.dart';
import '../state/library_provider.dart';
import '../state/player_provider.dart';
import 'glass.dart';
import 'favorite_action.dart';

class NowPlayingSheet extends StatefulWidget {
  const NowPlayingSheet({super.key});

  @override
  State<NowPlayingSheet> createState() => _NowPlayingSheetState();
}

class _NowPlayingSheetState extends State<NowPlayingSheet> {
  bool _showQueue = false;
  ArtPalette _palette = ArtPalette.fallback;

  @override
  void initState() {
    super.initState();
    _loadPalette();
  }

  void _loadPalette() {
    final track = context.read<PlayerProvider>().current;
    if (track != null) {
      PaletteService.of(track.thumbSmall).then((p) {
        if (mounted) setState(() => _palette = p);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final player = context.watch<PlayerProvider>();
    final library = context.watch<LibraryProvider>();
    final track = player.current;

    if (track == null) return const SizedBox.shrink();

    final isFav = library.isFavorite(track.id);
    final compact = MediaQuery.sizeOf(context).height < 700;

    return Container(
      height: MediaQuery.of(context).size.height,
      decoration: BoxDecoration(color: AppColors.background),
      child: Stack(
        fit: StackFit.expand,
        children: [
          // Artwork tint stays subtle over the web app's charcoal backdrop.
          AnimatedContainer(
            duration: const Duration(milliseconds: 600),
            decoration: BoxDecoration(
              gradient: RadialGradient(
                center: const Alignment(0, -0.4),
                radius: 1.2,
                colors: [
                  _palette.primary.withValues(alpha: 0.22),
                  _palette.secondary.withValues(alpha: 0.12),
                  AppColors.surface,
                  AppColors.background,
                ],
                stops: const [0.0, 0.45, 0.8, 1.0],
              ),
            ),
          ),
          // Subtle blur over gradient
          BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 40, sigmaY: 40),
            child: Container(color: Colors.black.withValues(alpha: 0.48)),
          ),
          // Content
          SafeArea(
            child: Column(
              children: [
                // Top bar: Dismiss handle & actions
                Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 8,
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      IconButton(
                        icon: const Icon(
                          CupertinoIcons.chevron_down,
                          color: Colors.white70,
                        ),
                        onPressed: () => Navigator.pop(context),
                      ),
                      const Text(
                        'NOW PLAYING',
                        style: TextStyle(
                          fontFamily: AppTheme.fontFamily,
                          color: AppColors.textSecondary,
                          fontSize: 10,
                          letterSpacing: 1.5,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          IconButton(
                            icon: Icon(
                              isFav
                                  ? CupertinoIcons.star_fill
                                  : CupertinoIcons.star,
                              color: isFav ? AppColors.accent : Colors.white70,
                            ),
                            onPressed: () =>
                                toggleFavoriteAction(context, track),
                          ),
                          IconButton(
                            icon: const Icon(
                              CupertinoIcons.ellipsis,
                              color: Colors.white70,
                            ),
                            onPressed: () => _showTrackOptions(context, track),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),

                // Main body: Artwork or Queue
                Expanded(
                  child: AnimatedSwitcher(
                    duration: const Duration(milliseconds: 300),
                    child: _showQueue
                        ? _QueueView(player: player)
                        : _ArtworkView(track: track, isPlaying: player.playing),
                  ),
                ),

                // Track title & artist
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 28),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              track.title,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontFamily: AppTheme.fontFamily,
                                fontSize: 22,
                                fontWeight: FontWeight.w800,
                                color: Colors.white,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              track.artist,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontFamily: AppTheme.fontFamily,
                                fontSize: 17,
                                fontWeight: FontWeight.w600,
                                color: Colors.white.withValues(alpha: 0.7),
                              ),
                            ),
                          ],
                        ),
                      ),
                      IconButton(
                        icon: Icon(
                          isFav
                              ? CupertinoIcons.heart_fill
                              : CupertinoIcons.heart,
                          color: isFav ? AppColors.accent : Colors.white54,
                          size: 26,
                        ),
                        onPressed: () => toggleFavoriteAction(context, track),
                      ),
                    ],
                  ),
                ),

                // SoundScape source badge
                Padding(
                  padding: const EdgeInsets.only(left: 28, top: 8),
                  child: Align(
                    alignment: Alignment.centerLeft,
                    child: GlassBox(
                      borderRadius: 6,
                      blur: 12,
                      fillColor: AppColors.glassFill,
                      borderColor: AppColors.glassBorder,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 3,
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            CupertinoIcons.waveform,
                            size: 12,
                            color: AppColors.accent,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            'SOUNDSCAPE',
                            style: TextStyle(
                              fontFamily: AppTheme.fontFamily,
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                              color: Colors.white.withValues(alpha: 0.9),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),

                if (player.error != null)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(28, 10, 28, 0),
                    child: Text(
                      player.error!,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: Color(0xFFFFA8A8),
                        fontSize: 12,
                      ),
                    ),
                  ),

                const SizedBox(height: 12),

                // Scrubber slider
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  child: StreamBuilder<Duration>(
                    stream: player.positionStream,
                    builder: (context, snapshot) {
                      final position = snapshot.data ?? Duration.zero;
                      final total = player.duration;
                      final remaining = total > position
                          ? total - position
                          : Duration.zero;
                      final maxSec = total.inSeconds.toDouble();
                      final curSec = position.inSeconds.toDouble().clamp(
                        0.0,
                        maxSec > 0 ? maxSec : 1.0,
                      );

                      return Column(
                        children: [
                          SliderTheme(
                            data: SliderTheme.of(context).copyWith(
                              trackHeight: 4,
                              thumbShape: const RoundSliderThumbShape(
                                enabledThumbRadius: 6,
                              ),
                              overlayShape: const RoundSliderOverlayShape(
                                overlayRadius: 14,
                              ),
                              activeTrackColor: AppColors.accent,
                              inactiveTrackColor: Colors.white.withValues(
                                alpha: 0.2,
                              ),
                              thumbColor: AppColors.accentSoft,
                            ),
                            child: Slider(
                              min: 0,
                              max: maxSec > 0 ? maxSec : 1,
                              value: curSec,
                              onChanged: (val) {
                                player.seek(Duration(seconds: val.toInt()));
                              },
                            ),
                          ),
                          Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 8),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  Fmt.duration(position),
                                  style: TextStyle(
                                    fontFamily: AppTheme.fontFamily,
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                    color: Colors.white.withValues(alpha: 0.6),
                                  ),
                                ),
                                Text(
                                  '-${Fmt.duration(remaining)}',
                                  style: TextStyle(
                                    fontFamily: AppTheme.fontFamily,
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                    color: Colors.white.withValues(alpha: 0.6),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      );
                    },
                  ),
                ),

                const SizedBox(height: 12),

                // Transport controls
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 24),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                    children: [
                      IconButton(
                        iconSize: 22,
                        icon: Icon(
                          CupertinoIcons.shuffle,
                          color: player.shuffle
                              ? AppColors.accent
                              : Colors.white60,
                        ),
                        onPressed: player.toggleShuffle,
                      ),
                      IconButton(
                        iconSize: 34,
                        icon: const Icon(
                          CupertinoIcons.backward_fill,
                          color: Colors.white,
                        ),
                        onPressed: player.previous,
                      ),
                      // Big Play/Pause
                      GestureDetector(
                        onTap: player.togglePlay,
                        child: Container(
                          width: 68,
                          height: 68,
                          decoration: BoxDecoration(
                            color: AppColors.accent,
                            shape: BoxShape.circle,
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withValues(alpha: 0.3),
                                blurRadius: 16,
                                offset: const Offset(0, 4),
                              ),
                            ],
                          ),
                          child: Center(
                            child: player.loading
                                ? const SizedBox(
                                    width: 28,
                                    height: 28,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 3,
                                      color: Colors.black,
                                    ),
                                  )
                                : Icon(
                                    player.playing
                                        ? CupertinoIcons.pause_fill
                                        : CupertinoIcons.play_fill,
                                    size: 34,
                                    color: Colors.black,
                                  ),
                          ),
                        ),
                      ),
                      IconButton(
                        iconSize: 34,
                        icon: const Icon(
                          CupertinoIcons.forward_fill,
                          color: Colors.white,
                        ),
                        onPressed: player.hasNext ? player.next : null,
                      ),
                      IconButton(
                        iconSize: 22,
                        icon: Icon(
                          player.repeat == PlaybackRepeatMode.one
                              ? CupertinoIcons.repeat_1
                              : CupertinoIcons.repeat,
                          color: player.repeat != PlaybackRepeatMode.off
                              ? AppColors.accent
                              : Colors.white60,
                        ),
                        onPressed: player.cycleRepeat,
                      ),
                    ],
                  ),
                ),

                SizedBox(height: compact ? 8 : 16),

                // Volume slider
                if (!compact)
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 32),
                    child: StreamBuilder<double>(
                      stream: player.volumeStream,
                      builder: (context, snapshot) {
                        final vol = snapshot.data ?? 1.0;
                        return Row(
                          children: [
                            Icon(
                              CupertinoIcons.speaker_fill,
                              size: 14,
                              color: Colors.white54,
                            ),
                            Expanded(
                              child: SliderTheme(
                                data: SliderTheme.of(context).copyWith(
                                  trackHeight: 3,
                                  thumbShape: const RoundSliderThumbShape(
                                    enabledThumbRadius: 5,
                                  ),
                                  activeTrackColor: AppColors.accent,
                                  inactiveTrackColor: Colors.white24,
                                  thumbColor: AppColors.accentSoft,
                                ),
                                child: Slider(
                                  value: vol,
                                  min: 0.0,
                                  max: 1.0,
                                  onChanged: player.setVolume,
                                ),
                              ),
                            ),
                            Icon(
                              CupertinoIcons.speaker_3_fill,
                              size: 16,
                              color: Colors.white54,
                            ),
                          ],
                        );
                      },
                    ),
                  ),

                SizedBox(height: compact ? 4 : 10),

                // Bottom icon actions: Airplay, Lyrics, Queue
                Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 40,
                    vertical: 8,
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      IconButton(
                        icon: const Icon(
                          CupertinoIcons.quote_bubble,
                          color: Colors.white70,
                        ),
                        onPressed: () {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text(
                                'Lyrics are not available for this track.',
                              ),
                            ),
                          );
                        },
                      ),
                      IconButton(
                        icon: Icon(
                          CupertinoIcons.list_bullet,
                          color: _showQueue ? AppColors.accent : Colors.white70,
                        ),
                        onPressed: () =>
                            setState(() => _showQueue = !_showQueue),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _showTrackOptions(BuildContext context, Track track) {
    showCupertinoModalPopup(
      context: context,
      builder: (ctx) => CupertinoActionSheet(
        title: Text(track.title),
        message: Text(track.artist),
        actions: [
          CupertinoActionSheetAction(
            onPressed: () {
              Navigator.pop(ctx);
              _showAddToPlaylistPicker(context, track);
            },
            child: const Text('Add to Playlist'),
          ),
          CupertinoActionSheetAction(
            onPressed: () {
              Navigator.pop(ctx);
              context.read<PlayerProvider>().playNext(track);
            },
            child: const Text('Play Next'),
          ),
          CupertinoActionSheetAction(
            onPressed: () {
              Navigator.pop(ctx);
              context.read<PlayerProvider>().addToQueue(track);
            },
            child: const Text('Add to Queue'),
          ),
        ],
        cancelButton: CupertinoActionSheetAction(
          onPressed: () => Navigator.pop(ctx),
          child: const Text('Cancel'),
        ),
      ),
    );
  }

  void _showAddToPlaylistPicker(BuildContext context, Track track) {
    final library = context.read<LibraryProvider>();
    if (library.playlists.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Create a playlist in your Library first.'),
        ),
      );
      return;
    }

    showCupertinoModalPopup(
      context: context,
      builder: (ctx) => CupertinoActionSheet(
        title: const Text('Add to Playlist'),
        message: Text(track.title),
        actions: [
          for (final pl in library.playlists)
            CupertinoActionSheetAction(
              onPressed: () async {
                Navigator.pop(ctx);
                try {
                  await library.addToPlaylist(pl.id, track);
                  if (!context.mounted) return;
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Added to ${pl.name}')),
                  );
                } catch (e) {
                  if (!context.mounted) return;
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Could not add to playlist: $e')),
                  );
                }
              },
              child: Text(pl.name),
            ),
        ],
        cancelButton: CupertinoActionSheetAction(
          onPressed: () => Navigator.pop(ctx),
          child: const Text('Cancel'),
        ),
      ),
    );
  }
}

class _ArtworkView extends StatelessWidget {
  const _ArtworkView({required this.track, required this.isPlaying});

  final Track track;
  final bool isPlaying;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final side = min(
          MediaQuery.sizeOf(context).width * 0.78,
          max(0.0, constraints.maxHeight - 16),
        );
        return Center(
          child: AnimatedScale(
            scale: isPlaying ? 1.0 : 0.88,
            duration: const Duration(milliseconds: 350),
            curve: Curves.easeOutBack,
            child: Container(
              width: side,
              height: side,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(24),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.45),
                    blurRadius: 36,
                    spreadRadius: 4,
                    offset: const Offset(0, 18),
                  ),
                ],
              ),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(24),
                child: track.thumbLarge.isNotEmpty
                    ? CachedNetworkImage(
                        imageUrl: track.thumbLarge,
                        fit: BoxFit.cover,
                        placeholder: (context, url) =>
                            Container(color: AppColors.surfaceHigh),
                        errorWidget: (context, url, error) => Container(
                          color: AppColors.surfaceHigh,
                          child: const Icon(
                            CupertinoIcons.music_note,
                            size: 64,
                            color: Colors.white54,
                          ),
                        ),
                      )
                    : Container(
                        color: AppColors.surfaceHigh,
                        child: const Icon(
                          CupertinoIcons.music_note,
                          size: 64,
                          color: Colors.white54,
                        ),
                      ),
              ),
            ),
          ),
        );
      },
    );
  }
}

class _QueueView extends StatelessWidget {
  const _QueueView({required this.player});

  final PlayerProvider player;

  @override
  Widget build(BuildContext context) {
    final upNext = player.upNext;

    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20),
      decoration: BoxDecoration(
        color: Colors.black.withValues(alpha: 0.35),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: Colors.white.withValues(alpha: 0.15)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 8),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Playing Next',
                  style: TextStyle(
                    fontFamily: AppTheme.fontFamily,
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                    color: Colors.white,
                  ),
                ),
                if (upNext.isNotEmpty)
                  GestureDetector(
                    onTap: player.clearUpNext,
                    child: const Text(
                      'Clear',
                      style: TextStyle(
                        fontFamily: AppTheme.fontFamily,
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                        color: AppColors.accent,
                      ),
                    ),
                  ),
              ],
            ),
          ),
          const Divider(height: 1, color: Colors.white12),
          Expanded(
            child: upNext.isEmpty
                ? const Center(
                    child: Text(
                      'Queue is empty',
                      style: TextStyle(color: Colors.white54),
                    ),
                  )
                : ReorderableListView.builder(
                    itemCount: upNext.length,
                    onReorderItem: (oldIndex, newIndex) =>
                        player.reorderUpNext(oldIndex, newIndex),
                    itemBuilder: (context, index) {
                      final item = upNext[index];
                      return ListTile(
                        key: ValueKey(item.id + index.toString()),
                        onTap: () => player.jumpToUpNext(index),
                        leading: ClipRRect(
                          borderRadius: BorderRadius.circular(6),
                          child: CachedNetworkImage(
                            imageUrl: item.thumbSmall,
                            width: 44,
                            height: 44,
                            fit: BoxFit.cover,
                            errorWidget: (context, url, error) => Container(
                              width: 44,
                              height: 44,
                              color: AppColors.surfaceHigh,
                              child: const Icon(
                                CupertinoIcons.music_note,
                                size: 18,
                              ),
                            ),
                          ),
                        ),
                        title: Text(
                          item.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontWeight: FontWeight.w700,
                            fontSize: 14,
                          ),
                        ),
                        subtitle: Text(
                          item.artist,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: AppColors.textSecondary,
                            fontSize: 12,
                          ),
                        ),
                        trailing: const Icon(
                          CupertinoIcons.line_horizontal_3,
                          color: Colors.white38,
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
