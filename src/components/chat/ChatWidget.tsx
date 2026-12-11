import { useState } from "react";
import { Icon } from "../ui/Icon";
import { chatSample, chatSuggestions } from "../../data/shell";

/** The Ask Surfacia assistant, common to every product. Static sample conversation only. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="fab" type="button" onClick={() => setOpen((o) => !o)}>
        <Icon name="chat" size={18} /> Ask Surfacia
      </button>
      {open && (
        <section className="chat open" aria-label="Ask Surfacia">
          <header>
            <div>
              <b>Ask Surfacia</b>
              <small>Shared assistant, same in every product</small>
            </div>
            <button className="viewbtn chat-x" type="button" onClick={() => setOpen(false)} aria-label="Close">
              &times;
            </button>
          </header>
          <div className="msgs">
            {chatSample.map((m, i) => (
              <div key={i} className={`m ${m.from === "user" ? "u" : "a"}`}>
                {m.text}
              </div>
            ))}
          </div>
          <div className="chips">
            {chatSuggestions.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
          <div className="in">
            <div>Ask about your scans and assets</div>
            <button className="btn" type="button">
              Send
            </button>
          </div>
        </section>
      )}
    </>
  );
}
