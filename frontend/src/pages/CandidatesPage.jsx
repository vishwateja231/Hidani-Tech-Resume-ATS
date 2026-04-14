import { useEffect, useState } from 'react';
import HistoryTable from '../components/HistoryTable.jsx';
import Toast from '../components/Toast.jsx';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function CandidatesPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/history`)
      .then((r) => r.json())
      .then((data) => setHistory(Array.isArray(data) ? data : []))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, []);

  function handleDelete(id) {
    setHistory((prev) => prev.filter((row) => row.id !== id));
    setToast({ message: 'Candidate deleted successfully.', type: 'success' });
  }

  return (
    <div className="p-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Candidates</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">View all previously analyzed candidates and their match scores.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 dark:border-gray-600 border-t-indigo-600" />
          <span className="ml-3 text-sm text-gray-500 dark:text-gray-400">Loading candidates...</span>
        </div>
      ) : (
        <HistoryTable history={history} onDelete={handleDelete} />
      )}
    </div>
  );
}
