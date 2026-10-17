import React, { useState } from 'react';
import { 
  Sparkles, 
  Code, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  ExternalLink, 
  Search,
  Filter,
  Check,
  Copy,
  AlertTriangle
} from 'lucide-react';
import { VulnerabilityRecord } from '../data/sampleVulnerabilities';

interface SpreadsheetGridProps {
  records: VulnerabilityRecord[];
  onSelectRecord: (record: VulnerabilityRecord) => void;
  onRemediateSingle: (record: VulnerabilityRecord) => void;
  onUpdateRecord: (id: string, updates: Partial<VulnerabilityRecord>) => void;
  onDeleteRecord: (id: string) => void;
  generatingId: string | null;
  activeFilterLabel?: string | null;
  onClearChartFilter?: () => void;
}

export const SpreadsheetGrid: React.FC<SpreadsheetGridProps> = ({
  records,
  onSelectRecord,
  onRemediateSingle,
  onUpdateRecord,
  onDeleteRecord,
  generatingId,
  activeFilterLabel,
  onClearChartFilter,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [copiedCellId, setCopiedCellId] = useState<string | null>(null);

  const filteredRecords = records.filter(r => {
    const matchesSearch = 
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.impact.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.optimizedMitigation && r.optimizedMitigation.toLowerCase().includes(searchTerm.toLowerCase())) ||
      r.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSeverity = severityFilter === 'ALL' || r.severity.toUpperCase() === severityFilter;
    const matchesStatus = statusFilter === 'ALL' || r.status.toUpperCase() === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const handleCopy = (text: string, cellKey: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedCellId(cellKey);
    setTimeout(() => setCopiedCellId(null), 2000);
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return 'bg-red-50 text-red-700 border-red-200/80 font-bold';
      case 'High':
        return 'bg-orange-50 text-orange-700 border-orange-200/80 font-semibold';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200/80 font-medium';
      case 'Low':
        return 'bg-blue-50 text-blue-700 border-blue-200/80 font-normal';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm flex flex-col overflow-hidden">
      
      {/* Top Filter & Summary Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Search */}
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search description, impact, title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 placeholder-slate-400"
            />
          </div>

          {/* Severity Filter */}
          <div className="flex items-center space-x-1 bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-transparent border-none text-slate-700 focus:outline-none cursor-pointer pr-1"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center space-x-1 bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs">
            <span className="text-slate-400 font-medium">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent border-none text-slate-700 focus:outline-none cursor-pointer pr-1 font-medium"
            >
              <option value="ALL">All Rows</option>
              <option value="MITIGATED">Mitigated</option>
              <option value="PENDING">Pending Fix</option>
            </select>
          </div>

          {activeFilterLabel && (
            <div className="flex items-center space-x-1.5 bg-indigo-50 border border-indigo-200 text-indigo-800 px-2.5 py-1 rounded-lg text-xs font-semibold">
              <span>Chart Filter: {activeFilterLabel}</span>
              {onClearChartFilter && (
                <button
                  onClick={onClearChartFilter}
                  className="p-0.5 hover:bg-indigo-200 rounded text-indigo-700 cursor-pointer ml-1"
                  title="Clear chart filter"
                >
                  ✕
                </button>
              )}
            </div>
          )}
        </div>

        {/* Counter Info */}
        <div className="flex items-center space-x-3 text-xs text-slate-500">
          <span>Showing <strong className="text-slate-800">{filteredRecords.length}</strong> of {records.length} vulnerabilities</span>
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-300" />
          <span className="text-emerald-700 font-semibold flex items-center">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
            {records.filter(r => r.status === 'Mitigated').length} Mitigated
          </span>
        </div>
      </div>

      {/* Spreadsheet Table Container */}
      <div className="overflow-x-auto min-h-[420px] max-h-[calc(100vh-270px)]">
        <table className="w-full border-collapse text-left text-xs">
          
          {/* Excel Column Letters Sub-Header */}
          <thead>
            <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-400 font-mono text-[11px] select-none">
              <th className="w-12 px-2 py-1 text-center border-r border-slate-200">#</th>
              <th className="w-28 px-3 py-1 border-r border-slate-200">Col A</th>
              <th className="w-48 px-3 py-1 border-r border-slate-200">Col B</th>
              <th className="w-24 px-3 py-1 border-r border-slate-200 text-center">Col C</th>
              <th className="w-72 px-3 py-1 border-r border-slate-200 bg-amber-50/60 text-amber-900 font-semibold">
                Col D (Input: Description)
              </th>
              <th className="w-72 px-3 py-1 border-r border-slate-200 bg-amber-50/60 text-amber-900 font-semibold">
                Col E (Input: Impact)
              </th>
              <th className="w-32 px-3 py-1 border-r border-slate-200">Col F (Tech Stack)</th>
              <th className="w-80 px-3 py-1 border-r border-slate-200 bg-emerald-50/70 text-emerald-900 font-bold">
                Col G (Output: Optimized Mitigation)
              </th>
              <th className="w-72 px-3 py-1 border-r border-slate-200 bg-teal-50/70 text-teal-900 font-bold">
                Col H (Output: Code Patch)
              </th>
              <th className="w-48 px-3 py-1 border-r border-slate-200">Col I (Verification)</th>
              <th className="w-24 px-3 py-1 border-r border-slate-200 text-center">Col J</th>
              <th className="w-28 px-3 py-1 text-center">Actions</th>
            </tr>

            {/* Formal Column Names */}
            <tr className="bg-slate-50 border-b-2 border-slate-300 text-slate-700 font-semibold">
              <th className="px-2 py-2.5 text-center border-r border-slate-200 text-slate-400">Row</th>
              <th className="px-3 py-2.5 border-r border-slate-200">Vuln ID</th>
              <th className="px-3 py-2.5 border-r border-slate-200">Vulnerability Title</th>
              <th className="px-3 py-2.5 border-r border-slate-200 text-center">Severity</th>
              <th className="px-3 py-2.5 border-r border-slate-200 bg-amber-50/40 text-amber-950">
                Description (Flaw Details)
              </th>
              <th className="px-3 py-2.5 border-r border-slate-200 bg-amber-50/40 text-amber-950">
                Impact (Risk &amp; Exploitability)
              </th>
              <th className="px-3 py-2.5 border-r border-slate-200">Target Tech Stack</th>
              <th className="px-3 py-2.5 border-r border-slate-200 bg-emerald-50/40 text-emerald-950">
                Optimized Mitigation (Developer Fix)
              </th>
              <th className="px-3 py-2.5 border-r border-slate-200 bg-teal-50/40 text-teal-950">
                Codebase Patch Snippet
              </th>
              <th className="px-3 py-2.5 border-r border-slate-200">Verification Test</th>
              <th className="px-3 py-2.5 border-r border-slate-200 text-center">Effort</th>
              <th className="px-3 py-2.5 text-center">Run / Inspect</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-200">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={12} className="text-center py-12 text-slate-400">
                  <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="font-medium text-slate-600">No vulnerabilities match your filter</p>
                  <p className="text-xs text-slate-400 mt-1">Try clearing your search query or severity filter.</p>
                </td>
              </tr>
            ) : (
              filteredRecords.map((record, index) => {
                const isGenerating = generatingId === record.id;
                const rowNumber = index + 2; // Excel row numbering (row 1 is header)

                return (
                  <tr 
                    key={record.id}
                    className="hover:bg-slate-50/90 transition-colors group"
                  >
                    {/* Row Index */}
                    <td className="px-2 py-3 text-center border-r border-slate-200 font-mono text-[11px] text-slate-400 bg-slate-50/50">
                      {rowNumber}
                    </td>

                    {/* ID */}
                    <td className="px-3 py-3 border-r border-slate-200 font-mono text-slate-700 font-medium whitespace-nowrap">
                      {record.id}
                    </td>

                    {/* Title */}
                    <td className="px-3 py-3 border-r border-slate-200 font-medium text-slate-900">
                      <div className="line-clamp-2" title={record.title}>
                        {record.title}
                      </div>
                      {record.cweId && (
                        <span className="inline-block mt-0.5 text-[10px] text-slate-400 font-mono">
                          {record.cweId}
                        </span>
                      )}
                    </td>

                    {/* Severity */}
                    <td className="px-3 py-3 border-r border-slate-200 text-center">
                      <span className={`inline-flex px-2 py-0.5 text-[11px] rounded-full border ${getSeverityBadge(record.severity)}`}>
                        {record.severity}
                      </span>
                    </td>

                    {/* Description (Input) */}
                    <td className="px-3 py-3 border-r border-slate-200 text-slate-700 bg-amber-50/20">
                      <div 
                        className="line-clamp-3 hover:line-clamp-none transition-all cursor-pointer hover:bg-amber-50/60 p-1 rounded"
                        title="Click to view or edit description"
                        onClick={() => onSelectRecord(record)}
                      >
                        {record.description}
                      </div>
                    </td>

                    {/* Impact (Input) */}
                    <td className="px-3 py-3 border-r border-slate-200 text-slate-700 bg-amber-50/20">
                      <div 
                        className="line-clamp-3 hover:line-clamp-none transition-all cursor-pointer hover:bg-amber-50/60 p-1 rounded"
                        title="Click to view or edit impact"
                        onClick={() => onSelectRecord(record)}
                      >
                        {record.impact}
                      </div>
                    </td>

                    {/* Tech Stack */}
                    <td className="px-3 py-3 border-r border-slate-200 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                      {record.techStack || 'Generic'}
                    </td>

                    {/* Optimized Mitigation (Output) */}
                    <td className="px-3 py-3 border-r border-slate-200 bg-emerald-50/20">
                      {isGenerating ? (
                        <div className="flex items-center text-emerald-700 font-medium animate-pulse py-2">
                          <Sparkles className="w-3.5 h-3.5 mr-2 animate-spin text-emerald-600" />
                          Generating optimized mitigation...
                        </div>
                      ) : record.optimizedMitigation ? (
                        <div className="relative group/mit">
                          <div 
                            className="text-slate-800 line-clamp-3 leading-relaxed cursor-pointer hover:text-emerald-900"
                            onClick={() => onSelectRecord(record)}
                            title={record.optimizedMitigation}
                          >
                            {record.optimizedMitigation}
                          </div>
                          <button
                            onClick={(e) => handleCopy(record.optimizedMitigation!, `mit-${record.id}`, e)}
                            className="absolute right-0 top-0 opacity-0 group-hover/mit:opacity-100 p-1 bg-white border border-slate-200 rounded shadow-xs text-slate-500 hover:text-emerald-600 cursor-pointer transition-opacity"
                            title="Copy mitigation"
                          >
                            {copiedCellId === `mit-${record.id}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      ) : (
                        <div className="text-slate-400 italic text-[11px]">
                          Click "Remediate" or run macro to generate
                        </div>
                      )}
                    </td>

                    {/* Patched Code (Output) */}
                    <td className="px-3 py-3 border-r border-slate-200 bg-teal-50/20">
                      {isGenerating ? (
                        <div className="h-10 bg-slate-100 rounded animate-pulse" />
                      ) : record.patchedCode ? (
                        <div className="relative group/patch">
                          <pre 
                            onClick={() => onSelectRecord(record)}
                            className="bg-slate-900 text-emerald-300 p-2 rounded text-[11px] font-mono overflow-x-auto max-h-20 cursor-pointer hover:ring-2 hover:ring-teal-500/50 transition-all"
                            title="Click to open full diff inspector"
                          >
                            {record.patchedCode}
                          </pre>
                          <button
                            onClick={(e) => handleCopy(record.patchedCode!, `patch-${record.id}`, e)}
                            className="absolute right-1 top-1 opacity-0 group-hover/patch:opacity-100 p-1 bg-slate-800 border border-slate-700 rounded shadow-xs text-slate-300 hover:text-white cursor-pointer transition-opacity"
                            title="Copy code patch"
                          >
                            {copiedCellId === `patch-${record.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">—</span>
                      )}
                    </td>

                    {/* Verification Test */}
                    <td className="px-3 py-3 border-r border-slate-200 text-slate-600">
                      {record.verificationTest ? (
                        <div className="line-clamp-2 font-mono text-[11px] text-slate-700 bg-slate-50 p-1 rounded border border-slate-200/60" title={record.verificationTest}>
                          {record.verificationTest}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">—</span>
                      )}
                    </td>

                    {/* Effort */}
                    <td className="px-3 py-3 border-r border-slate-200 text-center whitespace-nowrap">
                      {record.remediationEffort ? (
                        <span className="inline-flex items-center text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                          <Clock className="w-2.5 h-2.5 mr-1 text-slate-400" />
                          {record.remediationEffort}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-3 py-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1.5">
                        <button
                          onClick={() => onRemediateSingle(record)}
                          disabled={isGenerating}
                          className="p-1.5 rounded-md text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 border border-emerald-200/80 transition-colors shadow-2xs cursor-pointer"
                          title="Generate or re-generate mitigation using AI engine"
                        >
                          <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                        </button>
                        <button
                          onClick={() => onSelectRecord(record)}
                          className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors shadow-2xs cursor-pointer"
                          title="View complete developer patch and before/after diff"
                        >
                          <Code className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteRecord(record.id)}
                          className="p-1.5 rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 hover:border-red-200 border border-transparent transition-colors cursor-pointer"
                          title="Delete row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Spreadsheet Bottom Status Bar (like Excel) */}
      <div className="px-4 py-2 border-t border-slate-200 bg-slate-100/90 flex items-center justify-between text-xs text-slate-500 font-mono">
        <div className="flex items-center space-x-4">
          <span className="font-semibold text-slate-700">READY</span>
          <span>Columns A-E: Vulnerability Details</span>
          <span className="text-emerald-700 font-semibold">Columns G-J: Auto-Generated Developer Patches</span>
        </div>
        <div className="flex items-center space-x-2">
          <span>Excel Sheet: "Vulnerabilities"</span>
          <span>•</span>
          <span>100% Zoom</span>
        </div>
      </div>
    </div>
  );
};
