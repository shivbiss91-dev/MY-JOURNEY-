class OnboardingProfile {
  String name;
  int age;
  String education;
  String currentOccupation;
  String experienceLevel;
  List<String> skills;
  List<String> selectedInterests;
  String primaryCareer;
  double dailyLearningHours;
  List<String> personalGoals;
  String fitnessGoal;

  OnboardingProfile({
    this.name = '',
    this.age = 22,
    this.education = 'Bachelor of Technology',
    this.currentOccupation = 'Student / Aspiring Engineer',
    this.experienceLevel = 'Beginner',
    this.skills = const [],
    this.selectedInterests = const ['Computer Science', 'Software Development'],
    this.primaryCareer = 'Software Development',
    this.dailyLearningHours = 2.0,
    this.personalGoals = const ['Read 12 books this year', 'Master Algorithms', 'Build muscle'],
    this.fitnessGoal = 'Muscle Building',
  });

  Map<String, dynamic> toJson() => {
        'name': name,
        'age': age,
        'education': education,
        'currentOccupation': currentOccupation,
        'experienceLevel': experienceLevel,
        'skills': skills,
        'selectedInterests': selectedInterests,
        'primaryCareer': primaryCareer,
        'dailyLearningHours': dailyLearningHours,
        'personalGoals': personalGoals,
        'fitnessGoal': fitnessGoal,
      };

  factory OnboardingProfile.fromJson(Map<String, dynamic> json) => OnboardingProfile(
        name: json['name'] ?? '',
        age: json['age'] ?? 22,
        education: json['education'] ?? '',
        currentOccupation: json['currentOccupation'] ?? '',
        experienceLevel: json['experienceLevel'] ?? 'Beginner',
        skills: List<String>.from(json['skills'] ?? []),
        selectedInterests: List<String>.from(json['selectedInterests'] ?? []),
        primaryCareer: json['primaryCareer'] ?? 'Software Development',
        dailyLearningHours: (json['dailyLearningHours'] as num?)?.toDouble() ?? 2.0,
        personalGoals: List<String>.from(json['personalGoals'] ?? []),
        fitnessGoal: json['fitnessGoal'] ?? 'Muscle Building',
      );
}
