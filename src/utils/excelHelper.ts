import * as XLSX from 'xlsx';
import { VulnerabilityRecord } from '../data/sampleVulnerabilities';

/**
 * Exports vulnerability records to a rich Excel (.xlsx) file
 */
export function exportToExcel(records: VulnerabilityRecord[], filename = 'Vulnerability_Mitigations_Report.xlsx') {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Main Data
  const sheetData = records.map((r, index) => ({
    'ID': r.id || `VULN-${index + 1}`,
    'Vulnerability Title': r.title || 'Untitled Finding',
    'Severity': r.severity || 'Medium',
    'Vulnerability Description': r.description || '',
    'Business & Technical Impact': r.impact || '',
    'Target Stack': r.techStack || 'Generic',
    'Optimized Mitigation (Developer Fix)': r.optimizedMitigation || r.mitigationTitle || 'Pending mitigation generation...',
    'Immediate Code Patch / Snippet': r.patchedCode || '',
    'Verification Step / Unit Test': r.verificationTest || '',
    'Defense in Depth': r.defenseInDepth || '',
    'Remediation Effort': r.remediationEffort || 'Medium',
    'Status': r.status || 'Pending',
  }));

  const ws = XLSX.utils.json_to_sheet(sheetData);

  // Set friendly column widths
  ws['!cols'] = [
    { wch: 14 }, // ID
    { wch: 28 }, // Title
    { wch: 12 }, // Severity
    { wch: 40 }, // Description
    { wch: 38 }, // Impact
    { wch: 18 }, // Tech Stack
    { wch: 45 }, // Mitigation
    { wch: 50 }, // Code Patch
    { wch: 35 }, // Verification
    { wch: 30 }, // Defense in depth
    { wch: 16 }, // Effort
    { wch: 12 }, // Status
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Vulnerabilities & Mitigations');

  // Sheet 2: Executive Matrix & KPIs
  const total = records.length;
  const critCount = records.filter(r => r.severity === 'Critical').length;
  const highCount = records.filter(r => r.severity === 'High').length;
  const medCount = records.filter(r => r.severity === 'Medium').length;
  const lowCount = records.filter(r => r.severity === 'Low').length;
  const mitCount = records.filter(r => r.status === 'Mitigated').length;
  const pendCount = total - mitCount;

  const matrixData = [
    { 'Key Security Metric': 'Total Vulnerability Findings', 'Value': total, 'Percentage / Status': '100%' },
    { 'Key Security Metric': 'Critical Severity Findings', 'Value': critCount, 'Percentage / Status': `${total > 0 ? Math.round((critCount / total) * 100) : 0}%` },
    { 'Key Security Metric': 'High Severity Findings', 'Value': highCount, 'Percentage / Status': `${total > 0 ? Math.round((highCount / total) * 100) : 0}%` },
    { 'Key Security Metric': 'Medium Severity Findings', 'Value': medCount, 'Percentage / Status': `${total > 0 ? Math.round((medCount / total) * 100) : 0}%` },
    { 'Key Security Metric': 'Low Severity Findings', 'Value': lowCount, 'Percentage / Status': `${total > 0 ? Math.round((lowCount / total) * 100) : 0}%` },
    { 'Key Security Metric': '---', 'Value': '---', 'Percentage / Status': '---' },
    { 'Key Security Metric': 'Mitigated Codebase Patches', 'Value': mitCount, 'Percentage / Status': `${total > 0 ? Math.round((mitCount / total) * 100) : 0}% Completed` },
    { 'Key Security Metric': 'Pending Vulnerabilities', 'Value': pendCount, 'Percentage / Status': `${total > 0 ? Math.round((pendCount / total) * 100) : 0}% Remaining` },
    { 'Key Security Metric': '---', 'Value': '---', 'Percentage / Status': '---' },
    { 'Key Security Metric': 'Priority Quadrant: Quick Wins (< 1 hr)', 'Value': records.filter(r => (r.severity === 'Critical' || r.severity === 'High') && (r.remediationEffort || '').toLowerCase().includes('low')).length, 'Percentage / Status': 'Immediate ROI Fixes' },
  ];

  const wsMatrix = XLSX.utils.json_to_sheet(matrixData);
  wsMatrix['!cols'] = [{ wch: 36 }, { wch: 12 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(wb, wsMatrix, 'Executive Matrix & KPIs');

  // Sheet 2: Macro Guide
  const guideData = [
    { 'Step': '1', 'Action': 'Open Excel and press ALT + F11 to launch the Visual Basic for Applications (VBA) editor.' },
    { 'Step': '2', 'Action': 'In the top menu, click Insert -> Module.' },
    { 'Step': '3', 'Action': 'Copy the generated VulnRemediate VBA code from the web app and paste it into the code editor window.' },
    { 'Step': '4', 'Action': 'Close the VBA window or press ALT + Q.' },
    { 'Step': '5', 'Action': 'Press ALT + F8, select "GenerateVulnerabilityMitigations", and click "Run".' },
    { 'Step': '6', 'Action': 'The macro will loop through rows, read Impact and Description, and populate the mitigation columns automatically!' }
  ];
  const wsGuide = XLSX.utils.json_to_sheet(guideData);
  wsGuide['!cols'] = [{ wch: 8 }, { wch: 80 }];
  XLSX.utils.book_append_sheet(wb, wsGuide, 'VBA Macro Setup Guide');

  // Write and trigger download
  XLSX.writeFile(wb, filename);
}

/**
 * Exports to standard CSV format
 */
export function exportToCsv(records: VulnerabilityRecord[], filename = 'vulnerability_mitigations.csv') {
  const sheetData = records.map((r, index) => ({
    'ID': r.id || `VULN-${index + 1}`,
    'Title': r.title || 'Untitled',
    'Severity': r.severity || 'Medium',
    'Description': r.description || '',
    'Impact': r.impact || '',
    'Tech Stack': r.techStack || '',
    'Optimized Mitigation': r.optimizedMitigation || '',
    'Patched Code': r.patchedCode || '',
    'Verification': r.verificationTest || '',
    'Remediation Effort': r.remediationEffort || '',
    'Status': r.status || '',
  }));

  const ws = XLSX.utils.json_to_sheet(sheetData);
  const csv = XLSX.utils.sheet_to_csv(ws);
  downloadFile(csv, filename, 'text/csv;charset=utf-8;');
}

/**
 * Parses uploaded spreadsheet file (.xlsx, .xls, .csv)
 */
export async function parseUploadedSpreadsheet(file: File): Promise<VulnerabilityRecord[]> {
  const data = await file.arrayBuffer();
  const wb = XLSX.read(data, { type: 'array' });
  const firstSheetName = wb.SheetNames[0];
  const ws = wb.Sheets[firstSheetName];
  const rawRows: Record<string, any>[] = XLSX.utils.sheet_to_json(ws, { defval: '' });

  if (rawRows.length === 0) {
    throw new Error('Spreadsheet appears to be empty or has no readable rows.');
  }

  // Find header keys by fuzzy matching
  return rawRows.map((row, index) => {
    const keys = Object.keys(row);

    const findKey = (candidates: string[]) => {
      return keys.find(k => candidates.some(c => k.toLowerCase().includes(c)));
    };

    const idKey = findKey(['id', 'cve', 'vuln id', 'finding #', 'number', 'ref']);
    const titleKey = findKey(['title', 'name', 'vulnerability', 'flaw', 'issue', 'summary']);
    const severityKey = findKey(['severity', 'risk', 'priority', 'level', 'criticality']);
    const descKey = findKey(['description', 'desc', 'details', 'observation', 'finding']);
    const impactKey = findKey(['impact', 'consequence', 'business impact', 'damage', 'risk impact']);
    const techKey = findKey(['tech', 'stack', 'language', 'platform', 'framework']);
    const mitKey = findKey(['mitigation', 'remediation', 'fix', 'solution', 'recommendation']);
    const patchKey = findKey(['patch', 'code', 'snippet']);
    const verifyKey = findKey(['verify', 'test', 'verification', 'proof']);
    const effortKey = findKey(['effort', 'estimate', 'time']);

    const severityVal = (severityKey ? String(row[severityKey]).trim() : 'Medium');
    let normalizedSeverity: 'Critical' | 'High' | 'Medium' | 'Low' = 'Medium';
    const sLower = severityVal.toLowerCase();
    if (sLower.includes('crit')) normalizedSeverity = 'Critical';
    else if (sLower.includes('high')) normalizedSeverity = 'High';
    else if (sLower.includes('low') || sLower.includes('info')) normalizedSeverity = 'Low';
    else normalizedSeverity = 'Medium';

    return {
      id: idKey ? String(row[idKey]).trim() : `VULN-${String(index + 1).padStart(3, '0')}`,
      title: titleKey ? String(row[titleKey]).trim() : `Vulnerability #${index + 1}`,
      severity: normalizedSeverity,
      description: descKey ? String(row[descKey]).trim() : (titleKey ? String(row[titleKey]) : 'No description provided'),
      impact: impactKey ? String(row[impactKey]).trim() : 'Potential unauthorized access or compromise of application state',
      techStack: techKey ? String(row[techKey]).trim() : 'Node.js / TypeScript',
      optimizedMitigation: mitKey ? String(row[mitKey]).trim() : undefined,
      patchedCode: patchKey ? String(row[patchKey]).trim() : undefined,
      verificationTest: verifyKey ? String(row[verifyKey]).trim() : undefined,
      remediationEffort: effortKey ? String(row[effortKey]).trim() : undefined,
      status: mitKey && row[mitKey] ? 'Mitigated' : 'Pending',
    };
  });
}

/**
 * Browser download helper for text/code files (.bas, .ts, .csv)
 */
export function downloadFile(content: string, filename: string, mimeType = 'text/plain;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
