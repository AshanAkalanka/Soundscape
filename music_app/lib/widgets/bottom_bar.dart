import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';

import '../core/theme.dart';
import 'glass.dart';

/// Unified SoundScape floating glass dock matching the web frontend design.
class SoundScapeBottomBar extends StatelessWidget {
  const SoundScapeBottomBar({
    super.key,
    required this.currentIndex,
    required this.onTap,
  });

  final int currentIndex;
  final ValueChanged<int> onTap;

  static const _items = <({IconData icon, String label})>[
    (icon: Icons.home_rounded, label: 'Home'),
    (icon: Icons.explore_rounded, label: 'Discover'),
    (icon: Icons.auto_awesome_rounded, label: 'AI Agent'),
    (icon: Icons.library_music_rounded, label: 'Library'),
    (icon: Icons.person_rounded, label: 'Profile'),
  ];

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(14, 4, 14, 8),
      child: GlassBox(
        borderRadius: 999,
        blur: 24,
        fillColor: const Color(0xE6121212),
        borderColor: AppColors.glassBorder,
        padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 6),
        child: Row(
          children: [
            for (var index = 0; index < _items.length; index++)
              Expanded(
                child: Semantics(
                  button: true,
                  selected: currentIndex == index,
                  label: _items[index].label,
                  child: InkWell(
                    onTap: () {
                      HapticFeedback.lightImpact();
                      onTap(index);
                    },
                    splashColor: Colors.transparent,
                    highlightColor: Colors.transparent,
                    borderRadius: AppTheme.pillRadius,
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      curve: Curves.easeOutCubic,
                      padding: const EdgeInsets.symmetric(vertical: 7),
                      decoration: BoxDecoration(
                        color: currentIndex == index
                            ? AppColors.accent.withValues(alpha: 0.16)
                            : Colors.transparent,
                        borderRadius: AppTheme.pillRadius,
                      ),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            _items[index].icon,
                            size: 22,
                            color: currentIndex == index
                                ? AppColors.accentSoft
                                : AppColors.textSecondary,
                          ),
                          const SizedBox(height: 3),
                          Text(
                            _items[index].label,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              fontFamily: AppTheme.fontFamily,
                              fontSize: 10,
                              fontWeight: currentIndex == index
                                  ? FontWeight.w800
                                  : FontWeight.w600,
                              color: currentIndex == index
                                  ? Colors.white
                                  : AppColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

// Backward-compatible alias for any code referencing AppleBottomBar
typedef AppleBottomBar = SoundScapeBottomBar;
