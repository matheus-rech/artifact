import React, { useState, useCallback } from 'react';
import { Send, Loader2, MessageCircle } from 'lucide-react';

const QuestionInput = ({ 
  onAskQuestion, 
  isAsking = false, 
  disabled = false,
  placeholder = "Ask a question about the document..."
}) => {
  const [question, setQuestion] = useState('');

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (question.trim() && !isAsking && !disabled) {
      onAskQuestion(question.trim());
      setQuestion('');
    }
  }, [question, isAsking, disabled, onAskQuestion]);

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }, [handleSubmit]);

  return (
    <div className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <MessageCircle className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white">Ask About Document</h3>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            disabled={disabled || isAsking}
            className={`w-full p-4 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 
              focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent
              resize-none transition-all duration-200 ${
                disabled ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            rows={3}
            maxLength={1000}
          />
          <div className="absolute bottom-2 right-2 text-xs text-gray-400">
            {question.length}/1000
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-400">
            {disabled 
              ? 'Please upload a document first' 
              : 'Press Enter to send, Shift+Enter for new line'
            }
          </div>
          
          <button
            type="submit"
            disabled={!question.trim() || isAsking || disabled}
            className={`glass-button flex items-center gap-2 ${
              (!question.trim() || isAsking || disabled) 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:bg-blue-600/20'
            }`}
          >
            {isAsking ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Asking...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Ask Question
              </>
            )}
          </button>
        </div>
      </form>
      
      {/* Suggested questions */}
      <div className="mt-4 pt-4 border-t border-white/10">
        <p className="text-sm text-gray-400 mb-2">Suggested questions:</p>
        <div className="flex flex-wrap gap-2">
          {[
            "What is the main topic of this document?",
            "Summarize the key findings",
            "What are the main conclusions?",
            "Extract important data points"
          ].map((suggestion, index) => (
            <button
              key={index}
              onClick={() => setQuestion(suggestion)}
              disabled={disabled || isAsking}
              className="text-xs px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/20 
                rounded-full text-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuestionInput;