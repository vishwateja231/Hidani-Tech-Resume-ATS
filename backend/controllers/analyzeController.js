import { pool } from '../db/connection.js';
import { parseResume, parseResumeFromText, parseJobDescription } from '../services/parser.js';
import { analyzeSkills, calculateMatchingScore } from '../services/matcher.js';

export async function analyzeResumeAndJob(req, res) {
  try {
    const { jdText, resumeText } = req.body;
    const resumeFile = req.file;

    if (!resumeFile && (!resumeText || !resumeText.trim())) {
      return res.status(400).json({ error: 'Resume PDF or resume text is required.' });
    }
    if (!jdText || !jdText.trim()) {
      return res.status(400).json({ error: 'Job description text is required.' });
    }
    if (resumeFile && resumeFile.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: 'Invalid file type. Upload a PDF.' });
    }

    let resume;
    if (resumeFile) {
      resume = await parseResume(resumeFile.buffer);
    } else {
      resume = parseResumeFromText(resumeText);
    }

    const jd = parseJobDescription(jdText);
    const jdSkills = [...jd.requiredSkills, ...jd.optionalSkills];

    const skillsAnalysis = analyzeSkills(resume.skills, jdSkills, resume.rawText, jd.rawText);
    const matchingScore = calculateMatchingScore(skillsAnalysis);

    const resumeInsert = await pool.query(
      `INSERT INTO resumes(name, skills, experience) VALUES($1, $2::jsonb, $3) RETURNING id`,
      [resume.name, JSON.stringify(resume.skills), resume.yearOfExperience]
    );

    const jdInsert = await pool.query(
      `INSERT INTO job_descriptions(role, required_skills, optional_skills, salary, experience, summary)
       VALUES($1, $2::jsonb, $3::jsonb, $4, $5, $6) RETURNING id`,
      [jd.role, JSON.stringify(jd.requiredSkills), JSON.stringify(jd.optionalSkills), jd.salary, jd.experience, jd.summary]
    );

    await pool.query(
      `INSERT INTO matches(resume_id, jd_id, score) VALUES($1, $2, $3)`,
      [resumeInsert.rows[0].id, jdInsert.rows[0].id, matchingScore]
    );

    const response = {
      name: resume.name,
      salary: jd.salary,
      yearOfExperience: resume.yearOfExperience,
      resumeSkills: resume.skills,
      matchingJobs: [
        {
          jobId: `JD${String(jdInsert.rows[0].id).padStart(3, '0')}`,
          role: jd.role,
          aboutRole: jd.summary,
          skillsAnalysis,
          matchingScore
        }
      ]
    };

    return res.json(response);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to analyze resume and JD', detail: error.message });
  }
}

export async function getHistory(_req, res) {
  try {
    const query = `
      SELECT m.id, m.score, m.created_at,
             r.name AS resume_name, r.skills AS resume_skills, r.experience AS resume_experience,
             j.role, j.required_skills, j.optional_skills, j.salary, j.summary
      FROM matches m
      JOIN resumes r ON r.id = m.resume_id
      JOIN job_descriptions j ON j.id = m.jd_id
      ORDER BY m.created_at DESC
    `;

    const result = await pool.query(query);
    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to load history', detail: error.message });
  }
}

export async function getHistoryById(req, res) {
  try {
    const { id } = req.params;
    const query = `
      SELECT m.id, m.score, m.created_at,
             r.name AS resume_name, r.skills AS resume_skills, r.experience AS resume_experience,
             j.role, j.required_skills, j.optional_skills, j.salary, j.summary
      FROM matches m
      JOIN resumes r ON r.id = m.resume_id
      JOIN job_descriptions j ON j.id = m.jd_id
      WHERE m.id = $1
    `;
    const result = await pool.query(query, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to load candidate', detail: error.message });
  }
}

export async function deleteMatch(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM matches WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Match not found' });
    }
    return res.json({ message: 'Deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete', detail: error.message });
  }
}
