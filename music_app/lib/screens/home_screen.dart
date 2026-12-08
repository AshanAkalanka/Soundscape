import 'package:cached_network_image/cached_network_image.dart';
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../core/theme.dart';
import '../data/api_client.dart';
import '../data/fallback_music.dart';
import '../data/models.dart';
import '../state/auth_provider.dart';
import '../state/library_provider.dart';
import '../state/player_provider.dart';
import '../widgets/glass.dart';
import '../widgets/bottom_content_space.dart';
import '../widgets/user_avatar.dart';
import 'album_screen.dart';
import 'settings_screen.dart';

class MusicCategory {
  final String name;
  final String query;
  final Color color;
  final IconData icon;

  const MusicCategory({
    required this.name,
    required this.query,
    required this.color,
    required this.icon,
  });
}

const List<MusicCategory> kBrowseCategories = [
  MusicCategory(
    name: 'Pop',
    query: 'pop top 12 famous songs hits',
    color: Color(0xFF148A08),
    icon: CupertinoIcons.music_note_2,
  ),
  MusicCategory(
    name: 'Bollywood',
    query: 'bollywood top 12 famous songs hits',
    color: Color(0xFFFF4632),
    icon: CupertinoIcons.flame_fill,
  ),
  MusicCategory(
    name: 'Hindi',
    query: 'hindi top 12 famous songs hits',
    color: Color(0xFFB02897),
    icon: CupertinoIcons.sparkles,
  ),
  MusicCategory(
    name: 'Hip-Hop',
    query: 'hip hop rap top 12 famous songs hits',
    color: Color(0xFFBC5900),
    icon: CupertinoIcons.waveform,
  ),
  MusicCategory(
    name: 'Sinhala',
    query: 'sinhala top 12 famous songs hits',
    color: Color(0xFF1DB954),
    icon: CupertinoIcons.guitars,
  ),
  MusicCategory(
    name: 'Chill',
    query: 'chill lofi top 12 famous songs beats',
    color: Color(0xFFD84000),
    icon: CupertinoIcons.moon_stars_fill,
  ),
  MusicCategory(
    name: 'Rock',
    query: 'rock classics top 12 famous songs hits',
    color: Color(0xFFE61E32),
    icon: CupertinoIcons.bolt_fill,
  ),
  MusicCategory(
    name: 'Dance / EDM',
    query: 'dance electronic edm top 12 famous club songs',
    color: Color(0xFFD84000),
    icon: CupertinoIcons.speaker_3_fill,
  ),
  MusicCategory(
    name: 'Indie',
    query: 'indie alternative top 12 famous songs',
    color: Color(0xFFE91429),
    icon: CupertinoIcons.headphones,
  ),
  MusicCategory(
    name: 'Charts',
    query: 'top charts global 12 famous hits',
    color: Color(0xFF8D67AB),
    icon: CupertinoIcons.chart_bar_square_fill,
  ),
  MusicCategory(
    name: 'Workout',
    query: 'workout motivation top 12 famous songs',
    color: Color(0xFF777777),
    icon: CupertinoIcons.sportscourt_fill,
  ),
  MusicCategory(
    name: 'English',
    query: 'english top 12 famous global hits',
    color: Color(0xFF1E3264),
    icon: CupertinoIcons.globe,
  ),
  MusicCategory(
    name: 'R&B',
    query: 'rnb soul top 12 famous songs hits',
    color: Color(0xFFDC148C),
    icon: CupertinoIcons.heart_fill,
  ),
  MusicCategory(
    name: 'K-pop',
    query: 'kpop top 12 famous songs hits',
    color: Color(0xFF148A08),
    icon: CupertinoIcons.star_fill,
  ),
  MusicCategory(
    name: 'Tamil',
    query: 'tamil top 12 famous songs hits',
    color: Color(0xFFBA5D07),
    icon: CupertinoIcons.music_mic,
  ),
  MusicCategory(
    name: 'Latin',
    query: 'latin reggaeton top 12 famous songs hits',
    color: Color(0xFFE1118C),
    icon: CupertinoIcons.sun_max_fill,
  ),
  MusicCategory(
    name: 'Jazz',
    query: 'jazz classics top 12 famous songs',
    color: Color(0xFF777777),
    icon: CupertinoIcons.music_note,
  ),
  MusicCategory(
    name: 'Classical',
    query: 'classical essentials top 12 famous songs',
    color: Color(0xFF7D4B32),
    icon: CupertinoIcons.piano,
  ),
  MusicCategory(
    name: 'Love',
    query: 'romantic love songs',
    color: Color(0xFFE61E32),
    icon: CupertinoIcons.heart,
  ),
  MusicCategory(
    name: 'Party',
    query: 'party hits dance songs',
    color: Color(0xFFAF2896),
    icon: CupertinoIcons.music_note_2,
  ),
  MusicCategory(
    name: 'Focus',
    query: 'focus study instrumental music',
    color: Color(0xFF503750),
    icon: CupertinoIcons.book_fill,
  ),
  MusicCategory(
    name: 'Sleep',
    query: 'sleep calm music',
    color: Color(0xFF1E3264),
    icon: CupertinoIcons.moon_fill,
  ),
  MusicCategory(
    name: 'Ambient',
    query: 'ambient atmospheric music',
    color: Color(0xFF477D95),
    icon: CupertinoIcons.cloud_fill,
  ),
  MusicCategory(
    name: 'Anime',
    query: 'anime opening songs popular',
    color: Color(0xFF148A08),
    icon: CupertinoIcons.sparkles,
  ),
  MusicCategory(
    name: 'Gaming',
    query: 'gaming soundtrack music',
    color: Color(0xFFE8115B),
    icon: CupertinoIcons.game_controller_solid,
  ),
  MusicCategory(
    name: 'Country',
    query: 'country music hits',
    color: Color(0xFFD84000),
    icon: CupertinoIcons.guitars,
  ),
  MusicCategory(
    name: 'Blues',
    query: 'blues music classics',
    color: Color(0xFF0D73EC),
    icon: CupertinoIcons.music_note,
  ),
  MusicCategory(
    name: 'Alternative',
    query: 'alternative music hits',
    color: Color(0xFFE91429),
    icon: CupertinoIcons.waveform,
  ),
  MusicCategory(
    name: 'Instrumental',
    query: 'instrumental music popular',
    color: Color(0xFF537AA1),
    icon: CupertinoIcons.piano,
  ),
  MusicCategory(
    name: 'Trending',
    query: 'trending songs hits',
    color: Color(0xFFB02897),
    icon: CupertinoIcons.arrow_up_right,
  ),
  MusicCategory(
    name: 'Decades',
    query: '80s 90s 2000s hit songs',
    color: Color(0xFFBA5D07),
    icon: CupertinoIcons.clock_fill,
  ),
  MusicCategory(
    name: 'Wellness',
    query: 'wellness meditation music',
    color: Color(0xFFA56752),
    icon: CupertinoIcons.leaf_arrow_circlepath,
  ),
  MusicCategory(
    name: 'Live Events',
    query: 'live music performances',
    color: Color(0xFF7358FF),
    icon: Icons.mic_rounded,
  ),
  MusicCategory(
    name: 'Educational',
    query: 'educational songs',
    color: Color(0xFF477D95),
    icon: Icons.menu_book_rounded,
  ),
  MusicCategory(
    name: 'Documentary',
    query: 'documentary soundtrack music',
    color: Color(0xFF503750),
    icon: Icons.movie_rounded,
  ),
  MusicCategory(
    name: 'Comedy',
    query: 'funny comedy songs',
    color: Color(0xFFAF2896),
    icon: Icons.sentiment_very_satisfied_rounded,
  ),
  MusicCategory(
    name: 'At Home',
    query: 'cozy at home music',
    color: Color(0xFF5179A1),
    icon: Icons.home_rounded,
  ),
  MusicCategory(
    name: 'Kids & Family',
    query: 'kids family songs',
    color: Color(0xFF27856A),
    icon: Icons.family_restroom_rounded,
  ),
  MusicCategory(
    name: 'TV & Movies',
    query: 'tv movie soundtrack songs',
    color: Color(0xFFAF2896),
    icon: Icons.movie_filter_rounded,
  ),
  MusicCategory(
    name: 'Cooking & Dining',
    query: 'dinner cooking music',
    color: Color(0xFFBA5D07),
    icon: Icons.restaurant_rounded,
  ),
  MusicCategory(
    name: 'Travel',
    query: 'travel road trip songs',
    color: Color(0xFF0D73EC),
    icon: Icons.flight_rounded,
  ),
  MusicCategory(
    name: 'Pop Culture',
    query: 'viral pop culture songs',
    color: Color(0xFFB02897),
    icon: Icons.auto_awesome_rounded,
  ),
  MusicCategory(
    name: 'Mood',
    query: 'mood music playlist',
    color: Color(0xFFE1118C),
    icon: Icons.mood_rounded,
  ),
];

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  static const _shelfBatchSize = 4;
  static const _songsPerSection = 12;
  static const _recommendedKey = '_recommended';

  final ScrollController _homeScrollController = ScrollController();
  final List<MusicCategory?> _feedCategories = [null, ...kBrowseCategories];
  bool _loading = true;
  String? _error;
  List<Track> _catalogTracks = [];
  List<Album> _newReleases = [];

  final Map<String, List<Track>> _categorySections = {};
  int _nextShelfIndex = 0;
  bool _loadingShelves = false;
  bool _shelfLoadFailed = false;
  double _lastShelfLoadOffset = -1000;
  String _selectedCategory = 'All';
  bool _loadingFilter = false;
  List<Track> _filterTracks = [];
  String? _filterError;

  @override
  void initState() {
    super.initState();
    _seedInitialMusic();
    _homeScrollController.addListener(_onHomeScroll);
    _loadData();
  }

  void _seedInitialMusic() {
    _catalogTracks = FallbackMusic.popularHits;
    _newReleases = FallbackMusic.newReleases(limit: 12);
    final initialShelves = _feedCategories.take(_shelfBatchSize * 2).toList();
    for (final category in initialShelves) {
      final query = category?.query ?? 'pop indie rnb popular songs';
      _categorySections[_shelfKey(category)] = FallbackMusic.forQuery(
        query,
        limit: _songsPerSection,
      );
    }
    _nextShelfIndex = initialShelves.length;
    _loading = false;
  }

  @override
  void dispose() {
    _homeScrollController.dispose();
    super.dispose();
  }

  void _onHomeScroll() {
    if (!_homeScrollController.hasClients ||
        _selectedCategory != 'All' ||
        _loadingShelves ||
        _shelfLoadFailed ||
        _nextShelfIndex >= _feedCategories.length) {
      return;
    }
    final position = _homeScrollController.position;
    if (position.extentAfter < 650 &&
        position.pixels > _lastShelfLoadOffset + 180) {
      _lastShelfLoadOffset = position.pixels;
      _loadNextShelfBatch();
    }
  }

  Future<void> _loadData() async {
    final api = context.read<ApiClient>();
    List<Track> catalog = _catalogTracks;
    List<Album> releases = _newReleases;
    await Future.wait([
      () async {
        try {
          final fetched = await api.catalog();
          if (fetched.isNotEmpty) catalog = fetched;
        } catch (_) {}
      }(),
      () async {
        try {
          final fetched = await api.newReleases(limit: 12);
          if (fetched.isNotEmpty) releases = fetched;
        } catch (_) {}
      }(),
    ]);
    if (!mounted) return;
    setState(() {
      _catalogTracks = catalog;
      _newReleases = releases;
      _error = null;
      _loading = false;
    });
    _refreshSeededShelves();
  }

  Future<void> _refreshSeededShelves() async {
    final api = context.read<ApiClient>();
    final genres =
        context.read<AuthProvider>().user?.favoriteGenres ?? const <String>[];
    final initialShelves = _feedCategories.take(_shelfBatchSize).toList();
    final results = await Future.wait(
      initialShelves.map((category) async {
        final query =
            category?.query ??
            (genres.isEmpty
                ? 'pop indie rnb popular songs'
                : '${genres.take(3).join(' ')} popular songs');
        try {
          return MapEntry(
            _shelfKey(category),
            await api.recommendations(query, limit: _songsPerSection),
          );
        } catch (_) {
          return MapEntry(_shelfKey(category), <Track>[]);
        }
      }),
    );
    if (!mounted) return;
    setState(() {
      for (final result in results) {
        if (result.value.isNotEmpty) {
          _categorySections[result.key] = result.value;
        }
      }
    });
  }

  String _shelfKey(MusicCategory? category) =>
      category?.name ?? _recommendedKey;

  Future<List<Track>> _loadHomeRecommendations(
    ApiClient api,
    String query,
  ) async {
    final tracks = await api.recommendations(query, limit: _songsPerSection);
    if (tracks.isNotEmpty) return tracks;
    return FallbackMusic.forQuery(query, limit: _songsPerSection);
  }

  Future<void> _loadNextShelfBatch() async {
    if (_loadingShelves || _nextShelfIndex >= _feedCategories.length) return;
    final api = context.read<ApiClient>();
    final genres =
        context.read<AuthProvider>().user?.favoriteGenres ?? const <String>[];
    final batch = _feedCategories
        .skip(_nextShelfIndex)
        .take(_shelfBatchSize)
        .toList();
    setState(() {
      _loadingShelves = true;
      _shelfLoadFailed = false;
    });

    final results = await Future.wait(
      batch.map((category) async {
        final query =
            category?.query ??
            (genres.isEmpty
                ? 'pop indie rnb popular songs'
                : '${genres.take(3).join(' ')} popular songs');
        try {
          return MapEntry(
            _shelfKey(category),
            await _loadHomeRecommendations(api, query),
          );
        } catch (_) {
          return MapEntry(
            _shelfKey(category),
            FallbackMusic.forQuery(query, limit: _songsPerSection),
          );
        }
      }),
    );
    if (!mounted) return;
    setState(() {
      for (final result in results) {
        if (result.value.isNotEmpty) {
          _categorySections[result.key] = result.value;
        }
      }
      _loadingShelves = false;
      _shelfLoadFailed = false;
      _nextShelfIndex += batch.length;
    });
  }

  Future<void> _selectCategory(String category, {bool force = false}) async {
    if (_selectedCategory == category && !force) return;
    if (category == 'All') {
      setState(() {
        _selectedCategory = 'All';
        _loadingFilter = false;
        _filterTracks = [];
        _filterError = null;
      });
      return;
    }

    final matchingCat = kBrowseCategories.firstWhere(
      (c) => c.name.toLowerCase() == category.toLowerCase(),
      orElse: () => kBrowseCategories.first,
    );

    setState(() {
      _selectedCategory = category;
      _loadingFilter = false;
      _filterTracks = FallbackMusic.forQuery(
        matchingCat.query,
        limit: _songsPerSection,
      );
      _filterError = null;
    });

    final api = context.read<ApiClient>();
    try {
      final tracks = await _loadHomeRecommendations(api, matchingCat.query);
      if (mounted && _selectedCategory == category && tracks.isNotEmpty) {
        setState(() {
          _filterTracks = tracks;
          _loadingFilter = false;
        });
      }
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final library = context.watch<LibraryProvider>();
    final player = context.read<PlayerProvider>();

    return Scaffold(
      backgroundColor: AppColors.background,
      body: RefreshIndicator(
        color: AppColors.accent,
        backgroundColor: AppColors.surfaceHigh,
        onRefresh: () => Future.wait([
          context.read<LibraryProvider>().refresh(),
          _loadData(),
        ]),
        child: CustomScrollView(
          controller: _homeScrollController,
          physics: const AlwaysScrollableScrollPhysics(
            parent: BouncingScrollPhysics(),
          ),
          slivers: [
            SliverAppBar(
              backgroundColor: AppColors.background,
              elevation: 0,
              pinned: true,
              automaticallyImplyLeading: false,
              expandedHeight: 64,
              actions: [
                Padding(
                  padding: const EdgeInsets.only(right: 20),
                  child: Center(
                    child: UserAvatar(
                      size: 36,
                      onTap: () {
                        Navigator.push(
                          context,
                          CupertinoPageRoute(
                            builder: (_) => const SettingsScreen(),
                          ),
                        );
                      },
                    ),
                  ),
                ),
              ],
              flexibleSpace: const FlexibleSpaceBar(
                centerTitle: true,
                expandedTitleScale: 1.0,
                titlePadding: EdgeInsets.symmetric(
                  horizontal: 20,
                  vertical: 12,
                ),
                title: Text(
                  'SoundScape',
                  style: TextStyle(
                    fontFamily: AppTheme.fontFamily,
                    fontSize: 24,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
              ),
            ),

            if (_loading)
              SliverList(
                delegate: SliverChildListDelegate([
                  const SizedBox(height: 8),
                  _buildDiscoverHero(player),
                  const SizedBox(height: 16),
                  _buildSectionHeader('Browse by category & region'),
                  _buildRegionGrid(player),
                  const SizedBox(height: 24),
                  _buildShelfSkeleton(),
                  const BottomContentSpace(),
                ]),
              )
            else if (_error != null && _catalogTracks.isEmpty)
              SliverList(
                delegate: SliverChildListDelegate([
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 24, 20, 18),
                    child: GlassBox(
                      borderRadius: 20,
                      padding: const EdgeInsets.all(18),
                      child: Row(
                        children: [
                          const Icon(
                            CupertinoIcons.wifi_exclamationmark,
                            color: AppColors.accent,
                            size: 28,
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Text(
                              _error!,
                              style: const TextStyle(color: Colors.white70),
                            ),
                          ),
                          const SizedBox(width: 8),
                          TextButton(
                            onPressed: () {
                              setState(() => _loading = true);
                              _loadData();
                            },
                            child: const Text('Retry'),
                          ),
                        ],
                      ),
                    ),
                  ),
                  _buildSectionHeader('Browse by category & region'),
                  _buildRegionGrid(player),
                  const BottomContentSpace(),
                ]),
              )
            else
              SliverList(
                delegate: SliverChildListDelegate([
                  const SizedBox(height: 14),

                  // Quick Category Filter Chips
                  _buildCategoryChips(),

                  const SizedBox(height: 10),

                  if (_selectedCategory == 'All') ...[
                    // Discover Hero Banner
                    _buildDiscoverHero(player),
                    const SizedBox(height: 16),

                    // Featured music, ready before the genre shelves load.
                    if (_catalogTracks.isNotEmpty) ...[
                      _buildSectionHeader('SoundScape picks'),
                      _buildHorizontalTracks(
                        _catalogTracks,
                        player,
                        'SoundScape picks',
                      ),
                      const SizedBox(height: 24),
                    ],

                    if (library.recentlyPlayed.isNotEmpty) ...[
                      _buildSectionHeader('Recently played', showArrow: true),
                      _buildHorizontalTracks(
                        library.recentlyPlayed,
                        player,
                        'Recently Played',
                      ),
                      const SizedBox(height: 24),
                    ],

                    // Browse by music style and region
                    _buildSectionHeader('Browse by category & region'),
                    const Padding(
                      padding: EdgeInsets.fromLTRB(20, 0, 20, 12),
                      child: Text(
                        'Explore sounds from around the world.',
                        style: TextStyle(
                          color: AppColors.textSecondary,
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                    _buildRegionGrid(player),
                    const SizedBox(height: 24),

                    // New Releases
                    if (_newReleases.isNotEmpty) ...[
                      _buildSectionHeader('New releases'),
                      _buildNewReleasesGrid(),
                      const SizedBox(height: 24),
                    ],

                    for (final category in _feedCategories.take(
                      _nextShelfIndex,
                    ))
                      if (_categorySections[_shelfKey(category)]?.isNotEmpty ??
                          false) ...[
                        _buildSectionHeader(
                          category?.name ?? 'Recommended for you',
                          onSeeAll: category == null
                              ? null
                              : () => _selectCategory(category.name),
                        ),
                        _buildHorizontalTracks(
                          _categorySections[_shelfKey(category)]!,
                          player,
                          category?.name ?? 'Recommended for you',
                        ),
                        const SizedBox(height: 24),
                      ],

                    if (_loadingShelves) _buildShelfSkeleton(),
                    if (_shelfLoadFailed) _buildShelfLoadError(),
                    if (!_loadingShelves &&
                        !_shelfLoadFailed &&
                        _nextShelfIndex < _feedCategories.length)
                      _buildLoadMoreButton(),
                  ] else ...[
                    // Dedicated Filter Category View
                    _buildFilteredCategoryView(player),
                  ],

                  // Extra padding for mini-player and bottom navigation bar
                  const BottomContentSpace(),
                ]),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildShelfSkeleton() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 14),
          child: Container(
            width: 170,
            height: 20,
            decoration: BoxDecoration(
              color: AppColors.surfaceHigher,
              borderRadius: BorderRadius.circular(10),
            ),
          ),
        ),
        SizedBox(
          height: 208,
          child: ListView.builder(
            scrollDirection: Axis.horizontal,
            physics: const NeverScrollableScrollPhysics(),
            padding: const EdgeInsets.symmetric(horizontal: 20),
            itemCount: 4,
            itemBuilder: (_, _) => Padding(
              padding: const EdgeInsets.only(right: 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 150,
                    height: 150,
                    decoration: BoxDecoration(
                      color: AppColors.surfaceHigh,
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Container(
                    width: 90,
                    height: 9,
                    decoration: BoxDecoration(
                      color: AppColors.surfaceHigher,
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
        const SizedBox(height: 20),
      ],
    );
  }

  Widget _buildShelfLoadError() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
      child: GlassBox(
        borderRadius: 18,
        padding: const EdgeInsets.all(14),
        child: Row(
          children: [
            const Expanded(
              child: Text(
                'More music could not load.',
                style: TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
            TextButton(
              onPressed: _loadNextShelfBatch,
              child: const Text('Retry'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildLoadMoreButton() {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Center(
        child: OutlinedButton.icon(
          onPressed: _loadNextShelfBatch,
          icon: const Icon(CupertinoIcons.plus, size: 16),
          label: const Text('Show more music'),
          style: OutlinedButton.styleFrom(
            foregroundColor: Colors.white,
            side: const BorderSide(color: AppColors.glassBorder),
            backgroundColor: AppColors.surfaceHigh,
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
          ),
        ),
      ),
    );
  }

  Widget _buildCategoryChips() {
    final chips = ['All', ...kBrowseCategories.take(4).map((c) => c.name)];
    return SizedBox(
      height: 38,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        physics: const BouncingScrollPhysics(),
        padding: const EdgeInsets.symmetric(horizontal: 16),
        itemCount: chips.length,
        itemBuilder: (context, index) {
          final cat = chips[index];
          final isSelected = _selectedCategory == cat;
          return Padding(
            padding: EdgeInsets.only(right: index == chips.length - 1 ? 0 : 8),
            child: GestureDetector(
              onTap: () => _selectCategory(cat),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 200),
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 8,
                ),
                decoration: BoxDecoration(
                  color: isSelected
                      ? AppColors.accent
                      : AppColors.surfaceHigher,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(
                    color: isSelected
                        ? AppColors.accent
                        : AppColors.glassBorder,
                  ),
                ),
                child: Center(
                  child: Text(
                    cat,
                    style: TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 13,
                      fontWeight: isSelected
                          ? FontWeight.w800
                          : FontWeight.w600,
                      color: isSelected ? Colors.black : Colors.white,
                    ),
                  ),
                ),
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildSectionHeader(
    String title, {
    bool showArrow = false,
    VoidCallback? onSeeAll,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Expanded(
            child: Row(
              children: [
                Flexible(
                  child: Text(
                    title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                      color: Colors.white,
                    ),
                  ),
                ),
                if (showArrow) ...[
                  const SizedBox(width: 4),
                  const Icon(
                    CupertinoIcons.chevron_right,
                    size: 16,
                    color: Colors.white54,
                  ),
                ],
              ],
            ),
          ),
          if (onSeeAll != null)
            TextButton(
              onPressed: onSeeAll,
              child: const Text(
                'See all',
                style: TextStyle(
                  fontFamily: AppTheme.fontFamily,
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: AppColors.accent,
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildDiscoverHero(PlayerProvider player) {
    final hasMix = _catalogTracks.isNotEmpty;
    final hasRelease = _newReleases.isNotEmpty;

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 4),
      child: GestureDetector(
        onTap: hasMix
            ? () => player.playQueue(_catalogTracks, source: 'Discover')
            : hasRelease
            ? () => Navigator.push(
                context,
                CupertinoPageRoute(
                  builder: (_) => AlbumScreen(album: _newReleases.first),
                ),
              )
            : null,
        child: Image.asset(
          'assets/images/banner.png',
          width: double.infinity,
          fit: BoxFit.fitWidth,
          semanticLabel: 'Discover new sounds every day. Start Listening',
        ),
      ),
    );
  }

  Widget _buildHorizontalTracks(
    List<Track> tracks,
    PlayerProvider player,
    String source,
  ) {
    return SizedBox(
      height: 205,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        physics: const BouncingScrollPhysics(),
        padding: const EdgeInsets.symmetric(horizontal: 16),
        itemCount: tracks.length.clamp(0, _songsPerSection),
        itemBuilder: (context, index) {
          final track = tracks[index];
          final isPlaying = player.current?.id == track.id;

          return GestureDetector(
            onTap: () =>
                player.playTrack(track, context: tracks, source: source),
            child: Container(
              width: 150,
              margin: const EdgeInsets.symmetric(horizontal: 6),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Stack(
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(14),
                        child: CachedNetworkImage(
                          imageUrl: track.thumbSmall,
                          width: 150,
                          height: 150,
                          fit: BoxFit.cover,
                          errorWidget: (context, url, error) => Container(
                            width: 150,
                            height: 150,
                            color: AppColors.surfaceHigh,
                            child: const Icon(
                              CupertinoIcons.music_note,
                              color: Colors.white38,
                            ),
                          ),
                        ),
                      ),
                      if (isPlaying)
                        Positioned.fill(
                          child: Container(
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(14),
                              color: Colors.black45,
                            ),
                            child: const Center(
                              child: Icon(
                                CupertinoIcons.play_fill,
                                color: AppColors.accent,
                                size: 32,
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(
                    track.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: isPlaying ? AppColors.accent : Colors.white,
                    ),
                  ),
                  Text(
                    track.artist,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 11,
                      fontWeight: FontWeight.w500,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildRegionGrid(PlayerProvider player) {
    return SizedBox(
      height: 220,
      child: GridView.builder(
        scrollDirection: Axis.horizontal,
        physics: const BouncingScrollPhysics(),
        padding: const EdgeInsets.symmetric(horizontal: 16),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          mainAxisSpacing: 10,
          crossAxisSpacing: 10,
          mainAxisExtent: 160,
        ),
        itemCount: kBrowseCategories.length,
        itemBuilder: (context, index) {
          final cat = kBrowseCategories[index];
          return GestureDetector(
            onTap: () => _selectCategory(cat.name),
            child: Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(18),
                gradient: LinearGradient(
                  colors: [
                    cat.color.withValues(alpha: 0.88),
                    Color.lerp(cat.color, AppColors.surface, 0.64)!,
                  ],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
                boxShadow: [
                  BoxShadow(
                    color: cat.color.withValues(alpha: 0.25),
                    blurRadius: 8,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              padding: const EdgeInsets.all(12),
              child: Stack(
                children: [
                  Positioned(
                    right: -6,
                    bottom: -6,
                    child: Icon(
                      cat.icon,
                      size: 46,
                      color: Colors.white.withValues(alpha: 0.22),
                    ),
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        cat.name,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontFamily: AppTheme.fontFamily,
                          fontSize: 15,
                          fontWeight: FontWeight.w700,
                          color: Colors.white,
                        ),
                      ),
                      GestureDetector(
                        onTap: () async {
                          final api = context.read<ApiClient>();
                          try {
                            final tracks = await api.recommendations(cat.query);
                            if (tracks.isNotEmpty) {
                              player.playQueue(tracks, source: cat.name);
                            }
                          } catch (e) {
                            if (!context.mounted) return;
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text('Could not play ${cat.name}: $e'),
                              ),
                            );
                          }
                        },
                        child: Container(
                          width: 28,
                          height: 28,
                          decoration: const BoxDecoration(
                            color: Colors.white,
                            shape: BoxShape.circle,
                          ),
                          child: const Icon(
                            Icons.play_arrow_rounded,
                            color: Colors.black,
                            size: 18,
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildNewReleasesGrid() {
    return SizedBox(
      height: 205,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        physics: const BouncingScrollPhysics(),
        padding: const EdgeInsets.symmetric(horizontal: 16),
        itemCount: _newReleases.length,
        itemBuilder: (context, index) {
          final album = _newReleases[index];
          return GestureDetector(
            onTap: () {
              Navigator.push(
                context,
                CupertinoPageRoute(builder: (_) => AlbumScreen(album: album)),
              );
            },
            child: Container(
              width: 150,
              margin: const EdgeInsets.symmetric(horizontal: 6),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(16),
                    child: CachedNetworkImage(
                      imageUrl: album.artworkUrl,
                      width: 150,
                      height: 150,
                      fit: BoxFit.cover,
                      errorWidget: (context, url, error) => Container(
                        width: 150,
                        height: 150,
                        color: AppColors.surfaceHigh,
                        child: const Icon(
                          CupertinoIcons.music_albums,
                          color: Colors.white38,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    album.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                    ),
                  ),
                  Text(
                    album.artist,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 11,
                      fontWeight: FontWeight.w500,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildFilteredCategoryView(PlayerProvider player) {
    final cat = kBrowseCategories.firstWhere(
      (c) => c.name.toLowerCase() == _selectedCategory.toLowerCase(),
      orElse: () => kBrowseCategories.first,
    );

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Category Banner
          Container(
            height: 140,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(18),
              gradient: LinearGradient(
                colors: [
                  cat.color,
                  cat.color.withValues(alpha: 0.5),
                  AppColors.surface,
                ],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              border: Border.all(color: AppColors.glassBorder),
            ),
            padding: const EdgeInsets.all(20),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        _selectedCategory.toUpperCase(),
                        style: const TextStyle(
                          fontFamily: AppTheme.fontFamily,
                          fontSize: 10,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 2.0,
                          color: Colors.white70,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Top $_selectedCategory Hits',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontFamily: AppTheme.fontFamily,
                          fontSize: 22,
                          fontWeight: FontWeight.w700,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 12),
                      if (_filterTracks.isNotEmpty)
                        Material(
                          color: Colors.white,
                          borderRadius: AppTheme.pillRadius,
                          child: InkWell(
                            borderRadius: AppTheme.pillRadius,
                            onTap: () => player.playQueue(
                              _filterTracks,
                              source: _selectedCategory,
                            ),
                            child: const Padding(
                              padding: EdgeInsets.symmetric(
                                horizontal: 14,
                                vertical: 7,
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(
                                    Icons.play_arrow_rounded,
                                    color: Colors.black,
                                    size: 18,
                                  ),
                                  SizedBox(width: 4),
                                  Text(
                                    'Play all',
                                    style: TextStyle(
                                      fontFamily: AppTheme.fontFamily,
                                      color: Colors.black,
                                      fontSize: 12,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
                Icon(
                  cat.icon,
                  size: 72,
                  color: Colors.white.withValues(alpha: 0.28),
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          if (_loadingFilter)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 40),
              child: Center(
                child: CupertinoActivityIndicator(
                  radius: 14,
                  color: AppColors.accent,
                ),
              ),
            )
          else if (_filterTracks.isNotEmpty)
            _buildTrackList(_filterTracks, player, _selectedCategory)
          else
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 40),
              child: Center(
                child: Column(
                  children: [
                    const Icon(
                      CupertinoIcons.music_note_list,
                      size: 40,
                      color: Colors.white38,
                    ),
                    const SizedBox(height: 12),
                    Text(
                      _filterError ?? 'No tracks found for $_selectedCategory',
                      style: const TextStyle(color: Colors.white70),
                    ),
                    const SizedBox(height: 12),
                    if (_filterError != null)
                      CupertinoButton.filled(
                        borderRadius: AppTheme.pillRadius,
                        onPressed: () =>
                            _selectCategory(_selectedCategory, force: true),
                        child: const Text(
                          'Retry',
                          style: TextStyle(color: Colors.black),
                        ),
                      ),
                    CupertinoButton(
                      onPressed: () => _selectCategory('All'),
                      child: const Text(
                        'Back to Discover',
                        style: TextStyle(color: AppColors.accent),
                      ),
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildTrackList(
    List<Track> tracks,
    PlayerProvider player,
    String source,
  ) {
    return ListView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      padding: const EdgeInsets.symmetric(horizontal: 16),
      itemCount: tracks.length.clamp(0, _songsPerSection),
      itemBuilder: (context, index) {
        final track = tracks[index];
        final isPlaying = player.current?.id == track.id;

        return ListTile(
          contentPadding: const EdgeInsets.symmetric(
            vertical: 2,
            horizontal: 4,
          ),
          onTap: () => player.playTrack(track, context: tracks, source: source),
          leading: Stack(
            alignment: Alignment.center,
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: CachedNetworkImage(
                  imageUrl: track.thumbSmall,
                  width: 48,
                  height: 48,
                  fit: BoxFit.cover,
                  errorWidget: (context, url, error) => Container(
                    width: 48,
                    height: 48,
                    color: AppColors.surfaceHigh,
                    child: const Icon(
                      CupertinoIcons.music_note,
                      color: Colors.white38,
                    ),
                  ),
                ),
              ),
              if (isPlaying)
                Container(
                  width: 48,
                  height: 48,
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(8),
                    color: Colors.black54,
                  ),
                  child: const Icon(
                    CupertinoIcons.play_fill,
                    color: AppColors.accent,
                    size: 20,
                  ),
                ),
            ],
          ),
          title: Text(
            track.title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              fontFamily: AppTheme.fontFamily,
              fontWeight: FontWeight.w700,
              fontSize: 14,
              color: isPlaying ? AppColors.accent : Colors.white,
            ),
          ),
          subtitle: Text(
            track.artist,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontFamily: AppTheme.fontFamily,
              fontWeight: FontWeight.w500,
              fontSize: 12,
              color: AppColors.textSecondary,
            ),
          ),
          trailing: IconButton(
            tooltip: 'Play next',
            icon: const Icon(Icons.playlist_add_rounded, color: Colors.white70),
            onPressed: () {
              player.playNext(track);
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text('Playing ${track.title} next')),
              );
            },
          ),
        );
      },
    );
  }
}
