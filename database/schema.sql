-- ============================================================================
-- AI-Based Personalized Career Recommendation System for College Students
-- Group Members: Pratik Mangesh Rokade, Harshdip Gajanan Mankar, Khushal Paresh Kotti
-- Database Schema (MySQL 8.0+)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS ai_career_system
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ai_career_system;

-- Drop existing tables in reverse dependency order for clean re-imports
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS student_roadmap_progress;
DROP TABLE IF EXISTS roadmap_milestones;
DROP TABLE IF EXISTS learning_resources;
DROP TABLE IF EXISTS recommendations;
DROP TABLE IF EXISTS assessment_attempts;
DROP TABLE IF EXISTS assessment_questions;
DROP TABLE IF EXISTS student_profiles;
DROP TABLE IF EXISTS careers;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. Users Table (Module 1: Student & Admin Management)
-- ----------------------------------------------------------------------------
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  department VARCHAR(120) NOT NULL DEFAULT 'Computer Engineering',
  year_of_study VARCHAR(40) NOT NULL DEFAULT 'Final Year (BE/B.Tech)',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_department (department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Student Career Profiles Table (Module 2: Career Profile)
-- ----------------------------------------------------------------------------
CREATE TABLE student_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  degree VARCHAR(100) NOT NULL DEFAULT 'B.E. / B.Tech',
  branch VARCHAR(120) NOT NULL DEFAULT 'Computer Engineering',
  cgpa DECIMAL(4,2) NOT NULL DEFAULT 0.00,
  technical_skills JSON NOT NULL,
  areas_of_interest JSON NOT NULL,
  soft_skills JSON NOT NULL,
  preferred_subjects JSON NOT NULL,
  achievements TEXT,
  career_goals TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profiles_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Careers Master Catalog (Module 6 & 7: Recommendations & Skill Gaps)
-- ----------------------------------------------------------------------------
CREATE TABLE careers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(150) NOT NULL,
  domain VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  required_skills JSON NOT NULL,
  related_interests JSON NOT NULL,
  riasec_tags JSON NOT NULL,
  avg_salary_inr VARCHAR(80) NOT NULL,
  growth_outlook VARCHAR(120) NOT NULL,
  min_cgpa DECIMAL(4,2) NOT NULL DEFAULT 6.50,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_careers_domain (domain)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Assessment Questions Bank (Modules 3, 4, 5: Aptitude, Skill, Interest)
-- ----------------------------------------------------------------------------
CREATE TABLE assessment_questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category ENUM('aptitude', 'skill', 'interest') NOT NULL,
  sub_topic VARCHAR(80) NOT NULL,
  question_text TEXT NOT NULL,
  options JSON NOT NULL,
  correct_option TINYINT NULL,
  option_traits JSON NULL,
  explanation TEXT NULL,
  display_order INT NOT NULL DEFAULT 1,
  INDEX idx_questions_category (category, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Student Assessment Attempts & History (Modules 3, 4, 5)
-- ----------------------------------------------------------------------------
CREATE TABLE assessment_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category ENUM('aptitude', 'skill', 'interest') NOT NULL,
  score DECIMAL(5,2) NOT NULL,
  total_questions INT NOT NULL,
  correct_answers INT NOT NULL,
  strength_tags JSON NOT NULL,
  section_scores JSON NOT NULL,
  answers JSON NULL,
  taken_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_attempts_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  INDEX idx_attempts_user_cat (user_id, category, taken_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. AI Career Recommendations Cache (Module 6)
-- ----------------------------------------------------------------------------
CREATE TABLE recommendations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  career_id INT NOT NULL,
  match_score DECIMAL(5,2) NOT NULL,
  skill_fit DECIMAL(5,2) NOT NULL,
  interest_fit DECIMAL(5,2) NOT NULL,
  aptitude_fit DECIMAL(5,2) NOT NULL,
  academic_fit DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  tfidf_similarity DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  matched_skills JSON NOT NULL,
  missing_skills JSON NOT NULL,
  rationale TEXT NULL,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_recs_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_recs_career
    FOREIGN KEY (career_id) REFERENCES careers(id)
    ON DELETE CASCADE,
  UNIQUE KEY uq_user_career (user_id, career_id),
  INDEX idx_recs_user_score (user_id, match_score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. Learning Resources Catalog (Module 8 & Module 11 Admin Panel)
-- ----------------------------------------------------------------------------
CREATE TABLE learning_resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  resource_type ENUM('Course', 'Certification', 'Project', 'Practice') NOT NULL,
  provider VARCHAR(120) NOT NULL,
  difficulty ENUM('Beginner', 'Intermediate', 'Advanced') NOT NULL DEFAULT 'Intermediate',
  duration VARCHAR(60) NOT NULL,
  target_skill VARCHAR(100) NOT NULL,
  related_career_slug VARCHAR(100) NULL,
  url VARCHAR(500) NOT NULL,
  description TEXT NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_resources_creator
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE SET NULL,
  INDEX idx_resources_type (resource_type),
  INDEX idx_resources_skill (target_skill)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Career Roadmap Milestones (Module 9: 5-Step Career Roadmap)
-- ----------------------------------------------------------------------------
CREATE TABLE roadmap_milestones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  career_id INT NOT NULL,
  step_number TINYINT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  estimated_duration VARCHAR(60) NOT NULL,
  key_deliverable VARCHAR(255) NOT NULL,
  focus_skills JSON NOT NULL,
  CONSTRAINT fk_milestones_career
    FOREIGN KEY (career_id) REFERENCES careers(id)
    ON DELETE CASCADE,
  UNIQUE KEY uq_career_step (career_id, step_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. Student Roadmap Progress Tracking (Module 10)
-- ----------------------------------------------------------------------------
CREATE TABLE student_roadmap_progress (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  milestone_id INT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMP NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_progress_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_progress_milestone
    FOREIGN KEY (milestone_id) REFERENCES roadmap_milestones(id)
    ON DELETE CASCADE,
  UNIQUE KEY uq_user_milestone (user_id, milestone_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
