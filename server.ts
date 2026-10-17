import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '15mb' }));

// Initialize Google GenAI client according to skill instructions
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Mitigation structured schema
const mitigationResponseSchema = {
  type: Type.OBJECT,
  properties: {
    mitigation_title: {
      type: Type.STRING,
      description: 'One-line developer action title (e.g., Replace string interpolation with parameterized queries)',
    },
    optimized_mitigation: {
      type: Type.STRING,
      description: 'Clear, authoritative explanation of the most optimized mitigation and architectural fix',
    },
    tech_stack: {
      type: Type.STRING,
      description: 'Target programming language or framework (e.g. Node.js/TypeScript, Python, Java/Spring, Go, Docker)',
    },
    vulnerable_example: {
      type: Type.STRING,
      description: 'Realistic vulnerable code snippet illustrating the flaw',
    },
    patched_code: {
      type: Type.STRING,
      description: 'Production-ready, safe patched code snippet ready to implement immediately',
    },
    verification_test: {
      type: Type.STRING,
      description: 'Command, curl snippet, or unit test assertion to verify the vulnerability is mitigated',
    },
    defense_in_depth: {
      type: Type.STRING,
      description: 'Secondary defense layer or hardening configuration (e.g., CSP header, WAF rule, least privilege)',
    },
    remediation_effort: {
      type: Type.STRING,
      description: 'Low (< 1 hr), Medium (1-4 hrs), or High (1-2 days)',
    },
    cwe_id: {
      type: Type.STRING,
      description: 'Associated CWE identifier (e.g. CWE-89, CWE-79, CWE-918)',
    },
  },
  required: [
    'mitigation_title',
    'optimized_mitigation',
    'tech_stack',
    'vulnerable_example',
    'patched_code',
    'verification_test',
    'remediation_effort',
  ],
};

// API: Single Vulnerability Mitigation
app.post('/api/mitigate', async (req, res) => {
  try {
    const { title, description, impact, severity, techStack } = req.body;

    if (!description && !impact && !title) {
      return res.status(400).json({ error: 'At least description, impact, or title is required.' });
    }

    const prompt = `You are a Principal Application Security Architect and Staff Software Engineer.
Given the following vulnerability details extracted from an audit spreadsheet:

- Vulnerability Title: ${title || 'N/A'}
- Severity: ${severity || 'High'}
- Description: ${description || 'N/A'}
- Impact: ${impact || 'N/A'}
- Preferred Tech Stack/Language: ${techStack || 'Detect best match based on context or provide standard modern stack (Node.js/TypeScript, Python, or Go)'}

Generate the most optimized, production-grade mitigation available for developers to implement immediately within their codebase.
Requirements:
1. Provide the cleanest, most idiomatic fix that prevents the vulnerability at the root cause.
2. Include both the typical vulnerable pattern and the exact patched code snippet.
3. Include an immediate verification step (e.g. curl command or unit test snippet).
4. Provide realistic implementation effort estimation.
Return strictly valid JSON adhering to the specified schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an elite application security expert delivering concise, drop-in codebase remediation patches for developers.',
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: mitigationResponseSchema,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, mitigation: parsed });
  } catch (error: any) {
    console.error('Error generating mitigation:', error);
    // Provide a smart heuristic fallback so the app continues working gracefully even in edge cases
    return res.status(500).json({
      error: error.message || 'Failed to generate mitigation from AI engine',
      fallback: generateHeuristicMitigation(req.body.title, req.body.description, req.body.impact, req.body.techStack),
    });
  }
});

// API: Batch Mitigation for Spreadsheet Rows
app.post('/api/batch-mitigate', async (req, res) => {
  try {
    const { items, defaultTechStack } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'items array is required' });
    }

    // Process up to 10 items per batch to avoid timeouts
    const cappedItems = items.slice(0, 10);

    const prompt = `You are a Principal Security Engineer.
Analyze the following ${cappedItems.length} vulnerabilities from a security audit spreadsheet and generate the most optimized, immediate code-level mitigation for developers for each row:

${cappedItems.map((item, idx) => `
[Item ${idx + 1}]
- ID: ${item.id || idx + 1}
- Title: ${item.title || 'Unknown'}
- Severity: ${item.severity || 'High'}
- Description: ${item.description || 'N/A'}
- Impact: ${item.impact || 'N/A'}
- Tech Stack: ${item.techStack || defaultTechStack || 'TypeScript/Node.js or Python'}
`).join('\n')}

Generate the array of mitigations matching each item in order.`;

    const batchSchema = {
      type: Type.ARRAY,
      items: mitigationResponseSchema,
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You generate high-precision, optimized codebase mitigations for batches of vulnerabilities.',
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: batchSchema,
      },
    });

    const parsed = JSON.parse(response.text || '[]');
    return res.json({ success: true, mitigations: parsed });
  } catch (error: any) {
    console.error('Batch mitigation error:', error);
    return res.status(500).json({ error: error.message || 'Batch mitigation failed' });
  }
});

// API: Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    model: 'gemini-3.8-flash',
  });
});

// Heuristic fallback generator for offline or connection retry cases
function generateHeuristicMitigation(title = '', description = '', impact = '', tech = 'TypeScript/Node.js') {
  const text = `${title} ${description} ${impact}`.toLowerCase();
  
  if (text.includes('sql') || text.includes('injection') || text.includes('query')) {
    return {
      mitigation_title: 'Use Parameterized Queries / Prepared Statements',
      optimized_mitigation: 'Never concatenate untrusted user inputs directly into raw SQL strings. Use database parameterized queries or ORM parameterized methods that separate SQL logic from data execution.',
      tech_stack: tech || 'TypeScript / Node.js (pg)',
      vulnerable_example: `// VULNERABLE: Direct SQL string concatenation\nconst query = "SELECT * FROM users WHERE email = '" + req.body.email + "'";\nconst result = await db.query(query);`,
      patched_code: `// MITIGATED: Parameterized query ensures input is treated strictly as data\nconst query = "SELECT * FROM users WHERE email = $1";\nconst result = await db.query(query, [req.body.email]);`,
      verification_test: `curl -X POST /api/login -d "email=' OR 1=1--" # Verify server returns 400 or no match instead of bypassing auth`,
      defense_in_depth: 'Enforce database user least privilege (read-only where applicable) and enable web application firewall (WAF) SQLi rules.',
      remediation_effort: 'Low (< 1 hr)',
      cwe_id: 'CWE-89',
    };
  }

  if (text.includes('xss') || text.includes('cross-site') || text.includes('scripting')) {
    return {
      mitigation_title: 'Context-Aware Output Encoding and HTML Sanitization',
      optimized_mitigation: 'Sanitize user HTML inputs using DOMPurify before rendering into the DOM, and configure a strict Content Security Policy (CSP) header.',
      tech_stack: tech || 'TypeScript / React',
      vulnerable_example: `// VULNERABLE: Direct innerHTML injection\n<div dangerouslySetInnerHTML={{ __html: userBio }} />`,
      patched_code: `// MITIGATED: DOMPurify sanitization and safe text rendering\nimport DOMPurify from 'dompurify';\n<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userBio) }} />\n// Or prefer native text node: <div>{userBio}</div>`,
      verification_test: `Test input: <img src=x onerror=alert(1)> # Verify malicious script tag is stripped and does not execute.`,
      defense_in_depth: "Configure Content-Security-Policy: default-src 'self'; script-src 'self'",
      remediation_effort: 'Low (< 1 hr)',
      cwe_id: 'CWE-79',
    };
  }

  if (text.includes('ssrf') || text.includes('request forgery') || text.includes('url')) {
    return {
      mitigation_title: 'Strict URL Allowlisting and Private IP Range Blocking',
      optimized_mitigation: 'Enforce an allowlist of permitted hostnames and protocols (HTTPS only). Resolve DNS before requesting and reject any private, loopback, or link-local IP addresses (RFC 1918, 169.254.169.254).',
      tech_stack: tech || 'Python / Requests',
      vulnerable_example: `// VULNERABLE: Direct outbound request to user-supplied URL\nconst res = await axios.get(req.query.avatarUrl);`,
      patched_code: `// MITIGATED: Validate hostname against strict allowlist & disallow internal metadata\nconst parsed = new URL(req.query.avatarUrl);\nconst ALLOWED_HOSTS = ['cdn.example.com', 'images.example.com'];\nif (!ALLOWED_HOSTS.includes(parsed.hostname) || parsed.protocol !== 'https:') {\n  throw new Error('Forbidden destination URL');\n}`,
      verification_test: `curl /fetch?url=http://169.254.169.254/latest/meta-data/ # Verify connection is blocked immediately.`,
      defense_in_depth: 'Run outbound fetch services in an isolated egress VPC subnet with no route to cloud metadata or internal services.',
      remediation_effort: 'Medium (1-4 hrs)',
      cwe_id: 'CWE-918',
    };
  }

  return {
    mitigation_title: 'Input Validation, Strong Authentication, and Safe Library Usage',
    optimized_mitigation: 'Implement strict schema validation on all incoming payload properties using Zod or Pydantic. Enforce principle of least privilege and update third-party dependencies to patched versions.',
    tech_stack: tech || 'Node.js / TypeScript',
    vulnerable_example: `// VULNERABLE: Missing validation and unauthenticated endpoint\napp.post('/api/settings', (req, res) => {\n  updateAccount(req.body);\n});`,
    patched_code: `// MITIGATED: Enforce authenticated session & strict schema validation\nimport { z } from 'zod';\nconst SettingsSchema = z.object({\n  theme: z.enum(['light', 'dark']),\n  notifications: z.boolean()\n});\napp.post('/api/settings', requireAuth, (req, res) => {\n  const validData = SettingsSchema.parse(req.body);\n  updateAccount(req.user.id, validData);\n});`,
    verification_test: `curl -X POST /api/settings -d '{"invalid": true}' # Verify 400 Bad Request with descriptive validation error`,
    defense_in_depth: 'Enable Rate Limiting, CORS origin restrictions, and audit logging for security events.',
    remediation_effort: 'Medium (1-4 hrs)',
    cwe_id: 'CWE-20',
  };
}

// Set up Vite in development mode or serve static files in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`VulnRemediate Excel server running on port ${PORT}`);
  });
}

startServer();
