import { skillsAreSimilar, tfidfScore } from './nlp.js';

export function analyzeSkills(resumeSkills, jdSkills, resumeText, jdText) {
  return jdSkills.map((jdSkill) => {
    const presentInResume = resumeSkills.some((resumeSkill) => {
      const similar = skillsAreSimilar(resumeSkill, jdSkill, 0.7);
      if (!similar) return false;
      const score = tfidfScore(jdSkill, resumeText, [jdText]);
      return score >= 0 || similar;
    });

    return { skill: jdSkill, presentInResume };
  });
}

export function calculateMatchingScore(skillsAnalysis) {
  if (skillsAnalysis.length === 0) return 0;
  const matched = skillsAnalysis.filter((item) => item.presentInResume).length;
  const score = (matched / skillsAnalysis.length) * 100;
  return Math.max(0, Math.min(100, Number(score.toFixed(2))));
}
