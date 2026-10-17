import React, { useState } from 'react';
import { X, Plus, Sparkles } from 'lucide-react';
import { VulnerabilityRecord } from '../data/sampleVulnerabilities';

interface QuickAddModalProps {
  onClose: () => void;
  onAdd: (record: VulnerabilityRecord, runImmediateRemediate: boolean) => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({ onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState<'Critical' | 'High' | 'Medium' | 'Low'>('High');
  const [description, setDescription] = useState('');
  const [impact, setImpact] = useState('');
  const [techStack, setTechStack] = useState('Node.js / TypeScript');

  const handleSubmit = (runImmediate: boolean) => {
    if (!description.trim() && !title.trim()) return;

    const newRecord: VulnerabilityRecord = {
      id: `VULN-${Date.now().toString().slice(-4)}`,
      title: title.trim() || 'Custom Vulnerability Finding',
      severity: severity,
      description: description.trim() || title.trim(),
      impact: impact.trim() || 'Potential confidentiality or integrity impact',
      techStack: techStack,
      status: 'Pending',
    };

    onAdd(newRecord, runImmediate);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-2xl max-w-xl w-full flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-slate-900 text-white">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Add Vulnerability Row</h2>
              <p className="text-xs text-slate-500">Provide Description and Impact to generate the codebase fix</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Vulnerability Title:
            </label>
            <input
              type="text"
              placeholder="e.g., Unrestricted File Upload in Profile Photo Endpoint"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Severity Level:
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as any)}
                className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Target Tech Stack:
              </label>
              <select
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="Node.js / TypeScript">Node.js / TypeScript</option>
                <option value="Python / FastAPI / Django">Python / FastAPI / Django</option>
                <option value="Java / Spring Boot">Java / Spring Boot</option>
                <option value="Go (Golang)">Go (Golang)</option>
                <option value="C# / ASP.NET Core">C# / ASP.NET Core</option>
                <option value="PHP / Laravel">PHP / Laravel</option>
                <option value="Docker / Kubernetes">Docker / Kubernetes</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-amber-900 mb-1">
              Vulnerability Description (Excel Col D):
            </label>
            <textarea
              rows={3}
              placeholder="e.g. The endpoint accepts multipart file uploads without validating file extensions or MIME magic numbers, allowing .php or .sh files to be saved directly to the public web root."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white border border-amber-300 rounded-lg p-2 text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-amber-900 mb-1">
              Vulnerability Impact (Excel Col E):
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Remote Code Execution (RCE) on the server, full infrastructure compromise, data exfiltration."
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              className="w-full bg-white border border-amber-300 rounded-lg p-2 text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-slate-600 hover:text-slate-800 font-semibold cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleSubmit(false)}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
            >
              Add as Pending
            </button>
            <button
              onClick={() => handleSubmit(true)}
              className="inline-flex items-center px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              Add &amp; Remediate Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
