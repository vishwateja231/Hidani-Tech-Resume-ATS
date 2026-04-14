import { useState, useCallback } from 'react';
import InputToggle from '../components/InputToggle.jsx';
import FileUpload from '../components/UploadCard.jsx';
import TextAreaInput from '../components/TextAreaInput.jsx';
import MatchScoreBar from '../components/MatchScoreCard.jsx';
import SkillsSection from '../components/SkillsGrid.jsx';
import JSONViewer from '../components/JSONViewer.jsx';
import Toast from '../components/Toast.jsx';
import { Loader2 } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function AnalyzePage() {
  const [resumeMode, setResumeMode] = useState('upload');
  const [jdMode, setJdMode] = useState('paste');
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [jdFile, setJdFile] = useState(null);
  const [jdText, setJdText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const skillsAnalysis = result?.matchingJobs?.[0]?.skillsAnalysis || [];
  const matchScore = result?.matchingJobs?.[0]?.matchingScore || 0;

  const handleSubmit = useCallback(async () => {
    if (resumeMode === 'upload' && !resumeFile) {
      setToast({ message: 'Please upload a resume PDF.', type: 'error' });
      return;
    }
    if (resumeMode === 'paste' && !resumeText.trim()) {
      setToast({ message: 'Please paste your resume text.', type: 'error' });
      return;
    }
    if (jdMode === 'paste' && !jdText.trim()) {
      setToast({ message: 'Please enter a job description.', type: 'error' });
      return;
    }
    if (jdMode === 'upload' && !jdFile) {
      setToast({ message: 'Please upload a job description file.', type: 'error' });
      return;
    }

    const form = new FormData();
    if (resumeMode === 'upload') {
      form.append('resume', resumeFile);
    } else {
      form.append('resumeText', resumeText);
    }
    if (jdMode === 'paste') {
      form.append('jdText', jdText);
    } else {
      form.append('jdFile', jdFile);
    }

    setLoading(true);
    setResult(null);
    try {
      const response = await fetch(`${API_BASE}/analyze`, { method: 'POST', body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Analysis failed');
      setResult(data);
      setToast({ message: 'Analysis completed successfully!', type: 'success' });
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [resumeMode, resumeFile, resumeText, jdMode, jdFile, jdText]);

  return (
    <div className="p-6 max-w-4xl">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">New Candidate Analysis</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Upload or paste a resume and job description to analyze the match.</p>
      </div>

      <div className="space-y-8">
        {/* Resume Input */}
        <section className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Resume</h3>
            <InputToggle
              options={[
                { value: 'upload', label: 'Upload File' },
                { value: 'paste', label: 'Paste Text' },
              ]}
              value={resumeMode}
              onChange={setResumeMode}
            />
          </div>
          {resumeMode === 'upload' ? (
            <FileUpload file={resumeFile} onFileChange={setResumeFile} label="resume" />
          ) : (
            <TextAreaInput
              value={resumeText}
              onChange={setResumeText}
              placeholder="Paste full resume text here..."
              rows={8}
            />
          )}
        </section>

        {/* JD Input */}
        <section className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Job Description</h3>
            <InputToggle
              options={[
                { value: 'paste', label: 'Paste Text' },
                { value: 'upload', label: 'Upload File' },
              ]}
              value={jdMode}
              onChange={setJdMode}
            />
          </div>
          {jdMode === 'paste' ? (
            <TextAreaInput
              value={jdText}
              onChange={setJdText}
              placeholder="Paste the full job description here..."
              rows={8}
            />
          ) : (
            <FileUpload file={jdFile} onFileChange={setJdFile} label="job description" />
          )}
        </section>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            'Analyze Candidate'
          )}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="mt-10 space-y-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Analysis Results</h2>

          {/* Details */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3">Candidate Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">Experience</p>
                <p className="font-medium text-gray-900 dark:text-white">{result.yearOfExperience ? `${result.yearOfExperience} years` : 'N/A'}</p>
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">Salary</p>
                <p className="font-medium text-gray-900 dark:text-white">{result.salary || 'N/A'}</p>
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">Resume Skills</p>
                <p className="font-medium text-gray-900 dark:text-white">{result.resumeSkills?.length || 0} skills listed</p>
              </div>
            </div>
            {result.matchingJobs?.[0]?.aboutRole && (
              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">Role Summary</p>
                <p className="text-sm text-gray-700 dark:text-gray-300">{result.matchingJobs[0].aboutRole}</p>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
            <MatchScoreBar score={matchScore} />
          </div>

          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-4">Skills Analysis</h3>
            <SkillsSection skillsAnalysis={skillsAnalysis} />
          </div>

          <JSONViewer data={result} />
        </div>
      )}
    </div>
  );
}
