import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'package:just_audio_background/just_audio_background.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'core/config.dart';
import 'core/theme.dart';
import 'data/api_client.dart';
import 'screens/main_shell.dart';
import 'services/stream_resolver.dart';
import 'state/auth_provider.dart';
import 'state/library_provider.dart';
import 'state/player_provider.dart';
import 'state/settings_provider.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Edge to edge immersive dark UI
  SystemChrome.setSystemUIOverlayStyle(AppTheme.overlayStyle);
  await SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);

  // Initialize background audio playback service (notification controls)
  try {
    await JustAudioBackground.init(
      androidNotificationChannelId: 'com.example.music_app.audio',
      androidNotificationChannelName: 'Music Playback',
      androidNotificationOngoing: true,
      androidNotificationIcon: 'mipmap/ic_launcher',
    );
  } catch (e) {
    debugPrint('JustAudioBackground init notice: $e');
  }

  final prefs = await SharedPreferences.getInstance();
  await AppConfig.load(prefs);

  final apiClient = ApiClient(prefs);
  final streamResolver = StreamResolver();
  final libraryProvider = LibraryProvider(apiClient, prefs);
  final authProvider = AuthProvider(
    apiClient,
    prefs,
    onSignedIn: () => unawaited(libraryProvider.refresh()),
    onSignedOut: () => libraryProvider.clear(),
  );
  unawaited(authProvider.restore());

  runApp(
    MultiProvider(
      providers: [
        Provider<ApiClient>.value(value: apiClient),
        Provider<StreamResolver>.value(value: streamResolver),
        ChangeNotifierProvider(create: (_) => SettingsProvider(prefs)),
        ChangeNotifierProvider<LibraryProvider>.value(value: libraryProvider),
        ChangeNotifierProvider<AuthProvider>.value(value: authProvider),
        ChangeNotifierProvider(
          create: (_) {
            final p = PlayerProvider(streamResolver);
            p.onTrackStarted = (track) {
              libraryProvider.addRecentlyPlayed(track);
            };
            return p;
          },
        ),
      ],
      child: const SoundScapeApp(),
    ),
  );
}

class SoundScapeApp extends StatelessWidget {
  const SoundScapeApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'SoundScape',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.dark,
      home: const _SplashGate(),
    );
  }
}

class _SplashGate extends StatefulWidget {
  const _SplashGate();

  @override
  State<_SplashGate> createState() => _SplashGateState();
}

class _SplashGateState extends State<_SplashGate> {
  bool _minSplashDone = false;

  @override
  void initState() {
    super.initState();
    Future.delayed(const Duration(milliseconds: 1600), () {
      if (mounted) {
        setState(() => _minSplashDone = true);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final authStatus = context.select<AuthProvider, AuthStatus>((a) => a.status);
    final showSplash = !_minSplashDone || authStatus == AuthStatus.unknown;

    return AnimatedSwitcher(
      duration: const Duration(milliseconds: 400),
      child: showSplash
          ? const _LoadingScreen(key: ValueKey('splash'))
          : const MainNavigationShell(key: ValueKey('main')),
    );
  }
}

class _LoadingScreen extends StatelessWidget {
  const _LoadingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: Center(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 48),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Image.asset(
                'assets/images/logo.png',
                width: 220,
                height: 220,
                fit: BoxFit.contain,
              ),
              const SizedBox(height: 24),
              const SizedBox(
                width: 24,
                height: 24,
                child: CircularProgressIndicator(
                  strokeWidth: 2.5,
                  valueColor: AlwaysStoppedAnimation<Color>(AppColors.accent),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

