import natural from 'natural';
import stringSimilarity from 'string-similarity';
import { SKILL_LIST, SKILL_SYNONYMS } from '../utils/constants.js';

const stemmer = natural.PorterStemmer;

export function cleanText(text = '') {
  return text
    .toLowerCase()
    .replace(/[^\w\s.+#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSkill(rawSkill = '') {
  const skill = cleanText(rawSkill);
  return SKILL_SYNONYMS[skill] || skill;
}

export function extractSkills(text) {
  const cleaned = ` ${cleanText(text)} `;
  const found = new Set();

  [...SKILL_LIST, ...Object.keys(SKILL_SYNONYMS)].forEach((skill) => {
    const normalized = normalizeSkill(skill);
    const pattern = new RegExp(`(^|\\s)${escapeRegExp(cleanText(skill))}(\\s|$)`, 'i');
    if (pattern.test(cleaned)) found.add(toTitleCase(normalized));
  });

  return [...found];
}

export function skillsAreSimilar(skillA, skillB, threshold = 0.7) {
  const a = normalizeSkill(skillA);
  const b = normalizeSkill(skillB);
  if (!a || !b) return false;
  if (stemmer.stem(a) === stemmer.stem(b)) return true;
  return stringSimilarity.compareTwoStrings(a, b) >= threshold;
}

export function tfidfScore(term, document, corpus = []) {
  const tfidf = new natural.TfIdf();
  [...corpus, document].forEach((doc) => tfidf.addDocument(cleanText(doc)));
  return tfidf.tfidf(cleanText(term), corpus.length);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toTitleCase(value) {
  return value
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
