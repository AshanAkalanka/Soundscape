import 'dart:convert';

import 'package:cached_network_image/cached_network_image.dart';
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';

import '../core/formatters.dart';
import '../core/theme.dart';
import '../state/auth_provider.dart';

/// Reusable user profile avatar widget with optional image upload / removal.
class UserAvatar extends StatefulWidget {
  const UserAvatar({
    super.key,
    this.size = 40,
    this.editable = false,
    this.onTap,
  });

  final double size;
  final bool editable;
  final VoidCallback? onTap;

  @override
  State<UserAvatar> createState() => _UserAvatarState();
}

class _UserAvatarState extends State<UserAvatar> {
  bool _uploading = false;
  final ImagePicker _picker = ImagePicker();

  Future<void> _pickAndUploadImage(ImageSource source) async {
    final auth = context.read<AuthProvider>();
    if (auth.user == null) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please sign in first to update your profile photo.'),
        ),
      );
      return;
    }

    try {
      final picked = await _picker.pickImage(
        source: source,
        maxWidth: 512,
        maxHeight: 512,
        imageQuality: 85,
      );

      if (picked == null || !mounted) return;

      setState(() => _uploading = true);

      final bytes = await picked.readAsBytes();
      if (bytes.length > 5 * 1024 * 1024) {
        throw StateError('Choose a photo smaller than 5 MB.');
      }
      final mimeType = picked.mimeType ?? 'image/jpeg';
      if (!mimeType.startsWith('image/')) {
        throw StateError('Choose an image file.');
      }
      final base64String = 'data:$mimeType;base64,${base64Encode(bytes)}';

      await auth.updateProfile(profileImage: base64String);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Profile photo updated successfully!')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              e is StateError
                  ? e.message.toString()
                  : 'Could not update the photo. Please try again.',
            ),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _uploading = false);
    }
  }

  Future<void> _removePhoto() async {
    final auth = context.read<AuthProvider>();
    setState(() => _uploading = true);
    try {
      await auth.updateProfile(profileImage: '');
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(const SnackBar(content: Text('Profile photo removed.')));
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('Failed to remove photo: $e')));
      }
    } finally {
      if (mounted) setState(() => _uploading = false);
    }
  }

  void _showImageOptions(BuildContext context) {
    final auth = context.read<AuthProvider>();
    final hasPhoto = auth.user?.profileImage.isNotEmpty ?? false;
    final platform = Theme.of(context).platform;
    final cameraAvailable =
        platform == TargetPlatform.android || platform == TargetPlatform.iOS;

    showModalBottomSheet(
      context: context,
      backgroundColor: AppColors.surfaceHigh,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (sheetContext) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 12),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 36,
                height: 4,
                margin: const EdgeInsets.only(bottom: 16),
                decoration: BoxDecoration(
                  color: Colors.white24,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const Padding(
                padding: EdgeInsets.symmetric(horizontal: 20, vertical: 4),
                child: Align(
                  alignment: Alignment.centerLeft,
                  child: Text(
                    'Profile Photo',
                    style: TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                      color: Colors.white,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 8),
              ListTile(
                leading: const Icon(
                  CupertinoIcons.photo_on_rectangle,
                  color: AppColors.accent,
                ),
                title: const Text(
                  'Choose from Gallery',
                  style: TextStyle(color: Colors.white),
                ),
                onTap: () {
                  Navigator.pop(sheetContext);
                  _pickAndUploadImage(ImageSource.gallery);
                },
              ),
              if (cameraAvailable)
                ListTile(
                  leading: const Icon(
                    CupertinoIcons.camera,
                    color: AppColors.accent,
                  ),
                  title: const Text(
                    'Take a Photo',
                    style: TextStyle(color: Colors.white),
                  ),
                  onTap: () {
                    Navigator.pop(sheetContext);
                    _pickAndUploadImage(ImageSource.camera);
                  },
                ),
              if (hasPhoto) ...[
                const Divider(color: Colors.white12),
                ListTile(
                  leading: const Icon(
                    CupertinoIcons.trash,
                    color: Color(0xFFFF453A),
                  ),
                  title: const Text(
                    'Remove Photo',
                    style: TextStyle(color: Color(0xFFFF453A)),
                  ),
                  onTap: () {
                    Navigator.pop(sheetContext);
                    _removePhoto();
                  },
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildImage(String profileImage) {
    if (profileImage.startsWith('data:image')) {
      try {
        final commaIndex = profileImage.indexOf(',');
        final data = commaIndex != -1
            ? profileImage.substring(commaIndex + 1)
            : profileImage;
        final bytes = base64Decode(data);
        return Image.memory(
          bytes,
          fit: BoxFit.cover,
          width: widget.size,
          height: widget.size,
          errorBuilder: (_, _, _) => _buildFallback(null),
        );
      } catch (_) {
        return _buildFallback(null);
      }
    }

    if (profileImage.startsWith('http')) {
      return CachedNetworkImage(
        imageUrl: profileImage,
        fit: BoxFit.cover,
        width: widget.size,
        height: widget.size,
        placeholder: (_, _) => _buildFallback(null),
        errorWidget: (_, _, _) => _buildFallback(null),
      );
    }

    return _buildFallback(null);
  }

  Widget _buildFallback(String? name) {
    return Container(
      width: widget.size,
      height: widget.size,
      decoration: BoxDecoration(
        color: AppColors.surfaceHigher,
        shape: BoxShape.circle,
        border: Border.all(color: AppColors.glassBorder),
      ),
      child: Center(
        child: Text(
          Fmt.initials(name ?? 'Guest'),
          style: TextStyle(
            fontFamily: AppTheme.fontFamily,
            fontWeight: FontWeight.w800,
            fontSize: (widget.size * 0.38).clamp(10.0, 24.0),
            color: Colors.white,
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final profileImage = auth.user?.profileImage ?? '';
    final hasPhoto = profileImage.isNotEmpty;

    final avatarContent = Stack(
      clipBehavior: Clip.none,
      children: [
        ClipOval(
          child: SizedBox(
            width: widget.size,
            height: widget.size,
            child: hasPhoto
                ? _buildImage(profileImage)
                : _buildFallback(auth.user?.name),
          ),
        ),
        if (_uploading)
          Positioned.fill(
            child: Container(
              decoration: const BoxDecoration(
                color: Colors.black54,
                shape: BoxShape.circle,
              ),
              child: const Center(
                child: CupertinoActivityIndicator(
                  radius: 10,
                  color: Colors.white,
                ),
              ),
            ),
          ),
        if (widget.editable)
          Positioned(
            right: -2,
            bottom: -2,
            child: Container(
              width: (widget.size * 0.35).clamp(20.0, 30.0),
              height: (widget.size * 0.35).clamp(20.0, 30.0),
              decoration: BoxDecoration(
                color: AppColors.accent,
                shape: BoxShape.circle,
                border: Border.all(color: Colors.black, width: 2),
                boxShadow: const [
                  BoxShadow(
                    color: Colors.black45,
                    blurRadius: 4,
                    offset: Offset(0, 2),
                  ),
                ],
              ),
              child: Icon(
                CupertinoIcons.camera_fill,
                size: (widget.size * 0.18).clamp(10.0, 16.0),
                color: Colors.black,
              ),
            ),
          ),
      ],
    );

    return GestureDetector(
      onTap: () {
        if (widget.editable && !_uploading) {
          _showImageOptions(context);
        } else if (widget.onTap != null) {
          widget.onTap!();
        }
      },
      onLongPress: widget.editable && !_uploading
          ? () => _showImageOptions(context)
          : null,
      behavior: HitTestBehavior.opaque,
      child: avatarContent,
    );
  }
}
