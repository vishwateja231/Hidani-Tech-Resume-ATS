CREATE TABLE IF NOT EXISTS resumes (
  id SERIAL PRIMARY KEY,
  name TEXT,
  skills JSONB,
  experience FLOAT
);

CREATE TABLE IF NOT EXISTS job_descriptions (
  id SERIAL PRIMARY KEY,
  role TEXT,
  required_skills JSONB,
  optional_skills JSONB,
  salary TEXT,
  experience FLOAT,
  summary TEXT
);

CREATE TABLE IF NOT EXISTS matches (
  id SERIAL PRIMARY KEY,
  resume_id INT REFERENCES resumes(id) ON DELETE CASCADE,
  jd_id INT REFERENCES job_descriptions(id) ON DELETE CASCADE,
  score FLOAT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
