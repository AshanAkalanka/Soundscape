import 'package:cached_network_image/cached_network_image.dart';
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../core/theme.dart';
import '../data/api_client.dart';
import '../data/fallback_music.dart';
import '../data/models.dart';
import '../state/player_provider.dart';
import '../widgets/glass.dart';
import '../widgets/bottom_content_space.dart';
import 'home_screen.dart' show kBrowseCategories;
import 'search_screen.dart';

class BrowseScreen extends StatefulWidget {
  const BrowseScreen({super.key});

  @override
  State<BrowseScreen> createState() => _BrowseScreenState();
}

class _BrowseScreenState extends State<BrowseScreen> {
  bool _loading = false;
  List<Track> _topTracks = FallbackMusic.allUnique;
  int _visibleCount = 20;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final tracks = await context.read<ApiClient>().popularMusic();
      if (mounted && tracks.isNotEmpty) {
        setState(() {
          _topTracks = tracks;
          _loading = false;
          _error = null;
        });
      }
    } catch (_) {}
  }

  void _openSearch([String query = '']) => Navigator.push(
    context,
    CupertinoPageRoute(
      builder: (_) => SearchScreen(initialQuery: query, showBackButton: true),
    ),
  );

  @override
  Widget build(BuildContext context) {
    final player = context.read<PlayerProvider>();

    return Scaffold(
      backgroundColor: AppColors.background,
      body: CustomScrollView(
        physics: const BouncingScrollPhysics(),
        slivers: [
          const SliverAppBar(
            backgroundColor: AppColors.background,
            elevation: 0,
            centerTitle: true,
            pinned: true,
            automaticallyImplyLeading: false,
            expandedHeight: 64,
            flexibleSpace: FlexibleSpaceBar(
              centerTitle: true,
              expandedTitleScale: 1.0,
              titlePadding: EdgeInsets.symmetric(horizontal: 20, vertical: 12),
              title: Text(
                'Discover',
                style: TextStyle(
                  fontFamily: AppTheme.fontFamily,
                  fontSize: 24,
                  fontWeight: FontWeight.w700,
                  color: Colors.white,
                ),
              ),
            ),
          ),
          SliverList(
            delegate: SliverChildListDelegate([
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 14, 20, 26),
                child: GestureDetector(
                  onTap: _openSearch,
                  child: const GlassBox(
                    borderRadius: 999,
                    padding: EdgeInsets.symmetric(horizontal: 18, vertical: 16),
                    child: Row(
                      children: [
                        Icon(CupertinoIcons.search, color: AppColors.accent),
                        SizedBox(width: 12),
                        Expanded(
                          child: Text(
                            'Search songs, artists, albums',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              color: AppColors.textSecondary,
                              fontSize: 15,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),

              // Browse by Genre
              const Padding(
                padding: EdgeInsets.symmetric(horizontal: 20),
                child: Text(
                  'Browse every category',
                  style: TextStyle(
                    fontFamily: AppTheme.fontFamily,
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                    color: Colors.white,
                  ),
                ),
              ),
              const SizedBox(height: 12),
              _buildGenreGrid(),

              const SizedBox(height: 24),

              // Daily Top 100 Tracks
              const Padding(
                padding: EdgeInsets.symmetric(horizontal: 20),
                child: Text(
                  'World’s most viewed music',
                  style: TextStyle(
                    fontFamily: AppTheme.fontFamily,
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                    color: Colors.white,
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 3, 20, 12),
                child: Text(
                  'Top ${_topTracks.length} YouTube music videos by views',
                  style: const TextStyle(
                    color: AppColors.textSecondary,
                    fontSize: 13,
                  ),
                ),
              ),
              if (_loading)
                const Padding(
                  padding: EdgeInsets.all(32),
                  child: Center(child: CupertinoActivityIndicator(radius: 14)),
                )
              else if (_error != null)
                Center(
                  child: Column(
                    children: [
                      Text(
                        _error!,
                        style: const TextStyle(color: AppColors.textSecondary),
                      ),
                      TextButton(
                        onPressed: _load,
                        child: const Text('Try again'),
                      ),
                    ],
                  ),
                )
              else if (_topTracks.isEmpty)
                const Padding(
                  padding: EdgeInsets.all(24),
                  child: Text(
                    'No popular tracks available yet.',
                    style: TextStyle(color: AppColors.textSecondary),
                  ),
                )
              else ...[
                _buildTopList(player),
                if (_visibleCount < _topTracks.length)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 16, 20, 0),
                    child: OutlinedButton(
                      onPressed: () => setState(() => _visibleCount += 20),
                      style: OutlinedButton.styleFrom(
                        shape: const StadiumBorder(),
                        side: const BorderSide(color: AppColors.accent),
                        foregroundColor: AppColors.accent,
                      ),
                      child: const Text('Show more songs'),
                    ),
                  ),
              ],

              const BottomContentSpace(),
            ]),
          ),
        ],
      ),
    );
  }

  Widget _buildGenreGrid() {
    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      padding: const EdgeInsets.symmetric(horizontal: 20),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 12,
        crossAxisSpacing: 12,
        childAspectRatio: 1.7,
      ),
      itemCount: kBrowseCategories.length,
      itemBuilder: (context, index) {
        final category = kBrowseCategories[index];

        return GestureDetector(
          onTap: () => _openSearch(category.query),
          child: Container(
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(20),
              gradient: LinearGradient(
                colors: [
                  category.color,
                  Color.lerp(category.color, Colors.black, 0.55)!,
                ],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
            ),
            padding: const EdgeInsets.all(14),
            child: Stack(
              children: [
                Positioned(
                  right: 0,
                  bottom: 0,
                  child: Icon(
                    category.icon,
                    size: 48,
                    color: Colors.white.withValues(alpha: 0.25),
                  ),
                ),
                Align(
                  alignment: Alignment.topLeft,
                  child: Text(
                    category.name,
                    style: const TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                      color: Colors.white,
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildTopList(PlayerProvider player) {
    return ListView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      padding: const EdgeInsets.symmetric(horizontal: 20),
      itemCount: _topTracks.length.clamp(0, _visibleCount),
      itemBuilder: (context, index) {
        final track = _topTracks[index];

        return ListTile(
          contentPadding: EdgeInsets.zero,
          onTap: () =>
              player.playTrack(track, context: _topTracks, source: 'Top Hits'),
          leading: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              SizedBox(
                width: 24,
                child: Text(
                  '${index + 1}',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontFamily: AppTheme.fontFamily,
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: index < 3 ? AppColors.accent : Colors.white54,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: CachedNetworkImage(
                  imageUrl: track.thumbSmall,
                  width: 44,
                  height: 44,
                  fit: BoxFit.cover,
                  errorWidget: (context, url, error) => Container(
                    width: 44,
                    height: 44,
                    color: AppColors.surfaceHigh,
                    child: const Icon(CupertinoIcons.music_note, size: 20),
                  ),
                ),
              ),
            ],
          ),
          title: Text(
            track.title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontFamily: AppTheme.fontFamily,
              fontWeight: FontWeight.w700,
              fontSize: 14,
            ),
          ),
          subtitle: Text(
            track.artist,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontFamily: AppTheme.fontFamily,
              fontSize: 12,
              color: AppColors.textSecondary,
            ),
          ),
        );
      },
    );
  }
}
