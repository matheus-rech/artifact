// Enhanced AI service using Claude Code SDK and multiple providers
import { callGemini } from './geminiAPI.js';

// Multi-provider AI service with intelligent routing
class AIService {
  constructor() {
    this.sessions = new Map(); // Store active sessions
    this.defaultProvider = 'gemini'; // Fallback to Gemini for now
  }

  // Create a new analysis session
  createSession(documentId, documentText) {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const session = {
      id: sessionId,
      documentId,
      documentText,
      history: [],
      createdAt: new Date(),
      provider: this.defaultProvider
    };
    
    this.sessions.set(sessionId, session);
    return session;
  }

  // Get session by ID
  getSession(sessionId) {
    return this.sessions.get(sessionId);
  }

  // Analyze document structure and content
  async analyzeDocument(documentText, options = {}) {
    try {
      const prompt = this.buildDocumentAnalysisPrompt(documentText, options);
      
      const response = await callGemini(prompt, true);
      
      return {
        success: true,
        analysis: response,
        provider: 'gemini',
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Document analysis failed:', error);
      return {
        success: false,
        error: error.message,
        provider: 'gemini'
      };
    }
  }

  // Ask questions about document with citations
  async askQuestion(sessionId, question, options = {}) {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    try {
      const prompt = this.buildQuestionPrompt(
        question, 
        session.documentText, 
        session.history,
        options
      );
      
      const response = await callGemini(prompt, true);
      
      // Add to session history
      const interaction = {
        question,
        response,
        timestamp: new Date(),
        provider: 'gemini'
      };
      
      session.history.push(interaction);
      
      return {
        success: true,
        response,
        sessionId,
        provider: 'gemini'
      };
    } catch (error) {
      console.error('Question answering failed:', error);
      return {
        success: false,
        error: error.message,
        sessionId,
        provider: 'gemini'
      };
    }
  }

  // Extract figures and analyze them
  async analyzeFigures(figures, context = '') {
    try {
      const prompt = this.buildFigureAnalysisPrompt(figures, context);
      
      const response = await callGemini(prompt, true);
      
      return {
        success: true,
        analysis: response,
        provider: 'gemini'
      };
    } catch (error) {
      console.error('Figure analysis failed:', error);
      return {
        success: false,
        error: error.message,
        provider: 'gemini'
      };
    }
  }

  // Analyze tables and extract structured data
  async analyzeTables(tableText, context = '') {
    try {
      const prompt = this.buildTableAnalysisPrompt(tableText, context);
      
      const response = await callGemini(prompt, true);
      
      return {
        success: true,
        analysis: response,
        provider: 'gemini'
      };
    } catch (error) {
      console.error('Table analysis failed:', error);
      return {
        success: false,
        error: error.message,
        provider: 'gemini'
      };
    }
  }

  // Build prompts for different analysis types
  buildDocumentAnalysisPrompt(documentText, options) {
    return `
Analyze this PDF document and provide a structured overview. Return your response as JSON with the following structure:

{
  "summary": "Brief document summary",
  "documentType": "research paper | report | manual | article | other",
  "keyTopics": ["topic1", "topic2", "topic3"],
  "pageCount": estimated_page_count,
  "sections": [
    {
      "title": "section title",
      "summary": "section summary",
      "pageReference": "page X"
    }
  ],
  "figures": {
    "count": number_of_figures,
    "descriptions": ["figure description 1", "figure description 2"]
  },
  "tables": {
    "count": number_of_tables,
    "descriptions": ["table description 1", "table description 2"]
  }
}

Document text:
${documentText.substring(0, 15000)}...

${options.focus ? `Focus particularly on: ${options.focus}` : ''}
`;
  }

  buildQuestionPrompt(question, documentText, history, options) {
    const recentHistory = history.slice(-3).map(h => 
      `Q: ${h.question}\nA: ${h.response.answer || 'No answer provided'}`
    ).join('\n\n');

    return `
You are a PDF intelligence assistant. Answer the question based on the provided document text and provide specific citations.

Return your response as JSON with this structure:
{
  "answer": "detailed answer to the question",
  "citations": [
    {
      "text": "exact quoted text from document",
      "context": "surrounding context",
      "confidence": 0.95,
      "pageReference": "page X or section Y"
    }
  ],
  "sourceQuote": "most relevant direct quote supporting the answer",
  "reasoning": "brief explanation of how you arrived at this answer",
  "confidence": 0.90
}

Question: ${question}

${recentHistory ? `Recent conversation history:\n${recentHistory}\n` : ''}

Document text:
${documentText.substring(0, 20000)}...

${options.requireCitations ? 'IMPORTANT: Always include specific citations with exact quotes.' : ''}
`;
  }

  buildFigureAnalysisPrompt(figures, context) {
    return `
Analyze the provided figures from a PDF document and return structured information as JSON:

{
  "figures": [
    {
      "id": "figure_id",
      "description": "detailed description of what the figure shows",
      "type": "chart | diagram | image | table | other",
      "keyInsights": ["insight 1", "insight 2"],
      "dataPoints": ["specific data point 1", "specific data point 2"],
      "relevance": "how this figure relates to the document"
    }
  ],
  "overallAnalysis": "summary of what all figures collectively show"
}

Context: ${context}

Figures: ${JSON.stringify(figures, null, 2)}
`;
  }

  buildTableAnalysisPrompt(tableText, context) {
    return `
Analyze the table content and extract structured information as JSON:

{
  "tableStructure": {
    "headers": ["header1", "header2", "header3"],
    "rowCount": number_of_rows,
    "columnCount": number_of_columns
  },
  "keyFindings": ["finding 1", "finding 2"],
  "dataInsights": ["insight 1", "insight 2"],
  "numericSummary": {
    "totals": {},
    "averages": {},
    "trends": []
  },
  "extractedData": [
    {"column1": "value1", "column2": "value2"}
  ]
}

Context: ${context}

Table text:
${tableText}
`;
  }

  // Session management
  listSessions() {
    return Array.from(this.sessions.values());
  }

  deleteSession(sessionId) {
    return this.sessions.delete(sessionId);
  }

  clearAllSessions() {
    this.sessions.clear();
  }
}

// Export singleton instance
export const aiService = new AIService();
export default aiService;