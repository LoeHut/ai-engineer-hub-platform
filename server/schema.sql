CREATE DATABASE IF NOT EXISTS ai_engineer_hub
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ai_engineer_hub;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  google_sub VARCHAR(128) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  handle VARCHAR(100) NOT NULL,
  avatar_url VARCHAR(512) NULL,
  role_title VARCHAR(160) NOT NULL DEFAULT 'ASPIRING PRODUCTION AI ENGINEER',
  bio TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_learning_progress (
  user_id INT PRIMARY KEY,
  persona VARCHAR(40) NOT NULL DEFAULT 'swe-transition',
  diagnostic_completed TINYINT(1) NOT NULL DEFAULT 0,
  diagnostic_scores_json JSON NOT NULL,
  completed_labs_json JSON NOT NULL,
  lab_code_drafts_json JSON NOT NULL,
  llm_credits_remaining INT NOT NULL DEFAULT 480,
  llm_credits_total INT NOT NULL DEFAULT 500,
  weekly_goal_modules INT NOT NULL DEFAULT 4,
  weekly_completed_modules INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS capstone_submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  capstone_id VARCHAR(64) NOT NULL,
  source_type VARCHAR(20) NOT NULL,
  repo_or_ref VARCHAR(512) NOT NULL,
  defense_answer TEXT NOT NULL,
  unit_score INT NOT NULL,
  judge_score INT NOT NULL,
  latency_ms INT NOT NULL,
  verified TINYINT(1) NOT NULL DEFAULT 0,
  feedback TEXT NOT NULL,
  submitted_at VARCHAR(32) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_capstone (user_id, capstone_id),
  CONSTRAINT fk_capstone_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
