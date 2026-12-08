import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../core/theme.dart';
import '../state/auth_provider.dart';
import '../state/library_provider.dart';
import '../state/player_provider.dart';
import '../widgets/glass.dart';
import '../widgets/user_avatar.dart';
import 'auth_screen.dart';
import 'settings_screen.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final library = context.watch<LibraryProvider>();
    final hasTrack = context.select<PlayerProvider, bool>((p) => p.hasTrack);
    final user = auth.user;

    return Scaffold(
      backgroundColor: AppColors.background,
      body: CustomScrollView(
        physics: const BouncingScrollPhysics(),
        slivers: [
          const SliverAppBar(
            backgroundColor: AppColors.background,
            centerTitle: true,
            pinned: true,
            automaticallyImplyLeading: false,
            expandedHeight: 64,
            flexibleSpace: FlexibleSpaceBar(
              centerTitle: true,
              expandedTitleScale: 1.0,
              titlePadding: EdgeInsets.symmetric(horizontal: 20, vertical: 12),
              title: Text(
                'Profile',
                style: TextStyle(
                  fontFamily: AppTheme.fontFamily,
                  fontSize: 24,
                  fontWeight: FontWeight.w700,
                  color: Colors.white,
                ),
              ),
            ),
          ),
          SliverToBoxAdapter(
            child: Padding(
              padding: EdgeInsets.fromLTRB(
                20,
                24,
                20,
                MediaQuery.paddingOf(context).bottom + (hasTrack ? 164 : 88),
              ),
              child: user == null
                  ? _signedOut(context)
                  : Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        GlassBox(
                          borderRadius: 24,
                          padding: const EdgeInsets.all(20),
                          child: Row(
                            children: [
                              const UserAvatar(size: 76, editable: true),
                              const SizedBox(width: 16),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      user.name,
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(
                                        fontFamily: AppTheme.fontFamily,
                                        color: Colors.white,
                                        fontSize: 20,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      user.email,
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(
                                        fontFamily: AppTheme.fontFamily,
                                        color: AppColors.textSecondary,
                                        fontSize: 12,
                                      ),
                                    ),
                                    const SizedBox(height: 5),
                                    const Text(
                                      'Tap photo to upload or remove',
                                      style: TextStyle(
                                        fontFamily: AppTheme.fontFamily,
                                        color: AppColors.accent,
                                        fontSize: 11,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 25),
                        const Text(
                          'Your music',
                          style: TextStyle(
                            fontFamily: AppTheme.fontFamily,
                            color: Colors.white,
                            fontSize: 18,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 12),
                        Row(
                          children: [
                            _stat('${library.favorites.length}', 'Liked songs'),
                            const SizedBox(width: 10),
                            _stat('${library.playlists.length}', 'Playlists'),
                            const SizedBox(width: 10),
                            _stat('${library.recentlyPlayed.length}', 'Recent'),
                          ],
                        ),
                        const SizedBox(height: 25),
                        _action(
                          context,
                          CupertinoIcons.person_crop_circle,
                          'Edit Profile & Music Preferences',
                          () => SettingsScreen.showEditProfilePopup(context),
                        ),
                        _action(
                          context,
                          CupertinoIcons.lock_shield,
                          'Account Security & Password',
                          () => SettingsScreen.showChangePasswordPopup(context),
                        ),
                        const SizedBox(height: 25),
                        _action(
                          context,
                          CupertinoIcons.clock,
                          'Listening history',
                          () {
                            Navigator.push(
                              context,
                              CupertinoPageRoute(
                                builder: (_) => const ListeningHistoryScreen(),
                              ),
                            );
                          },
                        ),
                        _action(
                          context,
                          CupertinoIcons.settings,
                          'Settings',
                          () {
                            Navigator.push(
                              context,
                              CupertinoPageRoute(
                                builder: (_) => const SettingsScreen(),
                              ),
                            );
                          },
                        ),
                        _action(
                          context,
                          CupertinoIcons.square_arrow_right,
                          'Sign out',
                          () async {
                            await context.read<AuthProvider>().logout();
                          },
                        ),
                      ],
                    ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _signedOut(BuildContext context) => GlassBox(
    borderRadius: 24,
    padding: const EdgeInsets.all(24),
    child: Column(
      children: [
        const Icon(
          CupertinoIcons.person_crop_circle,
          color: AppColors.accent,
          size: 64,
        ),
        const SizedBox(height: 14),
        const Text(
          'Your SoundScape account',
          style: TextStyle(
            fontFamily: AppTheme.fontFamily,
            color: Colors.white,
            fontSize: 20,
            fontWeight: FontWeight.w700,
          ),
        ),
        const SizedBox(height: 8),
        const Text(
          'Sign in to sync liked songs, playlists and your profile.',
          textAlign: TextAlign.center,
          style: TextStyle(
            fontFamily: AppTheme.fontFamily,
            color: AppColors.textSecondary,
          ),
        ),
        const SizedBox(height: 18),
        SizedBox(
          width: double.infinity,
          child: CupertinoButton(
            color: AppColors.accent,
            borderRadius: AppTheme.pillRadius,
            onPressed: () => Navigator.push(
              context,
              CupertinoPageRoute(builder: (_) => const AuthScreen()),
            ),
            child: const Text(
              'Sign in or create account',
              style: TextStyle(
                fontFamily: AppTheme.fontFamily,
                color: Colors.black,
                fontWeight: FontWeight.w700,
              ),
            ),
          ),
        ),
      ],
    ),
  );

  Widget _stat(String value, String label) => Expanded(
    child: GlassBox(
      borderRadius: 18,
      padding: const EdgeInsets.symmetric(vertical: 16),
      child: Column(
        children: [
          Text(
            value,
            style: const TextStyle(
              fontFamily: AppTheme.fontFamily,
              color: Colors.white,
              fontSize: 22,
              fontWeight: FontWeight.w700,
            ),
          ),
          Text(
            label,
            style: const TextStyle(
              fontFamily: AppTheme.fontFamily,
              color: AppColors.textSecondary,
              fontSize: 11,
            ),
          ),
        ],
      ),
    ),
  );

  Widget _action(
    BuildContext context,
    IconData icon,
    String label,
    VoidCallback onTap,
  ) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(18),
        child: GlassBox(
          borderRadius: 18,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
          child: Row(
            children: [
              Icon(icon, color: AppColors.accent),
              const SizedBox(width: 14),
              Expanded(
                child: Text(
                  label,
                  style: const TextStyle(
                    fontFamily: AppTheme.fontFamily,
                    color: Colors.white,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              const Icon(
                CupertinoIcons.chevron_right,
                color: Colors.white54,
                size: 16,
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

class ListeningHistoryScreen extends StatelessWidget {
  const ListeningHistoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final history = context.watch<LibraryProvider>().recentlyPlayed;
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(title: const Text('Listening history')),
      body: history.isEmpty
          ? const Center(
              child: Text(
                'Songs you play will appear here.',
                style: TextStyle(color: AppColors.textSecondary),
              ),
            )
          : ListView.builder(
              padding: const EdgeInsets.fromLTRB(20, 10, 20, 100),
              itemCount: history.length,
              itemBuilder: (context, index) {
                final track = history[index];
                return ListTile(
                  onTap: () => context.read<PlayerProvider>().playTrack(
                    track,
                    context: history,
                    source: 'Listening history',
                  ),
                  leading: const Icon(
                    CupertinoIcons.music_note,
                    color: AppColors.accent,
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
                  trailing: const Icon(
                    CupertinoIcons.play_circle,
                    color: AppColors.accent,
                  ),
                );
              },
            ),
    );
  }
}
