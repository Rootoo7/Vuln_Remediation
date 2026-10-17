import React from 'react';
import { 
  FileSpreadsheet, 
  Code2, 
  Download, 
  Upload, 
  Sparkles, 
  ShieldCheck, 
  RefreshCw,
  Plus
} from 'lucide-react';

interface HeaderProps {
  onOpenMacroBuilder: () => void;
  onOpenUpload: () => void;
  onOpenAddRow: () => void;
  onExportExcel: () => void;
  onExportCsv: () => void;
  onBatchRemediate: () => void;
  isGeneratingBatch: boolean;
  totalPendingCount: number;
  totalCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMacroBuilder,
  onOpenUpload,
  onOpenAddRow,
  onExportExcel,
  onExportCsv,
  onBatchRemediate,
  isGeneratingBatch,
  totalPendingCount,
  totalCount,
}) => {
  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <FileSpreadsheet className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                  VulnRemediate Excel
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200/60">
                  <ShieldCheck className="w-3 h-3 mr-1 text-emerald-600" />
                  VBA &amp; AI Engine
                </span>
              </div>
              <p className="text-xs text-slate-500 line-clamp-1">
                Reads Impact &amp; Description from sheets to generate optimized codebase mitigations &amp; Excel Macros
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Add Custom Row */}
            <button
              onClick={onOpenAddRow}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
              title="Add a new vulnerability row"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
              Add Row
            </button>

            {/* Upload Sheet */}
            <button
              onClick={onOpenUpload}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
              title="Upload your own Excel (.xlsx) or CSV spreadsheet"
            >
              <Upload className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
              Import Sheet
            </button>

            {/* Macro Builder CTA */}
            <button
              onClick={onOpenMacroBuilder}
              className="inline-flex items-center px-3 py-1.5 text-xs font-bold rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors shadow-2xs cursor-pointer"
              title="Configure and download ready-to-run Excel VBA Macro (.bas)"
            >
              <Code2 className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
              Excel Macro (.bas)
            </button>

            {/* Export Dropdown / Export Excel */}
            <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white shadow-2xs">
              <button
                onClick={onExportExcel}
                className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors border-r border-slate-200 cursor-pointer"
                title="Download enriched .xlsx with code patches and formulas"
              >
                <Download className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                Export .xlsx
              </button>
              <button
                onClick={onExportCsv}
                className="px-2 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50 transition-colors hover:text-slate-800 cursor-pointer"
                title="Export as CSV"
              >
                CSV
              </button>
            </div>

            {/* Batch Remediate All */}
            <button
              onClick={onBatchRemediate}
              disabled={isGeneratingBatch || totalPendingCount === 0}
              className={`inline-flex items-center px-3.5 py-1.5 text-xs font-bold rounded-lg text-white transition-all shadow-sm cursor-pointer ${
                isGeneratingBatch
                  ? 'bg-emerald-400 cursor-not-allowed'
                  : totalPendingCount === 0
                  ? 'bg-slate-300 cursor-not-allowed text-slate-600'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-600/20 active:scale-[0.98]'
              }`}
            >
              {isGeneratingBatch ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  Generating Fixes...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  Remediate All ({totalPendingCount})
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
