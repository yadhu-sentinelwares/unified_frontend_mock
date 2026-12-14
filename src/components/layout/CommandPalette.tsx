import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../ui/Icon";
import { products } from "../../data";
import { pagePath } from "../../lib/nav";

/** Ctrl K page search across both products. Navigation only; nothing is called. */
export function CommandPalette({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const all = useMemo(
    () => [
      { to: "/chatbot", label: "Ask Surfacia", where: "Assistant", hay: "ask surfacia assistant chatbot chat" },
      ...products.flatMap((p) =>
        p.sections.flatMap((s) =>
          s.items.map((i) => ({ to: pagePath(p.id, s.id, i.id), label: i.label, where: `${p.name} / ${s.label}`, hay: `${i.label} ${s.label} ${p.name} ${i.desc}`.toLowerCase() })),
        ),
      ),
    ],
    [],
  );
  const hits = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return all.filter((r) => words.every((w) => r.hay.includes(w))).slice(0, 12);
  }, [all, q]);

  useEffect(() => input.current?.focus(), []);
  useEffect(() => setAt(0), [q]);

  const go = (to: string) => {
    onClose();
    navigate(to);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") (e.preventDefault(), setAt((a) => Math.min(hits.length - 1, a + 1)));
    else if (e.key === "ArrowUp") (e.preventDefault(), setAt((a) => Math.max(0, a - 1)));
    else if (e.key === "Enter" && hits[at]) go(hits[at].to);
  };

  return (
    <div className="pal-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pal" role="dialog" aria-modal="true" aria-label="Search pages" onKeyDown={onKey}>
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search pages in Sentiness and Surfacia"
          aria-label="Search pages"
          role="combobox"
          aria-expanded="true"
          aria-controls="pal-list"
        />
        {hits.length === 0 ? (
          <div className="none">No page matches.</div>
        ) : (
          <ul id="pal-list" role="listbox">
            {hits.map((h, i) => (
              <li key={h.to} role="option" aria-selected={i === at}>
                <button type="button" aria-selected={i === at} onMouseEnter={() => setAt(i)} onClick={() => go(h.to)}>
                  <Icon name="chevron" size={13} />
                  {h.label}
                  <small>{h.where}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
