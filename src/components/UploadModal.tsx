import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  FileSpreadsheet, 
  CheckCircle, 
  AlertCircle, 
  ArrowRight,
  RefreshCw 
} from 'lucide-react';
import { parseUploadedSpreadsheet } from '../utils/excelHelper';
import { VulnerabilityRecord } from '../data/sampleVulnerabilities';

interface UploadModalProps {
  onClose: () => void;
  onLoadedRecords: (records: VulnerabilityRecord[]) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({ onClose, onLoadedRecords }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<VulnerabilityRecord[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileProcess = async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      const records = await parseUploadedSpreadsheet(file);
      setParsedData(records);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to parse spreadsheet file.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleApply = () => {
    if (parsedData && parsedData.length > 0) {
      onLoadedRecords(parsedData);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-2xl max-w-2xl w-full flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Import Vulnerability Spreadsheet
              </h2>
              <p className="text-xs text-slate-500">
                Upload existing .xlsx, .xls, or .csv sheets with Description and Impact columns
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          
          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              isDragging 
                ? 'border-emerald-500 bg-emerald-50/50 scale-[0.99]' 
                : 'border-slate-300 hover:border-emerald-400 bg-slate-50/50 hover:bg-slate-50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileProcess(e.target.files[0]);
                }
              }}
            />

            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
              <FileSpreadsheet className="w-6 h-6" />
            </div>

            <p className="text-sm font-semibold text-slate-800">
              Click to browse or drag and drop your spreadsheet here
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Supports Microsoft Excel (.xlsx, .xls) and Comma-Separated Values (.csv)
            </p>
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="flex items-center justify-center py-4 text-xs font-semibold text-emerald-700">
              <RefreshCw className="w-4 h-4 mr-2 animate-spin text-emerald-600" />
              Parsing columns and detecting vulnerability records...
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-semibold">Upload Error:</strong>
                <span>{error}</span>
              </div>
            </div>
          )}

          {/* Parsed Preview */}
          {parsedData && (
            <div className="border border-emerald-200 bg-emerald-50/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900 flex items-center">
                  <CheckCircle className="w-4 h-4 mr-1.5 text-emerald-600" />
                  Successfully detected {parsedData.length} vulnerability rows!
                </span>
                <span className="text-[11px] font-mono text-emerald-700">Ready to load</span>
              </div>

              {/* Sample 2 Rows */}
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {parsedData.slice(0, 3).map((r, i) => (
                  <div key={i} className="bg-white border border-slate-200 rounded-lg p-2 text-xs flex items-center justify-between">
                    <div className="truncate mr-2">
                      <span className="font-semibold text-slate-800">{r.title}</span>
                      <p className="text-[11px] text-slate-500 truncate">{r.description}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 whitespace-nowrap">
                      {r.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleApply}
            disabled={!parsedData || parsedData.length === 0}
            className="inline-flex items-center px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Load into Workbench
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
