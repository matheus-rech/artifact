import React, { memo } from 'react';
import Toast from './Toast';

const ToastContainer = memo(({ toasts = [], onRemoveToast }) => {
  if (!toasts.length) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] space-y-2">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          {...toast}
          onClose={onRemoveToast}
        />
      ))}
    </div>
  );
});

ToastContainer.displayName = 'ToastContainer';

export default ToastContainer;