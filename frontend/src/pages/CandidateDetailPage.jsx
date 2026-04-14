import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import MatchScoreBar from '../components/MatchScoreCard.jsx';
import SkillsSection from '../components/SkillsGrid.jsx';
import JSONViewer from '../components/JSONViewer.jsx';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function CandidateDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/history/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error('Candidate not found');
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center py-20">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 dark:border-gray-600 border-t-indigo-600" />
        <span className="ml-3 text-sm text-gray-500 dark:text-gray-400">Loading candidate details...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6">
        <Link to="/candidates" className="inline-flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Candidates
        </Link>
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-sm text-red-700 dark:text-red-400">{error || 'Candidate not found'}</div>
      </div>
    );
  }

  const score = Number(data.score) || 0;
  const resumeSkills = Array.isArray(data.resume_skills) ? data.resume_skills : [];
  const reqSkills = Array.isArray(data.required_skills) ? data.required_skills : [];
  const optSkills = Array.isArray(data.optional_skills) ? data.optional_skills : [];
  const allJdSkills = [...reqSkills, ...optSkills];
  const resumeSkillsLower = resumeSkills.map((s) => s.toLowerCase());
  const skillsAnalysis = allJdSkills.map((skill) => ({
    skill,
    presentInResume: resumeSkillsLower.includes(skill.toLowerCase()),
  }));

  const scoreBadgeCls =
    score >= 70 ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'
    : score >= 40 ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
    : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';

  return (
    <div className="p-6 max-w-4xl">
      <Link to="/candidates" className="inline-flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Candidates
      </Link>

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{data.resume_name || 'Candidate'}</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{data.role || 'Role not specified'}</p>
            {data.created_at && (
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Analyzed {new Date(data.created_at).toLocaleString()}</p>
            )}
          </div>
          <span className={`inline-flex px-3 py-1 rounded-full text-sm font-bold border ${scoreBadgeCls}`}>{score}% Match</span>
        </div>
      </div>

      {/* Score Bar */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 mb-6">
        <MatchScoreBar score={score} />
      </div>

      {/* Details */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3">Candidate Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">Experience</p>
            <p className="font-medium text-gray-900 dark:text-white">{data.resume_experience ? `${data.resume_experience} years` : 'N/A'}</p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">Salary</p>
            <p className="font-medium text-gray-900 dark:text-white">{data.salary || 'N/A'}</p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">Resume Skills</p>
            <p className="font-medium text-gray-900 dark:text-white">{resumeSkills.length} skills listed</p>
          </div>
        </div>
        {data.summary && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">Role Summary</p>
            <p className="text-sm text-gray-700 dark:text-gray-300">{data.summary}</p>
          </div>
        )}
      </div>

      {/* Skills */}
      {skillsAnalysis.length > 0 && (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 mb-6">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-4">Skills Analysis</h3>
          <SkillsSection skillsAnalysis={skillsAnalysis} />
        </div>
      )}

      {/* JSON */}
      <JSONViewer data={data} />
    </div>
  );
}
