import { Icon } from "../components/ui/Icon";
import { chatSample, chatSuggestions } from "../data/shell";

const title = chatSample.find((m) => m.from === "user")?.text ?? "Conversation";

/**
 * Full-page Ask Surfacia assistant, shared by every product. It shows the sample conversation only:
 * the assistant is not connected in this design mock, so the composer is disabled and says why.
 */
export function ChatPage() {
  return (
    <div className="chatpage">
      <aside className="chathist" aria-label="Conversations">
        <div className="chathist-top">
          <button className="btn sec" type="button" disabled title="Not connected in this design mock">
            <Icon name="chat" size={15} /> New chat
          </button>
        </div>
        <div className="chathist-list">
          <small>Conversations</small>
          <button type="button" className="conv on" aria-current="true">
            <span>{title}</span>
            <em>Example</em>
          </button>
        </div>
      </aside>

      <section className="chatmain" aria-label="Ask Surfacia">
        <header className="chathead">
          <span className="chatavatar"><Icon name="bolt" size={15} /></span>
          <div>
            <b>Ask Surfacia</b>
            <small>One assistant for Sentiness and Surfacia</small>
          </div>
          <span className="chatbadge">Example conversation</span>
        </header>

        <div className="chatscroll">
          <div className="chatthread">
            {chatSample.map((m, i) =>
              m.from === "user" ? (
                <div key={i} className="cu"><div>{m.text}</div></div>
              ) : (
                <div key={i} className="ca">
                  <span className="chatavatar"><Icon name="bolt" size={14} /></span>
                  <p>{m.text}</p>
                </div>
              ),
            )}
            <div className="chatexamples">
              <small>Questions it can help with</small>
              <ul>
                {chatSuggestions.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="chatcomposer">
          <div className="chatbox">
            <input className="input" disabled placeholder="Ask about your scans and assets" aria-label="Message" />
            <button className="btn" type="button" disabled>Send</button>
          </div>
          <p>The assistant is not connected in this design mock, so nothing can be sent.</p>
        </div>
      </section>
    </div>
  );
}
