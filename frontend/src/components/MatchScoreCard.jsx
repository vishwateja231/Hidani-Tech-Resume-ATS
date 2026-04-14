export default function MatchScoreBar({ score = 0 }) {
  const clamped = Math.max(0, Math.min(100, score));
  const color = clamped >= 70 ? 'bg-green-500' : clamped >= 40 ? 'bg-amber-500' : 'bg-red-500';
  const badgeColor =
    clamped >= 70 ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'
    : clamped >= 40 ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
    : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Match Score</span>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeColor}`}>
          {clamped}%
        </span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-700 ease-out`} style={{ width: `${clamped}%` }} />
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
        {clamped >= 70 ? 'Strong match for this role' : clamped >= 40 ? 'Moderate match — some gaps' : 'Low match — significant gaps'}
      </p>
    </div>
  );
}
