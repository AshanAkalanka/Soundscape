import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../core/theme.dart';
import '../state/auth_provider.dart';
import '../widgets/glass.dart';

class AuthScreen extends StatefulWidget {
  const AuthScreen({super.key});

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  bool _isRegister = false;
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _loading = false;
  String? _error;

  Future<void> _submit() async {
    final auth = context.read<AuthProvider>();
    final email = _emailController.text.trim();
    final password = _passwordController.text;
    final name = _nameController.text.trim();

    if (email.isEmpty || password.isEmpty || (_isRegister && name.isEmpty)) {
      setState(() => _error = 'Please fill out all fields');
      return;
    }

    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      if (_isRegister) {
        await auth.register(name, email, password);
      } else {
        await auth.login(email, password);
      }
      if (mounted) Navigator.pop(context);
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = e.toString();
          _loading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(CupertinoIcons.clear, color: Colors.white),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            physics: const BouncingScrollPhysics(),
            padding: const EdgeInsets.symmetric(horizontal: 28),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                // SoundScape Logo
                Image.asset(
                  'assets/images/logo.png',
                  width: 180,
                  height: 110,
                  fit: BoxFit.contain,
                ),
                const SizedBox(height: 12),
                Text(
                  _isRegister ? 'Create Your Account' : 'Sign in to SoundScape',
                  style: const TextStyle(
                    fontFamily: AppTheme.fontFamily,
                    fontSize: 24,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'Access your favorites, playlists, and AI radios.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontFamily: AppTheme.fontFamily,
                    fontSize: 14,
                    color: AppColors.textSecondary,
                  ),
                ),
                const SizedBox(height: 28),

                if (_error != null) ...[
                  GlassBox(
                    borderRadius: 999,
                    fillColor: Colors.red.withValues(alpha: 0.15),
                    borderColor: Colors.red.withValues(alpha: 0.3),
                    padding: const EdgeInsets.all(12),
                    child: Text(
                      _error!,
                      style: const TextStyle(
                        color: Color(0xFFFF453A),
                        fontSize: 13,
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                ],

                // Form Fields
                if (_isRegister) ...[
                  GlassBox(
                    borderRadius: 999,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 4,
                    ),
                    child: CupertinoTextField(
                      controller: _nameController,
                      placeholder: 'Full Name',
                      placeholderStyle: const TextStyle(
                        color: Colors.white38,
                        fontSize: 15,
                      ),
                      style: const TextStyle(color: Colors.white, fontSize: 15),
                      decoration: null,
                    ),
                  ),
                  const SizedBox(height: 12),
                ],

                GlassBox(
                  borderRadius: 999,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 4,
                  ),
                  child: CupertinoTextField(
                    controller: _emailController,
                    placeholder: 'Email Address',
                    keyboardType: TextInputType.emailAddress,
                    placeholderStyle: const TextStyle(
                      color: Colors.white38,
                      fontSize: 15,
                    ),
                    style: const TextStyle(color: Colors.white, fontSize: 15),
                    decoration: null,
                  ),
                ),
                const SizedBox(height: 12),

                GlassBox(
                  borderRadius: 999,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 4,
                  ),
                  child: CupertinoTextField(
                    controller: _passwordController,
                    placeholder: 'Password',
                    obscureText: true,
                    placeholderStyle: const TextStyle(
                      color: Colors.white38,
                      fontSize: 15,
                    ),
                    style: const TextStyle(color: Colors.white, fontSize: 15),
                    decoration: null,
                  ),
                ),
                const SizedBox(height: 22),

                // Submit button
                SizedBox(
                  width: double.infinity,
                  child: CupertinoButton(
                    color: AppColors.accent,
                    borderRadius: AppTheme.pillRadius,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    onPressed: _loading ? null : _submit,
                    child: _loading
                        ? const CupertinoActivityIndicator(color: Colors.black)
                        : Text(
                            _isRegister ? 'Sign Up' : 'Sign In',
                            style: const TextStyle(
                              fontFamily: AppTheme.fontFamily,
                              fontSize: 16,
                              fontWeight: FontWeight.w800,
                              color: Colors.black,
                            ),
                          ),
                  ),
                ),

                const SizedBox(height: 16),

                // Toggle Register / Login
                GestureDetector(
                  onTap: () => setState(() {
                    _isRegister = !_isRegister;
                    _error = null;
                  }),
                  child: Text(
                    _isRegister
                        ? 'Already have an account? Sign In'
                        : 'Don\'t have an account? Sign Up',
                    style: const TextStyle(
                      fontFamily: AppTheme.fontFamily,
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: AppColors.accent,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
