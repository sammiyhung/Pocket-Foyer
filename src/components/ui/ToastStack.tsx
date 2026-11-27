import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = usePlatform();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[70] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertCircle : Info;
        const toneStyles =
          toast.tone === 'success'
            ? 'bg-[#181522] text-[#FCFBF7] border-[#DDF44A]/40'
            : toast.tone === 'error'
            ? 'bg-[#991B1B] text-white border-red-300/30'
            : 'bg-white text-[#181522] border-[#181522]/15';

        const iconColor =
          toast.tone === 'success'
            ? 'text-[#DDF44A]'
            : toast.tone === 'error'
            ? 'text-red-200'
            : 'text-[#6842D9]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-xl border px-4 py-3 shadow-lg flex items-start gap-3 ${toneStyles}`}
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="text-xs opacity-80 mt-0.5 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100 p-1 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
