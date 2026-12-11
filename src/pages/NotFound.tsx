import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <div className="card">
      <h4>Page not found</h4>
      <p>That address is not part of the console.</p>
      <Link className="btn" to="/">
        Back to Home
      </Link>
    </div>
  );
}
