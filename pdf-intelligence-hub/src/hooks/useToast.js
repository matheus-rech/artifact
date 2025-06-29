import { useState, useCallback } from 'react';

export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toast) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newToast = {
      id,
      type: 'info',
      duration: 5000,
      ...toast
    };

    setToasts(prev => [...prev, newToast]);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  // Convenience methods
  const success = useCallback((message, options = {}) => {
    return addToast({
      type: 'success',
      message,
      ...options
    });
  }, [addToast]);

  const error = useCallback((message, options = {}) => {
    return addToast({
      type: 'error',
      message,
      duration: 8000, // Errors stay longer
      ...options
    });
  }, [addToast]);

  const warning = useCallback((message, options = {}) => {
    return addToast({
      type: 'warning',
      message,
      duration: 6000,
      ...options
    });
  }, [addToast]);

  const info = useCallback((message, options = {}) => {
    return addToast({
      type: 'info',
      message,
      ...options
    });
  }, [addToast]);

  // Promise-based toasts for async operations
  const promise = useCallback(async (promise, options = {}) => {
    const {
      loading = 'Loading...',
      success: successMessage = 'Operation completed!',
      error: errorMessage = 'Operation failed!'
    } = options;

    const loadingToastId = addToast({
      type: 'info',
      message: loading,
      duration: 0 // Don't auto-dismiss
    });

    try {
      const result = await promise;
      
      // Remove loading toast
      removeToast(loadingToastId);
      
      // Show success
      success(typeof successMessage === 'function' 
        ? successMessage(result) 
        : successMessage
      );
      
      return result;
    } catch (err) {
      // Remove loading toast
      removeToast(loadingToastId);
      
      // Show error
      error(typeof errorMessage === 'function' 
        ? errorMessage(err) 
        : errorMessage
      );
      
      throw err;
    }
  }, [addToast, removeToast, success, error]);

  return {
    toasts,
    addToast,
    removeToast,
    clearAllToasts,
    success,
    error,
    warning,
    info,
    promise
  };
};