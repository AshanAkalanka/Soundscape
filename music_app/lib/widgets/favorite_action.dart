import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../data/models.dart';
import '../screens/auth_screen.dart';
import '../state/auth_provider.dart';
import '../state/library_provider.dart';

Future<void> toggleFavoriteAction(BuildContext context, Track track) async {
  if (context.read<AuthProvider>().status != AuthStatus.signedIn) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: const Text('Sign in to save songs to your library.'),
        action: SnackBarAction(
          label: 'Sign in',
          onPressed: () {
            if (!context.mounted) return;
            Navigator.push(
              context,
              CupertinoPageRoute(builder: (_) => const AuthScreen()),
            );
          },
        ),
      ),
    );
    return;
  }

  try {
    await context.read<LibraryProvider>().toggleFavorite(track);
  } catch (error) {
    if (!context.mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Could not update Liked Songs: $error')),
    );
  }
}
