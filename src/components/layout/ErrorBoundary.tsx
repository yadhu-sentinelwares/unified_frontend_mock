import { Component, type ErrorInfo, type ReactNode } from "react";

interface State { error: Error | null }

/** Catches a page that fails to draw, so the shell, navigation and top bar stay usable. */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Page failed to render", error, info.componentStack);
  }

  componentDidUpdate(prev: { resetKey: string }) {
    // Moving to another page clears the error.
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="errpanel" role="alert">
        <h2>This page could not be shown</h2>
        <p>Something went wrong while drawing it. The rest of the console still works.</p>
        <div className="row">
          <button className="btn" type="button" onClick={() => this.setState({ error: null })}>Try again</button>
          <a className="btn sec" href="/">Go to Home</a>
        </div>
      </div>
    );
  }
}
