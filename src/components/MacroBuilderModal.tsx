import React, { useState } from 'react';
import { 
  X, 
  Code2, 
  Copy, 
  Check, 
  Download, 
  Settings2, 
  Sliders, 
  HelpCircle, 
  FileCode, 
  Cpu, 
  Layers, 
  Sparkles,
  ExternalLink,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { 
  MacroConfig, 
  DEFAULT_MACRO_CONFIG, 
  generateVbaMacroCode, 
  generateOfficeScriptCode 
} from '../utils/macroGenerator';
import { downloadFile } from '../utils/excelHelper';

interface MacroBuilderModalProps {
  onClose: () => void;
}

const COLUMN_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'];

const TECH_STACKS = [
  'Node.js / TypeScript',
  'Python / FastAPI / Django',
  'Java / Spring Boot',
  'Go (Golang)',
  'C# / ASP.NET Core',
  'PHP / Laravel',
  'Docker & Container Config',
  'Multi-Stack General',
];

export const MacroBuilderModal: React.FC<MacroBuilderModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'vba' | 'officeScript' | 'guide'>('vba');
  const [config, setConfig] = useState<MacroConfig>(DEFAULT_MACRO_CONFIG);
  const [copiedCode, setCopiedCode] = useState(false);

  const vbaCode = generateVbaMacroCode(config);
  const officeScriptCode = generateOfficeScriptCode(config);

  const currentCode = activeTab === 'vba' ? vbaCode : officeScriptCode;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadBas = () => {
    downloadFile(vbaCode, 'VulnRemediate_Engine.bas', 'text/plain;charset=utf-8;');
  };

  const handleDownloadScript = () => {
    downloadFile(officeScriptCode, 'VulnRemediate_OfficeScript.ts', 'text/plain;charset=utf-8;');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
              <Code2 className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  Excel Macro (.bas) &amp; Office Script Generator
                </h2>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">
                  VBA v7.1+ / Office 365
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Customize column mappings and download copy-pasteable macro code to run inside Microsoft Excel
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

        {/* Tab Selection */}
        <div className="px-6 border-b border-slate-200 bg-white flex items-center space-x-4">
          <button
            onClick={() => setActiveTab('vba')}
            className={`py-3 text-xs font-bold border-b-2 flex items-center space-x-2 cursor-pointer transition-colors ${
              activeTab === 'vba'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>Excel VBA Macro (.bas)</span>
          </button>

          <button
            onClick={() => setActiveTab('officeScript')}
            className={`py-3 text-xs font-bold border-b-2 flex items-center space-x-2 cursor-pointer transition-colors ${
              activeTab === 'officeScript'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Modern Office Scripts (TypeScript)</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`py-3 text-xs font-bold border-b-2 flex items-center space-x-2 cursor-pointer transition-colors ${
              activeTab === 'guide'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>How to Run in Excel (Tutorial)</span>
          </button>
        </div>

        {/* Modal Main Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {activeTab === 'guide' ? (
            /* Visual Tutorial Section */
            <div className="space-y-6 max-w-3xl mx-auto">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl p-6 shadow-md">
                <h3 className="text-base font-bold mb-2">How to Run this Macro in Your Microsoft Excel Sheet</h3>
                <p className="text-xs text-emerald-50 leading-relaxed">
                  You can paste this macro into any Excel workbook (.xlsx or .xlsm). The macro will read the vulnerability 
                  <strong> Description</strong> and <strong> Impact</strong> columns, analyze each finding, and generate the 
                  remediation code and verification steps in the adjacent columns.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Step 1 */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-xs">
                  <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center mb-2">
                    1
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1">Open Excel &amp; VBA Editor</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Open your workbook in Microsoft Excel and press <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded text-slate-800 font-mono font-semibold">ALT + F11</kbd> (or Option + F11 on Mac) to launch the VBA Developer Window.
                  </p>
                </div>

                {/* Step 2 */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-xs">
                  <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center mb-2">
                    2
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1">Insert New Module</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    In the top menu, click <strong>Insert &gt; Module</strong>. A blank white code editor window titled <code className="bg-slate-100 px-1 rounded text-slate-700 font-mono">Module1</code> will appear.
                  </p>
                </div>

                {/* Step 3 */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-xs">
                  <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center mb-2">
                    3
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1">Paste Macro Code</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Click the <strong>Copy VBA Code</strong> button below and paste it into the editor window. Then press <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono font-semibold">Ctrl + S</kbd> to save.
                  </p>
                </div>

                {/* Step 4 */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-xs">
                  <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center mb-2">
                    4
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1">Run Macro &amp; Inspect Columns</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Return to your spreadsheet, press <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono font-semibold">ALT + F8</kbd>, choose <strong>GenerateVulnerabilityMitigations</strong>, and click <strong>Run</strong>!
                  </p>
                </div>
              </div>

              {/* Note on Macro-enabled workbooks */}
              <div className="border border-amber-200 bg-amber-50/70 rounded-xl p-4 text-xs text-amber-900 flex items-start space-x-3">
                <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold text-amber-950 mb-0.5">Saving Your Workbook:</strong>
                  If you want to keep the macro permanently attached to your Excel file, save your workbook as <strong>Excel Macro-Enabled Workbook (*.xlsm)</strong>.
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Column Mapping & Configuration Accordion */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Sliders className="w-4 h-4 text-slate-700" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Spreadsheet Column Layout Mapping
                    </h3>
                  </div>
                  <button
                    onClick={() => setConfig(DEFAULT_MACRO_CONFIG)}
                    className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                  >
                    Reset Defaults (A-I)
                  </button>
                </div>

                {/* Input Columns */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Title Column:
                    </label>
                    <select
                      value={config.titleCol}
                      onChange={(e) => setConfig({ ...config, titleCol: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      {COLUMN_LETTERS.map(c => <option key={c} value={c}>Column {c}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Severity Column:
                    </label>
                    <select
                      value={config.severityCol}
                      onChange={(e) => setConfig({ ...config, severityCol: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      {COLUMN_LETTERS.map(c => <option key={c} value={c}>Column {c}</option>)}
                    </select>
                  </div>

                  <div className="bg-amber-50/70 p-2 rounded-lg border border-amber-200/80">
                    <label className="block text-[11px] font-bold text-amber-900 mb-1">
                      Description Col (Input):
                    </label>
                    <select
                      value={config.descCol}
                      onChange={(e) => setConfig({ ...config, descCol: e.target.value })}
                      className="w-full bg-white border border-amber-300 rounded-lg px-2.5 py-1 text-slate-800 font-mono text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none font-bold"
                    >
                      {COLUMN_LETTERS.map(c => <option key={c} value={c}>Column {c}</option>)}
                    </select>
                  </div>

                  <div className="bg-amber-50/70 p-2 rounded-lg border border-amber-200/80">
                    <label className="block text-[11px] font-bold text-amber-900 mb-1">
                      Impact Col (Input):
                    </label>
                    <select
                      value={config.impactCol}
                      onChange={(e) => setConfig({ ...config, impactCol: e.target.value })}
                      className="w-full bg-white border border-amber-300 rounded-lg px-2.5 py-1 text-slate-800 font-mono text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none font-bold"
                    >
                      {COLUMN_LETTERS.map(c => <option key={c} value={c}>Column {c}</option>)}
                    </select>
                  </div>
                </div>

                {/* Output Columns */}
                <div className="pt-2 border-t border-slate-200/80">
                  <div className="text-[11px] font-semibold text-emerald-800 mb-2">
                    Output Destination Columns (Generated by Macro):
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Mitigation Column:
                      </label>
                      <select
                        value={config.mitigationCol}
                        onChange={(e) => setConfig({ ...config, mitigationCol: e.target.value })}
                        className="w-full bg-white border border-emerald-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono text-xs font-semibold text-emerald-800"
                      >
                        {COLUMN_LETTERS.map(c => <option key={c} value={c}>Column {c}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Code Patch Column:
                      </label>
                      <select
                        value={config.codePatchCol}
                        onChange={(e) => setConfig({ ...config, codePatchCol: e.target.value })}
                        className="w-full bg-white border border-teal-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono text-xs font-semibold text-teal-800"
                      >
                        {COLUMN_LETTERS.map(c => <option key={c} value={c}>Column {c}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Verification Test:
                      </label>
                      <select
                        value={config.verificationCol}
                        onChange={(e) => setConfig({ ...config, verificationCol: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono text-xs"
                      >
                        {COLUMN_LETTERS.map(c => <option key={c} value={c}>Column {c}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Effort Column:
                      </label>
                      <select
                        value={config.effortCol}
                        onChange={(e) => setConfig({ ...config, effortCol: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono text-xs"
                      >
                        {COLUMN_LETTERS.map(c => <option key={c} value={c}>Column {c}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Additional Settings */}
                <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div className="flex items-center space-x-3">
                    <span className="font-semibold text-slate-700">Codebase Stack:</span>
                    <select
                      value={config.techStack}
                      onChange={(e) => setConfig({ ...config, techStack: e.target.value })}
                      className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-slate-800 text-xs font-medium"
                    >
                      {TECH_STACKS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="useAi"
                      checked={config.useAiApi}
                      onChange={(e) => setConfig({ ...config, useAiApi: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor="useAi" className="text-slate-700 font-semibold cursor-pointer select-none">
                      Enable AI API Connectivity in Macro (with offline heuristic fallback)
                    </label>
                  </div>
                </div>
              </div>

              {/* Code Preview Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <FileCode className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-bold text-slate-800">
                    {activeTab === 'vba' ? 'VulnRemediate_Engine.bas (VBA Code)' : 'VulnRemediate_OfficeScript.ts'}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer shadow-xs"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 mr-1.5" />
                        Copied to Clipboard!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 mr-1.5" />
                        Copy Code
                      </>
                    )}
                  </button>

                  <button
                    onClick={activeTab === 'vba' ? handleDownloadBas : handleDownloadScript}
                    className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                    Download {activeTab === 'vba' ? '.bas' : '.ts'}
                  </button>
                </div>
              </div>

              {/* Code Snippet Box */}
              <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner">
                <pre className="p-4 font-mono text-xs text-slate-200 overflow-x-auto max-h-[360px] leading-relaxed">
                  {currentCode}
                </pre>
              </div>
            </>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">Shortcut:</span>
            <span>In Excel press <code>ALT + F11</code> to open VBA Editor</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
