'use client';
import { createContext, useContext, useState, useCallback } from 'react';
import { CheckIcon } from '@/components/Icons';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message }]);
    
    // إخفاء الإشعار بعد 3 ثواني
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      
      {/* حاوية الإشعارات */}
      <div className="fixed bottom-6 start-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 items-center pointer-events-none">
        {toasts.map((toast) => (
          <div 
            key={toast.id} 
            className="flex items-center gap-3 rounded-full bg-brand-900 px-6 py-3 text-white shadow-lg animate-in fade-in slide-in-from-bottom-5"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500">
              <CheckIcon width={14} height={14} className="text-white" />
            </div>
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);