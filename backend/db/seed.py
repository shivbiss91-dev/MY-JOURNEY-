from sqlalchemy.orm import Session
from db.models import Course, Exercise, Food, MuscleGroup

MUSCLE_GROUPS_SEED = [
    {"name": "Chest", "body_region": "upper", "recovery_hours_target": 48},
    {"name": "Shoulders", "body_region": "upper", "recovery_hours_target": 48},
    {"name": "Biceps", "body_region": "arms", "recovery_hours_target": 36},
    {"name": "Triceps", "body_region": "arms", "recovery_hours_target": 36},
    {"name": "Back", "body_region": "upper", "recovery_hours_target": 48},
    {"name": "Abs", "body_region": "core", "recovery_hours_target": 24},
    {"name": "Legs", "body_region": "lower", "recovery_hours_target": 72},
]

EXERCISES_SEED = [
    {
        "name": "Barbell Bench Press",
        "muscle_group_name": "Chest",
        "equipment": "Barbell",
        "difficulty": "Intermediate",
        "kinematic_type": "press",
        "cue": "Retract shoulder blades, maintain slight arch, drive feet into the floor.",
        "mistakes": "Bouncing bar off chest or flaring elbows past 90 degrees.",
        "alternative_name": "Incline Dumbbell Press",
    },
    {
        "name": "Incline Dumbbell Press",
        "muscle_group_name": "Chest",
        "equipment": "Dumbbells",
        "difficulty": "Beginner",
        "kinematic_type": "press",
        "cue": "Control a 2-second eccentric descent to upper chest depth before pressing.",
        "mistakes": "Clanging dumbbells together or losing scapular stability.",
        "alternative_name": "Push-Ups",
    },
    {
        "name": "Standing Overhead Press",
        "muscle_group_name": "Shoulders",
        "equipment": "Barbell",
        "difficulty": "Intermediate",
        "kinematic_type": "overhead",
        "cue": "Brace core and glutes tightly; press directly overhead in a vertical bar path.",
        "mistakes": "Excessive lower-back hyperextension.",
        "alternative_name": "Seated Dumbbell Shoulder Press",
    },
    {
        "name": "Cable Lateral Raises",
        "muscle_group_name": "Shoulders",
        "equipment": "Cable",
        "difficulty": "Beginner",
        "kinematic_type": "lateral",
        "cue": "Lead with elbows in the scapular plane cleanly to shoulder height.",
        "mistakes": "Shrugging upper traps or swinging torso.",
        "alternative_name": "Dumbbell Lateral Raises",
    },
    {
        "name": "Parallel Bar Dips",
        "muscle_group_name": "Triceps",
        "equipment": "Bodyweight",
        "difficulty": "Intermediate",
        "kinematic_type": "dip",
        "cue": "Keep torso tall and elbows tucked; lower to 90 degrees with control.",
        "mistakes": "Collapsing shoulders forward at bottom range.",
        "alternative_name": "Overhead Triceps Rope Extension",
    },
    {
        "name": "Overhead Triceps Rope Extension",
        "muscle_group_name": "Triceps",
        "equipment": "Cable",
        "difficulty": "Beginner",
        "kinematic_type": "triceps",
        "cue": "Pin upper arms near ears and extend cleanly at the elbow.",
        "mistakes": "Flaring elbows outward under load.",
        "alternative_name": "Cable Pushdowns",
    },
    {
        "name": "Weighted Pull-Ups",
        "muscle_group_name": "Back",
        "equipment": "Pull-up Bar",
        "difficulty": "Intermediate",
        "kinematic_type": "pull",
        "cue": "Full dead-hang stretch, initiate pull by depressing shoulder blades.",
        "mistakes": "Kicking legs or cutting bottom stretch short.",
        "alternative_name": "Lat Pulldown",
    },
    {
        "name": "Chest-Supported Row",
        "muscle_group_name": "Back",
        "equipment": "Machine / Dumbbells",
        "difficulty": "Beginner",
        "kinematic_type": "pull",
        "cue": "Drive elbows back toward hips and pause 1 second at contraction.",
        "mistakes": "Jerking upper chest off the pad.",
        "alternative_name": "Barbell Bent-Over Row",
    },
    {
        "name": "Incline Dumbbell Curl",
        "muscle_group_name": "Biceps",
        "equipment": "Dumbbells",
        "difficulty": "Beginner",
        "kinematic_type": "curl",
        "cue": "Keep elbows pinned behind torso; control full 3-second negative.",
        "mistakes": "Swinging shoulders forward.",
        "alternative_name": "EZ-Bar Preacher Curl",
    },
    {
        "name": "Hammer Curls",
        "muscle_group_name": "Biceps",
        "equipment": "Dumbbells",
        "difficulty": "Beginner",
        "kinematic_type": "curl",
        "cue": "Neutral palms facing inward; squeeze brachialis without wrist roll.",
        "mistakes": "Using hip momentum.",
        "alternative_name": "Cable Rope Hammer Curl",
    },
    {
        "name": "Barbell Back Squat",
        "muscle_group_name": "Legs",
        "equipment": "Barbell",
        "difficulty": "Intermediate",
        "kinematic_type": "squat",
        "cue": "Brace 360 degrees, break hips and knees simultaneously, track knees over toes.",
        "mistakes": "Collapsing chest or knees caving inward.",
        "alternative_name": "Goblet Squat",
    },
    {
        "name": "Romanian Deadlift (RDL)",
        "muscle_group_name": "Legs",
        "equipment": "Barbell",
        "difficulty": "Intermediate",
        "kinematic_type": "hinge",
        "cue": "Hinge hips back while keeping bar close to shins until deep hamstring tension.",
        "mistakes": "Rounding lumbar spine.",
        "alternative_name": "Dumbbell RDL",
    },
    {
        "name": "Hanging Leg Raises",
        "muscle_group_name": "Abs",
        "equipment": "Pull-up Bar",
        "difficulty": "Intermediate",
        "kinematic_type": "core",
        "cue": "Posteriorly tilt pelvis to curl hips toward ribs without swinging.",
        "mistakes": "Relying only on hip flexors and swinging.",
        "alternative_name": "Cable Crunch",
    },
    {
        "name": "Ab Wheel Rollouts",
        "muscle_group_name": "Abs",
        "equipment": "Ab Wheel",
        "difficulty": "Intermediate",
        "kinematic_type": "core",
        "cue": "Maintain hollow-body rib lock throughout full extension.",
        "mistakes": "Sagging lower back at peak extension.",
        "alternative_name": "Dead Bug Holds",
    },
]

COURSES_SEED = [
    {
        "title": "Python for Data Science & Algorithms",
        "provider": "SWAYAM / NPTEL (IIT Madras)",
        "category": "Programming",
        "level": "Beginner",
        "duration_label": "8 weeks",
        "url": "https://swayam.gov.in",
        "is_free": True,
        "has_certificate": True,
    },
    {
        "title": "Responsive Web & JavaScript Algorithms",
        "provider": "freeCodeCamp",
        "category": "Web Development",
        "level": "Beginner",
        "duration_label": "300 hours",
        "url": "https://www.freecodecamp.org",
        "is_free": True,
        "has_certificate": True,
    },
    {
        "title": "Cloud & Full-Stack Foundations",
        "provider": "Infosys Springboard",
        "category": "Software Engineering",
        "level": "Intermediate",
        "duration_label": "40 hours",
        "url": "https://infyspringboard.onwingspan.com",
        "is_free": True,
        "has_certificate": True,
    },
    {
        "title": "AI & Applied Machine Learning Path",
        "provider": "Microsoft Learn",
        "category": "Artificial Intelligence",
        "level": "Intermediate",
        "duration_label": "25 hours",
        "url": "https://learn.microsoft.com",
        "is_free": True,
        "has_certificate": True,
    },
    {
        "title": "Networking & Cybersecurity Essentials",
        "provider": "Cisco Networking Academy",
        "category": "Systems & Security",
        "level": "Beginner",
        "duration_label": "30 hours",
        "url": "https://www.netacad.com",
        "is_free": True,
        "has_certificate": True,
    },
    {
        "title": "Enterprise Cloud & AI Fundamentals",
        "provider": "IBM SkillsBuild",
        "category": "Cloud & AI",
        "level": "Beginner",
        "duration_label": "20 hours",
        "url": "https://skillsbuild.org",
        "is_free": True,
        "has_certificate": True,
    },
    {
        "title": "Linear Algebra, Calculus & Statistics",
        "provider": "Khan Academy",
        "category": "Mathematics",
        "level": "All Levels",
        "duration_label": "Self-paced",
        "url": "https://www.khanacademy.org",
        "is_free": True,
        "has_certificate": False,
    },
]

FOODS_SEED = [
    {"name": "Paneer Bhurji (150g)", "cuisine": "Indian", "serving_label": "1 bowl (150g)", "calories": 340, "protein_grams": 22.0, "carb_grams": 8.0, "fat_grams": 24.0, "fiber_grams": 1.5},
    {"name": "Moong Dal Tadka (1 bowl)", "cuisine": "Indian", "serving_label": "1 bowl (200g)", "calories": 210, "protein_grams": 14.0, "carb_grams": 28.0, "fat_grams": 4.5, "fiber_grams": 6.5},
    {"name": "Idli with Sambar (3 pcs)", "cuisine": "Indian", "serving_label": "3 idlis + 1 cup sambar", "calories": 310, "protein_grams": 11.0, "carb_grams": 56.0, "fat_grams": 3.5, "fiber_grams": 5.0},
    {"name": "Poha with Peanuts (1 plate)", "cuisine": "Indian", "serving_label": "1 plate (180g)", "calories": 270, "protein_grams": 7.5, "carb_grams": 45.0, "fat_grams": 7.0, "fiber_grams": 3.2},
    {"name": "Besan Chilla (2 pcs)", "cuisine": "Indian", "serving_label": "2 chillas (140g)", "calories": 265, "protein_grams": 14.5, "carb_grams": 32.0, "fat_grams": 8.5, "fiber_grams": 5.5},
    {"name": "Rajma Chawal (1 bowl)", "cuisine": "Indian", "serving_label": "1 bowl (280g)", "calories": 395, "protein_grams": 15.0, "carb_grams": 68.0, "fat_grams": 6.5, "fiber_grams": 9.0},
    {"name": "Tandoori Chicken Tikka (180g)", "cuisine": "Indian", "serving_label": "180g boneless", "calories": 295, "protein_grams": 41.0, "carb_grams": 4.5, "fat_grams": 12.0, "fiber_grams": 0.5},
    {"name": "Whole Wheat Roti (2 pcs)", "cuisine": "Indian", "serving_label": "2 medium rotis", "calories": 210, "protein_grams": 7.0, "carb_grams": 42.0, "fat_grams": 1.8, "fiber_grams": 5.5},
    {"name": "Chana Masala (1 bowl)", "cuisine": "Indian", "serving_label": "1 bowl (200g)", "calories": 280, "protein_grams": 13.0, "carb_grams": 40.0, "fat_grams": 7.5, "fiber_grams": 8.5},
    {"name": "Curd / Dahi (200g)", "cuisine": "Indian", "serving_label": "1 cup (200g)", "calories": 125, "protein_grams": 7.5, "carb_grams": 9.5, "fat_grams": 6.2, "fiber_grams": 0.0},
    {"name": "Sprouted Moong Salad (150g)", "cuisine": "Indian", "serving_label": "1 bowl (150g)", "calories": 155, "protein_grams": 11.5, "carb_grams": 24.0, "fat_grams": 1.2, "fiber_grams": 6.0},
    {"name": "Egg Bhurji (3 whole eggs)", "cuisine": "Indian", "serving_label": "3 eggs + veggies", "calories": 285, "protein_grams": 20.5, "carb_grams": 5.0, "fat_grams": 20.0, "fiber_grams": 1.0},
    {"name": "Oats + Whey Protein Bowl", "cuisine": "Global", "serving_label": "60g oats + 1 scoop whey", "calories": 390, "protein_grams": 34.0, "carb_grams": 46.0, "fat_grams": 7.0, "fiber_grams": 6.5},
    {"name": "Masala Dosa (1 pc)", "cuisine": "Indian", "serving_label": "1 medium dosa", "calories": 360, "protein_grams": 8.5, "carb_grams": 54.0, "fat_grams": 12.0, "fiber_grams": 3.5},
    {"name": "Soya Chunks Stir Fry (50g dry)", "cuisine": "Indian", "serving_label": "50g dry weight", "calories": 220, "protein_grams": 26.0, "carb_grams": 17.0, "fat_grams": 4.5, "fiber_grams": 6.5},
    {"name": "Banana + Peanut Butter Toast", "cuisine": "Global", "serving_label": "2 slices + 1 tbsp PB", "calories": 345, "protein_grams": 11.0, "carb_grams": 50.0, "fat_grams": 11.5, "fiber_grams": 5.0},
]


def seed_reference_data(db: Session) -> dict[str, int]:
    inserted = {"muscle_groups": 0, "exercises": 0, "courses": 0, "foods": 0}

    for item in MUSCLE_GROUPS_SEED:
        if not db.query(MuscleGroup).filter(MuscleGroup.name == item["name"]).first():
            db.add(MuscleGroup(**item))
            inserted["muscle_groups"] += 1
    db.flush()

    for item in EXERCISES_SEED:
        if not db.query(Exercise).filter(Exercise.name == item["name"]).first():
            db.add(Exercise(**item))
            inserted["exercises"] += 1

    for item in COURSES_SEED:
        if not db.query(Course).filter(Course.title == item["title"]).first():
            db.add(Course(**item))
            inserted["courses"] += 1

    for item in FOODS_SEED:
        if not db.query(Food).filter(Food.name == item["name"]).first():
            db.add(Food(**item))
            inserted["foods"] += 1

    db.commit()
    return inserted
