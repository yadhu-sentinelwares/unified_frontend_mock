import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

interface ToastItem { id: number; text: string; tone: "info" | "error" }
const Ctx = createContext<(text: string, tone?: ToastItem["tone"]) => void>(() => undefined);

/** Short feedback messages, announced to screen readers, dismissed after a few seconds. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback((text: string, tone: ToastItem["tone"] = "info") => {
    setItems((l) => [...l.slice(-2), { id: Date.now() + Math.random(), text, tone }]);
  }, []);
  useEffect(() => {
    if (!items.length) return;
    const t = setTimeout(() => setItems((l) => l.slice(1)), 4500);
    return () => clearTimeout(t);
  }, [items]);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}>{t.text}</div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
