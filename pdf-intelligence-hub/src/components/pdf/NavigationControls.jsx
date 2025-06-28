import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const NavigationControls = ({ 
  currentPage, 
  totalPages, 
  onPrevious, 
  onNext,
  children 
}) => {
  return (
    <div className="flex items-center justify-between gap-4 p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
      <button
        onClick={onPrevious}
        disabled={currentPage <= 1}
        className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 disabled:bg-white/5 disabled:text-gray-500 text-white rounded-lg transition-colors disabled:cursor-not-allowed"
      >
        <ChevronLeft className="w-4 h-4" />
        Previous
      </button>

      <div className="flex items-center gap-4">
        {children}
        
        <div className="text-center">
          <span className="text-white font-medium">
            Page {currentPage} of {totalPages}
          </span>
        </div>
      </div>

      <button
        onClick={onNext}
        disabled={currentPage >= totalPages}
        className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 disabled:bg-white/5 disabled:text-gray-500 text-white rounded-lg transition-colors disabled:cursor-not-allowed"
      >
        Next
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

export default NavigationControls;