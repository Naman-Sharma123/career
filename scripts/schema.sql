-- ============================================================
-- CAREER PLATFORM - PRODUCTION SECURE AUTH SCHEMA
-- Supports PostgreSQL, MySQL, and SQLite (ANSI SQL standard)
-- ============================================================

-- 1. USERS TABLE
-- Stores user identity, credentials, and profile attributes
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    mobile VARCHAR(20) DEFAULT '',
    password_hash VARCHAR(255) NOT NULL,
    saved_job_ids TEXT DEFAULT '[]', -- JSON string of saved job identifiers
    is_active BOOLEAN DEFAULT TRUE,
    role VARCHAR(32) DEFAULT 'candidate', -- 'candidate' | 'recruiter' | 'admin'
    failed_login_attempts INT DEFAULT 0,
    lockout_until TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for high-speed email lookups during login & registration
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 2. REFRESH TOKENS (SESSION MANAGEMENT)
-- Enables secure token rotation and multi-device session revocation
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_revoked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens(user_id);

-- 3. LOGIN & SECURITY AUDIT LOGS
-- Protects against credential stuffing, brute force, and account takeover
CREATE TABLE IF NOT EXISTS login_audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NULL,
    email_attempted VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT NULL,
    status VARCHAR(20) NOT NULL, -- 'SUCCESS', 'INVALID_CREDENTIALS', 'LOCKED', 'SUSPICIOUS'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_email_status ON login_audit_logs(email_attempted, status, created_at);
