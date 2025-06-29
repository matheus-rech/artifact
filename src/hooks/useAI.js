// Custom hook for AI interactions and session management
import { useState, useCallback, useRef, useEffect } from 'react';
import { aiService } from '../services/aiService.js';
import { getHistory, saveHistory, addToHistory } from '../services/storageService.js';

export const useAI = () => {
  const [currentSession, setCurrentSession] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState(null);
  const [documentAnalysis, setDocumentAnalysis] = useState(null);
  const [qaPairs, setQAPairs] = useState([]);
  const [history, setHistory] = useState([]);
  
  const sessionRef = useRef(null);

  // Load history on mount
  useEffect(() => {
    const savedHistory = getHistory();
    setHistory(savedHistory);
  }, []);

  // Create new session for document
  const createSession = useCallback((documentId, documentText, fileName) => {
    try {
      const session = aiService.createSession(documentId, documentText);
      session.fileName = fileName;
      setCurrentSession(session);
      sessionRef.current = session;
      setQAPairs([]);
      setDocumentAnalysis(null);
      setError(null);
      
      return session;
    } catch (err) {
      setError(`Failed to create AI session: ${err.message}`);
      return null;
    }
  }, []);

  // Analyze document structure and content
  const analyzeDocument = useCallback(async (documentText, options = {}) => {
    if (!documentText) {
      setError('No document text provided for analysis');
      return null;
    }

    setIsAnalyzing(true);
    setError(null);
    
    try {
      const result = await aiService.analyzeDocument(documentText, options);
      
      if (result.success) {
        setDocumentAnalysis(result.analysis);
        
        // Save to history
        const historyItem = {
          id: `analysis_${Date.now()}`,
          type: 'analysis',
          timestamp: new Date().toISOString(),
          fileName: currentSession?.fileName || 'Unknown',
          analysis: result.analysis,
          provider: result.provider
        };
        
        addToHistory(historyItem);
        setHistory(prev => [historyItem, ...prev]);
        
        return result.analysis;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(`Analysis failed: ${err.message}`);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, [currentSession]);

  // Ask question about document
  const askQuestion = useCallback(async (question, options = {}) => {
    if (!currentSession) {
      setError('No active session. Please upload a document first.');
      return null;
    }

    if (!question.trim()) {
      setError('Please enter a question');
      return null;
    }

    setIsAsking(true);
    setError(null);
    
    try {
      const result = await aiService.askQuestion(
        currentSession.id, 
        question, 
        { requireCitations: true, ...options }
      );
      
      if (result.success) {
        const qaPair = {
          id: `qa_${Date.now()}`,
          question: question.trim(),
          answer: result.response,
          timestamp: new Date(),
          provider: result.provider,
          sessionId: currentSession.id
        };
        
        setQAPairs(prev => [...prev, qaPair]);
        
        // Save to history
        const historyItem = {
          id: qaPair.id,
          type: 'qa',
          timestamp: qaPair.timestamp.toISOString(),
          fileName: currentSession.fileName || 'Unknown',
          question: qaPair.question,
          answer: qaPair.answer,
          provider: qaPair.provider
        };
        
        addToHistory(historyItem);
        setHistory(prev => [historyItem, ...prev]);
        
        return qaPair;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(`Question failed: ${err.message}`);
      return null;
    } finally {
      setIsAsking(false);
    }
  }, [currentSession]);

  // Analyze figures with AI
  const analyzeFigures = useCallback(async (figures, context = '') => {
    if (!figures || figures.length === 0) {
      setError('No figures provided for analysis');
      return null;
    }

    setIsAnalyzing(true);
    setError(null);
    
    try {
      const result = await aiService.analyzeFigures(figures, context);
      
      if (result.success) {
        // Save to history
        const historyItem = {
          id: `figures_${Date.now()}`,
          type: 'figure_analysis',
          timestamp: new Date().toISOString(),
          fileName: currentSession?.fileName || 'Unknown',
          figureCount: figures.length,
          analysis: result.analysis,
          provider: result.provider
        };
        
        addToHistory(historyItem);
        setHistory(prev => [historyItem, ...prev]);
        
        return result.analysis;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(`Figure analysis failed: ${err.message}`);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, [currentSession]);

  // Analyze tables with AI
  const analyzeTables = useCallback(async (tableText, context = '') => {
    if (!tableText) {
      setError('No table text provided for analysis');
      return null;
    }

    setIsAnalyzing(true);
    setError(null);
    
    try {
      const result = await aiService.analyzeTables(tableText, context);
      
      if (result.success) {
        // Save to history
        const historyItem = {
          id: `table_${Date.now()}`,
          type: 'table_analysis',
          timestamp: new Date().toISOString(),
          fileName: currentSession?.fileName || 'Unknown',
          analysis: result.analysis,
          provider: result.provider
        };
        
        addToHistory(historyItem);
        setHistory(prev => [historyItem, ...prev]);
        
        return result.analysis;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(`Table analysis failed: ${err.message}`);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, [currentSession]);

  // Get session history
  const getSessionHistory = useCallback(() => {
    if (!currentSession) return [];
    return qaPairs;
  }, [currentSession, qaPairs]);

  // Clear current session
  const clearSession = useCallback(() => {
    if (currentSession) {
      aiService.deleteSession(currentSession.id);
    }
    setCurrentSession(null);
    sessionRef.current = null;
    setQAPairs([]);
    setDocumentAnalysis(null);
    setError(null);
  }, [currentSession]);

  // Clear all history
  const clearAllHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  // Export current session
  const exportSession = useCallback(() => {
    if (!currentSession) return null;
    
    return {
      sessionId: currentSession.id,
      fileName: currentSession.fileName,
      createdAt: currentSession.createdAt,
      documentAnalysis,
      qaPairs,
      exportedAt: new Date()
    };
  }, [currentSession, documentAnalysis, qaPairs]);

  return {
    // State
    currentSession,
    isAnalyzing,
    isAsking,
    error,
    documentAnalysis,
    qaPairs,
    history,
    
    // Actions
    createSession,
    analyzeDocument,
    askQuestion,
    analyzeFigures,
    analyzeTables,
    getSessionHistory,
    clearSession,
    clearAllHistory,
    exportSession,
    
    // Utilities
    setError,
    clearError: () => setError(null),
    
    // Computed
    hasSession: !!currentSession,
    hasAnalysis: !!documentAnalysis,
    totalQuestions: qaPairs.length,
    isActive: !!currentSession && !isAnalyzing && !isAsking
  };
};