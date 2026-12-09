import 'package:flutter/material.dart';
import '../constants/app_colors.dart';
import '../constants/app_typography.dart';

enum AnatomyView { front, back }

class InteractiveAnatomy extends StatefulWidget {
  final String? selectedMuscle;
  final Function(String muscleName) onMuscleSelected;

  const InteractiveAnatomy({
    super.key,
    this.selectedMuscle,
    required this.onMuscleSelected,
  });

  @override
  State<InteractiveAnatomy> createState() => _InteractiveAnatomyState();
}

class _InteractiveAnatomyState extends State<InteractiveAnatomy> {
  AnatomyView _currentView = AnatomyView.front;

  final List<_MuscleGroupData> _frontMuscles = [
    _MuscleGroupData(
      name: 'Chest',
      label: 'Pectorals',
      bounds: const Rect.fromLTWH(75, 75, 90, 45),
    ),
    _MuscleGroupData(
      name: 'Shoulders',
      label: 'Deltoids',
      bounds: const Rect.fromLTWH(45, 60, 150, 40),
    ),
    _MuscleGroupData(
      name: 'Biceps',
      label: 'Biceps Brachii',
      bounds: const Rect.fromLTWH(35, 100, 170, 50),
    ),
    _MuscleGroupData(
      name: 'Abs',
      label: 'Abdominals',
      bounds: const Rect.fromLTWH(85, 125, 70, 75),
    ),
    _MuscleGroupData(
      name: 'Forearms',
      label: 'Brachioradialis',
      bounds: const Rect.fromLTWH(25, 155, 190, 60),
    ),
    _MuscleGroupData(
      name: 'Quads',
      label: 'Quadriceps',
      bounds: const Rect.fromLTWH(65, 210, 110, 90),
    ),
    _MuscleGroupData(
      name: 'Calves',
      label: 'Gastrocnemius',
      bounds: const Rect.fromLTWH(75, 310, 90, 80),
    ),
  ];

  final List<_MuscleGroupData> _backMuscles = [
    _MuscleGroupData(
      name: 'Traps',
      label: 'Trapezius',
      bounds: const Rect.fromLTWH(70, 55, 100, 45),
    ),
    _MuscleGroupData(
      name: 'Lats',
      label: 'Latissimus Dorsi',
      bounds: const Rect.fromLTWH(65, 100, 110, 65),
    ),
    _MuscleGroupData(
      name: 'Triceps',
      label: 'Triceps Brachii',
      bounds: const Rect.fromLTWH(35, 100, 170, 50),
    ),
    _MuscleGroupData(
      name: 'Lower Back',
      label: 'Erector Spinae',
      bounds: const Rect.fromLTWH(85, 165, 70, 45),
    ),
    _MuscleGroupData(
      name: 'Glutes',
      label: 'Gluteus Maximus',
      bounds: const Rect.fromLTWH(70, 210, 100, 60),
    ),
    _MuscleGroupData(
      name: 'Hamstrings',
      label: 'Biceps Femoris',
      bounds: const Rect.fromLTWH(68, 275, 104, 75),
    ),
    _MuscleGroupData(
      name: 'Calves',
      label: 'Soleus / Calves',
      bounds: const Rect.fromLTWH(75, 355, 90, 70),
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final activeList = _currentView == AnatomyView.front ? _frontMuscles : _backMuscles;

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.darkCard.withValues(alpha: 0.7),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppColors.glassBorder),
      ),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                '3D Interactive Anatomy',
                style: AppTypography.cardTitle,
              ),
              Row(
                children: [
                  _ViewToggleButton(
                    label: 'FRONT',
                    isSelected: _currentView == AnatomyView.front,
                    onTap: () => setState(() => _currentView = AnatomyView.front),
                  ),
                  const SizedBox(width: 8),
                  _ViewToggleButton(
                    label: 'BACK',
                    isSelected: _currentView == AnatomyView.back,
                    onTap: () => setState(() => _currentView = AnatomyView.back),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 16),
          Text(
            'Tap or hover on any muscle group to explore targeted routines and biomechanics.',
            style: AppTypography.caption,
          ),
          const SizedBox(height: 16),
          // Interactive Anatomy Figure
          SizedBox(
            height: 420,
            width: 260,
            child: Stack(
              children: [
                Positioned.fill(
                  child: CustomPaint(
                    painter: _AnatomySilhouettePainter(
                      view: _currentView,
                      selectedMuscle: widget.selectedMuscle,
                    ),
                  ),
                ),
                ...activeList.map((m) {
                  final isSelected = widget.selectedMuscle?.toLowerCase() == m.name.toLowerCase();
                  return Positioned(
                    left: m.bounds.left,
                    top: m.bounds.top,
                    width: m.bounds.width,
                    height: m.bounds.height,
                    child: InkWell(
                      borderRadius: BorderRadius.circular(12),
                      onTap: () => widget.onMuscleSelected(m.name),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 250),
                        decoration: BoxDecoration(
                          color: isSelected
                              ? AppColors.primaryPurple.withValues(alpha: 0.35)
                              : Colors.transparent,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(
                            color: isSelected ? AppColors.glowCyan : Colors.transparent,
                            width: 1.5,
                          ),
                        ),
                        child: Center(
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                            decoration: BoxDecoration(
                              color: AppColors.secondaryBackground.withValues(alpha: 0.75),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              m.name,
                              style: AppTypography.caption.copyWith(
                                color: isSelected ? AppColors.glowCyan : AppColors.white,
                                fontWeight: FontWeight.bold,
                                fontSize: 10,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  );
                }),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _ViewToggleButton extends StatelessWidget {
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _ViewToggleButton({
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primaryPurple : AppColors.secondaryBackground,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(
            color: isSelected ? AppColors.lightViolet : AppColors.glassBorder,
          ),
        ),
        child: Text(
          label,
          style: AppTypography.caption.copyWith(
            color: isSelected ? AppColors.white : AppColors.secondaryText,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }
}

class _MuscleGroupData {
  final String name;
  final String label;
  final Rect bounds;

  _MuscleGroupData({
    required this.name,
    required this.label,
    required this.bounds,
  });
}

class _AnatomySilhouettePainter extends CustomPainter {
  final AnatomyView view;
  final String? selectedMuscle;

  _AnatomySilhouettePainter({required this.view, this.selectedMuscle});

  @override
  void paint(Canvas canvas, Size size) {
    final cx = size.width / 2;

    // Head
    final headPaint = Paint()
      ..color = AppColors.lightViolet.withValues(alpha: 0.15)
      ..style = PaintingStyle.fill;
    canvas.drawOval(Rect.fromLTWH(cx - 18, 10, 36, 42), headPaint);

    // Torso outline
    final torsoPath = Path()
      ..moveTo(cx - 50, 65)
      ..lineTo(cx + 50, 65)
      ..lineTo(cx + 35, 200)
      ..lineTo(cx - 35, 200)
      ..close();
    canvas.drawPath(torsoPath, headPaint);

    // Legs outline
    final leftLeg = Path()
      ..moveTo(cx - 32, 205)
      ..lineTo(cx - 5, 205)
      ..lineTo(cx - 12, 400)
      ..lineTo(cx - 32, 400)
      ..close();
    final rightLeg = Path()
      ..moveTo(cx + 5, 205)
      ..lineTo(cx + 32, 205)
      ..lineTo(cx + 32, 400)
      ..lineTo(cx + 12, 400)
      ..close();
    canvas.drawPath(leftLeg, headPaint);
    canvas.drawPath(rightLeg, headPaint);

    // Arms outline
    final leftArm = Path()
      ..moveTo(cx - 50, 68)
      ..lineTo(cx - 75, 120)
      ..lineTo(cx - 95, 220)
      ..lineTo(cx - 82, 222)
      ..lineTo(cx - 62, 130)
      ..lineTo(cx - 45, 80)
      ..close();
    final rightArm = Path()
      ..moveTo(cx + 50, 68)
      ..lineTo(cx + 75, 120)
      ..lineTo(cx + 95, 220)
      ..lineTo(cx + 82, 222)
      ..lineTo(cx + 62, 130)
      ..lineTo(cx + 45, 80)
      ..close();
    canvas.drawPath(leftArm, headPaint);
    canvas.drawPath(rightArm, headPaint);
  }

  @override
  bool shouldRepaint(covariant _AnatomySilhouettePainter oldDelegate) {
    return oldDelegate.view != view || oldDelegate.selectedMuscle != selectedMuscle;
  }
}
