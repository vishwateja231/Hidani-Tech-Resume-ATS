import pdfParse from 'pdf-parse';
import { cleanText, extractSkills } from './nlp.js';
import { OPTIONAL_HINTS } from '../utils/constants.js';

export async function parseResume(buffer) {
  const parsed = await pdfParse(buffer);
  const text = parsed.text || '';
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const name = lines[0] || 'Unknown Candidate';
  const skills = extractSkills(text);
  const yearOfExperience = extractExperience(text);

  return {
    name,
    skills,
    yearOfExperience,
    rawText: text
  };
}

export function parseResumeFromText(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const name = lines[0] || 'Unknown Candidate';
  const skills = extractSkills(text);
  const yearOfExperience = extractExperience(text);

  return {
    name,
    skills,
    yearOfExperience,
    rawText: text
  };
}

export function parseJobDescription(jdText) {
  const cleaned = cleanText(jdText);
  const allSkills = extractSkills(jdText);
  const optionalSkills = extractOptionalSkills(jdText, allSkills);
  const requiredSkills = allSkills.filter((skill) => !optionalSkills.includes(skill));

  return {
    role: extractRole(jdText),
    requiredSkills,
    optionalSkills,
    salary: extractSalary(jdText),
    experience: extractExperience(jdText),
    summary: extractSummary(jdText),
    rawText: cleaned
  };
}

export function extractExperience(text = '') {
  const lower = text.toLowerCase();
  if (/\bfresher\b/.test(lower)) return 0;

  const yearRegex = /(\d+(?:\.\d+)?)\s*\+?\s*years?/gi;
  const years = [];
  let match = yearRegex.exec(lower);
  while (match) {
    years.push(Number(match[1]));
    match = yearRegex.exec(lower);
  }

  if (years.length > 0) return Math.max(...years);

  const rangeRegex = /(19\d{2}|20\d{2})\s*[-–to]{1,3}\s*(present|current|19\d{2}|20\d{2})/gi;
  const currentYear = new Date().getFullYear();
  let total = 0;
  let range = rangeRegex.exec(lower);
  while (range) {
    const start = Number(range[1]);
    const end = /present|current/.test(range[2]) ? currentYear : Number(range[2]);
    if (end >= start) total += end - start;
    range = rangeRegex.exec(lower);
  }

  return total > 0 ? Number(total.toFixed(1)) : 0;
}

function extractSalary(text = '') {
  const salaryRegex = /(₹|\$)?\s?\d+(?:\.\d+)?\s?(?:-|to)?\s?(₹|\$)?\s?\d*(?:\.\d+)?\s?(?:lpa|lakhs?|k|m|per annum|pa)?/i;
  return text.match(salaryRegex)?.[0]?.trim() || 'Not specified';
}

function extractSummary(text = '') {
  const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p.length > 30);
  return paras[0] || text.slice(0, 200).trim();
}

function extractRole(text = '') {
  const roleMatch = text.match(/(?:role|position|job title)\s*[:\-]\s*([^\n]+)/i);
  return roleMatch?.[1]?.trim() || 'General Role';
}

function extractOptionalSkills(text, allSkills) {
  const lower = text.toLowerCase();
  const optionalZone = OPTIONAL_HINTS
    .map((hint) => {
      const idx = lower.indexOf(hint);
      return idx >= 0 ? lower.slice(idx, idx + 350) : '';
    })
    .join(' ');

  return allSkills.filter((skill) => optionalZone.includes(skill.toLowerCase()));
}
