class MockDataService {
  static const List<Map<String, dynamic>> careerCategories = [
    {
      'id': 'tech',
      'name': 'Engineering & Technology',
      'icon': 'terminal',
      'careers': [
        'Computer Science',
        'Artificial Intelligence',
        'Machine Learning',
        'Cybersecurity',
        'Software Development',
        'Data Science',
        'Cloud Architecture',
        'Robotics',
        'Aerospace Engineering',
        'Mechanical Engineering',
        'Electrical Engineering',
        'Civil Engineering',
      ],
    },
    {
      'id': 'medical',
      'name': 'Medical & Healthcare',
      'icon': 'favorite',
      'careers': [
        'Doctor / Physician',
        'Surgeon',
        'Dentist',
        'Nurse Practitioner',
        'Pharmacist',
        'Physiotherapist',
        'Psychologist',
        'Medical Researcher',
        'Veterinarian',
      ],
    },
    {
      'id': 'defence',
      'name': 'Defence & Government',
      'icon': 'shield',
      'careers': [
        'Army Officer',
        'Navy Specialist',
        'Air Force Commander',
        'Civil Services (IAS/IPS)',
        'Intelligence Analyst',
        'Defence Research Scientist',
        'Fire & Rescue Officer',
      ],
    },
    {
      'id': 'aviation',
      'name': 'Aviation & Space',
      'icon': 'flight',
      'careers': [
        'Commercial Pilot',
        'Military Aviator',
        'Aircraft Systems Engineer',
        'Air Traffic Controller',
        'Space Exploration Researcher',
      ],
    },
    {
      'id': 'arts',
      'name': 'Arts & Design',
      'icon': 'palette',
      'careers': [
        'UI/UX Designer',
        'Graphic Designer',
        '3D Animator',
        'Motion Graphics Artist',
        'Fashion Designer',
        'Interior Architect',
        'Digital Illustrator',
      ],
    },
    {
      'id': 'business',
      'name': 'Business & Entrepreneurship',
      'icon': 'trending_up',
      'careers': [
        'Tech Entrepreneur',
        'Product Manager',
        'Financial Analyst',
        'Investment Banker',
        'Marketing Strategist',
        'Business Operations Lead',
      ],
    },
    {
      'id': 'fitness_career',
      'name': 'Sports & Human Performance',
      'icon': 'fitness_center',
      'careers': [
        'Professional Athlete',
        'Strength & Conditioning Coach',
        'Sports Scientist',
        'Clinical Nutritionist',
        'Physiologist',
      ],
    },
    {
      'id': 'science',
      'name': 'Science & Research',
      'icon': 'biotech',
      'careers': [
        'Astrophysicist',
        'Quantum Computing Researcher',
        'Biochemist',
        'Genomics Specialist',
        'Environmental Scientist',
      ],
    },
  ];

  static Map<String, dynamic> getSoftwareEngineeringRoadmap() {
    return {
      'career': 'Software Development',
      'overview':
          'Master modern software engineering: core algorithmic fundamentals, scalable backend architecture, and interactive client experiences.',
      'stages': [
        {
          'number': 1,
          'title': 'Computer Fundamentals',
          'description':
              'Operating systems, memory management, binary math, command line mastery and networking basics.',
          'status': 'completed',
          'estimatedWeeks': 3,
        },
        {
          'number': 2,
          'title': 'Programming Fundamentals',
          'description':
              'Variables, control flow, functions, OOP principles, clean code conventions, and debugging.',
          'status': 'in_progress',
          'estimatedWeeks': 4,
        },
        {
          'number': 3,
          'title': 'Data Structures & Algorithms',
          'description':
              'Arrays, Hash Maps, Linked Lists, Trees, Graphs, Sorting, Dynamic Programming and Big-O efficiency.',
          'status': 'pending',
          'estimatedWeeks': 6,
        },
        {
          'number': 4,
          'title': 'Frontend & Mobile Engineering',
          'description':
              'Modern declarative UI, reactive state management, asynchronous streams, and cross-platform architecture.',
          'status': 'pending',
          'estimatedWeeks': 5,
        },
        {
          'number': 5,
          'title': 'Databases & API Architecture',
          'description':
              'REST, GraphQL, gRPC, Relational (PostgreSQL) vs Document (Firestore) schemas, and caching.',
          'status': 'pending',
          'estimatedWeeks': 4,
        },
        {
          'number': 6,
          'title': 'Real-World Production Projects',
          'description':
              'End-to-end fullstack deployment, CI/CD pipelines, automated testing, and security hardening.',
          'status': 'pending',
          'estimatedWeeks': 6,
        },
        {
          'number': 7,
          'title': 'Advanced Specialization & AI Integration',
          'description':
              'Microservices, distributed systems, LLM agent integration, and cloud-native serverless infra.',
          'status': 'pending',
          'estimatedWeeks': 5,
        },
        {
          'number': 8,
          'title': 'Resume, GitHub & Open Source Portfolio',
          'description':
              'Compelling technical portfolio, open-source pull requests, and verified skill endorsements.',
          'status': 'pending',
          'estimatedWeeks': 2,
        },
        {
          'number': 9,
          'title': 'Mock Interviews & Career Placement',
          'description':
              'System design walkthroughs, behavioral STAR interviews, and technical code challenges.',
          'status': 'pending',
          'estimatedWeeks': 4,
        },
      ],
    };
  }

  static const List<Map<String, dynamic>> verifiedFreeResources = [
    {
      'title': 'Computer Science: Programming with a Purpose',
      'provider': 'SWAYAM / NPTEL',
      'category': 'Computer Science',
      'level': 'Beginner',
      'duration': '8 Weeks',
      'isFree': true,
      'hasCertificate': true,
      'url': 'https://swayam.gov.in',
      'description':
          'Government-backed rigorous academic curriculum on computing fundamentals, logic, and data abstraction.',
    },
    {
      'title': 'Full Stack Open & Scientific Computing',
      'provider': 'freeCodeCamp',
      'category': 'Software Development',
      'level': 'All Levels',
      'duration': '300 Hours',
      'isFree': true,
      'hasCertificate': true,
      'url': 'https://www.freecodecamp.org',
      'description':
          'Hands-on interactive curriculum covering algorithms, full-stack web, Python, and data structures.',
    },
    {
      'title': 'Cloud & Enterprise Architecture Foundation',
      'provider': 'Infosys Springboard',
      'category': 'Cloud & AI',
      'level': 'Intermediate',
      'duration': '12 Weeks',
      'isFree': true,
      'hasCertificate': true,
      'url': 'https://infyspringboard.onwingspan.com',
      'description':
          'Industry-standard training programs with free verified certificates and industry case studies.',
    },
    {
      'title': 'Introduction to Artificial Intelligence',
      'provider': 'IBM SkillsBuild',
      'category': 'Artificial Intelligence',
      'level': 'Beginner',
      'duration': '10 Hours',
      'isFree': true,
      'hasCertificate': true,
      'url': 'https://skillsbuild.org',
      'description':
          'Covers neural network fundamentals, prompt engineering, ethics in AI, and practical machine learning.',
    },
    {
      'title': 'Python & Applied Mathematics',
      'provider': 'Khan Academy',
      'category': 'Mathematics & Science',
      'level': 'Beginner',
      'duration': 'Self-paced',
      'isFree': true,
      'hasCertificate': false,
      'url': 'https://www.khanacademy.org',
      'description':
          'Linear algebra, multivariable calculus, and probability foundations essential for modern AI engineers.',
    },
    {
      'title': 'Cybersecurity Essentials',
      'provider': 'Cisco Networking Academy',
      'category': 'Cybersecurity',
      'level': 'Intermediate',
      'duration': '30 Hours',
      'isFree': true,
      'hasCertificate': true,
      'url': 'https://www.netacad.com',
      'description':
          'Defensive security tactics, cryptography, vulnerability assessment, and network protocol defense.',
    },
    {
      'title': 'Azure Cloud & DevOps Fundamentals',
      'provider': 'Microsoft Learn',
      'category': 'Cloud Architecture',
      'level': 'Beginner',
      'duration': '20 Hours',
      'isFree': true,
      'hasCertificate': true,
      'url': 'https://learn.microsoft.com',
      'description':
          'Official interactive learning paths with browser sandboxes, architecture diagrams, and practice labs.',
    },
  ];

  static const List<Map<String, dynamic>> exercisesCatalog = [
    {
      'name': 'Barbell Bench Press',
      'muscle': 'Chest',
      'sets': '4',
      'reps': '8-10',
      'rest': '90s',
      'instructions':
          'Retract scapulae, maintain slight lumbar arch, lower bar with control to mid-sternum, and press explosively.',
      'mistakes': 'Bouncing bar off chest, flaring elbows past 90 degrees.',
      'alternative': 'Dumbbell Incline Press',
    },
    {
      'name': 'Weighted Pull-Up',
      'muscle': 'Lats',
      'sets': '4',
      'reps': '6-8',
      'rest': '120s',
      'instructions':
          'Full dead-hang stretch, initiate pull with shoulder blades, drive elbows down to your pockets.',
      'mistakes': 'Kicking legs, partial range of motion at bottom.',
      'alternative': 'Lat Pulldown',
    },
    {
      'name': 'Overhead Barbell Press',
      'muscle': 'Shoulders',
      'sets': '3',
      'reps': '6-8',
      'rest': '90s',
      'instructions':
          'Brace glutes and core, press directly overhead locking arms with head passing through the window.',
      'mistakes': 'Over-arching lumbar spine, pushing bar forward.',
      'alternative': 'Dumbbell Seated Shoulder Press',
    },
    {
      'name': 'Incline Dumbbell Curl',
      'muscle': 'Biceps',
      'sets': '3',
      'reps': '10-12',
      'rest': '60s',
      'instructions':
          'Set bench to 60 degrees. Let arms hang for deep bicep stretch, curl without swinging elbows forward.',
      'mistakes': 'Using momentum, cutting the stretch short.',
      'alternative': 'Barbell EZ-Curl',
    },
    {
      'name': 'Parallel Bar Dips',
      'muscle': 'Triceps',
      'sets': '3',
      'reps': '10-12',
      'rest': '60s',
      'instructions':
          'Keep torso upright to emphasize triceps, lower until elbows hit 90 degrees, push up to full lockout.',
      'mistakes': 'Dipping too low stressing anterior shoulder capsule.',
      'alternative': 'Cable Rope Pushdowns',
    },
    {
      'name': 'Barbell Back Squat',
      'muscle': 'Quads',
      'sets': '4',
      'reps': '6-8',
      'rest': '120s',
      'instructions':
          'Bar rests on upper traps, break at hips and knees simultaneously, descend below parallel with knees tracking over toes.',
      'mistakes': 'Knees caving inward, heels elevating.',
      'alternative': 'Leg Press or Hack Squat',
    },
    {
      'name': 'Romanian Deadlift (RDL)',
      'muscle': 'Hamstrings',
      'sets': '3',
      'reps': '8-10',
      'rest': '90s',
      'instructions':
          'Slight knee bend, hinge backward at hips pushing glutes to the wall until deep hamstring stretch.',
      'mistakes': 'Rounding lower back, bending knees into regular squat.',
      'alternative': 'Lying Hamstring Leg Curl',
    },
    {
      'name': 'Hanging Leg Raises',
      'muscle': 'Abs',
      'sets': '3',
      'reps': '12-15',
      'rest': '60s',
      'instructions':
          'Posterior pelvic tilt, curl pelvis upwards toward chest rather than just swinging legs.',
      'mistakes': 'Using excessive swing/momentum.',
      'alternative': 'Ab Wheel Rollouts',
    },
  ];
}
