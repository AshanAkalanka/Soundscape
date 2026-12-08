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
import '../widgets/favorite_action.dart';

class _PromptSuggestion {
  final IconData icon;
  final Color color;
  final Color bg;
  final String text;

  const _PromptSuggestion({
    required this.icon,
    required this.color,
    required this.bg,
    required this.text,
  });
}

class RadioScreen extends StatefulWidget {
  const RadioScreen({super.key});

  @override
  State<RadioScreen> createState() => _RadioScreenState();
}

class _RadioScreenState extends State<RadioScreen> {
  final TextEditingController _controller = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  final FocusNode _focusNode = FocusNode();

  final List<ChatMessage> _messages = [];
  bool _loading = false;
  int _requestVersion = 0;
  int? _hoveredPromptIndex;

  // Matches SUGGESTIONS in frontend/src/components/AIChat.jsx
  static const List<_PromptSuggestion> _suggestions = [
    _PromptSuggestion(
      icon: CupertinoIcons.cloud_rain,
      color: Color(0xFF38BDF8), // text-sky-400
      bg: Color(0x260EA5E9), // bg-sky-500/15
      text: 'What are the best songs for a cozy rainy day?',
    ),
    _PromptSuggestion(
      icon: CupertinoIcons.music_note_2,
      color: Color(0xFFC084FC), // text-purple-400
      bg: Color(0x26A855F7), // bg-purple-500/15
      text: 'Recommend an upbeat playlist for morning commute?',
    ),
    _PromptSuggestion(
      icon: CupertinoIcons.sun_max,
      color: Color(0xFFFBBF24), // text-amber-400
      bg: Color(0x26F59E0B), // bg-amber-500/15
      text: 'What should I listen to if I go out tonight?',
    ),
    _PromptSuggestion(
      icon: CupertinoIcons.wind,
      color: Color(0xFF34D399), // text-emerald-400
      bg: Color(0x2610B981), // bg-emerald-500/15
      text: 'Find chill acoustic tracks for an evening walk?',
    ),
  ];

  @override
  void initState() {
    super.initState();
    _focusNode.addListener(_handleFocusChange);
  }

  void _handleFocusChange() {
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    _focusNode.removeListener(_handleFocusChange);
    _controller.dispose();
    _scrollController.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  void _resetChat() {
    _requestVersion++;
    setState(() {
      _messages.clear();
      _controller.clear();
      _loading = false;
    });
  }

  Future<void> _sendMessage(String text) async {
    final query = text.trim();
    if (query.isEmpty || _loading) return;

    final auth = context.read<AuthProvider>();
    if (auth.status != AuthStatus.signedIn) {
      await _fallbackSearchAndAnswer(query);
      return;
    }

    _controller.clear();
    _focusNode.unfocus();
    final requestVersion = ++_requestVersion;

    setState(() {
      _messages.add(ChatMessage(fromUser: true, text: query));
      _loading = true;
    });
    _scrollToBottom();

    final api = context.read<ApiClient>();
    try {
      final res = await api.chat(query);
      if (mounted && requestVersion == _requestVersion) {
        if (res.tracks.isEmpty) {
          final fallbackTracks = FallbackMusic.forQuery(query, limit: 6);
          setState(() {
            _messages.add(
              ChatMessage(
                fromUser: false,
                text: res.text,
                tracks: fallbackTracks,
              ),
            );
            _loading = false;
          });
        } else {
          setState(() {
            _messages.add(res);
            _loading = false;
          });
        }
        _scrollToBottom();
      }
    } catch (_) {
      if (mounted && requestVersion == _requestVersion) {
        await _populateFallbackReply(query, requestVersion);
      }
    }
  }

  Future<void> _fallbackSearchAndAnswer(String query) async {
    _controller.clear();
    _focusNode.unfocus();
    final requestVersion = ++_requestVersion;

    setState(() {
      _messages.add(ChatMessage(fromUser: true, text: query));
      _loading = true;
    });
    _scrollToBottom();

    await _populateFallbackReply(query, requestVersion);
  }

  Future<void> _populateFallbackReply(String query, int requestVersion) async {
    final api = context.read<ApiClient>();
    try {
      var searchTerm = query;
      final qLower = query.toLowerCase();
      if (qLower.contains('rainy') || qLower.contains('cozy')) {
        searchTerm = 'chill acoustic rainy day lofi';
      } else if (qLower.contains('commute') || qLower.contains('upbeat')) {
        searchTerm = 'upbeat pop hits morning';
      } else if (qLower.contains('tonight') || qLower.contains('party') || qLower.contains('out')) {
        searchTerm = 'party dance pop hits';
      } else if (qLower.contains('walk') || qLower.contains('acoustic')) {
        searchTerm = 'chill acoustic evening songs';
      }

      List<Track> tracks = [];
      try {
        final results = await api
            .search(searchTerm)
            .timeout(const Duration(seconds: 4));
        tracks = results.tracks.take(6).toList();
      } catch (_) {}

      if (tracks.isEmpty) {
        tracks = FallbackMusic.forQuery(searchTerm, limit: 6);
      }

      if (mounted && requestVersion == _requestVersion) {
        setState(() {
          _messages.add(
            ChatMessage(
              fromUser: false,
              text:
                  'Here are some handpicked tracks tailored for **$query**:\n'
                  '- Curated to match your mood and vibe\n'
                  '- Tap any song card below to start listening immediately',
              tracks: tracks,
            ),
          );
          _loading = false;
        });
        _scrollToBottom();
      }
    } catch (_) {
      if (mounted && requestVersion == _requestVersion) {
        setState(() {
          _messages.add(
            ChatMessage(
              fromUser: false,
              text: 'Here are some popular recommendations for **$query**:',
              tracks: FallbackMusic.forQuery(query, limit: 6),
            ),
          );
          _loading = false;
        });
        _scrollToBottom();
      }
    }
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!_scrollController.hasClients) return;
      _scrollController.animateTo(
        _scrollController.position.maxScrollExtent,
        duration: const Duration(milliseconds: 280),
        curve: Curves.easeOutCubic,
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final player = context.watch<PlayerProvider>();
    final isConversationActive = _messages.isNotEmpty;
    final bottomInset = MediaQuery.of(context).viewInsets.bottom;
    final navPadding = bottomInset > 0
        ? 10.0
        : 86.0 + MediaQuery.paddingOf(context).bottom;

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        bottom: false,
        child: isConversationActive
            ? Column(
                children: [
                  _buildActiveChatHeader(),
                  Expanded(child: _buildChatConversation(player)),
                  Padding(
                    padding: EdgeInsets.fromLTRB(16, 6, 16, navPadding),
                    child: _buildChatInputBar(),
                  ),
                ],
              )
            : _buildEmptyState(navPadding),
      ),
    );
  }

  /// Empty state matching web AIChat.jsx (centered header, borderless prompt rows, pill input right below)
  Widget _buildEmptyState(double navPadding) {
    return LayoutBuilder(
      builder: (context, constraints) {
        return SingleChildScrollView(
          physics: const BouncingScrollPhysics(),
          padding: EdgeInsets.fromLTRB(20, 16, 20, navPadding + 12),
          child: ConstrainedBox(
            constraints: BoxConstraints(
              minHeight: (constraints.maxHeight - navPadding - 28).clamp(
                0.0,
                double.infinity,
              ),
            ),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 680),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Eyebrow: "SOUNDSCAPE AI"
                    const Text(
                      'SOUNDSCAPE AI',
                      style: TextStyle(
                        fontFamily: AppTheme.fontFamily,
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 2.2,
                        color: Color(0xFF3B82F6), // #3b82f6
                      ),
                    ),
                    const SizedBox(height: 8),

                    // Heading: "How can I help you today?"
                    const Text(
                      'How can I help you today?',
                      style: TextStyle(
                        fontFamily: AppTheme.fontFamily,
                        fontSize: 22,
                        fontWeight: FontWeight.w700,
                        height: 1.2,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 10),

                    // Subtitle
                    const Text(
                      'Ask anything about music, mood playlists, artists, or discovery.',
                      style: TextStyle(
                        fontFamily: AppTheme.fontFamily,
                        fontSize: 14.5,
                        fontWeight: FontWeight.w400,
                        color: Color(0xFFA3A3A3), // text-neutral-400
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 26),

                    // Suggested Prompts List matching web reference
                    ...List.generate(_suggestions.length, (index) {
                      final item = _suggestions[index];
                      final isHovered = _hoveredPromptIndex == index;

                      return Padding(
                        padding: const EdgeInsets.only(bottom: 6),
                        child: InkWell(
                          onTap: () => _sendMessage(item.text),
                          onHighlightChanged: (highlighted) {
                            setState(() {
                              _hoveredPromptIndex = highlighted ? index : null;
                            });
                          },
                          onHover: (hovered) {
                            setState(() {
                              _hoveredPromptIndex = hovered ? index : null;
                            });
                          },
                          borderRadius: BorderRadius.circular(16),
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 160),
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 10,
                            ),
                            decoration: BoxDecoration(
                              color: isHovered
                                  ? Colors.white.withValues(alpha: 0.06)
                                  : Colors.transparent,
                              borderRadius: BorderRadius.circular(16),
                            ),
                            child: Row(
                              children: [
                                Container(
                                  width: 40,
                                  height: 40,
                                  decoration: BoxDecoration(
                                    color: item.bg,
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: Icon(
                                    item.icon,
                                    size: 19,
                                    color: item.color,
                                  ),
                                ),
                                const SizedBox(width: 14),
                                Expanded(
                                  child: Text(
                                    item.text,
                                    style: TextStyle(
                                      fontFamily: AppTheme.fontFamily,
                                      fontSize: 14.5,
                                      fontWeight: FontWeight.w600,
                                      color: isHovered
                                          ? const Color(0xFF3B82F6)
                                          : const Color(0xFFE5E5E5),
                                      height: 1.35,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    }),

                    const SizedBox(height: 28),

                    // Floating Pill Input Bar
                    _buildChatInputBar(),
                  ],
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  /// Active Chat Header matching web AIChat.jsx
  Widget _buildActiveChatHeader() {
    return Container(
      padding: const EdgeInsets.fromLTRB(20, 10, 20, 12),
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(color: Colors.white.withValues(alpha: 0.06)),
        ),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              Container(
                width: 28,
                height: 28,
                decoration: BoxDecoration(
                  color: const Color(0x260EA5E9), // bg-sky-500/15
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Icon(
                  CupertinoIcons.sparkles,
                  size: 14,
                  color: Color(0xFF38BDF8), // text-sky-400
                ),
              ),
              const SizedBox(width: 8),
              const Text(
                'SoundScape AI',
                style: TextStyle(
                  fontFamily: AppTheme.fontFamily,
                  fontSize: 14,
                  fontWeight: FontWeight.w700,
                  color: Colors.white,
                ),
              ),
            ],
          ),
          InkWell(
            onTap: _resetChat,
            borderRadius: BorderRadius.circular(999),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: 0.05),
                borderRadius: BorderRadius.circular(999),
                border: Border.all(color: Colors.white.withValues(alpha: 0.10)),
              ),
              child: const Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    CupertinoIcons.arrow_counterclockwise,
                    size: 12,
                    color: Color(0xFFD4D4D4),
                  ),
                  SizedBox(width: 6),
                  Text(
                    'New Chat',
                    style: TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFFD4D4D4),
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

  /// Active conversation stream matching web AIChat.jsx
  Widget _buildChatConversation(PlayerProvider player) {
    return ListView.separated(
      controller: _scrollController,
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
      physics: const BouncingScrollPhysics(),
      itemCount: _messages.length + (_loading ? 1 : 0),
      separatorBuilder: (_, _) => const SizedBox(height: 28),
      itemBuilder: (context, index) {
        if (_loading && index == _messages.length) {
          return const _ThinkingIndicator();
        }
        final msg = _messages[index];
        return _buildMessageItem(msg, player);
      },
    );
  }

  Widget _buildMessageItem(ChatMessage msg, PlayerProvider player) {
    if (msg.fromUser) {
      // User message: Blue pill matching web bg-[#1e40af] rounded-full
      return Align(
        alignment: Alignment.centerRight,
        child: Container(
          constraints: BoxConstraints(
            maxWidth: MediaQuery.sizeOf(context).width * 0.82,
          ),
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
          decoration: BoxDecoration(
            color: const Color(0xFF1E40AF),
            borderRadius: BorderRadius.circular(999),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.25),
                blurRadius: 8,
                offset: const Offset(0, 2),
              ),
            ],
          ),
          child: Text(
            msg.text,
            style: const TextStyle(
              fontFamily: AppTheme.fontFamily,
              fontSize: 14.5,
              fontWeight: FontWeight.w500,
              color: Colors.white,
              height: 1.4,
            ),
          ),
        ),
      );
    }

    // AI message: Borderless direct text + square SongCard grid below
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Status subtitle: Sparkles + "SoundScape Concierge"
        const Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              CupertinoIcons.sparkles,
              size: 13,
              color: Color(0xFF38BDF8),
            ),
            SizedBox(width: 6),
            Text(
              'SoundScape Concierge',
              style: TextStyle(
                fontFamily: AppTheme.fontFamily,
                fontSize: 12,
                fontWeight: FontWeight.w500,
                color: Color(0xFFA3A3A3),
              ),
            ),
          ],
        ),
        const SizedBox(height: 10),

        // Formatted conversational text (bullets, numbered lists, bold, code)
        _FormattedMessage(content: msg.text),

        // Music recommendation cards grid matching Web RecommendationCards.jsx + SongCard
        if (msg.tracks.isNotEmpty) ...[
          const SizedBox(height: 20),
          _RecommendationCardsGrid(tracks: msg.tracks),
        ],
      ],
    );
  }

  /// Floating Pill Input Bar matching renderChatInputBar in web AIChat.jsx
  Widget _buildChatInputBar() {
    final canSend = _controller.text.trim().isNotEmpty && !_loading;
    return ConstrainedBox(
      constraints: const BoxConstraints(maxWidth: 640),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          AnimatedContainer(
            duration: const Duration(milliseconds: 180),
            padding: const EdgeInsets.all(4),
            decoration: BoxDecoration(
              color: const Color(0xE6141B22), // bg-[#141b22]/90
              borderRadius: BorderRadius.circular(999),
              border: Border.all(
                color: _focusNode.hasFocus
                    ? const Color(0xFF38BDF8) // border-sky-400
                    : const Color(0x4D38BDF8), // border-sky-400/30
                width: _focusNode.hasFocus ? 1.4 : 1.0,
              ),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.5),
                  blurRadius: 30,
                  offset: const Offset(0, 8),
                ),
              ],
            ),
            child: Row(
              children: [
                // Left "+" New Chat button
                Tooltip(
                  message: 'New Chat',
                  child: InkWell(
                    onTap: _resetChat,
                    borderRadius: BorderRadius.circular(999),
                    child: Container(
                      width: 32,
                      height: 32,
                      margin: const EdgeInsets.only(left: 2),
                      decoration: const BoxDecoration(shape: BoxShape.circle),
                      child: const Icon(
                        CupertinoIcons.add,
                        size: 17,
                        color: Color(0xFFA3A3A3),
                      ),
                    ),
                  ),
                ),

                // Text input
                Expanded(
                  child: TextField(
                    controller: _controller,
                    focusNode: _focusNode,
                    textInputAction: TextInputAction.send,
                    onSubmitted: _sendMessage,
                    onChanged: (_) => setState(() {}),
                    cursorColor: const Color(0xFF38BDF8),
                    style: const TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 13.5,
                      fontWeight: FontWeight.w500,
                      color: Colors.white,
                    ),
                    decoration: const InputDecoration(
                      hintText: 'Ask SoundScape AI a question...',
                      hintStyle: TextStyle(
                        fontFamily: AppTheme.fontFamily,
                        fontSize: 13.5,
                        fontWeight: FontWeight.w400,
                        color: Color(0xFF737373), // placeholder-neutral-500
                      ),
                      border: InputBorder.none,
                      isDense: true,
                      contentPadding: EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 8,
                      ),
                    ),
                  ),
                ),

                // Right Send button (#5b95e0)
                Tooltip(
                  message: 'Send',
                  child: InkWell(
                    onTap: canSend
                        ? () => _sendMessage(_controller.text)
                        : null,
                    borderRadius: BorderRadius.circular(999),
                    child: AnimatedOpacity(
                      duration: const Duration(milliseconds: 160),
                      opacity: canSend ? 1.0 : 0.3,
                      child: Container(
                        width: 32,
                        height: 32,
                        margin: const EdgeInsets.only(right: 2),
                        decoration: const BoxDecoration(
                          color: Color(0xFF5B95E0),
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          CupertinoIcons.paperplane_fill,
                          size: 14,
                          color: Colors.white,
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 8),
          const Text(
            'Powered by Google Gemini • Do not share sensitive information • Verify critical guidance.',
            textAlign: TextAlign.center,
            style: TextStyle(
              fontFamily: AppTheme.fontFamily,
              fontSize: 10.5,
              fontWeight: FontWeight.w500,
              color: Color(0xFF737373),
            ),
          ),
        ],
      ),
    );
  }
}

/// Replicates FormattedMessage in frontend/src/components/AIChat.jsx
class _FormattedMessage extends StatelessWidget {
  const _FormattedMessage({required this.content});

  final String content;

  @override
  Widget build(BuildContext context) {
    if (content.isEmpty) return const SizedBox.shrink();

    final lines = content.split('\n');
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: lines.map((line) {
        final trimmed = line.trim();
        if (trimmed.isEmpty) {
          return const SizedBox(height: 8);
        }

        final isBullet =
            trimmed.startsWith('- ') ||
            trimmed.startsWith('* ') ||
            trimmed.startsWith('• ');
        final numMatch = RegExp(r'^(\d+)\.\s+(.*)').firstMatch(trimmed);
        final isNumbered = numMatch != null;

        final textContent = isBullet
            ? trimmed.replaceFirst(RegExp(r'^[-*•]\s*'), '')
            : isNumbered
            ? numMatch.group(2)!
            : trimmed;

        final richText = RichText(
          text: TextSpan(
            style: const TextStyle(
              fontFamily: AppTheme.fontFamily,
              fontSize: 15,
              fontWeight: FontWeight.w400,
              color: Color(0xFFF5F5F5),
              height: 1.55,
            ),
            children: _parseInlineSpans(textContent),
          ),
        );

        if (isBullet) {
          return Padding(
            padding: const EdgeInsets.only(left: 8, top: 3, bottom: 3),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Padding(
                  padding: EdgeInsets.only(top: 2, right: 10),
                  child: Text(
                    '•',
                    style: TextStyle(
                      color: Color(0xFFA3A3A3),
                      fontSize: 14,
                    ),
                  ),
                ),
                Expanded(child: richText),
              ],
            ),
          );
        }

        if (isNumbered) {
          return Padding(
            padding: const EdgeInsets.only(left: 8, top: 3, bottom: 3),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Padding(
                  padding: const EdgeInsets.only(top: 1, right: 8),
                  child: Text(
                    '${numMatch.group(1)}.',
                    style: const TextStyle(
                      color: Color(0xFFA3A3A3),
                      fontSize: 13.5,
                      fontFamily: AppTheme.fontFamily,
                    ),
                  ),
                ),
                Expanded(child: richText),
              ],
            ),
          );
        }

        return Padding(
          padding: const EdgeInsets.symmetric(vertical: 3),
          child: richText,
        );
      }).toList(),
    );
  }

  List<InlineSpan> _parseInlineSpans(String text) {
    final spans = <InlineSpan>[];
    final pattern = RegExp(r'(\*\*.*?\*\*|`.*?`)');
    var lastEnd = 0;

    for (final match in pattern.allMatches(text)) {
      if (match.start > lastEnd) {
        spans.add(TextSpan(text: text.substring(lastEnd, match.start)));
      }
      final token = match.group(0)!;
      if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
        spans.add(
          TextSpan(
            text: token.substring(2, token.length - 2),
            style: const TextStyle(
              fontFamily: AppTheme.fontFamily,
              fontWeight: FontWeight.w700,
              color: Colors.white,
            ),
          ),
        );
      } else if (token.startsWith('`') &&
          token.endsWith('`') &&
          token.length >= 2) {
        spans.add(
          WidgetSpan(
            alignment: PlaceholderAlignment.middle,
            child: Container(
              margin: const EdgeInsets.symmetric(horizontal: 3),
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
              decoration: BoxDecoration(
                color: const Color(0xFF22272E),
                borderRadius: BorderRadius.circular(6),
                border: Border.all(color: Colors.white.withValues(alpha: 0.1)),
              ),
              child: Text(
                token.substring(1, token.length - 1),
                style: const TextStyle(
                  fontFamily: AppTheme.fontFamily,
                  fontSize: 12.5,
                  color: Color(0xFFE5E5E5),
                ),
              ),
            ),
          ),
        );
      } else {
        spans.add(TextSpan(text: token));
      }
      lastEnd = match.end;
    }

    if (lastEnd < text.length) {
      spans.add(TextSpan(text: text.substring(lastEnd)));
    }
    return spans;
  }
}

/// Replicates RecommendationCards.jsx + SongCard from Cards.jsx
class _RecommendationCardsGrid extends StatelessWidget {
  const _RecommendationCardsGrid({required this.tracks});

  final List<Track> tracks;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final width = constraints.maxWidth;
        final crossAxisCount = width >= 840
            ? 5
            : width >= 540
            ? 3
            : 2;

        return GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          padding: EdgeInsets.zero,
          itemCount: tracks.length,
          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: crossAxisCount,
            crossAxisSpacing: 14,
            mainAxisSpacing: 16,
            childAspectRatio: 0.76,
          ),
          itemBuilder: (context, index) {
            return _AISongCard(
              track: tracks[index],
              queue: tracks,
            );
          },
        );
      },
    );
  }
}

class _AISongCard extends StatelessWidget {
  const _AISongCard({required this.track, required this.queue});

  final Track track;
  final List<Track> queue;

  @override
  Widget build(BuildContext context) {
    final player = context.watch<PlayerProvider>();
    final library = context.watch<LibraryProvider>();
    final isCurrent = player.current?.id == track.id;
    final isPlaying = isCurrent && player.playing;
    final isLiked = library.isFavorite(track.id);

    return GestureDetector(
      onTap: () {
        if (isCurrent) {
          player.togglePlay();
        } else {
          player.playTrack(track, context: queue, source: 'SoundScape AI');
        }
      },
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Square rounded-2xl artwork with play badge & quick actions
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  Container(
                    color: const Color(0xFF181818),
                    child: CachedNetworkImage(
                      imageUrl: track.artworkUrl.isNotEmpty
                          ? track.artworkUrl
                          : track.thumbSmall,
                      fit: BoxFit.cover,
                      errorWidget: (_, _, _) => const Center(
                        child: Icon(
                          CupertinoIcons.music_note,
                          color: AppColors.accent,
                          size: 30,
                        ),
                      ),
                    ),
                  ),

                  // Bottom vignette gradient matching Cards.jsx
                  Positioned(
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: 54,
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          begin: Alignment.bottomCenter,
                          end: Alignment.topCenter,
                          colors: [
                            Colors.black.withValues(alpha: 0.65),
                            Colors.transparent,
                          ],
                        ),
                      ),
                    ),
                  ),

                  // Top-right quick action buttons (Queue + Favorite)
                  Positioned(
                    top: 8,
                    right: 8,
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        _QuickOverlayButton(
                          icon: isLiked
                              ? CupertinoIcons.heart_fill
                              : CupertinoIcons.heart,
                          iconColor: isLiked ? AppColors.accent : Colors.white,
                          onTap: () => toggleFavoriteAction(context, track),
                        ),
                      ],
                    ),
                  ),

                  // Play button badge (centered or active bottom-right)
                  Positioned(
                    right: 10,
                    bottom: 10,
                    child: Container(
                      width: 36,
                      height: 36,
                      decoration: BoxDecoration(
                        color: AppColors.accent,
                        shape: BoxShape.circle,
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withValues(alpha: 0.45),
                            blurRadius: 10,
                            offset: const Offset(0, 4),
                          ),
                        ],
                      ),
                      child: Icon(
                        isPlaying
                            ? CupertinoIcons.pause_fill
                            : CupertinoIcons.play_fill,
                        color: Colors.black,
                        size: 16,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 8),

          // Title
          Text(
            track.title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              fontFamily: AppTheme.fontFamily,
              fontSize: 13.5,
              fontWeight: FontWeight.w700,
              color: isCurrent ? AppColors.accentSoft : Colors.white,
            ),
          ),
          const SizedBox(height: 2),

          // Artist
          Text(
            track.artist,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontFamily: AppTheme.fontFamily,
              fontSize: 12,
              fontWeight: FontWeight.w500,
              color: Color(0xFFA3A3A3),
            ),
          ),
        ],
      ),
    );
  }
}

class _QuickOverlayButton extends StatelessWidget {
  const _QuickOverlayButton({
    required this.icon,
    required this.iconColor,
    required this.onTap,
  });

  final IconData icon;
  final Color iconColor;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Container(
        width: 28,
        height: 28,
        decoration: BoxDecoration(
          color: Colors.black.withValues(alpha: 0.6),
          shape: BoxShape.circle,
        ),
        child: Icon(icon, size: 14, color: iconColor),
      ),
    );
  }
}

/// Thinking indicator matching web AIChat.jsx ("Thinking..." + 3 animated sky-400 dots)
class _ThinkingIndicator extends StatefulWidget {
  const _ThinkingIndicator();

  @override
  State<_ThinkingIndicator> createState() => _ThinkingIndicatorState();
}

class _ThinkingIndicatorState extends State<_ThinkingIndicator>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              CupertinoIcons.sparkles,
              size: 13,
              color: Color(0xFF38BDF8),
            ),
            SizedBox(width: 6),
            Text(
              'Thinking...',
              style: TextStyle(
                fontFamily: AppTheme.fontFamily,
                fontSize: 12,
                fontWeight: FontWeight.w500,
                color: Color(0xFFA3A3A3),
              ),
            ),
          ],
        ),
        const SizedBox(height: 10),
        AnimatedBuilder(
          animation: _controller,
          builder: (context, _) {
            return Row(
              mainAxisSize: MainAxisSize.min,
              children: List.generate(3, (i) {
                final phase = (_controller.value + (i * 0.2)) % 1.0;
                final dy = phase < 0.5 ? -4.0 * (phase * 2) : -4.0 * (2 - phase * 2);
                return Transform.translate(
                  offset: Offset(0, dy),
                  child: Container(
                    width: 6,
                    height: 6,
                    margin: const EdgeInsets.only(right: 6),
                    decoration: const BoxDecoration(
                      color: Color(0xFF38BDF8),
                      shape: BoxShape.circle,
                    ),
                  ),
                );
              }),
            );
          },
        ),
      ],
    );
  }
}
