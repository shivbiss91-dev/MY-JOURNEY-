import 'package:flutter/material.dart';

class ResponsiveLayout {
  static bool isDesktop(BuildContext context) =>
      MediaQuery.of(context).size.width >= 1024;

  static bool isTablet(BuildContext context) =>
      MediaQuery.of(context).size.width >= 650 &&
      MediaQuery.of(context).size.width < 1024;

  static bool isMobile(BuildContext context) =>
      MediaQuery.of(context).size.width < 650;

  static int gridColumnCount(BuildContext context) {
    final width = MediaQuery.of(context).size.width;
    if (width > 1400) return 4;
    if (width > 1050) return 3;
    if (width > 700) return 2;
    return 1;
  }

  static double horizontalPadding(BuildContext context) {
    if (isDesktop(context)) return 36.0;
    if (isTablet(context)) return 24.0;
    return 16.0;
  }
}
