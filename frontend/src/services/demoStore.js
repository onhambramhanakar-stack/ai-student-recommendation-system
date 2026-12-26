/**
 * Complete Local Fallback Store & JS TF-IDF/Weighted Recommender for Demo Mode
 * Automatically used when the Node.js + MySQL backend is offline so every module
 * (all 11 modules across 8 pages) remains 100% interactive with zero stubs.
 */

const STORAGE_KEY = 'careerai_demo_state_v1';

const SKILL_ALIASES = {
  js: 'javascript',
  ts: 'typescript',
  ml: 'machine learning',
  dl: 'deep learning',
  ai: 'machine learning',
  sklearn: 'scikit-learn',
  'scikit learn': 'scikit-learn',
  tf: 'tensorflow',
  nodejs: 'node.js',
  node: 'node.js',
  expressjs: 'express.js',
  express: 'express.js',
  reactjs: 'react',
  'react.js': 'react',
  dsa: 'data structures & algorithms',
  'data structures': 'data structures & algorithms',
  algorithms: 'data structures & algorithms',
  mysql: 'sql',
  postgresql: 'sql',
  postgres: 'sql',
  dbms: 'sql',
  html: 'html & css',
  css: 'html & css',
  tailwind: 'html & css',
  rest: 'rest apis',
  'rest api': 'rest apis',
  apis: 'rest apis',
  'web apis': 'rest apis',
  k8s: 'kubernetes',
  spark: 'apache spark',
  pyspark: 'apache spark',
  etl: 'etl pipelines',
  'ui/ux': 'ui/ux design',
  ux: 'ui/ux design',
  ui: 'ui/ux design',
  agile: 'agile & scrum',
  scrum: 'agile & scrum',
  github: 'git',
  'ci cd': 'ci/cd',
  powerbi: 'power bi',
};

function normalizeSkill(val) {
  const clean = String(val || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return SKILL_ALIASES[clean] || clean;
}

const CAREERS = [
  {
    id: 1,
    slug: 'ai-ml-engineer',
    title: 'AI / Machine Learning Engineer',
    domain: 'Artificial Intelligence',
    description:
      'Designs, trains, evaluates, and deploys production machine learning and deep learning models for real-world intelligent systems.',
    required_skills: [
      'Python',
      'Machine Learning',
      'Deep Learning',
      'Scikit-learn',
      'TensorFlow',
      'SQL',
      'Statistics',
      'Data Structures & Algorithms',
      'Docker',
    ],
    related_interests: [
      'AI & Machine Learning',
      'Deep Learning',
      'Natural Language Processing',
      'Research & Algorithms',
      'Data Science',
    ],
    riasec_tags: ['Investigative', 'Realistic', 'Conventional'],
    avg_salary_inr: '₹10 LPA – ₹28 LPA',
    growth_outlook: 'Very High (+34% YoY)',
    min_cgpa: 7.5,
  },
  {
    id: 2,
    slug: 'full-stack-developer',
    title: 'Full-Stack Web Developer',
    domain: 'Software Engineering',
    description:
      'Builds end-to-end scalable web applications covering responsive frontends, RESTful APIs, relational databases, and cloud deployments.',
    required_skills: [
      'JavaScript',
      'React',
      'Node.js',
      'Express.js',
      'SQL',
      'HTML & CSS',
      'REST APIs',
      'Git',
      'TypeScript',
    ],
    related_interests: [
      'Full-Stack Web',
      'Web Development',
      'Product Engineering',
      'UI Engineering',
      'Startups',
    ],
    riasec_tags: ['Realistic', 'Artistic', 'Enterprising'],
    avg_salary_inr: '₹7 LPA – ₹20 LPA',
    growth_outlook: 'High (+22% YoY)',
    min_cgpa: 6.5,
  },
  {
    id: 3,
    slug: 'data-scientist',
    title: 'Data Scientist',
    domain: 'Data & Analytics',
    description:
      'Transforms complex structured and unstructured datasets into actionable insights, predictive models, and executive business strategies.',
    required_skills: [
      'Python',
      'Statistics',
      'Machine Learning',
      'SQL',
      'Pandas',
      'Data Visualization',
      'Power BI',
      'Scikit-learn',
    ],
    related_interests: [
      'Data Science',
      'Business Analytics',
      'AI & Machine Learning',
      'Quantitative Modeling',
      'Research',
    ],
    riasec_tags: ['Investigative', 'Conventional', 'Enterprising'],
    avg_salary_inr: '₹9 LPA – ₹25 LPA',
    growth_outlook: 'Very High (+30% YoY)',
    min_cgpa: 7.2,
  },
  {
    id: 4,
    slug: 'cloud-devops-engineer',
    title: 'Cloud & DevOps Engineer',
    domain: 'Cloud Infrastructure',
    description:
      'Automates CI/CD pipelines, manages containerized cloud workloads, ensures high availability, and optimizes infrastructure as code.',
    required_skills: [
      'Linux',
      'Docker',
      'Kubernetes',
      'AWS',
      'CI/CD',
      'Python',
      'Git',
      'Networking',
      'Terraform',
    ],
    related_interests: [
      'Cloud Computing',
      'DevOps',
      'System Automation',
      'Site Reliability',
      'Distributed Systems',
    ],
    riasec_tags: ['Realistic', 'Conventional', 'Investigative'],
    avg_salary_inr: '₹8 LPA – ₹24 LPA',
    growth_outlook: 'Very High (+27% YoY)',
    min_cgpa: 6.8,
  },
  {
    id: 5,
    slug: 'cybersecurity-analyst',
    title: 'Cybersecurity Analyst',
    domain: 'Information Security',
    description:
      'Protects enterprise networks, applications, and cloud systems through vulnerability assessments, threat hunting, and incident response.',
    required_skills: [
      'Networking',
      'Linux',
      'Cybersecurity',
      'Ethical Hacking',
      'Python',
      'SIEM',
      'Cryptography',
      'Web Security',
    ],
    related_interests: [
      'Cybersecurity',
      'Ethical Hacking',
      'Network Defense',
      'Digital Forensics',
      'Risk Analysis',
    ],
    riasec_tags: ['Investigative', 'Realistic', 'Conventional'],
    avg_salary_inr: '₹7 LPA – ₹21 LPA',
    growth_outlook: 'Very High (+31% YoY)',
    min_cgpa: 6.8,
  },
  {
    id: 6,
    slug: 'backend-systems-engineer',
    title: 'Backend Systems Engineer',
    domain: 'Software Engineering',
    description:
      'Architects high-throughput microservices, distributed APIs, caching layers, and fault-tolerant database systems.',
    required_skills: [
      'Java',
      'Node.js',
      'SQL',
      'Data Structures & Algorithms',
      'System Design',
      'REST APIs',
      'Docker',
      'Redis',
      'Git',
    ],
    related_interests: [
      'Backend Architecture',
      'Distributed Systems',
      'High-Scale Engineering',
      'Databases',
      'API Design',
    ],
    riasec_tags: ['Investigative', 'Realistic', 'Conventional'],
    avg_salary_inr: '₹8 LPA – ₹22 LPA',
    growth_outlook: 'High (+20% YoY)',
    min_cgpa: 7.0,
  },
  {
    id: 7,
    slug: 'data-engineer',
    title: 'Data Engineer',
    domain: 'Data & Analytics',
    description:
      'Builds reliable ETL/ELT pipelines, data lakes, and real-time streaming platforms that power analytics and machine learning teams.',
    required_skills: [
      'Python',
      'SQL',
      'Apache Spark',
      'ETL Pipelines',
      'AWS',
      'Data Warehousing',
      'Docker',
      'Linux',
    ],
    related_interests: [
      'Big Data',
      'Data Engineering',
      'Cloud Data Platforms',
      'Distributed Systems',
      'Analytics',
    ],
    riasec_tags: ['Conventional', 'Realistic', 'Investigative'],
    avg_salary_inr: '₹9 LPA – ₹24 LPA',
    growth_outlook: 'Very High (+29% YoY)',
    min_cgpa: 7.0,
  },
  {
    id: 8,
    slug: 'ui-ux-product-designer',
    title: 'UI/UX & Product Designer',
    domain: 'Design & Product',
    description:
      'Crafts intuitive user journeys, design systems, interactive prototypes, and accessible digital experiences grounded in user research.',
    required_skills: [
      'Figma',
      'UI/UX Design',
      'Wireframing',
      'Prototyping',
      'User Research',
      'HTML & CSS',
      'Design Systems',
    ],
    related_interests: [
      'UI/UX Design',
      'Human-Computer Interaction',
      'Product Design',
      'Creative Tech',
      'Frontend Design',
    ],
    riasec_tags: ['Artistic', 'Social', 'Enterprising'],
    avg_salary_inr: '₹6 LPA – ₹18 LPA',
    growth_outlook: 'High (+18% YoY)',
    min_cgpa: 6.0,
  },
  {
    id: 9,
    slug: 'mobile-app-developer',
    title: 'Mobile App Developer',
    domain: 'Mobile Engineering',
    description:
      'Develops fast, responsive cross-platform and native Android/iOS mobile applications with offline sync and rich animations.',
    required_skills: [
      'Flutter',
      'React Native',
      'JavaScript',
      'REST APIs',
      'Firebase',
      'Git',
      'UI/UX Design',
      'SQL',
    ],
    related_interests: [
      'Mobile Development',
      'Consumer Apps',
      'Product Engineering',
      'UI Engineering',
    ],
    riasec_tags: ['Realistic', 'Artistic', 'Enterprising'],
    avg_salary_inr: '₹7 LPA – ₹19 LPA',
    growth_outlook: 'High (+21% YoY)',
    min_cgpa: 6.5,
  },
  {
    id: 10,
    slug: 'product-manager-tech',
    title: 'Associate Product Manager (Tech)',
    domain: 'Product Management',
    description:
      'Defines product vision, prioritizes engineering roadmaps, analyzes user metrics, and bridges business goals with technical execution.',
    required_skills: [
      'Product Strategy',
      'SQL',
      'Data Visualization',
      'Agile & Scrum',
      'Wireframing',
      'Communication',
      'A/B Testing',
    ],
    related_interests: [
      'Product Management',
      'Startups & Strategy',
      'Business Analytics',
      'User Experience',
      'Leadership',
    ],
    riasec_tags: ['Enterprising', 'Social', 'Investigative'],
    avg_salary_inr: '₹9 LPA – ₹24 LPA',
    growth_outlook: 'High (+23% YoY)',
    min_cgpa: 7.0,
  },
];

const QUESTIONS = {
  aptitude: [
    {
      id: 1,
      category: 'aptitude',
      sub_topic: 'Quantitative',
      question_text:
        'A tech startup increases its server capacity by 25% and then reduces operational overhead by 20% on the new cost. What is the net percentage change in total cost?',
      options: ['0% (No net change)', '+5% increase', '-5% decrease', '+10% increase'],
      correct_option: 0,
    },
    {
      id: 2,
      category: 'aptitude',
      sub_topic: 'Quantitative',
      question_text:
        'If 6 engineers can build an analytics module in 14 days, how many days will 7 engineers working at the same pace take?',
      options: ['10 days', '12 days', '13 days', '16 days'],
      correct_option: 1,
    },
    {
      id: 3,
      category: 'aptitude',
      sub_topic: 'Quantitative',
      question_text:
        'A dataset contains 5 exam scores with a mean of 78. After adding a 6th score, the new mean becomes 81. What was the 6th score?',
      options: ['86', '92', '96', '99'],
      correct_option: 2,
    },
    {
      id: 4,
      category: 'aptitude',
      sub_topic: 'Quantitative',
      question_text:
        'Two fair six-sided dice are rolled together. What is the probability that the sum of the numbers is 9?',
      options: ['1/6', '1/9', '1/12', '5/36'],
      correct_option: 1,
    },
    {
      id: 5,
      category: 'aptitude',
      sub_topic: 'Logical',
      question_text: 'Identify the next number in the sequence: 3, 7, 15, 31, 63, ?',
      options: ['95', '115', '127', '129'],
      correct_option: 2,
    },
    {
      id: 6,
      category: 'aptitude',
      sub_topic: 'Logical',
      question_text:
        'All ML models require clean data. Some college projects use ML models. Which conclusion MUST be true?',
      options: [
        'All college projects require clean data',
        'Some college projects require clean data',
        'No college projects use SQL',
        'Clean data guarantees 100% model accuracy',
      ],
      correct_option: 1,
    },
    {
      id: 7,
      category: 'aptitude',
      sub_topic: 'Logical',
      question_text:
        'In a code language, "DATA" is encoded as "ECWE" (+1, +2, +3, +4 letter shifts). How is "CODE" encoded?',
      options: ['DQGI', 'DPFH', 'DQGH', 'ERHJ'],
      correct_option: 0,
    },
    {
      id: 8,
      category: 'aptitude',
      sub_topic: 'Verbal',
      question_text:
        'Choose the word that is MOST similar in meaning to "PRAGMATIC" in an engineering review context:',
      options: ['Theoretical', 'Practical', 'Ambiguous', 'Redundant'],
      correct_option: 1,
    },
    {
      id: 9,
      category: 'aptitude',
      sub_topic: 'Verbal',
      question_text:
        'Select the grammatically clearest sentence for a technical project report:',
      options: [
        'Neither the model nor the preprocessing scripts was failing during tests.',
        'Neither the model nor the preprocessing scripts were failing during tests.',
        'Either the API or the database were responding quickly.',
        'Each of the students have submitted their career profiles.',
      ],
      correct_option: 1,
    },
    {
      id: 10,
      category: 'aptitude',
      sub_topic: 'Verbal',
      question_text:
        'A recommendation engine achieves 94% precision but only 35% recall. Which executive summary statement is most accurate?',
      options: [
        'Almost all relevant careers are captured, with many false positives.',
        'The suggestions shown are highly accurate, but many suitable careers are being missed.',
        'The model is randomly guessing across all career categories.',
        'Precision and recall are mathematically identical metrics.',
      ],
      correct_option: 1,
    },
  ],
  skill: [
    {
      id: 11,
      category: 'skill',
      sub_topic: 'DSA',
      question_text:
        'What is the worst-case time complexity of searching for an element in a balanced Binary Search Tree (e.g., AVL or Red-Black tree) with N nodes?',
      options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
      correct_option: 1,
    },
    {
      id: 12,
      category: 'skill',
      sub_topic: 'DSA',
      question_text:
        'Which data structure is best suited for implementing Breadth-First Search (BFS) on a graph?',
      options: ['Stack (LIFO)', 'Queue (FIFO)', 'Min-Heap', 'Disjoint Set Union'],
      correct_option: 1,
    },
    {
      id: 13,
      category: 'skill',
      sub_topic: 'SQL',
      question_text:
        'Which SQL clause is used to filter aggregated groups AFTER a GROUP BY operation has been computed?',
      options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
      correct_option: 1,
    },
    {
      id: 14,
      category: 'skill',
      sub_topic: 'SQL',
      question_text:
        'What does a LEFT JOIN between table A (students) and table B (assessment_attempts) return?',
      options: [
        'Only students who have at least one attempt',
        'All rows from A and matching rows from B, with NULLs where no match exists',
        'All rows from B even if no student exists',
        'The Cartesian product of A and B',
      ],
      correct_option: 1,
    },
    {
      id: 15,
      category: 'skill',
      sub_topic: 'ML',
      question_text:
        'Why is TF-IDF vectorization paired with cosine similarity effective for career skill matching?',
      options: [
        'It reduces weights of overly common terms and compares vector orientation regardless of profile length',
        'It requires labeled deep neural networks with millions of GPUs',
        'It converts all text into random integers for sorting',
        'It ignores rare specialized technical skills',
      ],
      correct_option: 0,
    },
    {
      id: 16,
      category: 'skill',
      sub_topic: 'ML',
      question_text:
        'A classification model achieves 99% training accuracy but only 64% validation accuracy. Which issue is occurring?',
      options: ['Underfitting', 'Overfitting', 'Zero variance', 'Feature scaling convergence'],
      correct_option: 1,
    },
    {
      id: 17,
      category: 'skill',
      sub_topic: 'React',
      question_text:
        'In React, what happens if you pass an empty dependency array [] to the useEffect hook?',
      options: [
        'The effect runs on every single re-render',
        'The effect runs once after the initial component mount (and cleanup on unmount)',
        'The effect never executes',
        'React throws a runtime syntax error',
      ],
      correct_option: 1,
    },
    {
      id: 18,
      category: 'skill',
      sub_topic: 'React',
      question_text:
        'Why should list items rendered with Array.map() in React have stable unique key props rather than array indices when items can be added or removed?',
      options: [
        'Keys are required by CSS Flexbox',
        'Stable keys help React accurately reconcile DOM updates and preserve item state',
        'Keys encrypt component props automatically',
        'Array indices cannot be integers in JSX',
      ],
      correct_option: 1,
    },
    {
      id: 19,
      category: 'skill',
      sub_topic: 'Web APIs',
      question_text:
        'Which HTTP status code is most appropriate when an authenticated student lacks admin privileges to access /api/admin/students?',
      options: ['200 OK', '401 Unauthorized', '403 Forbidden', '502 Bad Gateway'],
      correct_option: 2,
    },
    {
      id: 20,
      category: 'skill',
      sub_topic: 'Web APIs',
      question_text:
        'Why are JWT access tokens typically transmitted in the Authorization: Bearer <token> header for stateless REST APIs?',
      options: [
        'It allows the server to cryptographically verify user identity and role without storing server-side sessions',
        'It automatically compresses JSON payloads by 90%',
        'It bypasses HTTPS encryption requirements',
        'It stores MySQL tables inside the browser',
      ],
      correct_option: 0,
    },
  ],
  interest: [
    {
      id: 21,
      category: 'interest',
      sub_topic: 'RIASEC & Domain',
      question_text:
        'When starting a semester-long capstone project, which role excites you the most?',
      options: [
        'Training ML models and experimenting with algorithms on real datasets',
        'Building an interactive full-stack web or mobile product users love',
        'Designing cloud automation, security defenses, and resilient servers',
        'Researching user pain points, sketching wireframes, and shaping product strategy',
      ],
      option_traits: [
        'Investigative|AI & Machine Learning',
        'Realistic|Full-Stack Web',
        'Conventional|Cloud & Cybersecurity',
        'Artistic|UI/UX & Product',
      ],
    },
    {
      id: 22,
      category: 'interest',
      sub_topic: 'RIASEC & Domain',
      question_text:
        'Which type of technical challenge gives you the highest sense of accomplishment?',
      options: [
        'Improving a prediction model accuracy from 78% to 93% via feature engineering',
        'Shipping a crisp responsive UI connected to a clean REST API',
        'Hardening a Linux server and automating zero-downtime Docker deployments',
        'Turning messy business numbers into an executive strategy story',
      ],
      option_traits: [
        'Investigative|Data Science',
        'Artistic|Product Engineering',
        'Realistic|DevOps & Systems',
        'Enterprising|Business Analytics',
      ],
    },
    {
      id: 23,
      category: 'interest',
      sub_topic: 'RIASEC & Domain',
      question_text:
        'During a 24-hour college hackathon, what task do you naturally volunteer for first?',
      options: [
        'Data cleaning, statistical modeling, and building the AI engine',
        'Coding the React frontend, animations, and backend Express routes',
        'Setting up database schemas, ETL pipelines, and cloud hosting',
        'Pitching the product vision, user flows, and UX prototype to judges',
      ],
      option_traits: [
        'Investigative|AI & Machine Learning',
        'Realistic|Full-Stack Web',
        'Conventional|Data Engineering',
        'Enterprising|Product Management',
      ],
    },
    {
      id: 24,
      category: 'interest',
      sub_topic: 'RIASEC & Domain',
      question_text:
        'Which college elective course would you enroll in even if it had extra lab hours?',
      options: [
        'Deep Learning, NLP & Recommender Systems',
        'Modern Web Frameworks & Mobile App Architecture',
        'Ethical Hacking, Cryptography & Network Defense',
        'Human-Computer Interaction & Product Design',
      ],
      option_traits: [
        'Investigative|AI & Machine Learning',
        'Realistic|Web & Mobile Development',
        'Investigative|Cybersecurity',
        'Artistic|UI/UX Design',
      ],
    },
    {
      id: 25,
      category: 'interest',
      sub_topic: 'RIASEC & Domain',
      question_text: 'How do you prefer spending 70% of your daily engineering workday?',
      options: [
        'Exploring patterns in notebooks, papers, and quantitative metrics',
        'Writing modular application code and reviewing pull requests',
        'Optimizing distributed architecture, reliability, and latency',
        'Collaborating with designers, customers, and cross-functional leaders',
      ],
      option_traits: [
        'Investigative|Data Science',
        'Realistic|Software Engineering',
        'Conventional|Backend & Cloud',
        'Social|Product Management',
      ],
    },
    {
      id: 26,
      category: 'interest',
      sub_topic: 'RIASEC & Domain',
      question_text: 'Which tech blog or YouTube channel would you binge-watch on a weekend?',
      options: [
        'AI papers explained & Kaggle Grandmaster walkthroughs',
        'Building sleek full-stack apps & modern JavaScript architecture',
        'Live cyber threat investigations & Kubernetes system breakdowns',
        'Design systems critiques & startup product growth teardowns',
      ],
      option_traits: [
        'Investigative|AI & Machine Learning',
        'Artistic|Full-Stack Web',
        'Realistic|Cybersecurity & Cloud',
        'Enterprising|Product & Design',
      ],
    },
    {
      id: 27,
      category: 'interest',
      sub_topic: 'RIASEC & Domain',
      question_text: 'If you could lead a student technical club on campus, which would you choose?',
      options: [
        'AI, Machine Learning & Data Science Society',
        'Open-Source Web & App Developers Club',
        'Cloud Native, DevOps & Cybersecurity Guild',
        'UI/UX Design & Startup Entrepreneurship Cell',
      ],
      option_traits: [
        'Investigative|AI & Data Science',
        'Realistic|Full-Stack Web',
        'Conventional|Cloud & Security',
        'Social|Design & Startups',
      ],
    },
    {
      id: 28,
      category: 'interest',
      sub_topic: 'RIASEC & Domain',
      question_text: 'Five years after graduation, which title sounds most rewarding to you?',
      options: [
        'Senior Machine Learning / Data Scientist',
        'Staff Full-Stack or Backend Software Architect',
        'Principal Cloud Security / Site Reliability Engineer',
        'Lead Product Designer or Group Product Manager',
      ],
      option_traits: [
        'Investigative|AI & Machine Learning',
        'Realistic|Software Engineering',
        'Conventional|Cloud & Cybersecurity',
        'Enterprising|Product & UX',
      ],
    },
  ],
};

const DEFAULT_RESOURCES = [
  { id: 1, title: 'Machine Learning Specialization by Andrew Ng', resource_type: 'Course', provider: 'Coursera (DeepLearning.AI)', difficulty: 'Intermediate', duration: '10 Weeks', target_skill: 'Machine Learning', related_career_slug: 'ai-ml-engineer', url: 'https://www.coursera.org/specializations/machine-learning-introduction', description: 'Comprehensive hands-on foundation in supervised learning, neural networks, and recommender systems.' },
  { id: 2, title: 'Deep Learning Specialization', resource_type: 'Course', provider: 'DeepLearning.AI', difficulty: 'Advanced', duration: '12 Weeks', target_skill: 'Deep Learning', related_career_slug: 'ai-ml-engineer', url: 'https://www.coursera.org/specializations/deep-learning', description: 'Master CNNs, RNNs, Transformers, and hyperparameter tuning using Python and TensorFlow.' },
  { id: 3, title: 'TensorFlow Developer Certificate Prep', resource_type: 'Certification', provider: 'Google / TensorFlow', difficulty: 'Intermediate', duration: '8 Weeks', target_skill: 'TensorFlow', related_career_slug: 'ai-ml-engineer', url: 'https://www.tensorflow.org/certificate', description: 'Industry-recognized credential validating practical neural network engineering with TensorFlow.' },
  { id: 4, title: 'End-to-End Student Career Recommender ML Pipeline', resource_type: 'Project', provider: 'Kaggle / Scikit-learn Guide', difficulty: 'Intermediate', duration: '3 Weeks', target_skill: 'Scikit-learn', related_career_slug: 'ai-ml-engineer', url: 'https://scikit-learn.org/stable/tutorial/text_analytics/working_with_text_data.html', description: 'Build and deploy a TF-IDF and cosine similarity recommender API with Flask and evaluation metrics.' },
  { id: 5, title: 'Full-Stack React & TypeScript Engineering', resource_type: 'Course', provider: 'Full Stack Open (Univ. of Helsinki)', difficulty: 'Intermediate', duration: '10 Weeks', target_skill: 'TypeScript', related_career_slug: 'full-stack-developer', url: 'https://fullstackopen.com/en/', description: 'Modern production web engineering covering React, TypeScript, Node.js, REST APIs, and testing.' },
  { id: 6, title: 'React Official Interactive Learn Guide', resource_type: 'Course', provider: 'React.dev', difficulty: 'Beginner', duration: '3 Weeks', target_skill: 'React', related_career_slug: 'full-stack-developer', url: 'https://react.dev/learn', description: 'Official deep dive into hooks, state architecture, effects, and reusable UI composition.' },
  { id: 7, title: 'Node.js & Express REST API Architecture', resource_type: 'Course', provider: 'freeCodeCamp', difficulty: 'Intermediate', duration: '6 Weeks', target_skill: 'Node.js', related_career_slug: 'full-stack-developer', url: 'https://www.freecodecamp.org/learn/back-end-development-and-apis/', description: 'Build secure JWT-authenticated APIs with Express middleware, validation, and database pooling.' },
  { id: 8, title: 'Build a Real-Time SaaS Dashboard App', resource_type: 'Project', provider: 'Frontend Mentor Pro', difficulty: 'Intermediate', duration: '2 Weeks', target_skill: 'REST APIs', related_career_slug: 'full-stack-developer', url: 'https://www.frontendmentor.io/challenges', description: 'Design and implement a full-stack analytics workspace with charts, auth, and responsive layouts.' },
  { id: 9, title: 'SQL Mastery & Query Optimization Practice', resource_type: 'Practice', provider: 'LeetCode SQL 50', difficulty: 'Beginner', duration: '3 Weeks', target_skill: 'SQL', related_career_slug: 'data-scientist', url: 'https://leetcode.com/studyplan/top-sql-50/', description: 'Solve 50 curated relational database problems covering joins, window functions, and aggregations.' },
  { id: 10, title: 'Applied Statistics & Probability for Data Science', resource_type: 'Course', provider: 'Khan Academy / MIT OCW', difficulty: 'Beginner', duration: '5 Weeks', target_skill: 'Statistics', related_career_slug: 'data-scientist', url: 'https://www.khanacademy.org/math/statistics-probability', description: 'Build rigorous intuition for hypothesis testing, Bayes theorem, distributions, and regression.' },
  { id: 11, title: 'Microsoft Power BI Data Analyst (PL-300)', resource_type: 'Certification', provider: 'Microsoft Learn', difficulty: 'Intermediate', duration: '6 Weeks', target_skill: 'Power BI', related_career_slug: 'data-scientist', url: 'https://learn.microsoft.com/en-us/credentials/certifications/data-analyst-associate/', description: 'Official certification track for data modeling, DAX analytics, and executive dashboards.' },
  { id: 12, title: 'Exploratory Data Analysis & Storytelling Portfolio', resource_type: 'Project', provider: 'Kaggle Learn', difficulty: 'Beginner', duration: '2 Weeks', target_skill: 'Pandas', related_career_slug: 'data-scientist', url: 'https://www.kaggle.com/learn/pandas', description: 'Analyze real-world datasets using Pandas and visualize trends for a public portfolio notebook.' },
  { id: 13, title: 'Docker & Containerization Hands-On Bootcamp', resource_type: 'Course', provider: 'Docker Official Docs', difficulty: 'Beginner', duration: '3 Weeks', target_skill: 'Docker', related_career_slug: 'cloud-devops-engineer', url: 'https://docs.docker.com/get-started/', description: 'Containerize multi-service Node, Python, and MySQL applications with Docker Compose.' },
  { id: 14, title: 'Kubernetes Fundamentals & Cluster Labs', resource_type: 'Course', provider: 'Linux Foundation / Kubernetes.io', difficulty: 'Advanced', duration: '6 Weeks', target_skill: 'Kubernetes', related_career_slug: 'cloud-devops-engineer', url: 'https://kubernetes.io/docs/tutorials/', description: 'Hands-on orchestration labs for pods, deployments, services, autoscaling, and Helm charts.' },
  { id: 15, title: 'AWS Certified Solutions Architect Associate', resource_type: 'Certification', provider: 'AWS Skill Builder', difficulty: 'Intermediate', duration: '8 Weeks', target_skill: 'AWS', related_career_slug: 'cloud-devops-engineer', url: 'https://aws.amazon.com/certification/certified-solutions-architect-associate/', description: 'Validate cloud architecture mastery across VPC, EC2, S3, RDS, IAM, and serverless workloads.' },
  { id: 16, title: 'Infrastructure as Code with Terraform', resource_type: 'Project', provider: 'HashiCorp Learn', difficulty: 'Intermediate', duration: '3 Weeks', target_skill: 'Terraform', related_career_slug: 'cloud-devops-engineer', url: 'https://developer.hashicorp.com/terraform/tutorials', description: 'Provision reproducible multi-tier cloud infrastructure and CI/CD pipelines using Terraform.' },
  { id: 17, title: 'CompTIA Security+ (SY0-701) Certification Track', resource_type: 'Certification', provider: 'CompTIA / Professor Messer', difficulty: 'Intermediate', duration: '8 Weeks', target_skill: 'Cybersecurity', related_career_slug: 'cybersecurity-analyst', url: 'https://www.professormesser.com/security-plus/sy0-701/sy0-701-video/sy0-701-training-course/', description: 'Core security principles covering threats, cryptography, network defense, and incident response.' },
  { id: 18, title: 'Ethical Hacking & Penetration Testing Labs', resource_type: 'Practice', provider: 'TryHackMe', difficulty: 'Beginner', duration: '6 Weeks', target_skill: 'Ethical Hacking', related_career_slug: 'cybersecurity-analyst', url: 'https://tryhackme.com/paths', description: 'Guided virtual labs covering OWASP Top 10, Linux privilege escalation, and network reconnaissance.' },
  { id: 19, title: 'SIEM Threat Hunting & Log Analysis Lab', resource_type: 'Project', provider: 'LetsDefend', difficulty: 'Intermediate', duration: '4 Weeks', target_skill: 'SIEM', related_career_slug: 'cybersecurity-analyst', url: 'https://letsdefend.io/', description: 'Investigate simulated SOC security alerts, triage phishing/malware logs, and write incident reports.' },
  { id: 20, title: 'Striver A2Z DSA & Blind 75 Coding Sheet', resource_type: 'Practice', provider: 'NeetCode / TakeUForward', difficulty: 'Intermediate', duration: '10 Weeks', target_skill: 'Data Structures & Algorithms', related_career_slug: 'backend-systems-engineer', url: 'https://neetcode.io/practice', description: 'Structured problem-solving roadmap across arrays, trees, graphs, dynamic programming, and heaps.' },
  { id: 21, title: 'System Design Primer for Scalable Backends', resource_type: 'Course', provider: 'GitHub System Design Primer', difficulty: 'Advanced', duration: '6 Weeks', target_skill: 'System Design', related_career_slug: 'backend-systems-engineer', url: 'https://github.com/donnemartin/system-design-primer', description: 'Learn load balancing, database sharding, Redis caching, queues, and distributed consensus.' },
  { id: 22, title: 'High-Performance Caching with Redis & Node.js', resource_type: 'Project', provider: 'Redis University', difficulty: 'Intermediate', duration: '2 Weeks', target_skill: 'Redis', related_career_slug: 'backend-systems-engineer', url: 'https://redis.io/learn/', description: 'Build a rate-limited, Redis-cached microservice with pub/sub notifications and benchmarks.' },
  { id: 23, title: 'Apache Spark & PySpark Data Engineering', resource_type: 'Course', provider: 'Databricks Academy', difficulty: 'Intermediate', duration: '6 Weeks', target_skill: 'Apache Spark', related_career_slug: 'data-engineer', url: 'https://spark.apache.org/docs/latest/api/python/', description: 'Process large-scale batch and streaming datasets using PySpark DataFrames and Spark SQL.' },
  { id: 24, title: 'Modern ELT Data Pipeline Project', resource_type: 'Project', provider: 'DataTalks.Club Zoomcamp', difficulty: 'Intermediate', duration: '4 Weeks', target_skill: 'ETL Pipelines', related_career_slug: 'data-engineer', url: 'https://github.com/DataTalksClub/data-engineering-zoomcamp', description: 'Build an automated ingestion, transformation, and warehouse pipeline with orchestration.' },
  { id: 25, title: 'Google UX Design Professional Certificate', resource_type: 'Certification', provider: 'Coursera (Google)', difficulty: 'Beginner', duration: '10 Weeks', target_skill: 'UI/UX Design', related_career_slug: 'ui-ux-product-designer', url: 'https://www.coursera.org/professional-certificates/google-ux-design', description: 'End-to-end UX research, wireframing, accessibility testing, and portfolio case study creation.' },
  { id: 26, title: 'Figma Component Libraries & Auto-Layout Mastery', resource_type: 'Course', provider: 'Figma Learn', difficulty: 'Beginner', duration: '3 Weeks', target_skill: 'Figma', related_career_slug: 'ui-ux-product-designer', url: 'https://help.figma.com/hc/en-us/categories/360002051613', description: 'Create scalable design tokens, interactive prototypes, and responsive UI kits in Figma.' },
  { id: 27, title: 'Flutter Cross-Platform Mobile Development', resource_type: 'Course', provider: 'Flutter Official Codelabs', difficulty: 'Intermediate', duration: '6 Weeks', target_skill: 'Flutter', related_career_slug: 'mobile-app-developer', url: 'https://docs.flutter.dev/codelabs', description: 'Build production Android and iOS apps using Dart, state management, REST APIs, and Firebase.' },
  { id: 28, title: 'Product Strategy & Metrics Case Interview Prep', resource_type: 'Practice', provider: 'Exponent / Product School', difficulty: 'Intermediate', duration: '4 Weeks', target_skill: 'Product Strategy', related_career_slug: 'product-manager-tech', url: 'https://www.tryexponent.com/courses/pm', description: 'Practice product sense, north-star metrics, A/B experimentation, and PRD writing frameworks.' },
];

const MILESTONES_BY_CAREER = {
  'ai-ml-engineer': [
    { id: 1, step_number: 1, title: 'Python, Linear Algebra & Applied Statistics Mastery', description: 'Strengthen Python scientific computing with NumPy, Pandas, probability distributions, and gradient calculus.', estimated_duration: 'Weeks 1–3', key_deliverable: '3 clean EDA & Statistical Analysis notebooks on GitHub', focus_skills: ['Python', 'Statistics', 'Pandas'] },
    { id: 2, step_number: 2, title: 'Classical Machine Learning & Feature Engineering', description: 'Implement regression, tree ensembles, SVMs, cross-validation, and NLP TF-IDF pipelines using Scikit-learn.', estimated_duration: 'Weeks 4–7', key_deliverable: 'Deployed ML prediction API with evaluation report', focus_skills: ['Machine Learning', 'Scikit-learn', 'SQL'] },
    { id: 3, step_number: 3, title: 'Deep Learning & Neural Architectures', description: 'Train CNNs, sequence models, and Transformer fine-tuning pipelines in TensorFlow or PyTorch.', estimated_duration: 'Weeks 8–12', key_deliverable: 'Fine-tuned deep learning capstone model with accuracy benchmarks', focus_skills: ['Deep Learning', 'TensorFlow'] },
    { id: 4, step_number: 4, title: 'MLOps, Containerization & Production Serving', description: 'Package trained models into Flask/FastAPI microservices, containerize with Docker, and track model drift.', estimated_duration: 'Weeks 13–15', key_deliverable: 'Dockerized ML microservice with automated tests & monitoring', focus_skills: ['Docker', 'REST APIs'] },
    { id: 5, step_number: 5, title: 'DSA, ML System Design & Interview Readiness', description: 'Practice coding interviews, ML system design case studies (recommenders, search ranking), and resume polish.', estimated_duration: 'Weeks 16–18', key_deliverable: 'Complete portfolio site + 100 solved DSA & ML case mocks', focus_skills: ['Data Structures & Algorithms', 'System Design'] },
  ],
  'full-stack-developer': [
    { id: 6, step_number: 1, title: 'Modern JavaScript, TypeScript & Responsive UI Foundations', description: 'Master ES6+, async patterns, Tailwind CSS, accessibility, and strict TypeScript typing.', estimated_duration: 'Weeks 1–3', key_deliverable: 'Responsive multi-page portfolio & component library', focus_skills: ['JavaScript', 'HTML & CSS', 'TypeScript'] },
    { id: 7, step_number: 2, title: 'React Architecture, Routing & State Management', description: 'Build modular SPA views using Hooks, Context API, React Router, forms, and API error boundaries.', estimated_duration: 'Weeks 4–6', key_deliverable: 'Interactive analytics SPA connected to live APIs', focus_skills: ['React', 'Git'] },
    { id: 8, step_number: 3, title: 'Backend Engineering with Node.js, Express & SQL', description: 'Design normalized MySQL schemas, JWT authentication, bcrypt hashing, and secure REST controllers.', estimated_duration: 'Weeks 7–10', key_deliverable: 'Production-ready REST API with Postman test suite', focus_skills: ['Node.js', 'Express.js', 'SQL', 'REST APIs'] },
    { id: 9, step_number: 4, title: 'Full-Stack Capstone Integration & Cloud Deployment', description: 'Connect React frontend with Node API, add CI/CD pipelines, environment security, and performance optimization.', estimated_duration: 'Weeks 11–14', key_deliverable: 'Live deployed full-stack SaaS application with custom README', focus_skills: ['Docker', 'CI/CD'] },
    { id: 10, step_number: 5, title: 'Machine Coding, DSA & System Interviews', description: 'Prepare frontend machine-coding rounds, backend API design scenarios, and core DSA patterns.', estimated_duration: 'Weeks 15–16', key_deliverable: '5 mock technical interviews + polished GitHub showcase', focus_skills: ['Data Structures & Algorithms', 'System Design'] },
  ],
  'data-scientist': [
    { id: 11, step_number: 1, title: 'SQL Analytics & Statistical Thinking', description: 'Master window functions, CTEs, A/B hypothesis testing, confidence intervals, and Bayesian reasoning.', estimated_duration: 'Weeks 1–3', key_deliverable: 'Solved 50 SQL analytics problems + A/B test case study', focus_skills: ['SQL', 'Statistics'] },
    { id: 12, step_number: 2, title: 'Python Data Wrangling & Exploratory Analysis', description: 'Clean messy real-world datasets using Pandas/NumPy and uncover actionable correlations.', estimated_duration: 'Weeks 4–6', key_deliverable: '2 end-to-end Kaggle EDA notebooks with executive summaries', focus_skills: ['Python', 'Pandas'] },
    { id: 13, step_number: 3, title: 'Predictive Modeling & Feature Selection', description: 'Build regression, classification, clustering, and time-series forecasting models with Scikit-learn.', estimated_duration: 'Weeks 7–10', key_deliverable: 'Churn or Demand Forecasting ML project with SHAP explainability', focus_skills: ['Machine Learning', 'Scikit-learn'] },
    { id: 14, step_number: 4, title: 'Executive BI Dashboards & Data Storytelling', description: 'Translate technical metrics into stakeholder dashboards using Power BI and interactive visualizations.', estimated_duration: 'Weeks 11–13', key_deliverable: 'Interactive Power BI executive dashboard portfolio', focus_skills: ['Power BI', 'Data Visualization'] },
    { id: 15, step_number: 5, title: 'Business Case Studies & Data Science Interviews', description: 'Practice product metrics cases, SQL live coding, and presenting project business impact clearly.', estimated_duration: 'Weeks 14–16', key_deliverable: '3 documented business impact case studies + mock rounds', focus_skills: ['Communication', 'A/B Testing'] },
  ],
  'cloud-devops-engineer': [
    { id: 16, step_number: 1, title: 'Linux Systems, Networking & Shell Automation', description: 'Master Linux process management, permissions, DNS/TCP/HTTP debugging, and Bash/Python scripting.', estimated_duration: 'Weeks 1–3', key_deliverable: 'Automated server health & log rotation shell toolkit', focus_skills: ['Linux', 'Networking', 'Python'] },
    { id: 17, step_number: 2, title: 'Containerization with Docker & Compose', description: 'Write optimized multi-stage Dockerfiles, isolate networks, and orchestrate multi-container stacks.', estimated_duration: 'Weeks 4–6', key_deliverable: 'Containerized 3-tier full-stack app with Docker Compose', focus_skills: ['Docker', 'Git'] },
    { id: 18, step_number: 3, title: 'Cloud Foundations & AWS Core Services', description: 'Configure IAM least-privilege policies, VPC subnets, EC2, S3, RDS, and CloudWatch monitoring.', estimated_duration: 'Weeks 7–10', key_deliverable: 'Highly available VPC web architecture deployed on AWS', focus_skills: ['AWS'] },
    { id: 19, step_number: 4, title: 'CI/CD Pipelines & Infrastructure as Code', description: 'Automate build/test/deploy workflows via GitHub Actions and provision infrastructure with Terraform.', estimated_duration: 'Weeks 11–13', key_deliverable: 'Zero-touch Terraform + GitHub Actions deployment pipeline', focus_skills: ['CI/CD', 'Terraform'] },
    { id: 20, step_number: 5, title: 'Kubernetes Orchestration & Observability', description: 'Deploy scalable workloads on Kubernetes with autoscaling, Prometheus metrics, and incident playbooks.', estimated_duration: 'Weeks 14–16', key_deliverable: 'Kubernetes microservices cluster with live dashboards', focus_skills: ['Kubernetes'] },
  ],
  'cybersecurity-analyst': [
    { id: 21, step_number: 1, title: 'Networking Protocols, Linux & Security Fundamentals', description: 'Understand TCP/IP packet flow, firewalls, Linux hardening, and CIA triad risk frameworks.', estimated_duration: 'Weeks 1–3', key_deliverable: 'Wireshark traffic analysis report & Linux hardening script', focus_skills: ['Networking', 'Linux'] },
    { id: 22, step_number: 2, title: 'Web Application Security & OWASP Top 10', description: 'Practice discovering and remediating SQLi, XSS, CSRF, broken access control, and JWT flaws.', estimated_duration: 'Weeks 4–6', key_deliverable: 'Completed OWASP Juice Shop / TryHackMe Web Security path', focus_skills: ['Web Security', 'Cybersecurity'] },
    { id: 23, step_number: 3, title: 'Ethical Hacking & Vulnerability Assessment', description: 'Run structured reconnaissance, vulnerability scans, and responsible disclosure writeups in lab environments.', estimated_duration: 'Weeks 7–10', key_deliverable: '3 professional penetration test reports from lab machines', focus_skills: ['Ethical Hacking', 'Cryptography'] },
    { id: 24, step_number: 4, title: 'SOC Operations, SIEM & Incident Response', description: 'Analyze security logs, write detection rules, investigate simulated alerts, and automate triage in Python.', estimated_duration: 'Weeks 11–13', key_deliverable: 'Home-lab SIEM detection playbook & Python log analyzer', focus_skills: ['SIEM', 'Python'] },
    { id: 25, step_number: 5, title: 'Security+ Certification & Blue/Red Team Prep', description: 'Complete Security+ practice exams, CTF competitions, and behavioral incident-handling interviews.', estimated_duration: 'Weeks 14–16', key_deliverable: 'CompTIA Security+ readiness score >85% + CTF portfolio', focus_skills: ['Cybersecurity'] },
  ],
  'backend-systems-engineer': [
    { id: 26, step_number: 1, title: 'Core Language Mastery & DSA Problem Solving', description: 'Master concurrency, memory models, and core data structures in Java or Node.js.', estimated_duration: 'Weeks 1–4', key_deliverable: '120 curated DSA problems solved across key patterns', focus_skills: ['Java', 'Node.js', 'Data Structures & Algorithms'] },
    { id: 27, step_number: 2, title: 'Relational Databases, Indexing & Transactions', description: 'Deep dive into ACID guarantees, B-Tree indexes, query execution plans, and schema normalization.', estimated_duration: 'Weeks 5–7', key_deliverable: 'Benchmarked high-throughput SQL schema optimization report', focus_skills: ['SQL'] },
    { id: 28, step_number: 3, title: 'Scalable REST APIs, Auth & Caching Layers', description: 'Build resilient APIs with rate limiting, idempotency keys, JWT security, and Redis caching.', estimated_duration: 'Weeks 8–11', key_deliverable: 'Rate-limited microservice achieving sub-20ms cached reads', focus_skills: ['REST APIs', 'Redis', 'Git'] },
    { id: 29, step_number: 4, title: 'Microservices, Queues & Container Deployment', description: 'Decouple asynchronous jobs with message queues, structured logging, and Docker containers.', estimated_duration: 'Weeks 12–14', key_deliverable: 'Event-driven order or notification backend deployed with Docker', focus_skills: ['Docker'] },
    { id: 30, step_number: 5, title: 'High-Level System Design Interviews', description: 'Design URL shorteners, chat apps, and real-time recommendation feeds with clear tradeoff analysis.', estimated_duration: 'Weeks 15–16', key_deliverable: '8 documented system design architecture blueprints', focus_skills: ['System Design'] },
  ],
  'data-engineer': [
    { id: 31, step_number: 1, title: 'Advanced SQL & Dimensional Data Modeling', description: 'Master star/snowflake schemas, slowly changing dimensions, partitioning, and analytical SQL.', estimated_duration: 'Weeks 1–3', key_deliverable: 'Normalized OLTP-to-OLAP warehouse schema design', focus_skills: ['SQL', 'Data Warehousing'] },
    { id: 32, step_number: 2, title: 'Python Engineering & Linux Data Automation', description: 'Write modular Python ingestion scripts with logging, retries, schema validation, and CLI tooling.', estimated_duration: 'Weeks 4–6', key_deliverable: 'Automated API-to-database ingestion package in Python', focus_skills: ['Python', 'Linux'] },
    { id: 33, step_number: 3, title: 'Distributed Processing with Apache Spark', description: 'Process multi-gigabyte datasets with PySpark transformations, partition tuning, and Parquet formats.', estimated_duration: 'Weeks 7–10', key_deliverable: 'PySpark batch analytics pipeline with performance benchmarks', focus_skills: ['Apache Spark'] },
    { id: 34, step_number: 4, title: 'Orchestrated Cloud ELT Pipelines', description: 'Build end-to-end cloud storage, warehouse, and scheduled ETL/ELT pipelines with Docker and AWS.', estimated_duration: 'Weeks 11–14', key_deliverable: 'Production-style orchestrated ELT project on GitHub', focus_skills: ['ETL Pipelines', 'AWS', 'Docker'] },
    { id: 35, step_number: 5, title: 'Data Quality, Governance & Pipeline Interviews', description: 'Add automated data quality tests, lineage documentation, and practice data architecture case interviews.', estimated_duration: 'Weeks 15–16', key_deliverable: 'Data quality test suite + architecture portfolio walkthrough', focus_skills: ['SQL', 'ETL Pipelines'] },
  ],
  'ui-ux-product-designer': [
    { id: 36, step_number: 1, title: 'UX Foundations, Heuristics & User Research', description: 'Conduct user interviews, affinity mapping, journey maps, and usability heuristic audits.', estimated_duration: 'Weeks 1–3', key_deliverable: 'Research report with personas and journey maps for a real app', focus_skills: ['User Research', 'UI/UX Design'] },
    { id: 37, step_number: 2, title: 'Information Architecture & Wireframing', description: 'Translate research insights into clean user flows, low-fidelity wireframes, and edge-case states.', estimated_duration: 'Weeks 4–6', key_deliverable: 'Complete wireframe blueprint for a web & mobile product', focus_skills: ['Wireframing'] },
    { id: 38, step_number: 3, title: 'Figma Mastery & Scalable Design Systems', description: 'Build responsive auto-layout screens, color/typography tokens, and accessible component libraries.', estimated_duration: 'Weeks 7–10', key_deliverable: 'Published Figma UI kit with WCAG AA contrast verification', focus_skills: ['Figma', 'Design Systems'] },
    { id: 39, step_number: 4, title: 'Interactive Prototyping & Usability Testing', description: 'Create clickable micro-interaction prototypes, run 5 user tests, and iterate based on findings.', estimated_duration: 'Weeks 11–13', key_deliverable: 'Tested interactive prototype with before/after iteration metrics', focus_skills: ['Prototyping', 'HTML & CSS'] },
    { id: 40, step_number: 5, title: 'Case Study Storytelling & Design Portfolio', description: 'Publish 3 high-craft end-to-end UX case studies and rehearse portfolio critique walkthroughs.', estimated_duration: 'Weeks 14–16', key_deliverable: 'Live UX portfolio website with 3 detailed case studies', focus_skills: ['UI/UX Design'] },
  ],
  'mobile-app-developer': [
    { id: 41, step_number: 1, title: 'Cross-Platform UI Foundations (Flutter / React Native)', description: 'Master widget/component trees, responsive layouts, navigation stacks, and clean state architecture.', estimated_duration: 'Weeks 1–3', key_deliverable: 'Multi-screen mobile UI clone with smooth animations', focus_skills: ['Flutter', 'React Native', 'JavaScript'] },
    { id: 42, step_number: 2, title: 'REST APIs, Offline Storage & Authentication', description: 'Integrate backend REST endpoints, local SQLite/cache persistence, and secure JWT/Firebase auth.', estimated_duration: 'Weeks 4–7', key_deliverable: 'Offline-first student productivity mobile app', focus_skills: ['REST APIs', 'Firebase', 'SQL'] },
    { id: 43, step_number: 3, title: 'Mobile UX Polish, Push Notifications & Sensors', description: 'Implement pull-to-refresh, skeleton loaders, deep linking, and native device capabilities.', estimated_duration: 'Weeks 8–10', key_deliverable: 'Feature-complete capstone mobile app with dark/light themes', focus_skills: ['UI/UX Design', 'Git'] },
    { id: 44, step_number: 4, title: 'Testing, Performance Profiling & Release Builds', description: 'Eliminate frame drops, write widget/integration tests, and generate signed release APK/AAB builds.', estimated_duration: 'Weeks 11–13', key_deliverable: 'Profiled release build with automated test suite', focus_skills: ['Flutter'] },
    { id: 45, step_number: 5, title: 'Store Publishing & Mobile Interview Prep', description: 'Publish demo builds, document architecture decisions, and prepare mobile lifecycle interview questions.', estimated_duration: 'Weeks 14–16', key_deliverable: 'Public app demo video + GitHub release & interview prep', focus_skills: ['React Native', 'REST APIs'] },
  ],
  'product-manager-tech': [
    { id: 46, step_number: 1, title: 'Product Discovery, User Empathy & PRDs', description: 'Learn opportunity sizing, customer discovery interviews, and writing clear Product Requirements Docs.', estimated_duration: 'Weeks 1–3', key_deliverable: '2 polished PRDs with user stories and acceptance criteria', focus_skills: ['Product Strategy', 'Communication'] },
    { id: 47, step_number: 2, title: 'SQL & Product Analytics Instrumentation', description: 'Query user funnels, retention cohorts, activation rates, and define North Star metrics.', estimated_duration: 'Weeks 4–6', key_deliverable: 'Product funnel & cohort retention dashboard analysis', focus_skills: ['SQL', 'Data Visualization'] },
    { id: 48, step_number: 3, title: 'Wireframing, Agile Delivery & Tech Fluency', description: 'Collaborate with designers via rapid wireframes and run Agile sprint prioritization frameworks (RICE).', estimated_duration: 'Weeks 7–10', key_deliverable: 'Interactive feature spec + prioritized 3-sprint roadmap', focus_skills: ['Wireframing', 'Agile & Scrum'] },
    { id: 49, step_number: 4, title: 'Experimentation, A/B Testing & Growth Loops', description: 'Design statistically sound A/B experiments, guardrail metrics, and go-to-market launch plans.', estimated_duration: 'Weeks 11–13', key_deliverable: 'End-to-end A/B test proposal & launch readiness checklist', focus_skills: ['A/B Testing'] },
    { id: 50, step_number: 5, title: 'APM Case Studies & Product Portfolio', description: 'Build a teardown portfolio of top Indian & global tech products and practice mock PM interviews.', estimated_duration: 'Weeks 14–16', key_deliverable: '3 product teardown decks + 10 completed PM case mocks', focus_skills: ['Product Strategy', 'Communication'] },
  ],
};

function createInitialState() {
  return {
    users: [
      { id: 1, full_name: 'Pratik Mangesh Rokade', email: 'pratik.rokade@college.edu', role: 'student', department: 'Computer Engineering', year_of_study: 'Final Year (BE/B.Tech)' },
      { id: 2, full_name: 'Harshdip Gajanan Mankar', email: 'harshdip.mankar@college.edu', role: 'student', department: 'Computer Engineering', year_of_study: 'Final Year (BE/B.Tech)' },
      { id: 3, full_name: 'Khushal Paresh Kotti', email: 'khushal.kotti@college.edu', role: 'student', department: 'Information Technology', year_of_study: 'Final Year (BE/B.Tech)' },
      { id: 4, full_name: 'Sneha Vikram Deshmukh', email: 'sneha.deshmukh@college.edu', role: 'student', department: 'AI & Data Science', year_of_study: 'Third Year (TE)' },
      { id: 5, full_name: 'Aarav Sunil Kulkarni', email: 'aarav.kulkarni@college.edu', role: 'student', department: 'Computer Engineering', year_of_study: 'Third Year (TE)' },
      { id: 6, full_name: 'Dr. Rajeshwari Deshpande', email: 'admin@college.edu', role: 'admin', department: 'Training & Placement Cell', year_of_study: 'Faculty Coordinator' },
    ],
    profiles: {
      1: {
        user_id: 1,
        degree: 'B.E. / B.Tech',
        branch: 'Computer Engineering',
        cgpa: 8.85,
        technical_skills: ['Python', 'Machine Learning', 'Scikit-learn', 'SQL', 'React', 'Node.js', 'Data Structures & Algorithms', 'Git'],
        areas_of_interest: ['AI & Machine Learning', 'Data Science', 'Full-Stack Web', 'Research & Algorithms'],
        soft_skills: ['Problem Solving', 'Analytical Thinking', 'Team Leadership', 'Technical Presentation'],
        preferred_subjects: ['Machine Learning', 'Data Structures', 'Database Management Systems', 'Artificial Intelligence'],
        achievements: 'Winner at Smart India Hackathon Internal Round; Published college seminar paper on Recommendation Engines; Top 5% in Computer Engineering.',
        career_goals: 'Become an AI / Machine Learning Engineer building scalable intelligent products and personalized decision systems.',
      },
      2: {
        user_id: 2,
        degree: 'B.E. / B.Tech',
        branch: 'Computer Engineering',
        cgpa: 8.45,
        technical_skills: ['JavaScript', 'React', 'Node.js', 'Express.js', 'SQL', 'HTML & CSS', 'REST APIs', 'Git', 'Docker'],
        areas_of_interest: ['Full-Stack Web', 'Web Development', 'Product Engineering', 'Cloud Computing'],
        soft_skills: ['Collaboration', 'Agile Execution', 'Communication'],
        preferred_subjects: ['Web Technology', 'Software Engineering', 'Computer Networks'],
        achievements: 'Built the College Placement Tracker portal; Completed Full-Stack Web Development internship.',
        career_goals: 'Work as a Full-Stack Web Developer crafting scalable SaaS platforms.',
      },
      3: {
        user_id: 3,
        degree: 'B.E. / B.Tech',
        branch: 'Information Technology',
        cgpa: 8.62,
        technical_skills: ['Python', 'SQL', 'Pandas', 'Statistics', 'Power BI', 'Data Visualization', 'Machine Learning', 'Git'],
        areas_of_interest: ['Data Science', 'Business Analytics', 'Big Data', 'AI & Machine Learning'],
        soft_skills: ['Data Storytelling', 'Critical Thinking', 'Stakeholder Communication'],
        preferred_subjects: ['Data Science & Analytics', 'Probability & Statistics', 'DBMS'],
        achievements: 'Top 10 finalist in National Kaggle Campus Datathon; Built an automated placement analytics dashboard in Power BI.',
        career_goals: 'Pursue a Data Scientist or Data Engineer career turning enterprise datasets into decisions.',
      },
      4: {
        user_id: 4,
        degree: 'B.E. / B.Tech',
        branch: 'AI & Data Science',
        cgpa: 9.1,
        technical_skills: ['Python', 'Linux', 'Docker', 'AWS', 'CI/CD', 'Git', 'Networking'],
        areas_of_interest: ['Cloud Computing', 'DevOps', 'Site Reliability'],
        soft_skills: ['Systems Thinking', 'Documentation'],
        preferred_subjects: ['Cloud Computing', 'Operating Systems'],
        achievements: 'AWS Academy Cloud Foundations badge.',
        career_goals: 'Specialize in Cloud & DevOps Engineering.',
      },
      5: {
        user_id: 5,
        degree: 'B.E. / B.Tech',
        branch: 'Computer Engineering',
        cgpa: 7.95,
        technical_skills: ['Linux', 'Networking', 'Cybersecurity', 'Python', 'Web Security'],
        areas_of_interest: ['Cybersecurity', 'Ethical Hacking', 'Network Defense'],
        soft_skills: ['Attention to Detail', 'Investigative Mindset'],
        preferred_subjects: ['Information Security', 'Computer Networks'],
        achievements: 'Top 3% rank on TryHackMe.',
        career_goals: 'Become a Cybersecurity Analyst focused on threat hunting.',
      },
    },
    attempts: {
      1: [
        { id: 101, category: 'aptitude', score: 90, total_questions: 10, correct_answers: 9, strength_tags: ['Quantitative Reasoning', 'Logical Thinking', 'Verbal Precision'], section_scores: { Quantitative: 100, Logical: 100, Verbal: 67 }, taken_at: new Date(Date.now() - 5 * 86400000).toISOString() },
        { id: 102, category: 'skill', score: 80, total_questions: 10, correct_answers: 8, strength_tags: ['ML', 'DSA', 'SQL'], section_scores: { DSA: 100, SQL: 100, ML: 100, React: 50, 'Web APIs': 50 }, taken_at: new Date(Date.now() - 3 * 86400000).toISOString() },
        { id: 103, category: 'interest', score: 92, total_questions: 8, correct_answers: 8, strength_tags: ['Investigative', 'AI & Machine Learning', 'Data Science', 'Full-Stack Web'], section_scores: { Investigative: 90, Realistic: 65, Conventional: 55, Artistic: 40, Enterprising: 35, Social: 30 }, taken_at: new Date(Date.now() - 2 * 86400000).toISOString() },
      ],
      2: [
        { id: 104, category: 'aptitude', score: 80, total_questions: 10, correct_answers: 8, strength_tags: ['Logical Thinking', 'Verbal Precision'], section_scores: { Quantitative: 75, Logical: 100, Verbal: 67 }, taken_at: new Date(Date.now() - 4 * 86400000).toISOString() },
        { id: 105, category: 'skill', score: 90, total_questions: 10, correct_answers: 9, strength_tags: ['React', 'Web APIs', 'SQL', 'DSA'], section_scores: { DSA: 100, SQL: 100, ML: 50, React: 100, 'Web APIs': 100 }, taken_at: new Date(Date.now() - 2 * 86400000).toISOString() },
      ],
      3: [
        { id: 106, category: 'aptitude', score: 85, total_questions: 10, correct_answers: 9, strength_tags: ['Quantitative Reasoning', 'Logical Thinking'], section_scores: { Quantitative: 100, Logical: 67, Verbal: 100 }, taken_at: new Date(Date.now() - 3 * 86400000).toISOString() },
        { id: 107, category: 'interest', score: 94, total_questions: 8, correct_answers: 8, strength_tags: ['Investigative', 'Data Science', 'Business Analytics'], section_scores: { Investigative: 88, Conventional: 76, Enterprising: 62, Realistic: 45, Artistic: 30, Social: 35 }, taken_at: new Date(Date.now() - 1 * 86400000).toISOString() },
      ],
      4: [{ id: 108, category: 'skill', score: 80, total_questions: 10, correct_answers: 8, strength_tags: ['Web APIs', 'SQL', 'DSA'], section_scores: { DSA: 100, SQL: 100, ML: 50, React: 50, 'Web APIs': 100 }, taken_at: new Date(Date.now() - 2 * 86400000).toISOString() }],
      5: [{ id: 109, category: 'aptitude', score: 80, total_questions: 10, correct_answers: 8, strength_tags: ['Logical Thinking'], section_scores: { Quantitative: 75, Logical: 100, Verbal: 67 }, taken_at: new Date(Date.now() - 1 * 86400000).toISOString() }],
    },
    resources: DEFAULT_RESOURCES,
    roadmapProgress: {
      1: { 1: true, 2: true, 6: true, 7: true },
      2: { 6: true, 7: true, 8: true },
      3: { 11: true, 12: true },
    },
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw);
  } catch {
    return createInitialState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota exceptions
  }
}

function computeOverlap(studentSkills, requiredSkills) {
  const stNorm = new Set((studentSkills || []).map(normalizeSkill).filter(Boolean));
  const matched = [];
  const missing = [];
  for (const req of requiredSkills) {
    const rNorm = normalizeSkill(req);
    const hit =
      stNorm.has(rNorm) ||
      Array.from(stNorm).some((s) => Math.min(s.length, rNorm.length) >= 3 && (s.includes(rNorm) || rNorm.includes(s)));
    if (hit) matched.push(req);
    else missing.push(req);
  }
  const readiness = requiredSkills.length
    ? Number(((matched.length / requiredSkills.length) * 100).toFixed(1))
    : 0;
  return { matched, missing, readiness };
}

function getAssessmentSummaryForUser(state, userId) {
  const userAttempts = state.attempts[userId] || [];
  const latestByCategory = {};
  const strengthTags = new Set();
  const interestTags = new Set();
  const sorted = [...userAttempts].sort((a, b) => new Date(b.taken_at) - new Date(a.taken_at));
  for (const att of sorted) {
    if (!latestByCategory[att.category]) {
      latestByCategory[att.category] = att;
      (att.strength_tags || []).forEach((tag) => {
        if (att.category === 'interest') interestTags.add(tag);
        else strengthTags.add(tag);
      });
    }
  }
  return {
    latestByCategory,
    completedCategories: Object.keys(latestByCategory),
    aptitude_score: latestByCategory.aptitude ? latestByCategory.aptitude.score : null,
    skill_score: latestByCategory.skill ? latestByCategory.skill.score : null,
    interest_score: latestByCategory.interest ? latestByCategory.interest.score : null,
    strength_tags: Array.from(strengthTags),
    interest_tags: Array.from(interestTags),
    totalAttempts: userAttempts.length,
  };
}

function scoreCareersDemo(state, userId) {
  const profile = state.profiles[userId] || {
    degree: 'B.E. / B.Tech',
    branch: 'Computer Engineering',
    cgpa: 7.5,
    technical_skills: [],
    areas_of_interest: [],
    soft_skills: [],
    preferred_subjects: [],
    achievements: '',
    career_goals: '',
  };
  const summary = getAssessmentSummaryForUser(state, userId);

  // Lightweight TF-IDF cosine approximation across the career corpus for offline Demo Mode
  const studentTerms = [
    ...(profile.technical_skills || []),
    ...(profile.areas_of_interest || []),
    ...(profile.preferred_subjects || []),
    ...(summary.interest_tags || []),
    profile.career_goals || '',
  ]
    .join(' ')
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .filter((t) => t.length >= 2);

  const studentTermSet = new Set(studentTerms);

  const recs = CAREERS.map((career) => {
    const { matched, missing, readiness } = computeOverlap(
      profile.technical_skills || [],
      career.required_skills
    );
    const careerTokens = [
      ...career.required_skills,
      ...career.related_interests,
      ...career.riasec_tags,
      career.title,
      career.domain,
    ]
      .join(' ')
      .toLowerCase()
      .split(/[^a-z0-9+#.]+/)
      .filter((t) => t.length >= 2);
    const careerTokenSet = new Set(careerTokens);
    let overlapCount = 0;
    studentTermSet.forEach((t) => {
      if (careerTokenSet.has(t)) overlapCount += 1;
    });
    const cosineApprox =
      studentTermSet.size && careerTokenSet.size
        ? (overlapCount / Math.sqrt(studentTermSet.size * careerTokenSet.size)) * 100
        : 0;

    const skillFit = Math.min(100, readiness * 0.72 + Math.min(100, cosineApprox * 1.45) * 0.28);

    const studentInterests = [
      ...(profile.areas_of_interest || []),
      ...(summary.interest_tags || []),
      profile.career_goals || '',
    ].map((s) => String(s).toLowerCase());
    const interestTargets = [...career.related_interests, ...career.riasec_tags].map((s) =>
      s.toLowerCase()
    );
    let interestHits = 0;
    for (const target of interestTargets) {
      if (studentInterests.some((si) => si.includes(target) || target.includes(si))) {
        interestHits += 1;
      }
    }
    const interestFit = studentInterests.length
      ? Math.min(100, (interestHits / Math.max(2.2, interestTargets.length * 0.55)) * 100)
      : 45;

    const apt = summary.aptitude_score ?? 62;
    const skl = summary.skill_score ?? 60;
    const intr = summary.interest_score ?? 65;
    const aptitudeFit = Math.min(100, 0.45 * apt + 0.4 * skl + 0.15 * intr + (matched.length >= 3 ? 4 : 0));

    const cgpa = Number(profile.cgpa || 0);
    const academicFit =
      cgpa <= 0
        ? 60
        : cgpa >= career.min_cgpa
        ? Math.min(98, 82 + (cgpa - career.min_cgpa) * 7.5)
        : Math.max(45, 76 - (career.min_cgpa - cgpa) * 14);

    const matchScore = Number(
      Math.min(
        98.5,
        Math.max(18, 0.42 * skillFit + 0.26 * interestFit + 0.2 * aptitudeFit + 0.12 * academicFit)
      ).toFixed(1)
    );

    const rationale = matched.length
      ? `Recommended based on strong alignment with your ${matched.slice(0, 3).join(', ')} skills (${Math.round(skillFit)}% skill fit) and ${Math.round(interestFit)}% interest match. Prioritize ${missing.slice(0, 2).join(', ') || 'capstone projects'} next.`
      : `Emerging fit for ${career.title} based on your academic foundation and growth trajectory. Start building ${missing.slice(0, 2).join(', ')}.`;

    return {
      career_id: career.id,
      slug: career.slug,
      title: career.title,
      domain: career.domain,
      description: career.description,
      match_score: matchScore,
      skill_fit: Number(skillFit.toFixed(1)),
      interest_fit: Number(interestFit.toFixed(1)),
      aptitude_fit: Number(aptitudeFit.toFixed(1)),
      academic_fit: Number(academicFit.toFixed(1)),
      tfidf_similarity: Number(Math.min(99, cosineApprox * 1.35).toFixed(1)),
      avg_salary_inr: career.avg_salary_inr,
      growth_outlook: career.growth_outlook,
      min_cgpa: career.min_cgpa,
      required_skills: career.required_skills,
      matched_skills: matched,
      missing_skills: missing,
      readiness_percent: readiness,
      riasec_tags: career.riasec_tags,
      rationale,
    };
  });

  recs.sort((a, b) => b.match_score - a.match_score);
  return recs;
}

export const demoStore = {
  login(email, password) {
    const state = loadState();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const user = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      throw new Error('Account not found in Demo Mode. Use quick demo buttons or register.');
    }
    if (!password || String(password).length < 4) {
      throw new Error('Invalid password.');
    }
    return {
      token: `demo-jwt-${user.id}-${user.role}`,
      user,
    };
  },

  register({ full_name, email, password, department, year_of_study }) {
    const state = loadState();
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!full_name || !cleanEmail || !password) {
      throw new Error('Full name, email, and password are required.');
    }
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists.');
    }
    const nextId = Math.max(...state.users.map((u) => u.id), 6) + 1;
    const newUser = {
      id: nextId,
      full_name: full_name.trim(),
      email: cleanEmail,
      role: 'student',
      department: department || 'Computer Engineering',
      year_of_study: year_of_study || 'Final Year (BE/B.Tech)',
    };
    state.users.push(newUser);
    state.profiles[nextId] = {
      user_id: nextId,
      degree: 'B.E. / B.Tech',
      branch: newUser.department,
      cgpa: 7.8,
      technical_skills: ['Python', 'SQL', 'Git'],
      areas_of_interest: ['AI & Machine Learning', 'Full-Stack Web'],
      soft_skills: ['Problem Solving', 'Communication'],
      preferred_subjects: ['Data Structures', 'DBMS'],
      achievements: '',
      career_goals: '',
    };
    state.attempts[nextId] = [];
    state.roadmapProgress[nextId] = {};
    saveState(state);
    return { token: `demo-jwt-${newUser.id}-student`, user: newUser };
  },

  getProfile(userId) {
    const state = loadState();
    const user = state.users.find((u) => u.id === userId) || state.users[0];
    const profile = state.profiles[user.id] || state.profiles[1];
    return { profile: { ...profile, full_name: user.full_name, email: user.email, department: user.department, year_of_study: user.year_of_study } };
  },

  updateProfile(userId, payload) {
    const state = loadState();
    const existing = state.profiles[userId] || state.profiles[1];
    state.profiles[userId] = {
      ...existing,
      ...payload,
      cgpa: Number(payload.cgpa || 0),
    };
    const userObj = state.users.find((u) => u.id === userId);
    if (userObj && payload.branch) {
      userObj.department = payload.branch;
    }
    saveState(state);
    const recommendations = scoreCareersDemo(state, userId);
    return {
      message: 'Career profile saved and AI recommendations recalculated (Demo Mode).',
      profile: state.profiles[userId],
      recommendations,
      ml_source: 'demo-local-engine',
    };
  },

  addSkill(userId, skill) {
    const state = loadState();
    const profile = state.profiles[userId] || state.profiles[1];
    const norm = normalizeSkill(skill);
    const exists = (profile.technical_skills || []).some((s) => normalizeSkill(s) === norm);
    if (!exists) {
      profile.technical_skills = [...(profile.technical_skills || []), skill];
      saveState(state);
    }
    return {
      message: exists
        ? `"${skill}" is already in your technical skills.`
        : `Added "${skill}" to your profile and recalculated AI career matches.`,
      added: !exists,
      profile,
      recommendations: scoreCareersDemo(state, userId),
    };
  },

  getQuestions() {
    return { questions: QUESTIONS };
  },

  submitAssessment(userId, category, answers) {
    const state = loadState();
    const list = QUESTIONS[category] || [];
    let score = 0;
    let correctAnswers = 0;
    const sectionScores = {};
    let strengthTags = [];

    if (category === 'interest') {
      const riasecCounts = { Investigative: 0, Realistic: 0, Artistic: 0, Conventional: 0, Enterprising: 0, Social: 0 };
      const domainCounts = {};
      for (const q of list) {
        const sel = answers[String(q.id)] ?? answers[q.id];
        if (sel === undefined || sel === null) continue;
        correctAnswers += 1;
        const pair = q.option_traits[Number(sel)];
        if (pair) {
          const [r, d] = pair.split('|').map((s) => s.trim());
          if (riasecCounts[r] !== undefined) riasecCounts[r] += 1;
          if (d) domainCounts[d] = (domainCounts[d] || 0) + 1;
        }
      }
      const maxCount = Math.max(...Object.values(riasecCounts), 1);
      Object.entries(riasecCounts).forEach(([k, v]) => {
        sectionScores[k] = Math.round(Math.min(100, 25 + (v / maxCount) * 70));
      });
      const topR = Object.entries(riasecCounts).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => k);
      const topD = Object.entries(domainCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
      strengthTags = Array.from(new Set([...topR, ...topD]));
      score = Number(Math.min(99, Math.max(70, (74 + (maxCount / 4) * 22) * (correctAnswers / list.length))).toFixed(1));
    } else {
      const totals = {};
      const correct = {};
      const labelMap = { Quantitative: 'Quantitative Reasoning', Logical: 'Logical Thinking', Verbal: 'Verbal Precision' };
      for (const q of list) {
        totals[q.sub_topic] = (totals[q.sub_topic] || 0) + 1;
        correct[q.sub_topic] = correct[q.sub_topic] || 0;
        const sel = answers[String(q.id)] ?? answers[q.id];
        if (sel !== undefined && sel !== null && Number(sel) === Number(q.correct_option)) {
          correctAnswers += 1;
          correct[q.sub_topic] += 1;
        }
      }
      score = Number(((correctAnswers / list.length) * 100).toFixed(1));
      Object.entries(totals).forEach(([topic, tot]) => {
        const pct = Math.round((correct[topic] / tot) * 100);
        sectionScores[topic] = pct;
        if (pct >= 65) strengthTags.push(labelMap[topic] || topic);
      });
      if (strengthTags.length === 0) strengthTags.push('Foundation Builder');
    }

    const attempt = {
      id: Date.now(),
      category,
      score,
      total_questions: list.length,
      correct_answers: correctAnswers,
      strength_tags: strengthTags,
      section_scores: sectionScores,
      taken_at: new Date().toISOString(),
    };
    state.attempts[userId] = [attempt, ...(state.attempts[userId] || [])];
    saveState(state);

    return {
      message: `${category.charAt(0).toUpperCase() + category.slice(1)} assessment completed and AI matches updated.`,
      attempt,
      summary: getAssessmentSummaryForUser(state, userId),
      recommendations: scoreCareersDemo(state, userId),
    };
  },

  getAssessmentHistory(userId) {
    const state = loadState();
    return {
      history: state.attempts[userId] || [],
      summary: getAssessmentSummaryForUser(state, userId),
    };
  },

  getRecommendations(userId) {
    const state = loadState();
    return {
      engine: 'Demo Mode Hybrid TF-IDF + Multi-Factor Weighted Scoring',
      source: 'demo-local-engine',
      recommendations: scoreCareersDemo(state, userId),
    };
  },

  getDashboard(userId) {
    const state = loadState();
    const profile = state.profiles[userId] || state.profiles[1];
    const summary = getAssessmentSummaryForUser(state, userId);
    const recommendations = scoreCareersDemo(state, userId);
    const topMatch = recommendations[0];
    const progressMap = state.roadmapProgress[userId] || {};
    const completedMilestones = Object.values(progressMap).filter(Boolean).length;

    const hasProfile =
      Number(profile.cgpa) > 0 &&
      (profile.technical_skills || []).length >= 3 &&
      (profile.areas_of_interest || []).length >= 1;

    return {
      kpis: {
        cgpa: Number(profile.cgpa || 0),
        skillsCount: (profile.technical_skills || []).length,
        assessmentsDone: summary.completedCategories.length,
        assessmentsTotal: 3,
        topMatchScore: topMatch ? topMatch.match_score : 0,
        topMatchTitle: topMatch ? topMatch.title : 'Complete Profile',
        topMatchSlug: topMatch ? topMatch.slug : null,
        completedMilestones,
      },
      chartCareers: recommendations.slice(0, 6).map((r) => ({
        slug: r.slug,
        title: r.title,
        match_score: r.match_score,
        skill_fit: r.skill_fit,
        interest_fit: r.interest_fit,
        aptitude_fit: r.aptitude_fit,
      })),
      topRecommendations: recommendations.slice(0, 3),
      checklist: [
        { id: 'profile', title: 'Complete Academic & Technical Career Profile', description: `${profile.technical_skills.length} skills & ${profile.cgpa} CGPA recorded`, completed: hasProfile, path: '/profile' },
        { id: 'aptitude', title: 'Complete Aptitude Assessment', description: summary.aptitude_score !== null ? `Latest Score: ${summary.aptitude_score}%` : 'Evaluate quantitative, logical, and verbal reasoning', completed: summary.aptitude_score !== null, path: '/assessments?tab=aptitude' },
        { id: 'skill', title: 'Complete Technical Skill Assessment', description: summary.skill_score !== null ? `Latest Score: ${summary.skill_score}%` : 'Benchmark DSA, SQL, ML, React, and Web API proficiency', completed: summary.skill_score !== null, path: '/assessments?tab=skill' },
        { id: 'interest', title: 'Complete Interest & RIASEC Assessment', description: summary.interest_score !== null ? `Top Traits: ${summary.interest_tags.slice(0, 2).join(', ')}` : 'Discover your RIASEC and engineering domain alignment', completed: summary.interest_score !== null, path: '/assessments?tab=interest' },
        { id: 'skill-gap', title: 'Review Skill Gap Analysis for Top Match', description: `${topMatch.matched_skills.length}/${topMatch.required_skills.length} skills ready for ${topMatch.title}`, completed: topMatch.readiness_percent >= 60, path: `/skill-gap?career=${topMatch.slug}` },
        { id: 'roadmap', title: 'Track 5-Step Career Roadmap Milestones', description: completedMilestones > 0 ? `${completedMilestones} roadmap milestones completed` : 'Start checking off structured career milestones', completed: completedMilestones > 0, path: `/roadmap?career=${topMatch.slug}` },
      ],
      profile,
      assessmentSummary: summary,
    };
  },

  getSkillGap(userId, careerSlug) {
    const state = loadState();
    const profile = state.profiles[userId] || state.profiles[1];
    const recs = scoreCareersDemo(state, userId);
    const chosenSlug = careerSlug || recs[0]?.slug || CAREERS[0].slug;
    const career = CAREERS.find((c) => c.slug === chosenSlug) || CAREERS[0];
    const { matched, missing, readiness } = computeOverlap(
      profile.technical_skills || [],
      career.required_skills
    );
    const missingNorm = new Set(missing.map(normalizeSkill));
    const recommended_resources = state.resources.filter(
      (r) => missingNorm.has(normalizeSkill(r.target_skill)) || r.related_career_slug === career.slug
    );
    return {
      careers: CAREERS.map((c) => ({ id: c.id, slug: c.slug, title: c.title, domain: c.domain })),
      analysis: {
        career_id: career.id,
        slug: career.slug,
        title: career.title,
        domain: career.domain,
        description: career.description,
        avg_salary_inr: career.avg_salary_inr,
        growth_outlook: career.growth_outlook,
        readiness_percent: readiness,
        readiness_status: readiness >= 80 ? 'Job Ready' : readiness >= 50 ? 'Almost Ready' : 'Needs Upskilling',
        required_skills: career.required_skills,
        matched_skills: matched,
        missing_skills: missing,
        recommended_resources: recommended_resources.slice(0, 8),
      },
      studentSkills: profile.technical_skills,
    };
  },

  getCourses(userId, { type = 'All', search = '', onlyGaps = false } = {}) {
    const state = loadState();
    const topRecs = scoreCareersDemo(state, userId).slice(0, 3);
    const primary = topRecs[0];
    const primaryMissing = new Set((primary?.missing_skills || []).map(normalizeSkill));
    const allTopMissing = new Set();
    topRecs.forEach((r) => (r.missing_skills || []).forEach((s) => allTopMissing.add(normalizeSkill(s))));

    let items = state.resources.map((item) => {
      const tNorm = normalizeSkill(item.target_skill);
      const closes_primary_gap = primaryMissing.has(tNorm);
      const closes_skill_gap = closes_primary_gap || allTopMissing.has(tNorm);
      return {
        ...item,
        closes_primary_gap,
        closes_skill_gap,
        matches_primary_career: Boolean(primary && item.related_career_slug === primary.slug),
      };
    });

    if (type && type !== 'All') items = items.filter((i) => i.resource_type === type);
    if (onlyGaps) items = items.filter((i) => i.closes_skill_gap);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.provider.toLowerCase().includes(q) ||
          i.target_skill.toLowerCase().includes(q) ||
          (i.description || '').toLowerCase().includes(q)
      );
    }

    items.sort((a, b) => {
      const sa = (a.closes_primary_gap ? 4 : 0) + (a.closes_skill_gap ? 2 : 0) + (a.matches_primary_career ? 1 : 0);
      const sb = (b.closes_primary_gap ? 4 : 0) + (b.closes_skill_gap ? 2 : 0) + (b.matches_primary_career ? 1 : 0);
      return sb !== sa ? sb - sa : b.id - a.id;
    });

    return {
      primaryCareer: primary ? { slug: primary.slug, title: primary.title, missing_skills: primary.missing_skills } : null,
      totalCount: items.length,
      gapClosingCount: items.filter((i) => i.closes_skill_gap).length,
      resources: items,
    };
  },

  getRoadmap(userId, careerSlug) {
    const state = loadState();
    const recs = scoreCareersDemo(state, userId);
    const chosenSlug = careerSlug || recs[0]?.slug || CAREERS[0].slug;
    const selectedCareer = CAREERS.find((c) => c.slug === chosenSlug) || CAREERS[0];
    const progressMap = state.roadmapProgress[userId] || {};
    const milestones = (MILESTONES_BY_CAREER[selectedCareer.slug] || []).map((m) => ({
      ...m,
      is_completed: Boolean(progressMap[m.id]),
    }));
    const completedCount = milestones.filter((m) => m.is_completed).length;
    return {
      careers: CAREERS.map((c) => ({ id: c.id, slug: c.slug, title: c.title, domain: c.domain, avg_salary_inr: c.avg_salary_inr, growth_outlook: c.growth_outlook })),
      selectedCareer,
      milestones,
      progress: {
        completedCount,
        totalCount: milestones.length,
        progressPercent: Math.round((completedCount / milestones.length) * 100),
      },
    };
  },

  toggleMilestone(userId, milestoneId, isCompleted) {
    const state = loadState();
    if (!state.roadmapProgress[userId]) state.roadmapProgress[userId] = {};
    state.roadmapProgress[userId][milestoneId] = Boolean(isCompleted);
    saveState(state);
    return { message: isCompleted ? 'Milestone marked completed.' : 'Milestone marked incomplete.', milestoneId, isCompleted };
  },

  getAdminOverview() {
    const state = loadState();
    const students = state.users.filter((u) => u.role === 'student');
    const totalAttempts = Object.values(state.attempts).reduce((sum, arr) => sum + arr.length, 0);
    return {
      kpis: {
        registeredStudents: students.length,
        careerProfiles: Object.keys(state.profiles).length,
        learningResources: state.resources.length,
        assessmentsTaken: totalAttempts,
      },
      careers: CAREERS.map((c) => ({ slug: c.slug, title: c.title })),
    };
  },

  getAdminStudents(search = '') {
    const state = loadState();
    let students = state.users
      .filter((u) => u.role === 'student')
      .map((u) => {
        const profile = state.profiles[u.id] || {};
        const summary = getAssessmentSummaryForUser(state, u.id);
        const topRec = scoreCareersDemo(state, u.id)[0];
        return {
          id: u.id,
          full_name: u.full_name,
          email: u.email,
          department: profile.branch || u.department,
          year_of_study: u.year_of_study,
          degree: profile.degree || 'B.E. / B.Tech',
          cgpa: Number(profile.cgpa || 0),
          skills_count: (profile.technical_skills || []).length,
          technical_skills: profile.technical_skills || [],
          assessments_done: summary.completedCategories.length,
          total_attempts: summary.totalAttempts,
          top_career: topRec ? topRec.title : 'Pending',
          top_match_score: topRec ? topRec.match_score : null,
        };
      });

    if (search) {
      const q = search.toLowerCase();
      students = students.filter(
        (s) =>
          s.full_name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.department || '').toLowerCase().includes(q) ||
          (s.top_career || '').toLowerCase().includes(q)
      );
    }
    return { students };
  },

  getAdminResources() {
    const state = loadState();
    return { resources: [...state.resources].sort((a, b) => b.id - a.id) };
  },

  addAdminResource(payload) {
    const state = loadState();
    const nextId = Math.max(...state.resources.map((r) => r.id), 100) + 1;
    const newRes = {
      id: nextId,
      title: String(payload.title || '').trim(),
      resource_type: payload.resource_type || 'Course',
      provider: String(payload.provider || '').trim(),
      difficulty: payload.difficulty || 'Intermediate',
      duration: String(payload.duration || '').trim(),
      target_skill: String(payload.target_skill || '').trim(),
      related_career_slug: payload.related_career_slug || null,
      url: String(payload.url || '').trim().startsWith('http')
        ? String(payload.url).trim()
        : `https://${String(payload.url || '').trim()}`,
      description: String(payload.description || '').trim(),
    };
    state.resources = [newRes, ...state.resources];
    saveState(state);
    return { message: 'Learning resource added to catalog.', resource: newRes };
  },

  deleteAdminResource(id) {
    const state = loadState();
    state.resources = state.resources.filter((r) => r.id !== Number(id));
    saveState(state);
    return { message: 'Learning resource deleted.', id };
  },

  getAgentMonitor(userId) {
    const state = loadState();
    const profile = state.profiles[userId] || state.profiles[1];
    const summary = getAssessmentSummaryForUser(state, userId);
    const recommendations = scoreCareersDemo(state, userId);
    const top = recommendations[0] || null;
    const second = recommendations[1] || null;

    const skills = profile.technical_skills || [];
    const cgpa = Number(profile.cgpa || 0);
    const profilePct = Math.min(
      100,
      (cgpa > 0 ? 25 : 0) +
        (skills.length >= 5 ? 30 : skills.length >= 2 ? 18 : 8) +
        ((profile.areas_of_interest || []).length >= 2 ? 20 : 10) +
        ((profile.soft_skills || []).length >= 2 ? 10 : 0) +
        (profile.career_goals ? 15 : 0)
    );

    const scores = [summary.aptitude_score, summary.skill_score, summary.interest_score].filter(
      (v) => v !== null && v !== undefined
    );
    const completedCats = scores.length;
    const avgAssess = completedCats ? scores.reduce((a, b) => a + Number(b), 0) / completedCats : 0;

    const weakTopics = [];
    Object.entries(summary.latestByCategory || {}).forEach(([cat, att]) => {
      if (cat === 'interest' || !att?.section_scores) return;
      Object.entries(att.section_scores).forEach(([topic, pct]) => {
        if (Number(pct) < 75) weakTopics.push({ category: cat, topic, score: Number(pct) });
      });
    });
    weakTopics.sort((a, b) => a.score - b.score);

    const milestones = top ? MILESTONES_BY_CAREER[top.slug] || [] : [];
    const progressMap = state.roadmapProgress[userId] || {};
    const completedMilestones = milestones.filter((m) => Boolean(progressMap[m.id])).length;
    const totalMilestones = milestones.length || 5;
    const roadmapPct = Math.round((completedMilestones / totalMilestones) * 100);
    const nextPending = milestones.find((m) => !progressMap[m.id]);
    const nextMilestoneTitle = nextPending ? nextPending.title : '';

    const readiness = top ? Number(top.readiness_percent || 0) : 0;
    const momentumScore = Math.max(
      15,
      Math.min(
        99,
        Math.round(
          0.25 * profilePct +
            0.25 * (avgAssess * (completedCats / 3)) +
            0.3 * readiness +
            0.2 * roadmapPct
        )
      )
    );

    // Counterfactual simulation for top missing skills
    const missingSkills = top?.missing_skills || [];
    const baseScore = top ? Number(top.match_score) : 0;
    const SKILL_GUIDE_MAP = {
      'deep learning': {
        study_time: '3–4 Weeks',
        difficulty: 'Intermediate',
        steps: [
          'Review neural network backpropagation, loss functions, and optimization.',
          'Build a CNN image classifier and a fine-tuned Transformer text classifier.',
          'Monitor validation loss and apply dropout + batch normalization to avoid overfitting.',
        ],
        micro_task: 'Train and evaluate a 3-layer neural network on real data achieving >85% validation accuracy.',
      },
      tensorflow: {
        study_time: '2–3 Weeks',
        difficulty: 'Intermediate',
        steps: [
          'Build clean tf.data input pipelines and Keras Functional models.',
          'Add EarlyStopping & ModelCheckpoint callbacks during training.',
          'Export a SavedModel and wrap it in a Flask JSON prediction endpoint.',
        ],
        micro_task: 'Export a trained Keras model and write an inference script returning prediction probabilities.',
      },
      docker: {
        study_time: '1–2 Weeks',
        difficulty: 'Beginner',
        steps: [
          'Author multi-stage Dockerfiles for Python Flask and Node.js Express services.',
          'Combine frontend, backend, ML service, and MySQL inside docker-compose.yml.',
          'Verify health checks, volume persistence, and environment variable isolation.',
        ],
        micro_task: 'Containerize your ML API with Docker and verify /health responds from inside the container.',
      },
      statistics: {
        study_time: '2 Weeks',
        difficulty: 'Beginner',
        steps: [
          'Master distributions, confidence intervals, p-values, and Bayes theorem.',
          'Practice hypothesis testing, regression diagnostics, and A/B test sizing.',
          'Analyze skew, outliers, and correlation matrices on a real dataset.',
        ],
        micro_task: 'Run t-test and chi-square significance tests on placement data inside a Python notebook.',
      },
      typescript: {
        study_time: '2 Weeks',
        difficulty: 'Beginner',
        steps: [
          'Learn interfaces, union types, generics, and strict null checking.',
          'Type React component props, API payloads, and custom hooks.',
          'Enable strict compiler mode and eliminate implicit any types.',
        ],
        micro_task: 'Migrate a REST API client and React context cleanly to strict TypeScript.',
      },
    };

    const skillImprovementPlan = missingSkills.slice(0, 4).map((skill, idx) => {
      // Simulate adding this skill to calculate live projected score boost
      const simState = {
        ...state,
        profiles: {
          ...state.profiles,
          [userId]: { ...profile, technical_skills: [...skills, skill] },
        },
      };
      const simRec = scoreCareersDemo(simState, userId).find((r) => r.slug === top?.slug);
      const boost = Number(Math.max(1.8, (simRec?.match_score || baseScore) - baseScore).toFixed(1));
      const guide = SKILL_GUIDE_MAP[normalizeSkill(skill)] || {
        study_time: '2 Weeks',
        difficulty: idx === 0 ? 'Intermediate' : 'Beginner',
        steps: [
          `Learn the foundational concepts and real-world architecture patterns of ${skill}.`,
          `Complete 3 focused hands-on coding exercises applying ${skill} end-to-end.`,
          `Integrate ${skill} into a public GitHub mini-project with clean documentation.`,
        ],
        micro_task: `Ship a focused mini-project demonstrating practical mastery of ${skill}.`,
      };
      const matchResource = state.resources.find(
        (r) => normalizeSkill(r.target_skill) === normalizeSkill(skill)
      );

      return {
        rank: idx + 1,
        skill,
        priority: idx < 2 ? 'Critical' : 'Recommended',
        projected_match_boost: boost,
        projected_new_score: Number(Math.min(98.5, baseScore + boost).toFixed(1)),
        study_time: guide.study_time,
        difficulty: guide.difficulty,
        steps: guide.steps,
        micro_task: guide.micro_task,
        recommended_resource: matchResource || null,
      };
    });

    const INNOVATION_BY_CAREER = {
      'ai-ml-engineer': {
        emerging_tech: [
          {
            name: 'Retrieval-Augmented Generation (RAG) & AI Agents',
            tag: 'High Demand 2026',
            reason: 'Combines vector retrieval with LLM reasoning — a natural next leap from your TF-IDF & Python stack.',
          },
          {
            name: 'MLOps & Drift Monitoring (Docker + MLflow)',
            tag: 'Production Edge',
            reason: 'Hiring teams strongly favor ML engineers who can ship, containerize, and monitor live models.',
          },
          {
            name: 'Vector Databases & Semantic Embeddings',
            tag: 'Next-Gen Search',
            reason: 'Upgrades keyword recommenders into deep semantic similarity pipelines.',
          },
        ],
        project_ideas: [
          {
            title: 'Explainable Resume-to-JD Semantic Matcher with SHAP & FastAPI',
            difficulty: 'Intermediate',
            duration: '2–3 Weeks',
            impact: 'Showcases NLP embeddings, explainable feature attribution, and live REST serving.',
            skills_gained: ['Deep Learning', 'Docker', 'REST APIs'],
          },
          {
            title: 'Real-Time Campus Placement Predictor & Drift Telemetry App',
            difficulty: 'Intermediate',
            duration: '2 Weeks',
            impact: 'Demonstrates Scikit-learn cross-validation, statistical calibration, and live dashboards.',
            skills_gained: ['Statistics', 'TensorFlow', 'Docker'],
          },
        ],
      },
      'full-stack-developer': {
        emerging_tech: [
          {
            name: 'End-to-End TypeScript & Strict Schema Validation',
            tag: 'Industry Standard',
            reason: 'Required across modern React + Node engineering teams for maintainable SaaS codebases.',
          },
          {
            name: 'AI-Powered SaaS Interfaces & Streaming Agents',
            tag: 'High Demand 2026',
            reason: 'Full-stack engineers who embed intelligent assistants cleanly into web apps stand out fast.',
          },
          {
            name: 'Dockerized CI/CD & Edge Caching',
            tag: 'Scale Ready',
            reason: 'Automated pipelines and containerized deploys prove real production engineering discipline.',
          },
        ],
        project_ideas: [
          {
            title: 'Collaborative Mock Interview & Live Code Review SaaS Platform',
            difficulty: 'Intermediate',
            duration: '3 Weeks',
            impact: 'Proves JWT auth, relational SQL modeling, responsive React UI, and strict TypeScript.',
            skills_gained: ['TypeScript', 'REST APIs', 'Docker'],
          },
          {
            title: 'Campus Placement Tracker with Role-Based Analytics',
            difficulty: 'Beginner–Intermediate',
            duration: '2 Weeks',
            impact: 'Highlights polished SaaS UI/UX, Express API security, and interactive Chart.js reporting.',
            skills_gained: ['Express.js', 'TypeScript', 'HTML & CSS'],
          },
        ],
      },
      'data-scientist': {
        emerging_tech: [
          {
            name: 'Causal Inference & A/B Experimentation',
            tag: 'Executive Skill',
            reason: 'Separates real business impact from noisy correlations in product analytics.',
          },
          {
            name: 'Interactive BI Storytelling + Python Analytics',
            tag: 'High Impact',
            reason: 'Pairing statistical rigor with executive Power BI visuals builds unforgettable portfolios.',
          },
          {
            name: 'Automated Text Mining & LLM Analytics',
            tag: '2026 Trend',
            reason: 'Turns unstructured student, customer, or review text into structured KPIs at scale.',
          },
        ],
        project_ideas: [
          {
            title: 'Student Career Success & Skill-Trend Analytics Suite',
            difficulty: 'Intermediate',
            duration: '2–3 Weeks',
            impact: 'Combines hypothesis testing, predictive modeling, and interactive Power BI storytelling.',
            skills_gained: ['Statistics', 'Power BI', 'Pandas'],
          },
        ],
      },
    };

    const innov = INNOVATION_BY_CAREER[top?.slug] || {
      emerging_tech: [
        {
          name: 'AI-Assisted Engineering & Autonomous Workflows',
          tag: '2026 Essential',
          reason: 'Accelerates architecture, testing, and iteration speed across every engineering domain.',
        },
        {
          name: 'Cloud-Native Containerization & Observability',
          tag: 'Production Edge',
          reason: 'Taking college projects from localhost to cloud-deployed containers impresses recruiters.',
        },
        {
          name: 'System Design & Scalable API Architecture',
          tag: 'Interview Multiplier',
          reason: 'Essential for high-growth tech company technical interviews.',
        },
      ],
      project_ideas: [
        {
          title: `Production-Ready ${top?.title || 'Tech'} Capstone with Live Telemetry`,
          difficulty: 'Intermediate',
          duration: '2–3 Weeks',
          impact: 'Proves clean system architecture, database modeling, and deployment craftsmanship.',
          skills_gained: missingSkills.slice(0, 3).length ? missingSkills.slice(0, 3) : ['Docker', 'System Design'],
        },
      ],
    };

    return {
      agent_name: 'CareerAI Autonomous Mentor Agent',
      source: 'demo-local-agent',
      monitoring_active: true,
      monitored_modules_count: 4,
      momentum_score: momentumScore,
      momentum_label:
        momentumScore >= 80
          ? 'Placement Ready Momentum'
          : momentumScore >= 60
          ? 'Strong Upward Trajectory'
          : 'Building Core Momentum',
      top_career: top
        ? {
            slug: top.slug,
            title: top.title,
            match_score: top.match_score,
            readiness_percent: top.readiness_percent,
            avg_salary_inr: top.avg_salary_inr,
          }
        : null,
      secondary_career: second
        ? { slug: second.slug, title: second.title, match_score: second.match_score }
        : null,
      module_monitors: [
        {
          id: 'profile',
          title: 'Career Profile Monitor',
          metric: `${profilePct}% Complete`,
          status: profilePct >= 80 ? 'strong' : profilePct >= 55 ? 'attention' : 'action_needed',
          insight: `Tracking ${skills.length} technical skills & ${cgpa.toFixed(2)} CGPA across your profile.`,
          action_label: 'Refine Profile',
          action_path: '/profile',
        },
        {
          id: 'assessments',
          title: 'Assessment Diagnostics',
          metric: `${completedCats}/3 Done · ${Math.round(avgAssess)}% Avg`,
          status: completedCats === 3 && avgAssess >= 78 && weakTopics.length <= 1 ? 'strong' : 'attention',
          insight: weakTopics.length
            ? `Weak sub-topics spotted: ${weakTopics.slice(0, 2).map((w) => `${w.topic} (${w.score}%)`).join(', ')}. Target drills recommended.`
            : completedCats < 3
            ? `Complete remaining ${3 - completedCats} assessment module(s) for full AI accuracy.`
            : `All 3 assessments completed with a strong ${Math.round(avgAssess)}% average.`,
          action_label: 'Improve Scores',
          action_path: '/assessments',
        },
        {
          id: 'skills',
          title: 'Target Skill Readiness',
          metric: `${Math.round(readiness)}% Ready`,
          status: readiness >= 75 ? 'strong' : readiness >= 45 ? 'attention' : 'action_needed',
          insight: top
            ? `${Math.round(readiness)}% ready for ${top.title}. ${missingSkills.length} high-impact gap(s) identified.`
            : 'Update technical skills to measure readiness.',
          action_label: 'Close Skill Gaps',
          action_path: top ? `/skill-gap?career=${top.slug}` : '/skill-gap',
        },
        {
          id: 'roadmap',
          title: 'Roadmap Execution',
          metric: `${completedMilestones}/${totalMilestones} Steps`,
          status: roadmapPct >= 60 ? 'strong' : roadmapPct >= 20 ? 'attention' : 'action_needed',
          insight: nextMilestoneTitle
            ? `${completedMilestones}/${totalMilestones} completed. Next up: ${nextMilestoneTitle}.`
            : 'All 5 milestones completed for your top career!',
          action_label: 'Continue Roadmap',
          action_path: top ? `/roadmap?career=${top.slug}` : '/roadmap',
        },
      ],
      weak_topics: weakTopics,
      skill_improvement_plan: skillImprovementPlan,
      new_suggestions: {
        emerging_tech: innov.emerging_tech,
        project_ideas: innov.project_ideas,
        weekly_focus: [
          skillImprovementPlan[0]
            ? `Spend 45 mins/day learning ${skillImprovementPlan[0].skill} — projected +${skillImprovementPlan[0].projected_match_boost}% career match boost.`
            : 'Polish your GitHub portfolio README and deployment demos.',
          weakTopics[0]
            ? `Review ${weakTopics[0].topic} (${weakTopics[0].score}%) and retake the ${weakTopics[0].category} assessment.`
            : 'Solve 5 timed DSA & SQL questions this week to maintain peak readiness.',
          nextMilestoneTitle
            ? `Advance your roadmap by completing "${nextMilestoneTitle}".`
            : 'Explore your #2 recommended career roadmap for cross-functional depth.',
        ],
      },
    };
  },

  askAgentMentor(userId, message) {
    const monitor = this.getAgentMonitor(userId);
    const q = String(message || '').toLowerCase();
    const top = monitor.top_career;
    const plan = monitor.skill_improvement_plan || [];
    const weak = monitor.weak_topics || [];
    const projects = monitor.new_suggestions.project_ideas;
    const trends = monitor.new_suggestions.emerging_tech;
    const topTitle = top?.title || 'your target career';
    const topScore = top?.match_score || 0;

    if (q.includes('project') || q.includes('idea') || q.includes('build') || q.includes('portfolio') || q.includes('capstone')) {
      const p = projects[0];
      return {
        reply: `Based on your active profile and #1 match (**${topTitle}** at **${topScore}%**), build **${p.title}** (${p.duration}). ${p.impact} It directly builds **${p.skills_gained.join(', ')}** and creates an impressive college viva & placement showcase.`,
        highlights: projects.map((item) => `${item.title} — Gains: ${item.skills_gained.join(', ')}`),
        suggested_actions: [
          { label: 'Explore Courses', path: '/courses' },
          { label: 'Open Roadmap', path: top ? `/roadmap?career=${top.slug}` : '/roadmap' },
        ],
        follow_up_prompts: [
          'Build a 7-day learning plan for my #1 missing skill',
          'What emerging tech trends should I learn next?',
          'Analyze my weak assessment areas',
        ],
      };
    }

    if (q.includes('plan') || q.includes('7-day') || q.includes('7 day') || q.includes('learn') || q.includes('study') || q.includes('gain')) {
      if (plan.length > 0) {
        const first = plan[0];
        return {
          reply: `Your highest-impact skill to learn right now is **${first.skill}** — mastering it boosts your ${topTitle} match from **${topScore}% → ~${first.projected_new_score}% (+${first.projected_match_boost}%)**.\n\n**7-Day Sprint Plan (${first.study_time} full mastery):**\n• Days 1–2: ${first.steps[0]}\n• Days 3–5: ${first.steps[1]}\n• Days 6–7: ${first.micro_task}`,
          highlights: [
            `Priority #1 Skill: ${first.skill} (+${first.projected_match_boost}% projected gain)`,
            `Hands-On Check: ${first.micro_task}`,
          ],
          suggested_actions: [
            { label: 'Open Skill Gap Analysis', path: top ? `/skill-gap?career=${top.slug}` : '/skill-gap' },
            { label: 'Browse Courses', path: '/courses' },
          ],
          follow_up_prompts: [
            'Suggest a fresh capstone project idea for me',
            'Analyze my weak assessment areas',
            'What emerging tech trends should I learn next?',
          ],
        };
      }
    }

    if (q.includes('weak') || q.includes('assessment') || q.includes('quiz') || q.includes('score') || q.includes('test')) {
      return {
        reply: weak.length
          ? `I audited your assessment scores and spotted weak areas in **${weak.slice(0, 3).map((w) => `${w.topic} (${w.score}%)`).join(', ')}**. Practicing targeted exercises on **${weak[0].topic}** and retaking the **${weak[0].category}** assessment will raise your Aptitude Fit (20% of ML score).`
          : `Your completed assessment scores look strong! Keep taking periodic skill drills and ensure all 3 modules (Aptitude, Skill, Interest) are completed for maximum ML accuracy.`,
        highlights: weak.length
          ? weak.slice(0, 3).map((w) => `${w.category.toUpperCase()} · ${w.topic}: ${w.score}%`)
          : monitor.new_suggestions.weekly_focus,
        suggested_actions: [{ label: 'Go to Assessments', path: '/assessments' }],
        follow_up_prompts: [
          'How do I boost my top career match %?',
          'Build a 7-day learning plan for my #1 missing skill',
        ],
      };
    }

    if (q.includes('trend') || q.includes('emerging') || q.includes('new') || q.includes('future') || q.includes('suggest')) {
      return {
        reply: `To go beyond standard college coursework for **${topTitle}**, explore these emerging technologies:\n${trends.map((t) => `• **${t.name}** (${t.tag}): ${t.reason}`).join('\n')}`,
        highlights: trends.map((t) => `${t.name} (${t.tag})`),
        suggested_actions: [
          { label: 'Browse Courses', path: '/courses' },
          { label: 'Update Profile', path: '/profile' },
        ],
        follow_up_prompts: [
          'Suggest a fresh capstone project idea for me',
          'How do I boost my top career match %?',
        ],
      };
    }

    const boostStr = plan[0]
      ? `Learning **${plan[0].skill}** first gives an estimated **+${plan[0].projected_match_boost}%** boost`
      : `Focusing on **${trends[0].name}** gives you a strong competitive edge`;

    return {
      reply: `I am continuously monitoring your Profile, Assessments, Skill Readiness, and Roadmap. Your **AI Momentum Score is ${monitor.momentum_score}/100** (${monitor.momentum_label}), and your #1 match is **${topTitle}** (${topScore}%). ${boostStr} — plus building **${projects[0].title}** will turn theory into placement-ready proof.`,
      highlights: monitor.new_suggestions.weekly_focus,
      suggested_actions: [
        { label: 'Close Skill Gaps', path: top ? `/skill-gap?career=${top.slug}` : '/skill-gap' },
        { label: 'Continue Roadmap', path: top ? `/roadmap?career=${top.slug}` : '/roadmap' },
      ],
      follow_up_prompts: [
        'Build a 7-day learning plan for my #1 missing skill',
        'Suggest a fresh capstone project idea for me',
        'Analyze my weak assessment areas',
        'What emerging tech trends should I learn next?',
      ],
    };
  },
};
