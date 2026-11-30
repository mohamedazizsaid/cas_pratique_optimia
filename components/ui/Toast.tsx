'use client';
import React, { createContext, useCallback, useContext, useState } from 'react';
import clsx from 'clsx';
import { CheckCircle, Info, AlertTriangle, X } from 'lucide-react';

export type ToastVariant = 'succes' | 'info' | 'alerte';

interface ToastItem {
  id: string;
  variant: ToastVariant;
  message: string;
}

interface ToastContextValue {
  addToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const variantStyles: Record<ToastVariant, string> = {
  succes: 'bg-green-50 border-sauge text-sauge',
  info: 'bg-lagon-pale border-lagon text-lagon',
  alerte: 'bg-amber-50 border-ambre text-ambre',
};

const VariantIcon: Record<ToastVariant, React.ReactNode> = {
  succes: <CheckCircle size={16} aria-hidden />,
  info: <Info size={16} aria-hidden />,
  alerte: <AlertTriangle size={16} aria-hidden />,
};

function ToastItem({ item, onRemove }: { item: ToastItem; onRemove: (id: string) => void }) {
  React.useEffect(() => {
    const t = setTimeout(() => onRemove(item.id), 4000);
    return () => clearTimeout(t);
  }, [item.id, onRemove]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={clsx(
        'flex items-center gap-2 px-4 py-3 rounded-[var(--r-md)] border shadow-[var(--shadow-2)]',
        'text-sm font-medium animate-[slideUp_0.3s_ease]',
        variantStyles[item.variant]
      )}
    >
      {VariantIcon[item.variant]}
      <span className="flex-1">{item.message}</span>
      <button
        onClick={() => onRemove(item.id)}
        aria-label="Fermer"
        className="ml-2 opacity-60 hover:opacity-100"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    setToasts((prev) => [...prev, { id, variant, message }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-50 w-80">
        {toasts.map((t) => (
          <ToastItem key={t.id} item={t} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast doit être utilisé dans un ToastProvider');
  return ctx;
}
