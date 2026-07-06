-- Create Users table
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- RECRUITER or CANDIDATE
    enabled BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Create Candidate Profiles table
CREATE TABLE candidate_profiles (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    phone VARCHAR(50),
    location VARCHAR(255),
    bio TEXT
);

-- Create Recruiter Profiles table
CREATE TABLE recruiter_profiles (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255),
    designation VARCHAR(255)
);

-- Create Resumes table
CREATE TABLE resumes (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(1024),
    mime_type VARCHAR(255) NOT NULL,
    raw_text TEXT,
    parsed_name VARCHAR(255),
    parsed_email VARCHAR(255),
    parsed_phone VARCHAR(50),
    education_json JSONB,
    experience_json JSONB,
    status VARCHAR(50) DEFAULT 'PROCESSING' NOT NULL, -- PROCESSING, PARSED, FAILED
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Create Skills table
CREATE TABLE skills (
    id UUID PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    category VARCHAR(100)
);

-- Create Resume Skills table (Many-to-Many join table)
CREATE TABLE resume_skills (
    resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    confidence_score DECIMAL(5, 2) DEFAULT 1.0,
    PRIMARY KEY (resume_id, skill_id)
);

-- Create Jobs table
CREATE TABLE jobs (
    id UUID PRIMARY KEY,
    recruiter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    min_experience_years INT DEFAULT 0 NOT NULL,
    location VARCHAR(255),
    status VARCHAR(50) DEFAULT 'OPEN' NOT NULL, -- OPEN, CLOSED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Create Job Skills table (Many-to-Many join table with weights)
CREATE TABLE job_skills (
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    weight DECIMAL(5, 2) DEFAULT 1.0 NOT NULL,
    PRIMARY KEY (job_id, skill_id)
);

-- Create Job Applications table
CREATE TABLE job_applications (
    id UUID PRIMARY KEY,
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    candidate_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'APPLIED' NOT NULL, -- APPLIED, SCREENED, SHORTLISTED, REJECTED
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (job_id, candidate_id)
);

-- Create Match Results table
CREATE TABLE match_results (
    id UUID PRIMARY KEY,
    application_id UUID UNIQUE NOT NULL REFERENCES job_applications(id) ON DELETE CASCADE,
    match_percentage DECIMAL(5, 2) NOT NULL,
    rank_position INT,
    ai_summary TEXT,
    matched_skills JSONB,
    missing_skills JSONB,
    computed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Create AI Insights table
CREATE TABLE ai_insights (
    id UUID PRIMARY KEY,
    resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    missing_skills JSONB,
    missing_keywords JSONB,
    improvement_suggestions TEXT,
    provider_used VARCHAR(50) NOT NULL,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Indexes for performance optimization
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_jobs_recruiter ON jobs(recruiter_id);
CREATE INDEX idx_applications_job ON job_applications(job_id);
CREATE INDEX idx_skills_name_lower ON skills(name);
CREATE INDEX idx_match_score ON match_results(match_percentage DESC);
