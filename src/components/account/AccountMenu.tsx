import { useEffect, useRef, useState } from "react";
import { accountMenu, sampleUser } from "../../data/shell";

/** Account menu shared by every product. Entries come from the accounts service (client endpoints only). */
export function AccountMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div className="account" ref={box}>
      <button className="avatar" type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Account">
        {sampleUser.initials}
      </button>
      {open && (
        <div className="menu open" role="menu">
          <div className="who">
            <b>{sampleUser.name}</b>
            <span>
              {sampleUser.role}, {sampleUser.org}
            </span>
          </div>
          <div className="grp">Account (shared by every product)</div>
          {accountMenu.map((m) => (
            <a key={m.endpoint} role="menuitem">
              <span>{m.label}</span>
              <em>{m.endpoint}</em>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
