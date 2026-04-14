import { CheckCircle2, XCircle } from 'lucide-react';

export default function SkillsSection({ skillsAnalysis = [] }) {
  const matched = skillsAnalysis.filter((s) => s.presentInResume);
  const missing = skillsAnalysis.filter((s) => !s.presentInResume);

  if (!skillsAnalysis.length) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">No skills data available.</p>;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div>
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-green-500" />
          Matched Skills ({matched.length})
        </h4>
        <div className="flex flex-wrap gap-2">
          {matched.map((s) => (
            <span key={s.skill} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800">
              {s.skill}
            </span>
          ))}
          {!matched.length && <p className="text-xs text-gray-400">None found</p>}
        </div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-1.5">
          <XCircle className="w-4 h-4 text-red-500" />
          Missing Skills ({missing.length})
        </h4>
        <div className="flex flex-wrap gap-2">
          {missing.map((s) => (
            <span key={s.skill} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800">
              {s.skill}
            </span>
          ))}
          {!missing.length && <p className="text-xs text-gray-400">None</p>}
        </div>
      </div>
    </div>
  );
}
