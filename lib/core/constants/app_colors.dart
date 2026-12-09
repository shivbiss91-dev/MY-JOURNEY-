import 'package:flutter/material.dart';

class AppColors {
  // Master Prompt Palette
  static const Color background = Color(0xFF080A12);
  static const Color secondaryBackground = Color(0xFF111421);
  static const Color primaryPurple = Color(0xFF9366FF);
  static const Color lightViolet = Color(0xFFB69AFF);
  static const Color white = Color(0xFFFFFFFF);
  static const Color secondaryText = Color(0xFFA5A7B5);
  static const Color success = Color(0xFF32D583);

  // Futuristic Accent Gradients & Glassmorphism
  static const Color darkCard = Color(0xFF141829);
  static const Color glassFill = Color(0x1F222F55);
  static const Color glassBorder = Color(0x33B69AFF);
  static const Color glowCyan = Color(0xFF00E5FF);
  static const Color glowPink = Color(0xFFFF3399);
  static const Color warning = Color(0xFFFFB020);
  static const Color error = Color(0xFFF04438);

  // Gradients
  static const LinearGradient primaryGradient = LinearGradient(
    colors: [primaryPurple, lightViolet],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient hero3DGradient = LinearGradient(
    colors: [Color(0xFF7928CA), Color(0xFFFF0080), Color(0xFF0070F3)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient backgroundGradient = LinearGradient(
    colors: [Color(0xFF080A12), Color(0xFF0E1222), Color(0xFF111421)],
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
  );
}
