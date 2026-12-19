import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { initialLang } from "./language";
import { strings } from "./strings";
import "./styles.css";
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    const t = strings[initialLang()];
    return this.state.failed ? (
      <main className="error-page">
        <h1>{t.errorTitle}</h1>
        <p>{t.errorText}</p>
        <button onClick={() => window.location.reload()}>
          {t.errorReload}
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
