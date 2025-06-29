import React, { memo } from 'react';
import { Brain, Quote, CheckCircle, Clock, Copy, ExternalLink } from 'lucide-react';

const AnswerDisplay = memo(({ 
  qaPairs = [], 
  isAsking = false,
  onCitationClick,
  onCopyAnswer 
}) => {
  if (qaPairs.length === 0 && !isAsking) {
    return (
      <div className="glass-panel p-6 text-center">
        <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-400">Ask a question to get AI-powered answers with citations</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {qaPairs.map((qa) => (
        <QAItem 
          key={qa.id} 
          qa={qa} 
          onCitationClick={onCitationClick}
          onCopyAnswer={onCopyAnswer}
        />
      ))}
      
      {isAsking && (
        <div className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-white font-medium">AI is analyzing...</span>
          </div>
          <div className="bg-white/5 rounded-lg p-4">
            <div className="space-y-2">
              <div className="h-4 bg-white/10 rounded animate-pulse" />
              <div className="h-4 bg-white/10 rounded animate-pulse w-3/4" />
              <div className="h-4 bg-white/10 rounded animate-pulse w-1/2" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

const QAItem = memo(({ qa, onCitationClick, onCopyAnswer }) => {
  const handleCopyAnswer = () => {
    const answerText = typeof qa.answer === 'string' ? qa.answer : qa.answer.answer || 'No answer available';
    navigator.clipboard.writeText(answerText);
    onCopyAnswer && onCopyAnswer(qa.id);
  };

  const answer = typeof qa.answer === 'string' ? qa.answer : qa.answer;
  const hasStructuredAnswer = answer && typeof answer === 'object';

  return (
    <div className="glass-panel p-6 space-y-4">
      {/* Question */}
      <div className="border-l-4 border-blue-500 pl-4">
        <h4 className="text-white font-medium mb-2">Question:</h4>
        <p className="text-gray-300">{qa.question}</p>
      </div>

      {/* Answer */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-green-400" />
            <h4 className="text-white font-medium">Answer:</h4>
            <span className="text-xs px-2 py-1 bg-green-600/20 text-green-300 rounded-full">
              {qa.provider || 'AI'}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyAnswer}
              className="text-gray-400 hover:text-white transition-colors p-1"
              title="Copy answer"
            >
              <Copy className="w-4 h-4" />
            </button>
            
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Clock className="w-3 h-3" />
              {qa.timestamp?.toLocaleTimeString() || 'Now'}
            </div>
          </div>
        </div>

        <div className="bg-white/5 rounded-lg p-4 space-y-4">
          {hasStructuredAnswer ? (
            <>
              {/* Main Answer */}
              <div className="text-gray-200 leading-relaxed">
                {answer.answer || 'No answer provided'}
              </div>

              {/* Source Quote */}
              {answer.sourceQuote && (
                <div className="border border-yellow-500/30 bg-yellow-500/10 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Quote className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm font-medium text-yellow-400">Key Quote:</span>
                  </div>
                  <blockquote className="text-yellow-200 italic">
                    "{answer.sourceQuote}"
                  </blockquote>
                </div>
              )}

              {/* Citations */}
              {answer.citations && answer.citations.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-400" />
                    Citations ({answer.citations.length}):
                  </h5>
                  
                  <div className="space-y-2">
                    {answer.citations.map((citation, index) => (
                      <CitationItem 
                        key={index} 
                        citation={citation} 
                        index={index}
                        onCitationClick={onCitationClick}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Confidence & Reasoning */}
              <div className="flex items-center justify-between text-sm text-gray-400 pt-2 border-t border-white/10">
                {answer.confidence && (
                  <div className="flex items-center gap-2">
                    <span>Confidence:</span>
                    <div className="flex items-center gap-1">
                      <div className="w-16 h-2 bg-white/20 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full"
                          style={{ width: `${(answer.confidence * 100)}%` }}
                        />
                      </div>
                      <span>{Math.round(answer.confidence * 100)}%</span>
                    </div>
                  </div>
                )}
                
                {answer.reasoning && (
                  <div className="text-xs italic max-w-md text-right">
                    {answer.reasoning}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-gray-200 leading-relaxed">
              {answer || 'No answer provided'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

const CitationItem = memo(({ citation, index, onCitationClick }) => {
  const handleClick = () => {
    onCitationClick && onCitationClick(citation, index);
  };

  return (
    <div 
      className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 cursor-pointer hover:bg-blue-500/20 transition-colors"
      onClick={handleClick}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="text-sm text-blue-300 mb-1">
            "{citation.text}"
          </div>
          
          {citation.context && (
            <div className="text-xs text-gray-400 truncate">
              Context: {citation.context}
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2 text-xs text-blue-400 flex-shrink-0">
          {citation.pageReference && (
            <span className="bg-blue-600/20 px-2 py-1 rounded">
              {citation.pageReference}
            </span>
          )}
          
          {citation.confidence && (
            <span>{Math.round(citation.confidence * 100)}%</span>
          )}
          
          <ExternalLink className="w-3 h-3" />
        </div>
      </div>
    </div>
  );
});

AnswerDisplay.displayName = 'AnswerDisplay';
QAItem.displayName = 'QAItem';
CitationItem.displayName = 'CitationItem';

export default AnswerDisplay;