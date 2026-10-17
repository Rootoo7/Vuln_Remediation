import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Code2, 
  Download, 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  HelpCircle,
  CheckCircle2,
  FileCode,
  ArrowRight,
  Database,
  Terminal,
  ExternalLink
} from 'lucide-react';
import { Header } from './components/Header';
import { SpreadsheetGrid } from './components/SpreadsheetGrid';
import { MitigationDetailModal } from './components/MitigationDetailModal';
import { MacroBuilderModal } from './components/MacroBuilderModal';
import { UploadModal } from './components/UploadModal';
import { QuickAddModal } from './components/QuickAddModal';
import { 
  SAMPLE_VULNERABILITY_DATASETS, 
  VulnerabilityRecord 
} from './data/sampleVulnerabilities';
import { exportToExcel, exportToCsv, downloadFile } from './utils/excelHelper';
import { generateVbaMacroCode, DEFAULT_MACRO_CONFIG } from './utils/macroGenerator';
import { VulnerabilityMetricsCharts } from './components/VulnerabilityMetricsCharts';
import { BarChart3 } from 'lucide-react';

export default function App() {
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('owasp-top-10');
  const [records, setRecords] = useState<VulnerabilityRecord[]>(
    SAMPLE_VULNERABILITY_DATASETS[0].records
  );
  
  // Modals state
  const [activeModal, setActiveModal] = useState<
    'macroBuilder' | 'upload' | 'quickAdd' | 'detail' | null
  >(null);
  const [selectedRecord, setSelectedRecord] = useState<VulnerabilityRecord | null>(null);

  // Async state
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [isGeneratingBatch, setIsGeneratingBatch] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'info' | 'error'; message: string } | null>(null);

  // Analytics & Matrix Chart filter state
  const [showCharts, setShowCharts] = useState(true);
  const [chartFilter, setChartFilter] = useState<{
    type: string | null;
    value: string | null;
    label: string | null;
  }>({ type: null, value: null, label: null });

  const showNotification = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Switch dataset
  const handleSelectDataset = (datasetId: string) => {
    setSelectedDatasetId(datasetId);
    setChartFilter({ type: null, value: null, label: null });
    const found = SAMPLE_VULNERABILITY_DATASETS.find(d => d.id === datasetId);
    if (found) {
      setRecords([...found.records]);
      showNotification(`Switched to "${found.name}" dataset`);
    }
  };

  // Call backend to remediate single vulnerability
  const remediateSingleRecord = async (record: VulnerabilityRecord, targetTechStack?: string) => {
    setGeneratingId(record.id);
    try {
      const response = await fetch('/api/mitigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: record.title,
          severity: record.severity,
          description: record.description,
          impact: record.impact,
          techStack: targetTechStack || record.techStack,
        }),
      });

      const data = await response.json();
      const mit = data.mitigation || data.fallback;

      if (!mit) {
        throw new Error(data.error || 'Failed to generate mitigation');
      }

      const updated: Partial<VulnerabilityRecord> = {
        mitigationTitle: mit.mitigation_title,
        optimizedMitigation: mit.optimized_mitigation,
        techStack: mit.tech_stack || targetTechStack || record.techStack,
        vulnerableExample: mit.vulnerable_example,
        patchedCode: mit.patched_code,
        verificationTest: mit.verification_test,
        defenseInDepth: mit.defense_in_depth,
        remediationEffort: mit.remediation_effort,
        cweId: mit.cwe_id || record.cweId,
        status: 'Mitigated',
      };

      setRecords(prev => prev.map(r => r.id === record.id ? { ...r, ...updated } : r));
      if (selectedRecord && selectedRecord.id === record.id) {
        setSelectedRecord(prev => prev ? { ...prev, ...updated } : null);
      }

      showNotification(`Optimized codebase fix generated for ${record.title}`);
    } catch (err: any) {
      console.error('Remediation error:', err);
      showNotification(err.message || 'Error communicating with AI engine', 'error');
    } finally {
      setGeneratingId(null);
    }
  };

  // Batch remediate all pending records
  const handleBatchRemediate = async () => {
    const pending = records.filter(r => r.status === 'Pending' || !r.optimizedMitigation);
    if (pending.length === 0) {
      showNotification('All vulnerabilities are already mitigated!', 'info');
      return;
    }

    setIsGeneratingBatch(true);
    setBatchProgress({ current: 0, total: pending.length });

    for (let i = 0; i < pending.length; i++) {
      const item = pending[i];
      setBatchProgress({ current: i + 1, total: pending.length });
      await remediateSingleRecord(item);
    }

    setIsGeneratingBatch(false);
    setBatchProgress(null);
    showNotification(`Batch completed! Successfully generated developer mitigations for ${pending.length} vulnerabilities.`);
  };

  // Update record fields
  const handleUpdateRecord = (id: string, updates: Partial<VulnerabilityRecord>) => {
    setRecords(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  // Delete record
  const handleDeleteRecord = (id: string) => {
    setRecords(prev => prev.filter(r => r.id !== id));
    showNotification('Row removed from spreadsheet');
  };

  // Add custom record
  const handleAddRecord = (record: VulnerabilityRecord, runImmediate: boolean) => {
    setRecords(prev => [record, ...prev]);
    showNotification('New vulnerability row added');
    if (runImmediate) {
      remediateSingleRecord(record);
    }
  };

  // Download VBA code module directly
  const handleQuickDownloadVba = () => {
    const code = generateVbaMacroCode(DEFAULT_MACRO_CONFIG);
    downloadFile(code, 'VulnRemediate_Engine.bas', 'text/plain;charset=utf-8;');
    showNotification('Downloaded VulnRemediate_Engine.bas for Microsoft Excel!');
  };

  const isHighRisk = (r: VulnerabilityRecord) => r.severity === 'Critical' || r.severity === 'High';
  const isLowEffort = (r: VulnerabilityRecord) => {
    const e = (r.remediationEffort || '').toLowerCase();
    return e.includes('low') || e.includes('< 1') || e.includes('1 hr');
  };

  const displayedRecords = records.filter(r => {
    if (!chartFilter.type || !chartFilter.value) return true;
    if (chartFilter.type === 'severity') {
      return r.severity.toLowerCase() === chartFilter.value.toLowerCase();
    }
    if (chartFilter.type === 'status') {
      return r.status.toLowerCase() === chartFilter.value.toLowerCase();
    }
    if (chartFilter.type === 'quadrant') {
      if (chartFilter.value === 'quickWins') return isHighRisk(r) && isLowEffort(r);
      if (chartFilter.value === 'majorProjects') return isHighRisk(r) && !isLowEffort(r);
      if (chartFilter.value === 'lowHangingFruit') return !isHighRisk(r) && isLowEffort(r);
      if (chartFilter.value === 'dePrioritized') return !isHighRisk(r) && !isLowEffort(r);
    }
    if (chartFilter.type === 'category') {
      const text = `${r.title} ${r.cweId || ''}`.toLowerCase();
      const cat = chartFilter.value.toLowerCase();
      if (cat.includes('sql')) return text.includes('sql') || text.includes('injection') || text.includes('cwe-89');
      if (cat.includes('xss')) return text.includes('xss') || text.includes('scripting') || text.includes('cwe-79');
      if (cat.includes('ssrf')) return text.includes('ssrf') || text.includes('webhook') || text.includes('cwe-918');
      if (cat.includes('authz') || cat.includes('idor')) return text.includes('idor') || text.includes('bola') || text.includes('cwe-639');
      if (cat.includes('traversal')) return text.includes('traversal') || text.includes('path') || text.includes('cwe-22');
      if (cat.includes('deserial')) return text.includes('deserial') || text.includes('cwe-502');
      if (cat.includes('secret') || cat.includes('jwt')) return text.includes('secret') || text.includes('jwt') || text.includes('cwe-798');
      if (cat.includes('container') || cat.includes('docker')) return text.includes('container') || text.includes('root') || text.includes('docker');
      return true;
    }
    if (chartFilter.type === 'techStack') {
      return (r.techStack || '').toLowerCase().includes(chartFilter.value.toLowerCase());
    }
    return true;
  });

  const pendingCount = records.filter(r => r.status === 'Pending' || !r.optimizedMitigation).length;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      
      {/* Top Header */}
      <Header
        onOpenMacroBuilder={() => setActiveModal('macroBuilder')}
        onOpenUpload={() => setActiveModal('upload')}
        onOpenAddRow={() => setActiveModal('quickAdd')}
        onExportExcel={() => exportToExcel(records)}
        onExportCsv={() => exportToCsv(records)}
        onBatchRemediate={handleBatchRemediate}
        isGeneratingBatch={isGeneratingBatch}
        totalPendingCount={pendingCount}
        totalCount={records.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
        
        {/* Toast Notification Banner */}
        {notification && (
          <div className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between shadow-sm animate-in slide-in-from-top-2 ${
            notification.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
            notification.type === 'info' ? 'bg-blue-50 border-blue-200 text-blue-800' :
            'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{notification.message}</span>
            </div>
            <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
              ✕
            </button>
          </div>
        )}

        {/* Excel Macro Spotlight Hero Card */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-5 text-white border border-indigo-900/40 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Automated Excel Remediation Macro</span>
              </div>
              
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Read Impact &amp; Description. Output Immediate Codebase Mitigations.
              </h2>
              
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Connect your Excel audit sheets to our developer remediation engine. The macro loops through active sheet rows, reads columns 
                <strong className="text-amber-300"> D (Description)</strong> and <strong className="text-amber-300">E (Impact)</strong>, and generates 
                production-ready codebase patches, unit test commands, and defense-in-depth guidance into columns 
                <strong className="text-emerald-300"> G, H, I, J</strong>.
              </p>
            </div>

            <div className="flex flex-wrap lg:flex-col items-stretch gap-2 shrink-0">
              <button
                onClick={() => setActiveModal('macroBuilder')}
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs shadow-lg shadow-indigo-500/25 transition-all cursor-pointer active:scale-95"
              >
                <Code2 className="w-4 h-4 mr-2" />
                Configure Excel Macro (.bas)
              </button>

              <button
                onClick={handleQuickDownloadVba}
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 mr-2 text-indigo-400" />
                Download Ready .bas File
              </button>
            </div>
          </div>

          {/* Background decorative grid */}
          <div className="absolute right-0 bottom-0 top-0 w-96 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Dataset Tabs & Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
          
          {/* Preset dataset switcher */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs font-semibold text-slate-400 mr-2 flex items-center">
              <Database className="w-3.5 h-3.5 mr-1" />
              Sheet:
            </span>
            {SAMPLE_VULNERABILITY_DATASETS.map((ds) => (
              <button
                key={ds.id}
                onClick={() => handleSelectDataset(ds.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedDatasetId === ds.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {ds.name}
              </button>
            ))}

            <button
              onClick={() => setActiveModal('upload')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 border border-dashed border-slate-300 hover:border-slate-400 whitespace-nowrap transition-colors cursor-pointer"
            >
              + Upload Custom Sheet
            </button>
          </div>

          {/* Toggle Charts & Batch Progress */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowCharts(!showCharts)}
              className={`inline-flex items-center px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                showCharts 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100' 
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 mr-1.5" />
              {showCharts ? 'Hide Visual Matrix' : 'Show Key Matrix Charts'}
            </button>

            {/* Batch Progress Bar if generating */}
            {isGeneratingBatch && batchProgress && (
              <div className="flex items-center space-x-3 text-xs bg-emerald-50 text-emerald-900 px-3 py-1.5 rounded-lg border border-emerald-200">
                <span className="font-semibold">
                  Remediating Row {batchProgress.current} of {batchProgress.total}...
                </span>
                <div className="w-24 bg-emerald-200 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-emerald-600 h-full transition-all duration-300"
                    style={{ width: `${(batchProgress.current / batchProgress.total) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Visual Charts & Key Matrix Panel */}
        {showCharts && (
          <VulnerabilityMetricsCharts
            records={records}
            activeFilterLabel={chartFilter.label}
            onFilterChange={(type, value, label) => setChartFilter({ type, value, label })}
          />
        )}

        {/* Interactive Spreadsheet View */}
        <SpreadsheetGrid
          records={displayedRecords}
          onSelectRecord={(rec) => {
            setSelectedRecord(rec);
            setActiveModal('detail');
          }}
          onRemediateSingle={remediateSingleRecord}
          onUpdateRecord={handleUpdateRecord}
          onDeleteRecord={handleDeleteRecord}
          generatingId={generatingId}
          activeFilterLabel={chartFilter.label}
          onClearChartFilter={() => setChartFilter({ type: null, value: null, label: null })}
        />

        {/* Developer Quick Reference Footnote */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
            <div className="flex items-center space-x-2 text-xs font-bold text-slate-900 mb-1.5">
              <Code2 className="w-4 h-4 text-emerald-600" />
              <span>Developer-First Mitigation</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Generates drop-in parameterized code patches, strict sanitizers, and secure configuration snippets rather than generic advisory text.
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
            <div className="flex items-center space-x-2 text-xs font-bold text-slate-900 mb-1.5">
              <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
              <span>Full Microsoft Excel Compatibility</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Standard VBA module runs seamlessly in Excel 2016, 2019, 2021, and Microsoft 365 on Windows and Mac.
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
            <div className="flex items-center space-x-2 text-xs font-bold text-slate-900 mb-1.5">
              <Terminal className="w-4 h-4 text-amber-600" />
              <span>Instant Verification Commands</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every vulnerability fix includes a curl command, unit test assertion, or boundary test payload to verify remediation before deployment.
            </p>
          </div>

        </div>

      </main>

      {/* Modals */}
      {activeModal === 'macroBuilder' && (
        <MacroBuilderModal onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'upload' && (
        <UploadModal
          onClose={() => setActiveModal(null)}
          onLoadedRecords={(newRecords) => {
            setRecords(newRecords);
            setSelectedDatasetId('custom-uploaded');
            showNotification(`Loaded ${newRecords.length} vulnerabilities from uploaded file!`);
          }}
        />
      )}

      {activeModal === 'quickAdd' && (
        <QuickAddModal
          onClose={() => setActiveModal(null)}
          onAdd={handleAddRecord}
        />
      )}

      {activeModal === 'detail' && selectedRecord && (
        <MitigationDetailModal
          record={selectedRecord}
          onClose={() => {
            setActiveModal(null);
            setSelectedRecord(null);
          }}
          onRemediate={remediateSingleRecord}
          onSaveUpdates={handleUpdateRecord}
          isGenerating={generatingId === selectedRecord.id}
        />
      )}

    </div>
  );
}
