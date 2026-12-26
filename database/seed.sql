-- ============================================================================
-- AI-Based Personalized Career Recommendation System for College Students
-- Group Members: Pratik Mangesh Rokade, Harshdip Gajanan Mankar, Khushal Paresh Kotti
-- Seed Data (MySQL 8.0+)
-- Demo Credentials:
--   Student Portal: pratik.rokade@college.edu / student123
--   Admin Portal:   admin@college.edu / admin123
-- ============================================================================

USE ai_career_system;

-- ----------------------------------------------------------------------------
-- 1. Seed Users (Students + Admin)
-- ----------------------------------------------------------------------------
INSERT INTO users (id, full_name, email, password_hash, role, department, year_of_study) VALUES
(1, 'Pratik Mangesh Rokade', 'pratik.rokade@college.edu', '$2a$10$ntlIxklWyYQPRQSU6u2i5.owLvfNlbt7GFjG30Z9pfps.E.dYw0VG', 'student', 'Computer Engineering', 'Final Year (BE/B.Tech)'),
(2, 'Harshdip Gajanan Mankar', 'harshdip.mankar@college.edu', '$2a$10$ntlIxklWyYQPRQSU6u2i5.owLvfNlbt7GFjG30Z9pfps.E.dYw0VG', 'student', 'Computer Engineering', 'Final Year (BE/B.Tech)'),
(3, 'Khushal Paresh Kotti', 'khushal.kotti@college.edu', '$2a$10$ntlIxklWyYQPRQSU6u2i5.owLvfNlbt7GFjG30Z9pfps.E.dYw0VG', 'student', 'Information Technology', 'Final Year (BE/B.Tech)'),
(4, 'Sneha Vikram Deshmukh', 'sneha.deshmukh@college.edu', '$2a$10$ntlIxklWyYQPRQSU6u2i5.owLvfNlbt7GFjG30Z9pfps.E.dYw0VG', 'student', 'AI & Data Science', 'Third Year (TE)'),
(5, 'Aarav Sunil Kulkarni', 'aarav.kulkarni@college.edu', '$2a$10$ntlIxklWyYQPRQSU6u2i5.owLvfNlbt7GFjG30Z9pfps.E.dYw0VG', 'student', 'Computer Engineering', 'Third Year (TE)'),
(6, 'Dr. Rajeshwari Deshpande', 'admin@college.edu', '$2a$10$PHPZHt6ViChcb352xQQxmOFowkMAc16GJ1M8knEbez1z0xNGOonaO', 'admin', 'Training & Placement Cell', 'Faculty Coordinator');

-- ----------------------------------------------------------------------------
-- 2. Seed Student Career Profiles (Module 2)
-- ----------------------------------------------------------------------------
INSERT INTO student_profiles (
  user_id, degree, branch, cgpa, technical_skills, areas_of_interest,
  soft_skills, preferred_subjects, achievements, career_goals
) VALUES
(
  1, 'B.E. / B.Tech', 'Computer Engineering', 8.85,
  '["Python", "Machine Learning", "Scikit-learn", "SQL", "React", "Node.js", "Data Structures & Algorithms", "Git"]',
  '["AI & Machine Learning", "Data Science", "Full-Stack Web", "Research & Algorithms"]',
  '["Problem Solving", "Analytical Thinking", "Team Leadership", "Technical Presentation"]',
  '["Machine Learning", "Data Structures", "Database Management Systems", "Artificial Intelligence"]',
  'Winner at Smart India Hackathon Internal Round; Published college seminar paper on Recommendation Engines; Top 5% in Computer Engineering.',
  'Become an AI / Machine Learning Engineer building scalable intelligent products and personalized decision systems at a leading tech organization.'
),
(
  2, 'B.E. / B.Tech', 'Computer Engineering', 8.45,
  '["JavaScript", "React", "Node.js", "Express.js", "SQL", "HTML & CSS", "REST APIs", "Git", "Docker"]',
  '["Full-Stack Web", "Web Development", "Product Engineering", "Cloud Computing"]',
  '["Collaboration", "Agile Execution", "Communication", "Adaptability"]',
  '["Web Technology", "Software Engineering", "Computer Networks", "Operating Systems"]',
  'Built the College Placement Tracker portal; Completed Full-Stack Web Development internship; 4-star coder on HackerRank.',
  'Work as a Full-Stack Web Developer or Backend Systems Engineer crafting high-performance SaaS web platforms.'
),
(
  3, 'B.E. / B.Tech', 'Information Technology', 8.62,
  '["Python", "SQL", "Pandas", "Statistics", "Power BI", "Data Visualization", "Machine Learning", "Git"]',
  '["Data Science", "Business Analytics", "Big Data", "AI & Machine Learning"]',
  '["Data Storytelling", "Critical Thinking", "Stakeholder Communication", "Time Management"]',
  '["Data Science & Analytics", "Probability & Statistics", "DBMS", "Data Warehousing"]',
  'Top 10 finalist in National Kaggle Campus Datathon; Built an automated placement analytics dashboard in Power BI.',
  'Pursue a Data Scientist or Data Engineer career turning large-scale institutional and enterprise datasets into measurable decisions.'
),
(
  4, 'B.E. / B.Tech', 'AI & Data Science', 9.10,
  '["Python", "Linux", "Docker", "AWS", "CI/CD", "Git", "Networking"]',
  '["Cloud Computing", "DevOps", "Site Reliability", "Distributed Systems"]',
  '["Systems Thinking", "Documentation", "Incident Calmness"]',
  '["Cloud Computing", "Operating Systems", "Computer Networks"]',
  'AWS Academy Cloud Foundations badge; Automated CI/CD pipeline for department lab projects.',
  'Specialize in Cloud & DevOps Engineering with Kubernetes and multi-cloud automation.'
),
(
  5, 'B.E. / B.Tech', 'Computer Engineering', 7.95,
  '["Linux", "Networking", "Cybersecurity", "Python", "Web Security"]',
  '["Cybersecurity", "Ethical Hacking", "Network Defense", "Digital Forensics"]',
  '["Attention to Detail", "Ethical Judgment", "Investigative Mindset"]',
  '["Information Security", "Computer Networks", "Cryptography"]',
  'Top 3% rank on TryHackMe; Led college Cybersecurity CTF workshop with 120+ attendees.',
  'Become a Cybersecurity Analyst focused on threat hunting, SOC engineering, and application security.'
);

-- ----------------------------------------------------------------------------
-- 3. Seed Careers Master Catalog (10 Modern Engineering Careers)
-- ----------------------------------------------------------------------------
INSERT INTO careers (
  id, slug, title, domain, description, required_skills, related_interests,
  riasec_tags, avg_salary_inr, growth_outlook, min_cgpa
) VALUES
(
  1, 'ai-ml-engineer', 'AI / Machine Learning Engineer', 'Artificial Intelligence',
  'Designs, trains, evaluates, and deploys production machine learning and deep learning models for real-world intelligent systems.',
  '["Python", "Machine Learning", "Deep Learning", "Scikit-learn", "TensorFlow", "SQL", "Statistics", "Data Structures & Algorithms", "Docker"]',
  '["AI & Machine Learning", "Deep Learning", "Natural Language Processing", "Research & Algorithms", "Data Science"]',
  '["Investigative", "Realistic", "Conventional"]',
  '₹10 LPA – ₹28 LPA', 'Very High (+34% YoY)', 7.50
),
(
  2, 'full-stack-developer', 'Full-Stack Web Developer', 'Software Engineering',
  'Builds end-to-end scalable web applications covering responsive frontends, RESTful APIs, relational databases, and cloud deployments.',
  '["JavaScript", "React", "Node.js", "Express.js", "SQL", "HTML & CSS", "REST APIs", "Git", "TypeScript"]',
  '["Full-Stack Web", "Web Development", "Product Engineering", "UI Engineering", "Startups"]',
  '["Realistic", "Artistic", "Enterprising"]',
  '₹7 LPA – ₹20 LPA', 'High (+22% YoY)', 6.50
),
(
  3, 'data-scientist', 'Data Scientist', 'Data & Analytics',
  'Transforms complex structured and unstructured datasets into actionable insights, predictive models, and executive business strategies.',
  '["Python", "Statistics", "Machine Learning", "SQL", "Pandas", "Data Visualization", "Power BI", "Scikit-learn"]',
  '["Data Science", "Business Analytics", "AI & Machine Learning", "Quantitative Modeling", "Research"]',
  '["Investigative", "Conventional", "Enterprising"]',
  '₹9 LPA – ₹25 LPA', 'Very High (+30% YoY)', 7.20
),
(
  4, 'cloud-devops-engineer', 'Cloud & DevOps Engineer', 'Cloud Infrastructure',
  'Automates CI/CD pipelines, manages containerized cloud workloads, ensures high availability, and optimizes infrastructure as code.',
  '["Linux", "Docker", "Kubernetes", "AWS", "CI/CD", "Python", "Git", "Networking", "Terraform"]',
  '["Cloud Computing", "DevOps", "System Automation", "Site Reliability", "Distributed Systems"]',
  '["Realistic", "Conventional", "Investigative"]',
  '₹8 LPA – ₹24 LPA', 'Very High (+27% YoY)', 6.80
),
(
  5, 'cybersecurity-analyst', 'Cybersecurity Analyst', 'Information Security',
  'Protects enterprise networks, applications, and cloud systems through vulnerability assessments, threat hunting, and incident response.',
  '["Networking", "Linux", "Cybersecurity", "Ethical Hacking", "Python", "SIEM", "Cryptography", "Web Security"]',
  '["Cybersecurity", "Ethical Hacking", "Network Defense", "Digital Forensics", "Risk Analysis"]',
  '["Investigative", "Realistic", "Conventional"]',
  '₹7 LPA – ₹21 LPA', 'Very High (+31% YoY)', 6.80
),
(
  6, 'backend-systems-engineer', 'Backend Systems Engineer', 'Software Engineering',
  'Architects high-throughput microservices, distributed APIs, caching layers, and fault-tolerant database systems.',
  '["Java", "Node.js", "SQL", "Data Structures & Algorithms", "System Design", "REST APIs", "Docker", "Redis", "Git"]',
  '["Backend Architecture", "Distributed Systems", "High-Scale Engineering", "Databases", "API Design"]',
  '["Investigative", "Realistic", "Conventional"]',
  '₹8 LPA – ₹22 LPA', 'High (+20% YoY)', 7.00
),
(
  7, 'data-engineer', 'Data Engineer', 'Data & Analytics',
  'Builds reliable ETL/ELT pipelines, data lakes, and real-time streaming platforms that power analytics and machine learning teams.',
  '["Python", "SQL", "Apache Spark", "ETL Pipelines", "AWS", "Data Warehousing", "Docker", "Linux"]',
  '["Big Data", "Data Engineering", "Cloud Data Platforms", "Distributed Systems", "Analytics"]',
  '["Conventional", "Realistic", "Investigative"]',
  '₹9 LPA – ₹24 LPA', 'Very High (+29% YoY)', 7.00
),
(
  8, 'ui-ux-product-designer', 'UI/UX & Product Designer', 'Design & Product',
  'Crafts intuitive user journeys, design systems, interactive prototypes, and accessible digital experiences grounded in user research.',
  '["Figma", "UI/UX Design", "Wireframing", "Prototyping", "User Research", "HTML & CSS", "Design Systems"]',
  '["UI/UX Design", "Human-Computer Interaction", "Product Design", "Creative Tech", "Frontend Design"]',
  '["Artistic", "Social", "Enterprising"]',
  '₹6 LPA – ₹18 LPA', 'High (+18% YoY)', 6.00
),
(
  9, 'mobile-app-developer', 'Mobile App Developer', 'Mobile Engineering',
  'Develops fast, responsive cross-platform and native Android/iOS mobile applications with offline sync and rich animations.',
  '["Flutter", "React Native", "JavaScript", "REST APIs", "Firebase", "Git", "UI/UX Design", "SQL"]',
  '["Mobile Development", "Consumer Apps", "Product Engineering", "UI Engineering"]',
  '["Realistic", "Artistic", "Enterprising"]',
  '₹7 LPA – ₹19 LPA', 'High (+21% YoY)', 6.50
),
(
  10, 'product-manager-tech', 'Associate Product Manager (Tech)', 'Product Management',
  'Defines product vision, prioritizes engineering roadmaps, analyzes user metrics, and bridges business goals with technical execution.',
  '["Product Strategy", "SQL", "Data Visualization", "Agile & Scrum", "Wireframing", "Communication", "A/B Testing"]',
  '["Product Management", "Startups & Strategy", "Business Analytics", "User Experience", "Leadership"]',
  '["Enterprising", "Social", "Investigative"]',
  '₹9 LPA – ₹24 LPA', 'High (+23% YoY)', 7.00
);

-- ----------------------------------------------------------------------------
-- 4. Seed Assessment Questions (Modules 3, 4, 5)
-- ----------------------------------------------------------------------------
-- MODULE 3: APTITUDE ASSESSMENT (10 Questions: Quantitative, Logical, Verbal)
INSERT INTO assessment_questions (
  category, sub_topic, question_text, options, correct_option, option_traits, explanation, display_order
) VALUES
(
  'aptitude', 'Quantitative',
  'A tech startup increases its server capacity by 25% and then reduces operational overhead by 20% on the new cost. What is the net percentage change in total cost?',
  '["0% (No net change)", "+5% increase", "-5% decrease", "+10% increase"]',
  0, NULL, '1.25 * 0.80 = 1.00, resulting in 0% net change.', 1
),
(
  'aptitude', 'Quantitative',
  'If 6 engineers can build an analytics module in 14 days, how many days will 7 engineers working at the same pace take?',
  '["10 days", "12 days", "13 days", "16 days"]',
  1, NULL, 'Total work = 6 * 14 = 84 engineer-days. 84 / 7 = 12 days.', 2
),
(
  'aptitude', 'Quantitative',
  'A dataset contains 5 exam scores with a mean of 78. After adding a 6th score, the new mean becomes 81. What was the 6th score?',
  '["86", "92", "96", "99"]',
  2, NULL, 'Sum of 5 scores = 390; Sum of 6 scores = 486; 6th score = 486 - 390 = 96.', 3
),
(
  'aptitude', 'Quantitative',
  'Two fair six-sided dice are rolled together. What is the probability that the sum of the numbers is 9?',
  '["1/6", "1/9", "1/12", "5/36"]',
  1, NULL, 'Favorable outcomes: (3,6), (4,5), (5,4), (6,3) = 4 out of 36 = 1/9.', 4
),
(
  'aptitude', 'Logical',
  'Identify the next number in the sequence: 3, 7, 15, 31, 63, ?',
  '["95", "115", "127", "129"]',
  2, NULL, 'Each term follows the pattern (2n + 1): 63 * 2 + 1 = 127.', 5
),
(
  'aptitude', 'Logical',
  'All ML models require clean data. Some college projects use ML models. Which conclusion MUST be true?',
  '["All college projects require clean data", "Some college projects require clean data", "No college projects use SQL", "Clean data guarantees 100% model accuracy"]',
  1, NULL, 'By syllogism, the subset of college projects using ML models must also require clean data.', 6
),
(
  'aptitude', 'Logical',
  'In a code language, "DATA" is encoded as "ECWE" (+1, +2, +3, +4 letter shifts). How is "CODE" encoded?',
  '["DQGI", "DPFH", "DQGH", "ERHJ"]',
  0, NULL, 'C+1=D, O+2=Q, D+3=G, E+4=I -> DQGI.', 7
),
(
  'aptitude', 'Verbal',
  'Choose the word that is MOST similar in meaning to "PRAGMATIC" in an engineering review context:',
  '["Theoretical", "Practical", "Ambiguous", "Redundant"]',
  1, NULL, 'Pragmatic means dealing with things sensibly and realistically (practical).', 8
),
(
  'aptitude', 'Verbal',
  'Select the grammatically clearest sentence for a technical project report:',
  '["Neither the model nor the preprocessing scripts was failing during tests.", "Neither the model nor the preprocessing scripts were failing during tests.", "Either the API or the database were responding quickly.", "Each of the students have submitted their career profiles."]',
  1, NULL, 'With "neither...nor", the verb agrees with the nearer subject ("scripts" -> plural "were").', 9
),
(
  'aptitude', 'Verbal',
  'A recommendation engine achieves 94% precision but only 35% recall. Which executive summary statement is most accurate?',
  '["Almost all relevant careers are captured, with many false positives.", "The suggestions shown are highly accurate, but many suitable careers are being missed.", "The model is randomly guessing across all career categories.", "Precision and recall are mathematically identical metrics."]',
  1, NULL, 'High precision means shown predictions are accurate; low recall means many relevant items were omitted.', 10
);

-- MODULE 4: SKILL ASSESSMENT (10 Questions: DSA, SQL, ML, React, Web APIs)
INSERT INTO assessment_questions (
  category, sub_topic, question_text, options, correct_option, option_traits, explanation, display_order
) VALUES
(
  'skill', 'DSA',
  'What is the worst-case time complexity of searching for an element in a balanced Binary Search Tree (e.g., AVL or Red-Black tree) with N nodes?',
  '["O(1)", "O(log N)", "O(N)", "O(N log N)"]',
  1, NULL, 'A self-balancing BST guarantees height O(log N), making search O(log N).', 1
),
(
  'skill', 'DSA',
  'Which data structure is best suited for implementing Breadth-First Search (BFS) on a graph?',
  '["Stack (LIFO)", "Queue (FIFO)", "Min-Heap", "Disjoint Set Union"]',
  1, NULL, 'BFS explores vertices level by level using a First-In-First-Out Queue.', 2
),
(
  'skill', 'SQL',
  'Which SQL clause is used to filter aggregated groups AFTER a GROUP BY operation has been computed?',
  '["WHERE", "HAVING", "ORDER BY", "DISTINCT"]',
  1, NULL, 'WHERE filters individual rows before grouping; HAVING filters grouped aggregate results.', 3
),
(
  'skill', 'SQL',
  'What does a LEFT JOIN between table A (students) and table B (assessment_attempts) return?',
  '["Only students who have at least one attempt", "All rows from A and matching rows from B, with NULLs where no match exists", "All rows from B even if no student exists", "The Cartesian product of A and B"]',
  1, NULL, 'LEFT JOIN preserves every row from the left table and fills unmatched right columns with NULL.', 4
),
(
  'skill', 'ML',
  'Why is TF-IDF vectorization paired with cosine similarity effective for career skill matching?',
  '["It reduces weights of overly common terms and compares vector orientation regardless of profile length", "It requires labeled deep neural networks with millions of GPUs", "It converts all text into random integers for sorting", "It ignores rare specialized technical skills"]',
  0, NULL, 'TF-IDF highlights discriminative skills and cosine similarity measures angular similarity independent of document length.', 5
),
(
  'skill', 'ML',
  'A classification model achieves 99% training accuracy but only 64% validation accuracy. Which issue is occurring?',
  '["Underfitting", "Overfitting", "Zero variance", "Feature scaling convergence"]',
  1, NULL, 'High training accuracy coupled with low validation accuracy is the classic signature of overfitting.', 6
),
(
  'skill', 'React',
  'In React, what happens if you pass an empty dependency array [] to the useEffect hook?',
  '["The effect runs on every single re-render", "The effect runs once after the initial component mount (and cleanup on unmount)", "The effect never executes", "React throws a runtime syntax error"]',
  1, NULL, 'An empty dependency array tells React to run the effect only once on mount.', 7
),
(
  'skill', 'React',
  'Why should list items rendered with Array.map() in React have stable unique key props rather than array indices when items can be added or removed?',
  '["Keys are required by CSS Flexbox", "Stable keys help React accurately reconcile DOM updates and preserve item state", "Keys encrypt component props automatically", "Array indices cannot be integers in JSX"]',
  1, NULL, 'Stable keys let React identify which items changed, moved, or were removed during reconciliation.', 8
),
(
  'skill', 'Web APIs',
  'Which HTTP status code is most appropriate when an authenticated student lacks admin privileges to access /api/admin/students?',
  '["200 OK", "401 Unauthorized", "403 Forbidden", "502 Bad Gateway"]',
  2, NULL, '401 indicates missing/invalid authentication; 403 indicates authenticated but forbidden due to insufficient role.', 9
),
(
  'skill', 'Web APIs',
  'Why are JWT access tokens typically transmitted in the Authorization: Bearer <token> header for stateless REST APIs?',
  '["It allows the server to cryptographically verify user identity and role without storing server-side sessions", "It automatically compresses JSON payloads by 90%", "It bypasses HTTPS encryption requirements", "It stores MySQL tables inside the browser"]',
  0, NULL, 'Signed JWTs allow stateless verification of identity claims across distributed services.', 10
);

-- MODULE 5: INTEREST ASSESSMENT (8 Questions: Domain & RIASEC Profiling)
INSERT INTO assessment_questions (
  category, sub_topic, question_text, options, correct_option, option_traits, explanation, display_order
) VALUES
(
  'interest', 'RIASEC & Domain',
  'When starting a semester-long capstone project, which role excites you the most?',
  '["Training ML models and experimenting with algorithms on real datasets", "Building an interactive full-stack web or mobile product users love", "Designing cloud automation, security defenses, and resilient servers", "Researching user pain points, sketching wireframes, and shaping product strategy"]',
  NULL,
  '["Investigative|AI & Machine Learning", "Realistic|Full-Stack Web", "Conventional|Cloud & Cybersecurity", "Artistic|UI/UX & Product"]',
  'Maps primary project motivation to RIASEC personality and tech domain.', 1
),
(
  'interest', 'RIASEC & Domain',
  'Which type of technical challenge gives you the highest sense of accomplishment?',
  '["Improving a prediction model accuracy from 78% to 93% via feature engineering", "Shipping a crisp responsive UI connected to a clean REST API", "Hardening a Linux server and automating zero-downtime Docker deployments", "Turning messy business numbers into an executive strategy story"]',
  NULL,
  '["Investigative|Data Science", "Artistic|Product Engineering", "Realistic|DevOps & Systems", "Enterprising|Business Analytics"]',
  'Identifies intrinsic problem-solving satisfaction.', 2
),
(
  'interest', 'RIASEC & Domain',
  'During a 24-hour college hackathon, what task do you naturally volunteer for first?',
  '["Data cleaning, statistical modeling, and building the AI engine", "Coding the React frontend, animations, and backend Express routes", "Setting up database schemas, ETL pipelines, and cloud hosting", "Pitching the product vision, user flows, and UX prototype to judges"]',
  NULL,
  '["Investigative|AI & Machine Learning", "Realistic|Full-Stack Web", "Conventional|Data Engineering", "Enterprising|Product Management"]',
  'Measures spontaneous team role alignment.', 3
),
(
  'interest', 'RIASEC & Domain',
  'Which college elective course would you enroll in even if it had extra lab hours?',
  '["Deep Learning, NLP & Recommender Systems", "Modern Web Frameworks & Mobile App Architecture", "Ethical Hacking, Cryptography & Network Defense", "Human-Computer Interaction & Product Design"]',
  NULL,
  '["Investigative|AI & Machine Learning", "Realistic|Web & Mobile Development", "Investigative|Cybersecurity", "Artistic|UI/UX Design"]',
  'Evaluates academic domain curiosity.', 4
),
(
  'interest', 'RIASEC & Domain',
  'How do you prefer spending 70% of your daily engineering workday?',
  '["Exploring patterns in notebooks, papers, and quantitative metrics", "Writing modular application code and reviewing pull requests", "Optimizing distributed architecture, reliability, and latency", "Collaborating with designers, customers, and cross-functional leaders"]',
  NULL,
  '["Investigative|Data Science", "Realistic|Software Engineering", "Conventional|Backend & Cloud", "Social|Product Management"]',
  'Captures daily work environment preference.', 5
),
(
  'interest', 'RIASEC & Domain',
  'Which tech blog or YouTube channel would you binge-watch on a weekend?',
  '["AI papers explained & Kaggle Grandmaster walkthroughs", "Building sleek full-stack apps & modern JavaScript architecture", "Live cyber threat investigations & Kubernetes system breakdowns", "Design systems critiques & startup product growth teardowns"]',
  NULL,
  '["Investigative|AI & Machine Learning", "Artistic|Full-Stack Web", "Realistic|Cybersecurity & Cloud", "Enterprising|Product & Design"]',
  'Reflects self-directed learning curiosity.', 6
),
(
  'interest', 'RIASEC & Domain',
  'If you could lead a student technical club on campus, which would you choose?',
  '["AI, Machine Learning & Data Science Society", "Open-Source Web & App Developers Club", "Cloud Native, DevOps & Cybersecurity Guild", "UI/UX Design & Startup Entrepreneurship Cell"]',
  NULL,
  '["Investigative|AI & Data Science", "Realistic|Full-Stack Web", "Conventional|Cloud & Security", "Social|Design & Startups"]',
  'Identifies leadership and community affinity.', 7
),
(
  'interest', 'RIASEC & Domain',
  'Five years after graduation, which title sounds most rewarding to you?',
  '["Senior Machine Learning / Data Scientist", "Staff Full-Stack or Backend Software Architect", "Principal Cloud Security / Site Reliability Engineer", "Lead Product Designer or Group Product Manager"]',
  NULL,
  '["Investigative|AI & Machine Learning", "Realistic|Software Engineering", "Conventional|Cloud & Cybersecurity", "Enterprising|Product & UX"]',
  'Aligns long-term career aspiration with RIASEC clusters.', 8
);

-- ----------------------------------------------------------------------------
-- 5. Seed Sample Assessment Attempts
-- ----------------------------------------------------------------------------
INSERT INTO assessment_attempts (
  user_id, category, score, total_questions, correct_answers, strength_tags, section_scores, taken_at
) VALUES
(
  1, 'aptitude', 90.00, 10, 9,
  '["Quantitative Reasoning", "Logical Thinking", "Verbal Precision"]',
  '{"Quantitative": 100, "Logical": 100, "Verbal": 67}',
  DATE_SUB(NOW(), INTERVAL 5 DAY)
),
(
  1, 'skill', 80.00, 10, 8,
  '["ML", "DSA", "SQL", "React"]',
  '{"DSA": 100, "SQL": 100, "ML": 100, "React": 50, "Web APIs": 50}',
  DATE_SUB(NOW(), INTERVAL 3 DAY)
),
(
  1, 'interest', 92.00, 8, 8,
  '["Investigative", "AI & Machine Learning", "Data Science", "Full-Stack Web"]',
  '{"Investigative": 90, "Realistic": 65, "Artistic": 40, "Conventional": 55, "Enterprising": 35, "Social": 30}',
  DATE_SUB(NOW(), INTERVAL 2 DAY)
),
(
  2, 'aptitude', 80.00, 10, 8,
  '["Logical Thinking", "Verbal Precision"]',
  '{"Quantitative": 75, "Logical": 100, "Verbal": 67}',
  DATE_SUB(NOW(), INTERVAL 4 DAY)
),
(
  2, 'skill', 90.00, 10, 9,
  '["React", "Web APIs", "SQL", "DSA"]',
  '{"DSA": 100, "SQL": 100, "ML": 50, "React": 100, "Web APIs": 100}',
  DATE_SUB(NOW(), INTERVAL 2 DAY)
),
(
  3, 'aptitude', 85.00, 10, 9,
  '["Quantitative Reasoning", "Logical Thinking"]',
  '{"Quantitative": 100, "Logical": 67, "Verbal": 100}',
  DATE_SUB(NOW(), INTERVAL 3 DAY)
),
(
  3, 'interest', 94.00, 8, 8,
  '["Investigative", "Data Science", "Business Analytics", "Conventional"]',
  '{"Investigative": 88, "Conventional": 76, "Enterprising": 62, "Realistic": 45, "Artistic": 30, "Social": 35}',
  DATE_SUB(NOW(), INTERVAL 1 DAY)
),
(
  4, 'skill', 80.00, 10, 8,
  '["Web APIs", "SQL", "DSA"]',
  '{"DSA": 100, "SQL": 100, "ML": 50, "React": 50, "Web APIs": 100}',
  DATE_SUB(NOW(), INTERVAL 2 DAY)
),
(
  5, 'aptitude', 80.00, 10, 8,
  '["Logical Thinking", "Quantitative Reasoning"]',
  '{"Quantitative": 75, "Logical": 100, "Verbal": 67}',
  DATE_SUB(NOW(), INTERVAL 1 DAY)
);

-- ----------------------------------------------------------------------------
-- 6. Seed Initial Recommendations Cache
-- ----------------------------------------------------------------------------
INSERT INTO recommendations (
  user_id, career_id, match_score, skill_fit, interest_fit, aptitude_fit, academic_fit, tfidf_similarity,
  matched_skills, missing_skills, rationale
) VALUES
(
  1, 1, 89.40, 84.50, 94.00, 88.00, 96.00, 79.20,
  '["Python", "Machine Learning", "Scikit-learn", "SQL", "Data Structures & Algorithms"]',
  '["Deep Learning", "TensorFlow", "Statistics", "Docker"]',
  'Strong alignment across your Python/ML core skills, Investigative interest profile, 8.85 CGPA, and 90% aptitude performance.'
),
(
  1, 3, 83.20, 76.00, 88.50, 87.00, 95.00, 71.40,
  '["Python", "Machine Learning", "SQL", "Scikit-learn"]',
  '["Statistics", "Pandas", "Data Visualization", "Power BI"]',
  'Your analytical foundation and strong SQL/ML assessment scores position you well for Data Science roles.'
),
(
  1, 2, 78.60, 74.00, 79.00, 84.00, 92.00, 68.50,
  '["React", "Node.js", "SQL", "Git"]',
  '["JavaScript", "Express.js", "HTML & CSS", "REST APIs", "TypeScript"]',
  'Practical React and Node.js skills combined with product building interest make Full-Stack Engineering a strong secondary path.'
),
(
  2, 2, 91.20, 92.00, 91.00, 86.00, 93.00, 85.00,
  '["JavaScript", "React", "Node.js", "Express.js", "SQL", "HTML & CSS", "REST APIs", "Git"]',
  '["TypeScript"]',
  'Near-complete full-stack skill coverage and 90% technical assessment score make Full-Stack Web Developer your top match.'
),
(
  3, 3, 90.50, 91.00, 93.00, 85.00, 94.00, 84.20,
  '["Python", "Statistics", "Machine Learning", "SQL", "Pandas", "Data Visualization", "Power BI"]',
  '["Scikit-learn"]',
  'Exceptional fit across analytics tools, Power BI storytelling, and Investigative-Conventional interest alignment.'
),
(
  4, 4, 86.80, 82.00, 92.00, 82.00, 97.00, 78.40,
  '["Linux", "Docker", "AWS", "CI/CD", "Python", "Git", "Networking"]',
  '["Kubernetes", "Terraform"]',
  'Strong Linux, Docker, and AWS cloud stack with 9.10 CGPA align directly with Cloud & DevOps Engineering.'
),
(
  5, 5, 84.10, 78.00, 91.00, 80.00, 88.00, 74.00,
  '["Networking", "Linux", "Cybersecurity", "Python", "Web Security"]',
  '["Ethical Hacking", "SIEM", "Cryptography"]',
  'Hands-on security interest and Linux/Networking foundation strongly match Cybersecurity Analyst pathways.'
);

-- ----------------------------------------------------------------------------
-- 7. Seed Learning Resources Catalog (Module 8 & Module 11 - 30 Resources)
-- ----------------------------------------------------------------------------
INSERT INTO learning_resources (
  title, resource_type, provider, difficulty, duration, target_skill, related_career_slug, url, description, created_by
) VALUES
('Machine Learning Specialization by Andrew Ng', 'Course', 'Coursera (DeepLearning.AI)', 'Intermediate', '10 Weeks', 'Machine Learning', 'ai-ml-engineer', 'https://www.coursera.org/specializations/machine-learning-introduction', 'Comprehensive hands-on foundation in supervised learning, neural networks, and recommender systems.', 6),
('Deep Learning Specialization', 'Course', 'DeepLearning.AI', 'Advanced', '12 Weeks', 'Deep Learning', 'ai-ml-engineer', 'https://www.coursera.org/specializations/deep-learning', 'Master CNNs, RNNs, Transformers, and hyperparameter tuning using Python and TensorFlow.', 6),
('TensorFlow Developer Certificate Prep', 'Certification', 'Google / TensorFlow', 'Intermediate', '8 Weeks', 'TensorFlow', 'ai-ml-engineer', 'https://www.tensorflow.org/certificate', 'Industry-recognized credential validating practical neural network engineering with TensorFlow.', 6),
('End-to-End Student Career Recommender ML Pipeline', 'Project', 'Kaggle / Scikit-learn Guide', 'Intermediate', '3 Weeks', 'Scikit-learn', 'ai-ml-engineer', 'https://scikit-learn.org/stable/tutorial/text_analytics/working_with_text_data.html', 'Build and deploy a TF-IDF and cosine similarity recommender API with Flask and evaluation metrics.', 6),
('Full-Stack React & TypeScript Engineering', 'Course', 'Full Stack Open (Univ. of Helsinki)', 'Intermediate', '10 Weeks', 'TypeScript', 'full-stack-developer', 'https://fullstackopen.com/en/', 'Modern production web engineering covering React, TypeScript, Node.js, REST APIs, and testing.', 6),
('React Official Interactive Learn Guide', 'Course', 'React.dev', 'Beginner', '3 Weeks', 'React', 'full-stack-developer', 'https://react.dev/learn', 'Official deep dive into hooks, state architecture, effects, and reusable UI composition.', 6),
('Node.js & Express REST API Architecture', 'Course', 'freeCodeCamp', 'Intermediate', '6 Weeks', 'Node.js', 'full-stack-developer', 'https://www.freecodecamp.org/learn/back-end-development-and-apis/', 'Build secure JWT-authenticated APIs with Express middleware, validation, and database pooling.', 6),
('Build a Real-Time SaaS Dashboard App', 'Project', 'Frontend Mentor Pro', 'Intermediate', '2 Weeks', 'REST APIs', 'full-stack-developer', 'https://www.frontendmentor.io/challenges', 'Design and implement a full-stack analytics workspace with charts, auth, and responsive layouts.', 6),
('SQL Mastery & Query Optimization Practice', 'Practice', 'LeetCode SQL 50', 'Beginner', '3 Weeks', 'SQL', 'data-scientist', 'https://leetcode.com/studyplan/top-sql-50/', 'Solve 50 curated relational database problems covering joins, window functions, and aggregations.', 6),
('Applied Statistics & Probability for Data Science', 'Course', 'Khan Academy / MIT OCW', 'Beginner', '5 Weeks', 'Statistics', 'data-scientist', 'https://www.khanacademy.org/math/statistics-probability', 'Build rigorous intuition for hypothesis testing, Bayes theorem, distributions, and regression.', 6),
('Microsoft Power BI Data Analyst (PL-300)', 'Certification', 'Microsoft Learn', 'Intermediate', '6 Weeks', 'Power BI', 'data-scientist', 'https://learn.microsoft.com/en-us/credentials/certifications/data-analyst-associate/', 'Official certification track for data modeling, DAX analytics, and executive dashboards.', 6),
('Exploratory Data Analysis & Storytelling Portfolio', 'Project', 'Kaggle Learn', 'Beginner', '2 Weeks', 'Pandas', 'data-scientist', 'https://www.kaggle.com/learn/pandas', 'Analyze real-world datasets using Pandas and visualize trends for a public portfolio notebook.', 6),
('Docker & Containerization Hands-On Bootcamp', 'Course', 'Docker Official Docs', 'Beginner', '3 Weeks', 'Docker', 'cloud-devops-engineer', 'https://docs.docker.com/get-started/', 'Containerize multi-service Node, Python, and MySQL applications with Docker Compose.', 6),
('Kubernetes Fundamentals & Cluster Labs', 'Course', 'Linux Foundation / Kubernetes.io', 'Advanced', '6 Weeks', 'Kubernetes', 'cloud-devops-engineer', 'https://kubernetes.io/docs/tutorials/', 'Hands-on orchestration labs for pods, deployments, services, autoscaling, and Helm charts.', 6),
('AWS Certified Solutions Architect Associate', 'Certification', 'AWS Skill Builder', 'Intermediate', '8 Weeks', 'AWS', 'cloud-devops-engineer', 'https://aws.amazon.com/certification/certified-solutions-architect-associate/', 'Validate cloud architecture mastery across VPC, EC2, S3, RDS, IAM, and serverless workloads.', 6),
('Infrastructure as Code with Terraform', 'Project', 'HashiCorp Learn', 'Intermediate', '3 Weeks', 'Terraform', 'cloud-devops-engineer', 'https://developer.hashicorp.com/terraform/tutorials', 'Provision reproducible multi-tier cloud infrastructure and CI/CD pipelines using Terraform.', 6),
('CompTIA Security+ (SY0-701) Certification Track', 'Certification', 'CompTIA / Professor Messer', 'Intermediate', '8 Weeks', 'Cybersecurity', 'cybersecurity-analyst', 'https://www.professormesser.com/security-plus/sy0-701/sy0-701-video/sy0-701-training-course/', 'Core security principles covering threats, cryptography, network defense, and incident response.', 6),
('Ethical Hacking & Penetration Testing Labs', 'Practice', 'TryHackMe', 'Beginner', '6 Weeks', 'Ethical Hacking', 'cybersecurity-analyst', 'https://tryhackme.com/paths', 'Guided virtual labs covering OWASP Top 10, Linux privilege escalation, and network reconnaissance.', 6),
('SIEM Threat Hunting & Log Analysis Lab', 'Project', 'LetsDefend', 'Intermediate', '4 Weeks', 'SIEM', 'cybersecurity-analyst', 'https://letsdefend.io/', 'Investigate simulated SOC security alerts, triage phishing/malware logs, and write incident reports.', 6),
('Striver A2Z DSA & Blind 75 Coding Sheet', 'Practice', 'NeetCode / TakeUForward', 'Intermediate', '10 Weeks', 'Data Structures & Algorithms', 'backend-systems-engineer', 'https://neetcode.io/practice', 'Structured problem-solving roadmap across arrays, trees, graphs, dynamic programming, and heaps.', 6),
('System Design Primer for Scalable Backends', 'Course', 'GitHub System Design Primer', 'Advanced', '6 Weeks', 'System Design', 'backend-systems-engineer', 'https://github.com/donnemartin/system-design-primer', 'Learn load balancing, database sharding, Redis caching, queues, and distributed consensus.', 6),
('High-Performance Caching with Redis & Node.js', 'Project', 'Redis University', 'Intermediate', '2 Weeks', 'Redis', 'backend-systems-engineer', 'https://redis.io/learn/', 'Build a rate-limited, Redis-cached microservice with pub/sub notifications and benchmarks.', 6),
('Apache Spark & PySpark Data Engineering', 'Course', 'Databricks Academy', 'Intermediate', '6 Weeks', 'Apache Spark', 'data-engineer', 'https://spark.apache.org/docs/latest/api/python/', 'Process large-scale batch and streaming datasets using PySpark DataFrames and Spark SQL.', 6),
('Modern ELT Data Pipeline Project', 'Project', 'DataTalks.Club Zoomcamp', 'Intermediate', '4 Weeks', 'ETL Pipelines', 'data-engineer', 'https://github.com/DataTalksClub/data-engineering-zoomcamp', 'Build an automated ingestion, transformation, and warehouse pipeline with orchestration.', 6),
('Google UX Design Professional Certificate', 'Certification', 'Coursera (Google)', 'Beginner', '10 Weeks', 'UI/UX Design', 'ui-ux-product-designer', 'https://www.coursera.org/professional-certificates/google-ux-design', 'End-to-end UX research, wireframing, accessibility testing, and portfolio case study creation.', 6),
('Figma Component Libraries & Auto-Layout Mastery', 'Course', 'Figma Learn', 'Beginner', '3 Weeks', 'Figma', 'ui-ux-product-designer', 'https://help.figma.com/hc/en-us/categories/360002051613', 'Create scalable design tokens, interactive prototypes, and responsive UI kits in Figma.', 6),
('Flutter Cross-Platform Mobile Development', 'Course', 'Flutter Official Codelabs', 'Intermediate', '6 Weeks', 'Flutter', 'mobile-app-developer', 'https://docs.flutter.dev/codelabs', 'Build production Android and iOS apps using Dart, state management, REST APIs, and Firebase.', 6),
('Product Strategy & Metrics Case Interview Prep', 'Practice', 'Exponent / Product School', 'Intermediate', '4 Weeks', 'Product Strategy', 'product-manager-tech', 'https://www.tryexponent.com/courses/pm', 'Practice product sense, north-star metrics, A/B experimentation, and PRD writing frameworks.', 6),
('Linux Administration & Shell Scripting Drills', 'Practice', 'Linux Journey', 'Beginner', '3 Weeks', 'Linux', 'cloud-devops-engineer', 'https://linuxjourney.com/', 'Interactive command-line drills covering permissions, systemd, networking, and bash automation.', 6),
('Git & GitHub Collaborative Workflow Practice', 'Practice', 'Learn Git Branching', 'Beginner', '1 Week', 'Git', 'full-stack-developer', 'https://learngitbranching.js.org/', 'Visual interactive challenges for branching, rebasing, pull requests, and conflict resolution.', 6);

-- ----------------------------------------------------------------------------
-- 8. Seed 5-Step Career Roadmap Milestones (Modules 9 & 10 - 50 Milestones)
-- ----------------------------------------------------------------------------
INSERT INTO roadmap_milestones (
  id, career_id, step_number, title, description, estimated_duration, key_deliverable, focus_skills
) VALUES
-- Career 1: AI / Machine Learning Engineer
(1, 1, 1, 'Python, Linear Algebra & Applied Statistics Mastery', 'Strengthen Python scientific computing with NumPy, Pandas, probability distributions, and gradient calculus.', 'Weeks 1–3', '3 clean EDA & Statistical Analysis notebooks on GitHub', '["Python", "Statistics", "Pandas"]'),
(2, 1, 2, 'Classical Machine Learning & Feature Engineering', 'Implement regression, tree ensembles, SVMs, cross-validation, and NLP TF-IDF pipelines using Scikit-learn.', 'Weeks 4–7', 'Deployed ML prediction API with evaluation report', '["Machine Learning", "Scikit-learn", "SQL"]'),
(3, 1, 3, 'Deep Learning & Neural Architectures', 'Train CNNs, sequence models, and Transformer fine-tuning pipelines in TensorFlow or PyTorch.', 'Weeks 8–12', 'Fine-tuned deep learning capstone model with accuracy benchmarks', '["Deep Learning", "TensorFlow"]'),
(4, 1, 4, 'MLOps, Containerization & Production Serving', 'Package trained models into Flask/FastAPI microservices, containerize with Docker, and track model drift.', 'Weeks 13–15', 'Dockerized ML microservice with automated tests & monitoring', '["Docker", "REST APIs"]'),
(5, 1, 5, 'DSA, ML System Design & Interview Readiness', 'Practice coding interviews, ML system design case studies (recommenders, search ranking), and resume polish.', 'Weeks 16–18', 'Complete portfolio site + 100 solved DSA & ML case mocks', '["Data Structures & Algorithms", "System Design"]'),

-- Career 2: Full-Stack Web Developer
(6, 2, 1, 'Modern JavaScript, TypeScript & Responsive UI Foundations', 'Master ES6+, async patterns, Tailwind CSS, accessibility, and strict TypeScript typing.', 'Weeks 1–3', 'Responsive multi-page portfolio & component library', '["JavaScript", "HTML & CSS", "TypeScript"]'),
(7, 2, 2, 'React Architecture, Routing & State Management', 'Build modular SPA views using Hooks, Context API, React Router, forms, and API error boundaries.', 'Weeks 4–6', 'Interactive analytics SPA connected to live APIs', '["React", "Git"]'),
(8, 2, 3, 'Backend Engineering with Node.js, Express & SQL', 'Design normalized MySQL schemas, JWT authentication, bcrypt hashing, and secure REST controllers.', 'Weeks 7–10', 'Production-ready REST API with Swagger/Postman test suite', '["Node.js", "Express.js", "SQL", "REST APIs"]'),
(9, 2, 4, 'Full-Stack Capstone Integration & Cloud Deployment', 'Connect React frontend with Node API, add CI/CD pipelines, environment security, and performance optimization.', 'Weeks 11–14', 'Live deployed full-stack SaaS application with custom README', '["Docker", "CI/CD"]'),
(10, 2, 5, 'Machine Coding, DSA & System Interviews', 'Prepare frontend machine-coding rounds, backend API design scenarios, and core DSA patterns.', 'Weeks 15–16', '5 mock technical interviews + polished GitHub showcase', '["Data Structures & Algorithms", "System Design"]'),

-- Career 3: Data Scientist
(11, 3, 1, 'SQL Analytics & Statistical Thinking', 'Master window functions, CTEs, A/B hypothesis testing, confidence intervals, and Bayesian reasoning.', 'Weeks 1–3', 'Solved 50 SQL analytics problems + A/B test case study', '["SQL", "Statistics"]'),
(12, 3, 2, 'Python Data Wrangling & Exploratory Analysis', 'Clean messy real-world datasets using Pandas/NumPy and uncover actionable correlations.', 'Weeks 4–6', '2 end-to-end Kaggle EDA notebooks with executive summaries', '["Python", "Pandas"]'),
(13, 3, 3, 'Predictive Modeling & Feature Selection', 'Build regression, classification, clustering, and time-series forecasting models with Scikit-learn.', 'Weeks 7–10', 'Churn or Demand Forecasting ML project with SHAP explainability', '["Machine Learning", "Scikit-learn"]'),
(14, 3, 4, 'Executive BI Dashboards & Data Storytelling', 'Translate technical metrics into stakeholder dashboards using Power BI and interactive visualizations.', 'Weeks 11–13', 'Interactive Power BI executive dashboard portfolio', '["Power BI", "Data Visualization"]'),
(15, 3, 5, 'Business Case Studies & Data Science Interviews', 'Practice product metrics cases, SQL live coding, and presenting project business impact clearly.', 'Weeks 14–16', '3 documented business impact case studies + mock rounds', '["Communication", "A/B Testing"]'),

-- Career 4: Cloud & DevOps Engineer
(16, 4, 1, 'Linux Systems, Networking & Shell Automation', 'Master Linux process management, permissions, DNS/TCP/HTTP debugging, and Bash/Python scripting.', 'Weeks 1–3', 'Automated server health & log rotation shell toolkit', '["Linux", "Networking", "Python"]'),
(17, 4, 2, 'Containerization with Docker & Compose', 'Write optimized multi-stage Dockerfiles, isolate networks, and orchestrate multi-container stacks.', 'Weeks 4–6', 'Containerized 3-tier full-stack app with Docker Compose', '["Docker", "Git"]'),
(18, 4, 3, 'Cloud Foundations & AWS Core Services', 'Configure IAM least-privilege policies, VPC subnets, EC2, S3, RDS, and CloudWatch monitoring.', 'Weeks 7–10', 'Highly available VPC web architecture deployed on AWS', '["AWS"]'),
(19, 4, 4, 'CI/CD Pipelines & Infrastructure as Code', 'Automate build/test/deploy workflows via GitHub Actions and provision infrastructure with Terraform.', 'Weeks 11–13', 'Zero-touch Terraform + GitHub Actions deployment pipeline', '["CI/CD", "Terraform"]'),
(20, 4, 5, 'Kubernetes Orchestration & Observability', 'Deploy scalable workloads on Kubernetes with autoscaling, Prometheus metrics, and incident playbooks.', 'Weeks 14–16', 'Kubernetes microservices cluster with live dashboards', '["Kubernetes"]'),

-- Career 5: Cybersecurity Analyst
(21, 5, 1, 'Networking Protocols, Linux & Security Fundamentals', 'Understand TCP/IP packet flow, firewalls, Linux hardening, and CIA triad risk frameworks.', 'Weeks 1–3', 'Wireshark traffic analysis report & Linux hardening script', '["Networking", "Linux"]'),
(22, 5, 2, 'Web Application Security & OWASP Top 10', 'Practice discovering and remediating SQLi, XSS, CSRF, broken access control, and JWT flaws.', 'Weeks 4–6', 'Completed OWASP Juice Shop / TryHackMe Web Security path', '["Web Security", "Cybersecurity"]'),
(23, 5, 3, 'Ethical Hacking & Vulnerability Assessment', 'Run structured reconnaissance, vulnerability scans, and responsible disclosure writeups in lab environments.', 'Weeks 7–10', '3 professional penetration test reports from lab machines', '["Ethical Hacking", "Cryptography"]'),
(24, 5, 4, 'SOC Operations, SIEM & Incident Response', 'Analyze security logs, write detection rules, investigate simulated alerts, and automate triage in Python.', 'Weeks 11–13', 'Home-lab SIEM detection playbook & Python log analyzer', '["SIEM", "Python"]'),
(25, 5, 5, 'Security+ Certification & Blue/Red Team Prep', 'Complete Security+ practice exams, CTF competitions, and behavioral incident-handling interviews.', 'Weeks 14–16', 'CompTIA Security+ readiness score >85% + CTF portfolio', '["Cybersecurity"]'),

-- Career 6: Backend Systems Engineer
(26, 6, 1, 'Core Language Mastery & DSA Problem Solving', 'Master concurrency, memory models, and core data structures in Java or Node.js.', 'Weeks 1–4', '120 curated DSA problems solved across key patterns', '["Java", "Node.js", "Data Structures & Algorithms"]'),
(27, 6, 2, 'Relational Databases, Indexing & Transactions', 'Deep dive into ACID guarantees, B-Tree indexes, query execution plans, and schema normalization.', 'Weeks 5–7', 'Benchmarked high-throughput SQL schema optimization report', '["SQL"]'),
(28, 6, 3, 'Scalable REST APIs, Auth & Caching Layers', 'Build resilient APIs with rate limiting, idempotency keys, JWT security, and Redis caching.', 'Weeks 8–11', 'Rate-limited microservice achieving sub-20ms cached reads', '["REST APIs", "Redis", "Git"]'),
(29, 6, 4, 'Microservices, Queues & Container Deployment', 'Decouple asynchronous jobs with message queues, structured logging, and Docker containers.', 'Weeks 12–14', 'Event-driven order or notification backend deployed with Docker', '["Docker"]'),
(30, 6, 5, 'High-Level System Design Interviews', 'Design URL shorteners, chat apps, and real-time recommendation feeds with clear tradeoff analysis.', 'Weeks 15–16', '8 documented system design architecture blueprints', '["System Design"]'),

-- Career 7: Data Engineer
(31, 7, 1, 'Advanced SQL & Dimensional Data Modeling', 'Master star/snowflake schemas, slowly changing dimensions, partitioning, and analytical SQL.', 'Weeks 1–3', 'Normalized OLTP-to-OLAP warehouse schema design', '["SQL", "Data Warehousing"]'),
(32, 7, 2, 'Python Engineering & Linux Data Automation', 'Write modular Python ingestion scripts with logging, retries, schema validation, and CLI tooling.', 'Weeks 4–6', 'Automated API-to-database ingestion package in Python', '["Python", "Linux"]'),
(33, 7, 3, 'Distributed Processing with Apache Spark', 'Process multi-gigabyte datasets with PySpark transformations, partition tuning, and Parquet formats.', 'Weeks 7–10', 'PySpark batch analytics pipeline with performance benchmarks', '["Apache Spark"]'),
(34, 7, 4, 'Orchestrated Cloud ELT Pipelines', 'Build end-to-end cloud storage, warehouse, and scheduled ETL/ELT pipelines with Docker and AWS.', 'Weeks 11–14', 'Production-style orchestrated ELT project on GitHub', '["ETL Pipelines", "AWS", "Docker"]'),
(35, 7, 5, 'Data Quality, Governance & Pipeline Interviews', 'Add automated data quality tests, lineage documentation, and practice data architecture case interviews.', 'Weeks 15–16', 'Data quality test suite + architecture portfolio walkthrough', '["SQL", "ETL Pipelines"]'),

-- Career 8: UI/UX & Product Designer
(36, 8, 1, 'UX Foundations, Heuristics & User Research', 'Conduct user interviews, affinity mapping, journey maps, and usability heuristic audits.', 'Weeks 1–3', 'Research report with personas and journey maps for a real app', '["User Research", "UI/UX Design"]'),
(37, 8, 2, 'Information Architecture & Wireframing', 'Translate research insights into clean user flows, low-fidelity wireframes, and edge-case states.', 'Weeks 4–6', 'Complete wireframe blueprint for a web & mobile product', '["Wireframing"]'),
(38, 8, 3, 'Figma Mastery & Scalable Design Systems', 'Build responsive auto-layout screens, color/typography tokens, and accessible component libraries.', 'Weeks 7–10', 'Published Figma UI kit with WCAG AA contrast verification', '["Figma", "Design Systems"]'),
(39, 8, 4, 'Interactive Prototyping & Usability Testing', 'Create clickable micro-interaction prototypes, run 5 user tests, and iterate based on findings.', 'Weeks 11–13', 'Tested interactive prototype with before/after iteration metrics', '["Prototyping", "HTML & CSS"]'),
(40, 8, 5, 'Case Study Storytelling & Design Portfolio', 'Publish 3 high-craft end-to-end UX case studies and rehearse portfolio critique walkthroughs.', 'Weeks 14–16', 'Live UX portfolio website with 3 detailed case studies', '["UI/UX Design"]'),

-- Career 9: Mobile App Developer
(41, 9, 1, 'Cross-Platform UI Foundations (Flutter / React Native)', 'Master widget/component trees, responsive layouts, navigation stacks, and clean state architecture.', 'Weeks 1–3', 'Multi-screen mobile UI clone with smooth animations', '["Flutter", "React Native", "JavaScript"]'),
(42, 9, 2, 'REST APIs, Offline Storage & Authentication', 'Integrate backend REST endpoints, local SQLite/cache persistence, and secure JWT/Firebase auth.', 'Weeks 4–7', 'Offline-first student productivity mobile app', '["REST APIs", "Firebase", "SQL"]'),
(43, 9, 3, 'Mobile UX Polish, Push Notifications & Sensors', 'Implement pull-to-refresh, skeleton loaders, deep linking, and native device capabilities.', 'Weeks 8–10', 'Feature-complete capstone mobile app with dark/light themes', '["UI/UX Design", "Git"]'),
(44, 9, 4, 'Testing, Performance Profiling & Release Builds', 'Eliminate frame drops, write widget/integration tests, and generate signed release APK/AAB builds.', 'Weeks 11–13', 'Profiled release build with automated test suite', '["Flutter"]'),
(45, 9, 5, 'Store Publishing & Mobile Interview Prep', 'Publish demo builds, document architecture decisions, and prepare mobile lifecycle interview questions.', 'Weeks 14–16', 'Public app demo video + GitHub release & interview prep', '["React Native", "REST APIs"]'),

-- Career 10: Associate Product Manager (Tech)
(46, 10, 1, 'Product Discovery, User Empathy & PRDs', 'Learn opportunity sizing, customer discovery interviews, and writing clear Product Requirements Docs.', 'Weeks 1–3', '2 polished PRDs with user stories and acceptance criteria', '["Product Strategy", "Communication"]'),
(47, 10, 2, 'SQL & Product Analytics Instrumentation', 'Query user funnels, retention cohorts, activation rates, and define North Star metrics.', 'Weeks 4–6', 'Product funnel & cohort retention dashboard analysis', '["SQL", "Data Visualization"]'),
(48, 10, 3, 'Wireframing, Agile Delivery & Tech Fluency', 'Collaborate with designers via rapid wireframes and run Agile sprint prioritization frameworks (RICE).', 'Weeks 7–10', 'Interactive feature spec + prioritized 3-sprint roadmap', '["Wireframing", "Agile & Scrum"]'),
(49, 10, 4, 'Experimentation, A/B Testing & Growth Loops', 'Design statistically sound A/B experiments, guardrail metrics, and go-to-market launch plans.', 'Weeks 11–13', 'End-to-end A/B test proposal & launch readiness checklist', '["A/B Testing"]'),
(50, 10, 5, 'APM Case Studies & Product Portfolio', 'Build a teardown portfolio of top Indian & global tech products and practice mock PM interviews.', 'Weeks 14–16', '3 product teardown decks + 10 completed PM case mocks', '["Product Strategy", "Communication"]');

-- ----------------------------------------------------------------------------
-- 9. Seed Sample Student Roadmap Progress (Module 10)
-- ----------------------------------------------------------------------------
INSERT INTO student_roadmap_progress (user_id, milestone_id, is_completed, completed_at) VALUES
-- Pratik: 2/5 completed on AI / ML Engineer, 2/5 on Full-Stack Web Developer
(1, 1, TRUE, DATE_SUB(NOW(), INTERVAL 10 DAY)),
(1, 2, TRUE, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(1, 6, TRUE, DATE_SUB(NOW(), INTERVAL 14 DAY)),
(1, 7, TRUE, DATE_SUB(NOW(), INTERVAL 8 DAY)),
-- Harshdip: 3/5 completed on Full-Stack Web Developer
(2, 6, TRUE, DATE_SUB(NOW(), INTERVAL 12 DAY)),
(2, 7, TRUE, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(2, 8, TRUE, DATE_SUB(NOW(), INTERVAL 2 DAY)),
-- Khushal: 2/5 completed on Data Scientist
(3, 11, TRUE, DATE_SUB(NOW(), INTERVAL 9 DAY)),
(3, 12, TRUE, DATE_SUB(NOW(), INTERVAL 3 DAY));
