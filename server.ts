import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { FullOfficeData } from './src/types/office';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'office_db.json');

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

import { getCleanWorkspace, getDemoData } from './src/utils/workspaceDefaults';

export { getCleanWorkspace, getDemoData };


// Load data or initialize
function readDatabase() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      // Sanitize any old businessName
      if (parsed.settings) {
        if (parsed.settings.businessName === 'Apex Enterprise Solutions') {
          parsed.settings.businessName = 'MS TECHNOLOGIES';
        }
        if (!parsed.settings.companyName) {
          parsed.settings.companyName = 'MS TECHNOLOGIES';
        }
        if (!parsed.settings.productName) {
          parsed.settings.productName = 'ULTIMATE OFFICE';
        }
      }
      
      const demoDefaults = getDemoData();
      if (!Array.isArray(parsed.presentations)) {
        parsed.presentations = demoDefaults.presentations;
      }
      if (!Array.isArray(parsed.pdfDocuments)) {
        parsed.pdfDocuments = demoDefaults.pdfDocuments;
      }
      if (!Array.isArray(parsed.cloudFiles)) {
        parsed.cloudFiles = demoDefaults.cloudFiles;
      }
      if (!Array.isArray(parsed.inventory)) {
        parsed.inventory = demoDefaults.inventory;
      }
      if (!Array.isArray(parsed.employees)) {
        parsed.employees = demoDefaults.employees;
      }
      if (!Array.isArray(parsed.comments)) {
        parsed.comments = demoDefaults.comments;
      }
      if (!Array.isArray(parsed.auditLogs)) {
        parsed.auditLogs = demoDefaults.auditLogs;
      }
      if (!Array.isArray(parsed.teamMembers)) {
        parsed.teamMembers = demoDefaults.teamMembers;
      }
      return parsed;
    }
  } catch (err) {
    console.error('Error reading database file:', err);
  }
  const initial = getDemoData();
  saveDatabase(initial);
  return initial;
}

function saveDatabase(data: any) {
  try {
    data.lastSaved = new Date().toISOString();
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error saving database file:', err);
    return false;
  }
}

// REST Endpoints
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'ULTIMATE OFFICE Full-Stack Engine', time: new Date().toISOString() });
});

app.get('/api/data', (_req: Request, res: Response) => {
  const data = readDatabase();
  res.json({ success: true, data });
});

app.post('/api/save', (req: Request, res: Response) => {
  const body = req.body;
  if (!body) {
    return res.status(400).json({ success: false, error: 'No data payload provided' });
  }
  const success = saveDatabase(body);
  if (success) {
    return res.json({ success: true, message: 'Office data secured persistently', lastSaved: new Date().toISOString() });
  } else {
    return res.status(500).json({ success: false, error: 'Failed to write to persistent storage' });
  }
});

app.post('/api/clean-workspace', (_req: Request, res: Response) => {
  const clean = getCleanWorkspace();
  saveDatabase(clean);
  res.json({ success: true, message: 'Workspace initialized with clean empty records', data: clean });
});

app.post('/api/load-demo', (_req: Request, res: Response) => {
  const demo = getDemoData();
  saveDatabase(demo);
  res.json({ success: true, message: 'Illustrative sample records loaded', data: demo });
});

app.post('/api/reset', (_req: Request, res: Response) => {
  const initial = getDemoData();
  saveDatabase(initial);
  res.json({ success: true, message: 'Database reset to sample state', data: initial });
});

// AI Assistant Endpoint via Gemini with Internet Search Grounding support
app.post('/api/ai/chat', async (req: Request, res: Response) => {
  try {
    const { 
      prompt, 
      history = [], 
      taskType = 'general', 
      language = 'en', 
      context, 
      useSearchGrounding = false 
    } = req.body;

    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ success: false, error: 'Prompt is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'GEMINI_API_KEY is not configured in the server environment.',
      });
    }

    const systemInstruction = `You are the ULTIMATE OFFICE Enterprise AI Assistant, engineered by MS TECHNOLOGIES and powered by Google Gemini.
You assist corporate users with:
1. Answering business, financial, inventory, database, and operational questions fluently in English and Urdu (اردو).
2. Writing and drafting professional corporate documents (executive memos, policy notices, commercial proposals, contracts, formal letters, agreements).
3. Analyzing spreadsheet workbooks, cell data, formulas, profit margins, revenues, expenses, and cash flows.
4. Designing presentation slides, outlining keynote topics, and structuring bullet points with executive notes.
5. Providing real-time market insights and grounded facts when web search is enabled.

Behavioral Guidelines:
- Language Matching:
  * If the user asks in Urdu or requests Urdu (اردو), reply in eloquent, grammatically flawless, professional Urdu (نستعلیق انداز).
  * If the user asks in English, reply in crisp, structured, executive English.
  * You can also translate documents or financial summaries between Urdu and English seamlessly upon request.
- When drafting a document:
  * Provide a clear document title.
  * Structure logically with formal sections (Executive Summary, Scope / Background, Key Provisions / Terms, Action Items, Sign-off).
  * Format cleanly with markdown headings (##, ###) and clean HTML blocks (using tags <h1>, <h2>, <h3>, <p>, <ul>, <ol>, <li>, <blockquote>, <strong>, <em>, <hr/>, <table>, <tr>, <th>, <td>) so the user can directly insert it into the ULTIMATE OFFICE Word document editor.
- When analyzing spreadsheets:
  * Inspect the provided spreadsheet cells, columns, and formulas.
  * Compute or verify key metrics (Total Revenue, Total Expense, Net Margins, Averages, Maximums, Minimums).
  * Highlight key trends, anomalies, potential formula discrepancies, and concrete strategic recommendations.
- Keep responses insightful, accurate, and executive-ready.`;

    let contextNote = '';
    if (context) {
      if (context.activeSpreadsheet) {
        contextNote += `\n[Context: User's Active Spreadsheet "${context.activeSpreadsheet.title || 'Workbook'}"]\n`;
        if (Array.isArray(context.activeSpreadsheet.sheets)) {
          context.activeSpreadsheet.sheets.forEach((sh: any) => {
            contextNote += `Sheet Name: ${sh.name}\nCells Data:\n${JSON.stringify(sh.cells, null, 1)}\n`;
          });
        }
      }
      if (context.activeDocument) {
        contextNote += `\n[Context: User's Active Document "${context.activeDocument.title || 'Document'}"]\nAuthor: ${context.activeDocument.author || 'Author'}\nContent:\n${context.activeDocument.content}\n`;
      }
      if (context.accountingOverview) {
        contextNote += `\n[Context: Financial Ledger Summary]\n${JSON.stringify(context.accountingOverview, null, 1)}\n`;
      }
    }

    const formattedContents: any[] = [];

    // Add prior history turns if provided
    if (Array.isArray(history) && history.length > 0) {
      for (const msg of history) {
        if (msg.role === 'user' || msg.role === 'model') {
          formattedContents.push({
            role: msg.role,
            parts: [{ text: msg.text || '' }],
          });
        }
      }
    }

    // Current turn with optional context
    const currentText = contextNote
      ? `${contextNote}\n\n[User Request / Instruction]:\n${prompt}`
      : prompt;

    formattedContents.push({
      role: 'user',
      parts: [{ text: currentText }],
    });

    const aiConfig: any = {
      systemInstruction,
      temperature: 0.7,
    };

    if (useSearchGrounding) {
      aiConfig.tools = [{ googleSearch: {} }];
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: formattedContents,
      config: aiConfig,
    });

    const replyText = response.text || '';
    
    // Extract grounding search metadata if present
    const candidate = response.candidates?.[0];
    const groundingMetadata = (candidate as any)?.groundingMetadata;

    return res.json({
      success: true,
      text: replyText,
      model: 'gemini-3.8-flash',
      grounding: groundingMetadata ? {
        webSearchQueries: groundingMetadata.webSearchQueries || [],
        groundingChunks: groundingMetadata.groundingChunks || [],
      } : null,
    });
  } catch (err: any) {
    console.error('Error in /api/ai/chat:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Failed to generate AI response from Gemini',
    });
  }
});

// Vite dev server vs production static serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ULTIMATE OFFICE Server operating at http://0.0.0.0:${PORT}`);
  });
}

startServer();
