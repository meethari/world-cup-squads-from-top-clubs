import { Component } from "react";

// Without a boundary a render error unmounts the whole tree and leaves a blank
// page with nothing but a console message.
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled rendering error", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="app">
        <h1>Something went wrong</h1>
        <p className="no-results">{this.state.error.message || String(this.state.error)}</p>
        <button type="button" className="clear-filters" onClick={() => this.setState({ error: null })}>
          Try again
        </button>
      </div>
    );
  }
}
