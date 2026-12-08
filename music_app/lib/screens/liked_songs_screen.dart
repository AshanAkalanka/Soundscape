import 'package:cached_network_image/cached_network_image.dart';
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../core/theme.dart';
import '../state/library_provider.dart';
import '../state/player_provider.dart';
import '../widgets/favorite_action.dart';

/// Built-in playlist backed by the same favorites as the web app.
class LikedSongsScreen extends StatelessWidget {
  const LikedSongsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final songs = context.watch<LibraryProvider>().favorites;
    final player = context.read<PlayerProvider>();
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        title: const Text('Liked Songs'),
      ),
      body: RefreshIndicator(
        color: AppColors.accent,
        backgroundColor: AppColors.surfaceHigh,
        onRefresh: () => context.read<LibraryProvider>().refresh(),
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(
            parent: BouncingScrollPhysics(),
          ),
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 100),
          children: [
            Container(
              height: 170,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(24),
                gradient: const LinearGradient(
                  colors: [Color(0xFF1B7044), Color(0xFF111B15)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  const Icon(
                    CupertinoIcons.heart_fill,
                    color: Colors.white,
                    size: 33,
                  ),
                  const SizedBox(height: 10),
                  const Text(
                    'Liked Songs',
                    style: TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      color: Colors.white,
                      fontSize: 22,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  Text(
                    '${songs.length} favorites',
                    style: const TextStyle(color: Colors.white70),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 18),
            if (songs.isNotEmpty)
              Align(
                alignment: Alignment.centerRight,
                child: CupertinoButton(
                  color: AppColors.accent,
                  borderRadius: AppTheme.pillRadius,
                  onPressed: () =>
                      player.playQueue(songs, source: 'Liked Songs'),
                  child: const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        CupertinoIcons.play_fill,
                        color: Colors.black,
                        size: 16,
                      ),
                      SizedBox(width: 7),
                      Text(
                        'Play all',
                        style: TextStyle(
                          color: Colors.black,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            if (songs.isEmpty)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 46),
                child: Column(
                  children: [
                    Icon(
                      CupertinoIcons.heart,
                      color: AppColors.textSecondary,
                      size: 45,
                    ),
                    SizedBox(height: 12),
                    Text(
                      'Songs you like will appear here.',
                      style: TextStyle(color: AppColors.textSecondary),
                    ),
                  ],
                ),
              ),
            for (final track in songs)
              ListTile(
                contentPadding: EdgeInsets.zero,
                onTap: () => player.playTrack(
                  track,
                  context: songs,
                  source: 'Liked Songs',
                ),
                leading: ClipRRect(
                  borderRadius: BorderRadius.circular(10),
                  child: CachedNetworkImage(
                    imageUrl: track.thumbSmall,
                    width: 48,
                    height: 48,
                    fit: BoxFit.cover,
                    errorWidget: (_, error, stackTrace) => Container(
                      width: 48,
                      height: 48,
                      color: AppColors.surfaceHigh,
                      child: const Icon(CupertinoIcons.music_note),
                    ),
                  ),
                ),
                title: Text(
                  track.title,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                subtitle: Text(
                  track.artist,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                trailing: IconButton(
                  icon: const Icon(
                    CupertinoIcons.heart_fill,
                    color: AppColors.accent,
                  ),
                  tooltip: 'Remove from Liked Songs',
                  onPressed: () => toggleFavoriteAction(context, track),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
