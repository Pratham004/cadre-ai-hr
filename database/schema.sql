-- CADRE Database Schema
-- PostgreSQL / SQLite compatible

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'commander', 'hr', 'medical')),
    full_name TEXT NOT NULL,
    mfa_secret TEXT,
    mfa_enabled INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Personnel master table
CREATE TABLE IF NOT EXISTS personnel (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_id TEXT UNIQUE NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    rank TEXT NOT NULL,
    branch TEXT NOT NULL CHECK(branch IN ('Flying', 'Technical', 'Administration', 'Logistics', 'Medical')),
    unit_id INTEGER,
    posting_location TEXT,
    date_of_birth DATE NOT NULL,
    date_of_joining DATE NOT NULL,
    gender TEXT CHECK(gender IN ('Male', 'Female')),
    marital_status TEXT CHECK(marital_status IN ('Single', 'Married', 'Divorced', 'Widowed')),
    education_level TEXT,
    service_type TEXT CHECK(service_type IN ('Regular', 'Short Service', 'Agniveer')),
    years_of_service REAL,
    retirement_date DATE,
    status TEXT DEFAULT 'Active' CHECK(status IN ('Active', 'On Leave', 'Training', 'Deployed', 'Medical Leave', 'Separated')),
    attrition_risk REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (unit_id) REFERENCES units(id)
);

-- Units table
CREATE TABLE IF NOT EXISTS units (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    unit_name TEXT NOT NULL,
    unit_code TEXT UNIQUE NOT NULL,
    base_location TEXT NOT NULL,
    unit_type TEXT CHECK(unit_type IN ('Fighter Squadron', 'Transport Squadron', 'Helicopter Unit', 'Maintenance Depot', 'Training Establishment', 'Air Defense', 'Radar Unit', 'HQ Element', 'Medical Facility', 'Logistics Hub')),
    authorized_strength INTEGER NOT NULL,
    current_strength INTEGER DEFAULT 0,
    commanding_officer TEXT,
    readiness_score REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Skills table
CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personnel_id INTEGER NOT NULL,
    skill_name TEXT NOT NULL,
    skill_category TEXT NOT NULL CHECK(skill_category IN ('Technical', 'Operational', 'Leadership', 'Administrative', 'Medical', 'Cyber', 'Intelligence')),
    proficiency_level INTEGER CHECK(proficiency_level BETWEEN 1 AND 5),
    certified INTEGER DEFAULT 0,
    certification_date DATE,
    expiry_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (personnel_id) REFERENCES personnel(id)
);

-- Training records
CREATE TABLE IF NOT EXISTS training_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personnel_id INTEGER NOT NULL,
    course_name TEXT NOT NULL,
    course_type TEXT CHECK(course_type IN ('Basic', 'Advanced', 'Specialization', 'Refresher', 'Leadership', 'Foreign Training')),
    institution TEXT,
    start_date DATE,
    end_date DATE,
    grade TEXT,
    score REAL,
    status TEXT CHECK(status IN ('Completed', 'In Progress', 'Scheduled', 'Failed', 'Withdrawn')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (personnel_id) REFERENCES personnel(id)
);

-- Medical records
CREATE TABLE IF NOT EXISTS medical_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personnel_id INTEGER NOT NULL,
    medical_category TEXT CHECK(medical_category IN ('A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'C', 'SHAPE-1', 'SHAPE-2', 'SHAPE-3')),
    fitness_status TEXT CHECK(fitness_status IN ('Fit', 'Temporarily Unfit', 'Permanently Unfit', 'Under Review')),
    last_medical_date DATE,
    next_medical_due DATE,
    wellness_score REAL CHECK(wellness_score BETWEEN 0 AND 10),
    bmi REAL,
    blood_group TEXT,
    chronic_conditions TEXT,
    psychological_fitness TEXT CHECK(psychological_fitness IN ('Fit', 'Under Observation', 'Restricted')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (personnel_id) REFERENCES personnel(id)
);

-- Performance records
CREATE TABLE IF NOT EXISTS performance_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personnel_id INTEGER NOT NULL,
    assessment_year INTEGER NOT NULL,
    acr_rating REAL CHECK(acr_rating BETWEEN 1 AND 9),
    flight_hours REAL DEFAULT 0,
    simulator_hours REAL DEFAULT 0,
    task_completion_rate REAL CHECK(task_completion_rate BETWEEN 0 AND 100),
    leadership_score REAL CHECK(leadership_score BETWEEN 1 AND 10),
    discipline_record TEXT CHECK(discipline_record IN ('Exemplary', 'Good', 'Average', 'Below Average', 'Poor')),
    commendations INTEGER DEFAULT 0,
    awards TEXT,
    remarks TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (personnel_id) REFERENCES personnel(id)
);

-- Posting history
CREATE TABLE IF NOT EXISTS postings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personnel_id INTEGER NOT NULL,
    unit_id INTEGER NOT NULL,
    location TEXT NOT NULL,
    posting_type TEXT CHECK(posting_type IN ('Peace', 'Field', 'High Altitude', 'Forward', 'CI Ops', 'Deputation', 'Foreign')),
    hardship_index REAL CHECK(hardship_index BETWEEN 0 AND 10),
    start_date DATE NOT NULL,
    end_date DATE,
    is_current INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (personnel_id) REFERENCES personnel(id),
    FOREIGN KEY (unit_id) REFERENCES units(id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_personnel_service_id ON personnel(service_id);
CREATE INDEX IF NOT EXISTS idx_personnel_rank ON personnel(rank);
CREATE INDEX IF NOT EXISTS idx_personnel_branch ON personnel(branch);
CREATE INDEX IF NOT EXISTS idx_personnel_unit ON personnel(unit_id);
CREATE INDEX IF NOT EXISTS idx_skills_personnel ON skills(personnel_id);
CREATE INDEX IF NOT EXISTS idx_training_personnel ON training_records(personnel_id);
CREATE INDEX IF NOT EXISTS idx_medical_personnel ON medical_records(personnel_id);
CREATE INDEX IF NOT EXISTS idx_performance_personnel ON performance_records(personnel_id);
CREATE INDEX IF NOT EXISTS idx_postings_personnel ON postings(personnel_id);
