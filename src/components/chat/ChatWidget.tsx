import { Link, useLocation } from "react-router-dom";
import { Icon } from "../ui/Icon";

/** Floating shortcut to the assistant page, on every page except the assistant page itself. */
export function ChatWidget() {
  const { pathname } = useLocation();
  if (pathname === "/chatbot") return null;
  return (
    <Link className="fab" to="/chatbot" title="Open the assistant">
      <Icon name="chat" size={18} /> Ask Surfacia
    </Link>
  );
}
