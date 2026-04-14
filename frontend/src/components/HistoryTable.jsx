import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronUp, ChevronDown, Eye, Trash2 } from 'lucide-react';
import ConfirmDialog from './ConfirmDialog.jsx';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function HistoryTable({ history = [], onDelete }) {
  const [sortKey, setSortKey] = useState('created_at');
  const [sortAsc, setSortAsc] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  function handleSort(key) {
    if (sortKey === key) setSortAsc((a) => !a);
    else { setSortKey(key); setSortAsc(true); }
  }

  async function handleDelete(id) {
    setConfirmId(null);
    setDeleting(id);
    try {
      const res = await fetch(`${API_BASE}/history/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      if (onDelete) onDelete(id);
    } catch (e) {
      alert(e.message);
    } finally {
      setDeleting(null);
    }
  }

  const sorted = [...history].sort((a, b) => {
    let av = a[sortKey], bv = b[sortKey];
    if (sortKey === 'score') { av = Number(av) || 0; bv = Number(bv) || 0; }
    if (sortKey === 'created_at') { av = new Date(av).getTime(); bv = new Date(bv).getTime(); }
    if (av < bv) return sortAsc ? -1 : 1;
    if (av > bv) return sortAsc ? 1 : -1;
    return 0;
  });

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return null;
    return sortAsc ? <ChevronUp className="w-3 h-3 inline ml-0.5" /> : <ChevronDown className="w-3 h-3 inline ml-0.5" />;
  };

  const columns = [
    { key: 'resume_name', label: 'Candidate' },
    { key: 'role', label: 'Role' },
    { key: 'score', label: 'Score' },
    { key: 'created_at', label: 'Date' },
  ];

  const scoreBadge = (score) => {
    const n = Number(score) || 0;
    const cls = n >= 70
      ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'
      : n >= 40
      ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
      : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';
    return <span className={`inline-flex px-2 py-0.5 rounded text-xs font-semibold border ${cls}`}>{n}%</span>;
  };

  const candidateName = confirmId ? history.find((r) => r.id === confirmId)?.resume_name : '';

  return (
    <>
      <ConfirmDialog
        open={confirmId !== null}
        title="Delete Candidate"
        message={`Are you sure you want to delete "${candidateName}"? This action cannot be undone.`}
        onConfirm={() => handleDelete(confirmId)}
        onCancel={() => setConfirmId(null)}
      />

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} onClick={() => handleSort(col.key)}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-200 select-none">
                    {col.label}<SortIcon col={col.key} />
                  </th>
                ))}
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {sorted.map((row, i) => (
                <tr key={row.id || i} className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">{row.resume_name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{row.role}</td>
                  <td className="px-4 py-3">{scoreBadge(row.score)}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{new Date(row.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link to={`/candidates/${row.id}`} className="inline-flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-medium">
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                      <button onClick={() => setConfirmId(row.id)} disabled={deleting === row.id}
                        className="inline-flex items-center gap-1 text-sm text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium disabled:opacity-50">
                        <Trash2 className="w-3.5 h-3.5" /> {deleting === row.id ? '...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!history.length && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">No candidates analyzed yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
