import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../constants/app_colors.dart';

class ThreeDSphere extends StatefulWidget {
  final double radius;
  final int pointCount;
  final bool interactive;

  const ThreeDSphere({
    super.key,
    this.radius = 120,
    this.pointCount = 120,
    this.interactive = true,
  });

  @override
  State<ThreeDSphere> createState() => _ThreeDSphereState();
}

class _ThreeDSphereState extends State<ThreeDSphere>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  double _angleX = 0.2;
  double _angleY = 0.0;
  double _velocityX = 0.0;
  final double _velocityY = 0.005;

  late List<Point3D> _points;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 10),
    )..addListener(() {
        setState(() {
          _angleX += _velocityX;
          _angleY += _velocityY;
          _velocityX *= 0.96;
        });
      });
    _controller.repeat();
    _generateFibonacciSphere();
  }

  void _generateFibonacciSphere() {
    _points = [];
    final phi = (1 + math.sqrt(5)) / 2;
    for (int i = 0; i < widget.pointCount; i++) {
      final y = 1 - (i / (widget.pointCount - 1)) * 2;
      final radiusAtY = math.sqrt(1 - y * y);
      final theta = 2 * math.pi * i / phi;
      final x = math.cos(theta) * radiusAtY;
      final z = math.sin(theta) * radiusAtY;
      _points.add(Point3D(x, y, z));
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onPanUpdate: widget.interactive
          ? (details) {
              setState(() {
                _angleY += details.delta.dx * 0.01;
                _angleX -= details.delta.dy * 0.01;
                _velocityX = -details.delta.dy * 0.002;
              });
            }
          : null,
      child: CustomPaint(
        size: Size(widget.radius * 2.4, widget.radius * 2.4),
        painter: _SpherePainter(
          points: _points,
          radius: widget.radius,
          angleX: _angleX,
          angleY: _angleY,
        ),
      ),
    );
  }
}

class Point3D {
  final double x;
  final double y;
  final double z;

  Point3D(this.x, this.y, this.z);
}

class _SpherePainter extends CustomPainter {
  final List<Point3D> points;
  final double radius;
  final double angleX;
  final double angleY;

  _SpherePainter({
    required this.points,
    required this.radius,
    required this.angleX,
    required this.angleY,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);

    // Orbital glowing aura
    final auraPaint = Paint()
      ..shader = RadialGradient(
        colors: [
          AppColors.primaryPurple.withValues(alpha: 0.35),
          AppColors.glowCyan.withValues(alpha: 0.12),
          Colors.transparent,
        ],
      ).createShader(Rect.fromCircle(center: center, radius: radius * 1.2));
    canvas.drawCircle(center, radius * 1.2, auraPaint);

    // Orbit Ring
    final ringPaint = Paint()
      ..color = AppColors.lightViolet.withValues(alpha: 0.25)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2;
    canvas.save();
    canvas.translate(center.dx, center.dy);
    canvas.drawOval(
      Rect.fromCenter(
        center: Offset.zero,
        width: radius * 2.3,
        height: radius * 0.7,
      ),
      ringPaint,
    );
    canvas.restore();

    final cosY = math.cos(angleY);
    final sinY = math.sin(angleY);
    final cosX = math.cos(angleX);
    final sinX = math.sin(angleX);

    final projected = <_ProjectedPoint>[];

    for (final pt in points) {
      // Y rotation
      final x1 = pt.x * cosY + pt.z * sinY;
      final z1 = -pt.x * sinY + pt.z * cosY;

      // X rotation
      final y2 = pt.y * cosX - z1 * sinX;
      final z2 = pt.y * sinX + z1 * cosX;

      // Perspective projection
      const cameraDist = 3.0;
      final factor = cameraDist / (cameraDist + z2);
      final px = center.dx + x1 * radius * factor;
      final py = center.dy + y2 * radius * factor;

      projected.add(_ProjectedPoint(Offset(px, py), z2, factor));
    }

    // Sort by depth (back to front)
    projected.sort((a, b) => a.z.compareTo(b.z));

    for (final p in projected) {
      final depthFactor = (p.z + 1.0) / 2.0; // 0 (far) to 1 (near)
      final size = (1.5 + depthFactor * 3.5).clamp(1.0, 5.0);
      final alpha = (0.2 + depthFactor * 0.8).clamp(0.1, 1.0);

      final ptColor = depthFactor > 0.6
          ? AppColors.glowCyan.withValues(alpha: alpha)
          : AppColors.lightViolet.withValues(alpha: alpha);

      final paint = Paint()
        ..color = ptColor
        ..style = PaintingStyle.fill;

      canvas.drawCircle(p.pos, size, paint);

      // Core glow for front nodes
      if (depthFactor > 0.75) {
        final glowPaint = Paint()
          ..color = AppColors.white.withValues(alpha: 0.4)
          ..style = PaintingStyle.fill;
        canvas.drawCircle(p.pos, size * 0.4, glowPaint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant _SpherePainter oldDelegate) {
    return oldDelegate.angleX != angleX || oldDelegate.angleY != angleY;
  }
}

class _ProjectedPoint {
  final Offset pos;
  final double z;
  final double factor;

  _ProjectedPoint(this.pos, this.z, this.factor);
}
