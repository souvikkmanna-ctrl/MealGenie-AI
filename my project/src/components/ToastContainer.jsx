import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, removeToast } = useApp();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className={`toast-item ${toast.type || 'success'}`}>
          {toast.type === 'error' ? (
            <AlertCircle size={18} color="#ef4444" />
          ) : toast.type === 'info' ? (
            <Info size={18} color="#8b5cf6" />
          ) : (
            <CheckCircle2 size={18} color="#10b981" />
          )}
          <span>{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            style={{ color: 'var(--text-dim)', marginLeft: 'auto', display: 'flex', alignItems: 'center' }}
            aria-label="Close Notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};
