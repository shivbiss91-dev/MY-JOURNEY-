import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/widgets/glass_container.dart';
import '../../../shared/utils/responsive_layout.dart';
import '../providers/life_provider.dart';

class MyLifeScreen extends StatefulWidget {
  const MyLifeScreen({super.key});

  @override
  State<MyLifeScreen> createState() => _MyLifeScreenState();
}

class _MyLifeScreenState extends State<MyLifeScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final life = context.watch<LifeProvider>();

    return Padding(
      padding: EdgeInsets.symmetric(
        horizontal: ResponsiveLayout.horizontalPadding(context),
        vertical: 24,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('LIFE ORGANIZATION & GROWTH', style: AppTypography.badge),
                  const SizedBox(height: 4),
                  Text('MY LIFE Hub', style: AppTypography.heroTitle.copyWith(fontSize: 28)),
                ],
              ),
              TabBar(
                controller: _tabController,
                isScrollable: true,
                labelColor: AppColors.glowCyan,
                unselectedLabelColor: AppColors.secondaryText,
                indicatorColor: AppColors.glowCyan,
                tabs: const [
                  Tab(text: 'Timetable'),
                  Tab(text: 'Habits'),
                  Tab(text: 'Goals'),
                  Tab(text: 'Journal'),
                ],
              ),
            ],
          ),
          const SizedBox(height: 20),
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                _buildTimetableTab(life),
                _buildHabitsTab(life),
                _buildGoalsTab(life),
                _buildJournalTab(life),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTimetableTab(LifeProvider life) {
    return ListView.builder(
      itemCount: life.timetable.length,
      itemBuilder: (context, idx) {
        final item = life.timetable[idx];
        return Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: GlassContainer(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            borderColor: item.isCompleted ? AppColors.success.withValues(alpha: 0.5) : null,
            child: Row(
              children: [
                Checkbox(
                  value: item.isCompleted,
                  activeColor: AppColors.success,
                  onChanged: (_) => life.toggleTimetableItem(item.id),
                ),
                const SizedBox(width: 12),
                Text(
                  item.time,
                  style: AppTypography.caption.copyWith(
                    color: AppColors.glowCyan,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Text(
                    item.title,
                    style: AppTypography.bodyPrimary.copyWith(
                      decoration: item.isCompleted ? TextDecoration.lineThrough : null,
                      color: item.isCompleted ? AppColors.secondaryText : AppColors.white,
                    ),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppColors.secondaryBackground,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(item.category, style: AppTypography.caption),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildHabitsTab(LifeProvider life) {
    return GridView.builder(
      itemCount: life.habits.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 14,
        mainAxisSpacing: 14,
        childAspectRatio: 1.8,
      ),
      itemBuilder: (context, idx) {
        final h = life.habits[idx];
        return GlassContainer(
          padding: const EdgeInsets.all(16),
          borderColor: h.isDoneToday ? AppColors.success.withValues(alpha: 0.6) : null,
          onTap: () => life.toggleHabit(h.id),
          child: Row(
            children: [
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: h.isDoneToday
                      ? AppColors.success.withValues(alpha: 0.2)
                      : AppColors.secondaryBackground,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(h.icon, color: h.isDoneToday ? AppColors.success : AppColors.white),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(h.name, style: AppTypography.cardTitle.copyWith(fontSize: 15)),
                    const SizedBox(height: 4),
                    Text(
                      '${h.currentStreak} day streak 🔥',
                      style: AppTypography.caption.copyWith(color: AppColors.glowCyan),
                    ),
                  ],
                ),
              ),
              Icon(
                h.isDoneToday ? Icons.check_circle : Icons.radio_button_unchecked,
                color: h.isDoneToday ? AppColors.success : AppColors.secondaryText,
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildGoalsTab(LifeProvider life) {
    return ListView.builder(
      itemCount: life.goals.length,
      itemBuilder: (context, idx) {
        final g = life.goals[idx];
        return Padding(
          padding: const EdgeInsets.only(bottom: 14),
          child: GlassContainer(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(child: Text(g.title, style: AppTypography.cardTitle.copyWith(fontSize: 16))),
                    Text(
                      '${g.completedSubtasks}/${g.totalSubtasks} Milestones',
                      style: AppTypography.caption.copyWith(color: AppColors.glowCyan),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                ClipRRect(
                  borderRadius: BorderRadius.circular(6),
                  child: LinearProgressIndicator(
                    value: g.progress,
                    minHeight: 8,
                    backgroundColor: AppColors.secondaryBackground,
                    valueColor: const AlwaysStoppedAnimation<Color>(AppColors.primaryPurple),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildJournalTab(LifeProvider life) {
    final titleCtrl = TextEditingController();
    final bodyCtrl = TextEditingController();

    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.end,
          children: [
            ElevatedButton.icon(
              icon: const Icon(Icons.add, size: 16),
              label: const Text('New Reflection'),
              onPressed: () {
                showDialog(
                  context: context,
                  builder: (ctx) => AlertDialog(
                    backgroundColor: AppColors.darkCard,
                    title: Text('Record Reflection', style: AppTypography.cardTitle),
                    content: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        TextField(controller: titleCtrl, decoration: const InputDecoration(labelText: 'Title')),
                        const SizedBox(height: 12),
                        TextField(controller: bodyCtrl, maxLines: 4, decoration: const InputDecoration(labelText: 'Thoughts & learnings...')),
                      ],
                    ),
                    actions: [
                      TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
                      ElevatedButton(
                        onPressed: () {
                          if (titleCtrl.text.isNotEmpty) {
                            life.addJournalEntry(titleCtrl.text, bodyCtrl.text);
                            Navigator.pop(ctx);
                          }
                        },
                        child: const Text('Save'),
                      ),
                    ],
                  ),
                );
              },
            ),
          ],
        ),
        const SizedBox(height: 12),
        Expanded(
          child: ListView.builder(
            itemCount: life.journal.length,
            itemBuilder: (context, idx) {
              final j = life.journal[idx];
              return Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: GlassContainer(
                  padding: const EdgeInsets.all(18),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(j.title, style: AppTypography.cardTitle.copyWith(fontSize: 16)),
                          Text(
                            '${j.date.day}/${j.date.month}/${j.date.year}',
                            style: AppTypography.caption,
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(j.content, style: AppTypography.bodySecondary),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}
