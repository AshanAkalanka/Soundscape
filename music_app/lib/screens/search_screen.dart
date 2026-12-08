import 'dart:async';

import 'package:cached_network_image/cached_network_image.dart';
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../core/theme.dart';
import '../data/api_client.dart';
import '../data/models.dart';
import '../state/library_provider.dart';
import '../state/player_provider.dart';
import '../widgets/glass.dart';
import 'album_screen.dart';

class SearchScreen extends StatefulWidget {
  const SearchScreen({
    super.key,
    this.initialQuery = '',
    this.showBackButton = false,
  });

  final String initialQuery;
  final bool showBackButton;

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final TextEditingController _controller = TextEditingController();
  Timer? _debounce;
  bool _searching = false;
  String? _error;
  SearchResults _results = const SearchResults();
  String _selectedTab = 'top';
  List<String> _suggestions = [];
  bool _showSuggestions = false;

  final List<String> _trending = [
    'Taylor Swift',
    'The Weeknd',
    'Drake',
    'Billie Eilish',
    'Coldplay',
    'Bruno Mars',
    'Goose',
    'Ed Sheeran',
  ];

  @override
  void initState() {
    super.initState();
    if (widget.initialQuery.isNotEmpty) {
      _controller.text = widget.initialQuery;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) _executeSearch(widget.initialQuery);
      });
    }
  }

  void _onSearchChanged(String query) {
    _debounce?.cancel();
    final q = query.trim();
    if (q.isEmpty) {
      setState(() {
        _error = null;
        _suggestions = [];
        _showSuggestions = false;
        _results = const SearchResults();
        _searching = false;
      });
      return;
    }
    if (_error != null || _searching) {
      setState(() {
        _error = null;
        _searching = false;
      });
    }

    // Fast live autocomplete queries matching YouTube Music style
    final api = context.read<ApiClient>();
    api.suggest(q).then((suggs) {
      if (mounted && _controller.text.trim() == q) {
        setState(() {
          _suggestions = suggs;
          _showSuggestions = true;
        });
      }
    });

    // Also fetch top item suggestions in parallel
    _debounce = Timer(const Duration(milliseconds: 250), () async {
      try {
        final res = await api.search(q, type: 'track,artist,album', limit: 6);
        if (mounted && _controller.text.trim() == q) {
          setState(() {
            _results = res;
          });
        }
      } catch (_) {}
    });
  }

  void _executeSearch(String query) async {
    _debounce?.cancel();
    final q = query.trim();
    if (q.isEmpty) return;

    _controller.text = q;
    setState(() {
      _showSuggestions = false;
      _searching = true;
      _error = null;
    });

    final api = context.read<ApiClient>();
    context.read<LibraryProvider>().addRecentSearch(q);

    try {
      final res = await api.search(q, type: 'track,artist,album', limit: 25);
      if (mounted && _controller.text.trim() == q) {
        setState(() {
          _results = res;
          _searching = false;
          _showSuggestions = false;
        });
      }
    } catch (_) {
      if (mounted && _controller.text.trim() == q) {
        setState(() {
          _searching = false;
          _showSuggestions = false;
          _error =
              'Search is unavailable. Check your connection and try again.';
        });
      }
    }
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final library = context.watch<LibraryProvider>();
    final player = context.read<PlayerProvider>();

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Search Header Title
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 12, 20, 8),
              child: Row(
                children: [
                  if (widget.showBackButton) ...[
                    IconButton(
                      onPressed: () => Navigator.pop(context),
                      icon: const Icon(
                        CupertinoIcons.chevron_back,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(width: 4),
                  ],
                  const Text(
                    'Search',
                    style: TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 22,
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                    ),
                  ),
                ],
              ),
            ),

            // Search Bar
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
              child: GlassBox(
                borderRadius: 999,
                blur: 24,
                fillColor: AppColors.glassFill,
                borderColor: AppColors.glassBorder,
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 4,
                ),
                child: Row(
                  children: [
                    const Icon(
                      CupertinoIcons.search,
                      color: Colors.white54,
                      size: 20,
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: CupertinoTextField(
                        controller: _controller,
                        placeholder: 'Search songs, artists, albums',
                        placeholderStyle: const TextStyle(
                          fontFamily: AppTheme.fontFamily,
                          color: Colors.white38,
                          fontSize: 15,
                        ),
                        style: const TextStyle(
                          fontFamily: AppTheme.fontFamily,
                          color: Colors.white,
                          fontSize: 15,
                        ),
                        decoration: null,
                        onChanged: _onSearchChanged,
                        onSubmitted: (val) => _executeSearch(val),
                      ),
                    ),
                    if (_controller.text.isNotEmpty)
                      GestureDetector(
                        onTap: () {
                          _controller.clear();
                          _onSearchChanged('');
                        },
                        child: const Icon(
                          CupertinoIcons.clear_circled_solid,
                          color: Colors.white54,
                          size: 18,
                        ),
                      ),
                  ],
                ),
              ),
            ),

            if (_searching)
              const Center(
                child: Padding(
                  padding: EdgeInsets.all(24),
                  child: CupertinoActivityIndicator(radius: 12),
                ),
              )
            else if (_error != null)
              Expanded(
                child: Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          CupertinoIcons.wifi_exclamationmark,
                          color: AppColors.textSecondary,
                          size: 36,
                        ),
                        const SizedBox(height: 12),
                        Text(_error!, textAlign: TextAlign.center),
                        TextButton(
                          onPressed: () => _executeSearch(_controller.text),
                          child: const Text('Try again'),
                        ),
                      ],
                    ),
                  ),
                ),
              )
            else if (_showSuggestions &&
                (_suggestions.isNotEmpty || _results.tracks.isNotEmpty))
              Expanded(child: _buildSuggestionsView(player))
            else if (_controller.text.trim().isEmpty) ...[
              // Recent Searches
              if (library.recentSearches.isNotEmpty) ...[
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Recent Searches',
                        style: TextStyle(
                          fontFamily: AppTheme.fontFamily,
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: Colors.white,
                        ),
                      ),
                      GestureDetector(
                        onTap: library.clearRecentSearches,
                        child: const Text(
                          'Clear',
                          style: TextStyle(
                            fontFamily: AppTheme.fontFamily,
                            fontSize: 13,
                            color: AppColors.accent,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: library.recentSearches.map((s) {
                    return GestureDetector(
                      onTap: () {
                        _controller.text = s;
                        _onSearchChanged(s);
                      },
                      child: Container(
                        margin: const EdgeInsets.only(left: 20),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 8,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.surfaceHigh,
                          borderRadius: AppTheme.pillRadius,
                        ),
                        child: Text(
                          s,
                          style: const TextStyle(
                            fontFamily: AppTheme.fontFamily,
                            fontSize: 13,
                            color: Colors.white70,
                          ),
                        ),
                      ),
                    );
                  }).toList(),
                ),
              ],

              const SizedBox(height: 20),

              // Trending searches
              const Padding(
                padding: EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                child: Text(
                  'Trending Searches',
                  style: TextStyle(
                    fontFamily: AppTheme.fontFamily,
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                    color: Colors.white,
                  ),
                ),
              ),
              Expanded(
                child: ListView.builder(
                  physics: const BouncingScrollPhysics(),
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  itemCount: _trending.length,
                  itemBuilder: (context, index) {
                    final item = _trending[index];
                    return ListTile(
                      contentPadding: EdgeInsets.zero,
                      onTap: () {
                        _controller.text = item;
                        _onSearchChanged(item);
                      },
                      leading: const Icon(
                        CupertinoIcons.arrow_up_right,
                        color: AppColors.accent,
                        size: 18,
                      ),
                      title: Text(
                        item,
                        style: const TextStyle(
                          fontFamily: AppTheme.fontFamily,
                          fontWeight: FontWeight.w700,
                          fontSize: 15,
                        ),
                      ),
                    );
                  },
                ),
              ),
            ] else ...[
              // Results filter tabs
              Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: 20,
                  vertical: 6,
                ),
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: [
                      _filterChip('Top', 'top'),
                      const SizedBox(width: 8),
                      _filterChip(
                        'Songs (${_results.tracks.length})',
                        'tracks',
                      ),
                      const SizedBox(width: 8),
                      _filterChip(
                        'Albums (${_results.albums.length})',
                        'albums',
                      ),
                    ],
                  ),
                ),
              ),

              // Results List
              Expanded(
                child: ListView(
                  physics: const BouncingScrollPhysics(),
                  padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
                  children: [
                    if (_selectedTab == 'top' || _selectedTab == 'tracks') ...[
                      const Text(
                        'Songs',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      const SizedBox(height: 8),
                      ..._results.tracks.map((track) {
                        return ListTile(
                          contentPadding: EdgeInsets.zero,
                          onTap: () => player.playTrack(
                            track,
                            context: _results.tracks,
                            source: 'Search',
                          ),
                          leading: ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: CachedNetworkImage(
                              imageUrl: track.thumbSmall,
                              width: 46,
                              height: 46,
                              fit: BoxFit.cover,
                            ),
                          ),
                          title: Text(
                            track.title,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontWeight: FontWeight.w700,
                              fontSize: 14,
                            ),
                          ),
                          subtitle: Text(
                            track.artist,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              color: AppColors.textSecondary,
                              fontSize: 12,
                            ),
                          ),
                          trailing: const Icon(
                            CupertinoIcons.play_circle,
                            color: Colors.white54,
                          ),
                        );
                      }),
                      const SizedBox(height: 16),
                    ],

                    if (_selectedTab == 'top' || _selectedTab == 'albums') ...[
                      if (_results.albums.isNotEmpty) ...[
                        const Text(
                          'Albums & Playlists',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                        const SizedBox(height: 8),
                        ..._results.albums.map((album) {
                          return ListTile(
                            contentPadding: EdgeInsets.zero,
                            onTap: () {
                              Navigator.push(
                                context,
                                CupertinoPageRoute(
                                  builder: (_) => AlbumScreen(album: album),
                                ),
                              );
                            },
                            leading: ClipRRect(
                              borderRadius: BorderRadius.circular(8),
                              child: CachedNetworkImage(
                                imageUrl: album.artworkUrl,
                                width: 46,
                                height: 46,
                                fit: BoxFit.cover,
                              ),
                            ),
                            title: Text(
                              album.title,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontWeight: FontWeight.w700,
                                fontSize: 14,
                              ),
                            ),
                            subtitle: Text(
                              album.artist,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                color: AppColors.textSecondary,
                                fontSize: 12,
                              ),
                            ),
                            trailing: const Icon(
                              CupertinoIcons.chevron_right,
                              size: 16,
                              color: Colors.white38,
                            ),
                          );
                        }),
                      ],
                    ],
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _filterChip(String label, String key) {
    final active = _selectedTab == key;
    return GestureDetector(
      onTap: () => setState(() => _selectedTab = key),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
        decoration: BoxDecoration(
          color: active ? AppColors.accent : AppColors.surfaceHigh,
          borderRadius: AppTheme.pillRadius,
        ),
        child: Text(
          label,
          style: TextStyle(
            fontFamily: AppTheme.fontFamily,
            fontSize: 12,
            fontWeight: FontWeight.w700,
            color: active ? Colors.black : Colors.white70,
          ),
        ),
      ),
    );
  }

  Widget _buildSuggestionsView(PlayerProvider player) {
    return ListView(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      physics: const BouncingScrollPhysics(),
      children: [
        // Query suggestions with search icon
        ..._suggestions.map(
          (sugg) => InkWell(
            onTap: () => _executeSearch(sugg),
            borderRadius: BorderRadius.circular(12),
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
              child: Row(
                children: [
                  const Icon(
                    CupertinoIcons.search,
                    color: Colors.white54,
                    size: 18,
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Text(
                      sugg,
                      style: const TextStyle(
                        fontFamily: AppTheme.fontFamily,
                        color: Colors.white,
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),

        // TOP SUGGESTIONS section header matching reference
        if (_results.tracks.isNotEmpty) ...[
          const SizedBox(height: 14),
          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 8, vertical: 6),
            child: Text(
              'TOP SUGGESTIONS',
              style: TextStyle(
                fontFamily: AppTheme.fontFamily,
                color: Colors.white54,
                fontSize: 11,
                fontWeight: FontWeight.w800,
                letterSpacing: 1.2,
              ),
            ),
          ),
          ..._results.tracks
              .take(2)
              .map(
                (track) => InkWell(
                  onTap: () => player.playTrack(
                    track,
                    context: _results.tracks,
                    source: 'Search suggestion',
                  ),
                  borderRadius: BorderRadius.circular(12),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      vertical: 8,
                      horizontal: 8,
                    ),
                    child: Row(
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(8),
                          child: CachedNetworkImage(
                            imageUrl: track.artworkUrl,
                            width: 44,
                            height: 44,
                            fit: BoxFit.cover,
                            placeholder: (c, u) =>
                                Container(color: AppColors.surface),
                            errorWidget: (c, u, e) =>
                                Container(color: AppColors.surface),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                track.title.toUpperCase(),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontFamily: AppTheme.fontFamily,
                                  color: Colors.white,
                                  fontSize: 14,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                'Song • ${track.artist}',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontFamily: AppTheme.fontFamily,
                                  color: Colors.white54,
                                  fontSize: 12,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
        ],
      ],
    );
  }
}
