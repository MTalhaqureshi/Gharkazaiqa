import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success', duration = 3500, action = null) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 7);
    const newToast = { id, message, type, action };
    setToasts((prev) => [...prev.slice(-3), newToast]);

    if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }
    return id;
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}

      <div
        aria-live="polite"
        className="fixed top-4 right-3 sm:right-6 z-[9999] flex flex-col gap-2 pointer-events-none max-w-sm w-full px-2"
      >
        {toasts.map((toast) => {
          let icon = <CheckCircle2 className="text-brand-basil shrink-0" size={16} strokeWidth={1.5} />;
          if (toast.type === 'error') {
            icon = <AlertCircle className="text-[#DC2626] shrink-0" size={16} strokeWidth={1.5} />;
          } else if (toast.type === 'warning') {
            icon = <AlertTriangle className="text-brand-goldInk shrink-0" size={16} strokeWidth={1.5} />;
          } else if (toast.type === 'info') {
            icon = <Info className="text-paper-secondary shrink-0" size={16} strokeWidth={1.5} />;
          }

          return (
            <div
              key={toast.id}
              role="alert"
              className="pointer-events-auto flex items-start justify-between gap-3 px-4 py-3 rounded-xl bg-paper-card border border-[#1F140E]/[0.12] text-paper-ink shadow-lg animate-in slide-in-from-top-2"
            >
              <div className="flex items-start gap-2.5 flex-1 min-w-0">
                <span className="mt-0.5">{icon}</span>
                <div className="text-[13px] font-medium leading-snug break-words">
                  <span>{toast.message}</span>
                  {toast.action && (
                    <button
                      onClick={() => {
                        toast.action.onClick();
                        removeToast(toast.id);
                      }}
                      className="ml-2 text-xs font-medium text-brand-saffron underline hover:no-underline"
                    >
                      {toast.action.label}
                    </button>
                  )}
                </div>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-paper-muted hover:text-paper-ink transition-colors duration-150 p-0.5 rounded shrink-0"
                aria-label="Close notification"
              >
                <X size={15} strokeWidth={1.5} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      showToast: () => {},
      removeToast: () => {}
    };
  }
  return context;
};
