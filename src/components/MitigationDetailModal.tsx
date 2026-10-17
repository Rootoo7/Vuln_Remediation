import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Copy, 
  Check, 
  Terminal, 
  ShieldAlert, 
  CheckCircle, 
  AlertOctagon, 
  Cpu, 
  Layers,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { VulnerabilityRecord } from '../data/sampleVulnerabilities';

interface MitigationDetailModalProps {
  record: VulnerabilityRecord;
  onClose: () => void;
  onRemediate: (record: VulnerabilityRecord, targetTechStack?: string) => Promise<void>;
  onSaveUpdates: (id: string, updates: Partial<VulnerabilityRecord>) => void;
  isGenerating: boolean;
}

const SUPPORTED_STACKS = [
  'Node.js / TypeScript',
  'Python / FastAPI / Django',
  'Java / Spring Boot',
  'Go (Golang)',
  'C# / ASP.NET Core',
  'PHP / Laravel',
  'Docker / Kubernetes',
];

export const MitigationDetailModal: React.FC<MitigationDetailModalProps> = ({
  record,
  onClose,
  onRemediate,
  onSaveUpdates,
  isGenerating,
}) => {
  const [desc, setDesc] = useState(record.description);
  const [impact, setImpact] = useState(record.impact);
  const [techStack, setTechStack] = useState(record.techStack || 'Node.js / TypeScript');
  const [copiedPatch, setCopiedPatch] = useState(false);
  const [copiedVerify, setCopiedVerify] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const handleCopyPatch = () => {
    if (record.patchedCode) {
      navigator.clipboard.writeText(record.patchedCode);
      setCopiedPatch(true);
      setTimeout(() => setCopiedPatch(false), 2000);
    }
  };

  const handleCopyVerify = () => {
    if (record.verificationTest) {
      navigator.clipboard.writeText(record.verificationTest);
      setCopiedVerify(true);
      setTimeout(() => setCopiedVerify(false), 2000);
    }
  };

  const handleSaveAndRegenerate = async () => {
    onSaveUpdates(record.id, {
      description: desc,
      impact: impact,
      techStack: techStack,
    });
    setHasUnsavedChanges(false);
    await onRemediate({ ...record, description: desc, impact: impact, techStack: techStack }, techStack);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Top Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className={`mt-0.5 p-2 rounded-xl text-white ${
              record.severity === 'Critical' ? 'bg-red-600 shadow-md shadow-red-600/20' :
              record.severity === 'High' ? 'bg-orange-600 shadow-md shadow-orange-600/20' :
              record.severity === 'Medium' ? 'bg-amber-600' : 'bg-blue-600'
            }`}>
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-xs font-semibold text-slate-500 uppercase tracking-wider">{record.id}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-bold border ${
                  record.severity === 'Critical' ? 'bg-red-50 text-red-700 border-red-200' :
                  record.severity === 'High' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                  'bg-amber-50 text-amber-700 border-amber-200'
                }`}>
                  {record.severity} Severity
                </span>
                {record.cweId && (
                  <span className="px-2 py-0.5 bg-slate-200/80 text-slate-700 rounded text-xs font-mono font-medium">
                    {record.cweId}
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-1 leading-snug">
                {record.title}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          
          {/* Tech Stack & Quick Regenerate Bar */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-slate-700/60 rounded-lg text-emerald-400">
                <Cpu className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs text-slate-300 font-medium">Target Tech Stack &amp; Language</div>
                <div className="text-sm font-semibold text-white">Generate Code Fix specifically for:</div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <select
                value={techStack}
                onChange={(e) => {
                  setTechStack(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-1.5 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
              >
                {SUPPORTED_STACKS.map((st) => (
                  <option key={st} value={st} className="bg-slate-900 text-white">{st}</option>
                ))}
              </select>

              <button
                onClick={handleSaveAndRegenerate}
                disabled={isGenerating}
                className="inline-flex items-center px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    Regenerating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                    Regenerate Fix
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Impact and Description Inputs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Description (Sheet Col D) */}
            <div className="border border-slate-200 rounded-xl p-4 bg-amber-50/20">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center">
                  <AlertOctagon className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                  Vulnerability Description (Excel Col D)
                </label>
                <span className="text-[10px] text-slate-400">Editable input</span>
              </div>
              <textarea
                rows={4}
                value={desc}
                onChange={(e) => {
                  setDesc(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 focus:outline-none font-sans leading-relaxed"
                placeholder="Detailed description of vulnerability..."
              />
            </div>

            {/* Impact (Sheet Col E) */}
            <div className="border border-slate-200 rounded-xl p-4 bg-amber-50/20">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center">
                  <ShieldAlert className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                  Technical &amp; Business Impact (Excel Col E)
                </label>
                <span className="text-[10px] text-slate-400">Editable input</span>
              </div>
              <textarea
                rows={4}
                value={impact}
                onChange={(e) => {
                  setImpact(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 focus:outline-none font-sans leading-relaxed"
                placeholder="Impact on data, confidentiality, integrity, availability..."
              />
            </div>
          </div>

          {/* Unsaved changes notice banner */}
          {hasUnsavedChanges && (
            <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 flex items-center justify-between text-xs text-amber-800">
              <span>You modified the description or impact. Click "Regenerate Fix" to re-run the mitigation engine.</span>
              <button
                onClick={handleSaveAndRegenerate}
                className="px-3 py-1 bg-amber-600 text-white rounded font-bold hover:bg-amber-700 transition-colors"
              >
                Apply &amp; Recompute
              </button>
            </div>
          )}

          {/* Section: Optimized Mitigation */}
          <div className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-950">
                  Most Optimized Mitigation Strategy (Excel Col G)
                </h3>
              </div>
              {record.remediationEffort && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Effort: {record.remediationEffort}
                </span>
              )}
            </div>

            <p className="text-slate-800 leading-relaxed font-normal text-xs sm:text-sm">
              {record.optimizedMitigation || 'Click Regenerate Fix to generate the optimized developer mitigation.'}
            </p>
          </div>

          {/* Code Diff Section: Vulnerable vs Patched */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
                <Layers className="w-4 h-4 mr-1.5 text-slate-500" />
                Codebase Implementation Diff (Before vs After)
              </h3>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCopyPatch}
                  className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer shadow-xs"
                >
                  {copiedPatch ? (
                    <>
                      <Check className="w-3.5 h-3.5 mr-1" />
                      Copied Patch!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 mr-1" />
                      Copy Patched Code
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Left: Vulnerable Code */}
              <div className="bg-slate-950 rounded-xl border border-red-950/60 overflow-hidden shadow-inner">
                <div className="bg-red-950/40 border-b border-red-900/40 px-3.5 py-2 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                    <span className="text-[11px] font-mono font-semibold text-red-300">Vulnerable Code Pattern</span>
                  </div>
                  <span className="text-[10px] text-red-400 font-mono">DO NOT USE</span>
                </div>
                <pre className="p-3.5 text-red-200/90 font-mono text-xs overflow-x-auto leading-relaxed max-h-56">
                  {record.vulnerableExample || '// No vulnerable example recorded'}
                </pre>
              </div>

              {/* Right: Patched Code */}
              <div className="bg-slate-950 rounded-xl border border-emerald-950/80 overflow-hidden shadow-inner ring-1 ring-emerald-500/20">
                <div className="bg-emerald-950/40 border-b border-emerald-900/40 px-3.5 py-2 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[11px] font-mono font-semibold text-emerald-300">
                      Optimized Code Patch ({techStack})
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono">DEPLOY READY</span>
                </div>
                <pre className="p-3.5 text-emerald-300 font-mono text-xs overflow-x-auto leading-relaxed max-h-56">
                  {record.patchedCode || '// Patched code will appear here'}
                </pre>
              </div>
            </div>
          </div>

          {/* Verification Command / Test */}
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center">
                <Terminal className="w-4 h-4 mr-1.5 text-slate-600" />
                Developer Verification Step / Unit Test (Excel Col I)
              </label>
              <button
                onClick={handleCopyVerify}
                className="text-xs text-slate-500 hover:text-slate-800 flex items-center cursor-pointer font-medium"
              >
                {copiedVerify ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                {copiedVerify ? 'Copied' : 'Copy Test'}
              </button>
            </div>
            <pre className="bg-white border border-slate-200 text-slate-800 font-mono text-xs p-3 rounded-lg overflow-x-auto">
              {record.verificationTest || 'Run integration test suite.'}
            </pre>
          </div>

          {/* Defense in depth notes */}
          {record.defenseInDepth && (
            <div className="border border-indigo-100 bg-indigo-50/50 rounded-xl p-3.5 text-xs text-indigo-900 flex items-start space-x-2.5">
              <ShieldAlert className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
              <div>
                <strong className="font-semibold block text-indigo-950">Defense in Depth &amp; Secondary Hardening:</strong>
                <span className="leading-relaxed">{record.defenseInDepth}</span>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Changes save directly to your spreadsheet view and exported reports.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Close Inspector
          </button>
        </div>

      </div>
    </div>
  );
};
