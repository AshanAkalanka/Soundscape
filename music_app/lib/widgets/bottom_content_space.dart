import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../state/player_provider.dart';

/// Keeps the last row reachable above the floating navigation and player.
class BottomContentSpace extends StatelessWidget {
  const BottomContentSpace({super.key});

  @override
  Widget build(BuildContext context) {
    final hasTrack = context.select<PlayerProvider, bool>((p) => p.hasTrack);
    final safeBottom = MediaQuery.paddingOf(context).bottom;
    return SizedBox(height: safeBottom + (hasTrack ? 164 : 88));
  }
}
