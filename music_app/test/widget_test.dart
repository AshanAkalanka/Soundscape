import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:music_app/core/theme.dart';
import 'package:music_app/data/api_client.dart';
import 'package:music_app/data/models.dart';
import 'package:music_app/state/library_provider.dart';
import 'package:music_app/widgets/bottom_bar.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _PendingLibraryApi extends ApiClient {
  _PendingLibraryApi(super.prefs);

  final favoritesResult = Completer<List<Track>>();
  final playlistsResult = Completer<List<Playlist>>();

  @override
  Future<List<Track>> favorites() => favoritesResult.future;

  @override
  Future<List<Playlist>> playlists() => playlistsResult.future;
}

void main() {
  testWidgets('navigation fits a narrow screen with larger text', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(320, 640);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    var selected = -1;
    await tester.pumpWidget(
      MaterialApp(
        theme: AppTheme.dark,
        home: MediaQuery(
          data: const MediaQueryData(textScaler: TextScaler.linear(1.5)),
          child: Scaffold(
            bottomNavigationBar: SoundScapeBottomBar(
              currentIndex: 0,
              onTap: (index) => selected = index,
            ),
          ),
        ),
      ),
    );

    expect(tester.takeException(), isNull);
    await tester.tap(find.text('AI Agent'));
    expect(selected, 2);
  });

  test('sign-out discards an in-flight library response', () async {
    SharedPreferences.setMockInitialValues({});
    final prefs = await SharedPreferences.getInstance();
    final api = _PendingLibraryApi(prefs)..token = 'test-token';
    final library = LibraryProvider(api, prefs);

    final refresh = library.refresh();
    expect(library.loading, isTrue);
    library.clear();
    api.favoritesResult.complete(const []);
    api.playlistsResult.complete(const []);
    await refresh;

    expect(library.loaded, isFalse);
    expect(library.loading, isFalse);
    expect(library.favorites, isEmpty);
    expect(library.playlists, isEmpty);
    library.dispose();
  });
}
