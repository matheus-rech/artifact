import React, { memo, useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

const TOAST_TYPES = {
  success: { icon: CheckCircle, color: 'green' },
  error: { icon: XCircle, color: 'red' },
  warning: { icon: AlertCircle, color: 'yellow' },
  info: { icon: Info, color: 'blue' }
};

const Toast = memo(({ 
  id,
  type = 'info',
  title,
  message,
  duration = 5000,
  onClose,
  action = null
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const { icon: IconComponent, color } = TOAST_TYPES[type] || TOAST_TYPES.info;

  useEffect(() => {
    // Animate in
    setTimeout(() => setIsVisible(true), 100);

    // Auto dismiss
    if (duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration]);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      onClose && onClose(id);
    }, 300);
  };

  const colorClasses = {
    green: 'bg-green-500/20 border-green-500/30 text-green-300',
    red: 'bg-red-500/20 border-red-500/30 text-red-300',
    yellow: 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300',
    blue: 'bg-blue-500/20 border-blue-500/30 text-blue-300'
  };

  return (
    <div className={`
      toast-item transform transition-all duration-300 ease-out
      ${isVisible && !isLeaving ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
      ${isLeaving ? 'scale-95' : ''}
    `}>
      <div className={`
        glass-panel p-4 border rounded-lg shadow-lg min-w-[320px] max-w-md
        ${colorClasses[color]}
      `}>
        <div className="flex items-start gap-3">
          <IconComponent className={`w-5 h-5 mt-0.5 text-${color}-400 flex-shrink-0`} />
          
          <div className="flex-1 min-w-0">
            {title && (
              <h4 className={`font-medium text-${color}-200 mb-1`}>
                {title}
              </h4>
            )}
            <p className={`text-sm text-${color}-300 leading-relaxed`}>
              {message}
            </p>
            
            {action && (
              <div className="mt-3">
                {action}
              </div>
            )}
          </div>

          <button
            onClick={handleClose}
            className={`text-${color}-400 hover:text-${color}-200 transition-colors flex-shrink-0`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
});

Toast.displayName = 'Toast';

export default Toast;