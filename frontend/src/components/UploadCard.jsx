import { useCallback, useRef, useState } from 'react';
import { Upload, FileText, X } from 'lucide-react';

export default function FileUpload({ file, onFileChange, accept = 'application/pdf', label = 'file' }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      const f = e.dataTransfer.files?.[0];
      if (f) onFileChange(f);
    },
    [onFileChange]
  );

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onClick={() => inputRef.current?.click()}
      className={`cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors
        ${dragging
          ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-900/20'
          : file
          ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20'
          : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-gray-800'}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => onFileChange(e.target.files?.[0] || null)}
      />

      {file ? (
        <div className="flex items-center justify-center gap-3">
          <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
          <div className="text-left">
            <p className="text-sm font-medium text-gray-900 dark:text-white">{file.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onFileChange(null); }}
            className="ml-2 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <>
          <Upload className="w-8 h-8 mx-auto text-gray-400 dark:text-gray-500 mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Drag & drop your {label} here, or <span className="text-indigo-600 dark:text-indigo-400 font-medium">browse</span>
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">PDF files supported</p>
        </>
      )}
    </div>
  );
}
