import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          gap: 16,
          fontFamily: "system-ui, sans-serif",
          color: "#374151",
        }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>
            Что-то пошло не так
          </h1>
          <p style={{ fontSize: 14, color: "#6b7280", margin: 0, maxWidth: 400, textAlign: "center" }}>
            {this.state.error?.message ?? "Произошла непредвиденная ошибка"}
          </p>
          <button
            onClick={this.handleReset}
            style={{
              padding: "10px 24px",
              border: "none",
              borderRadius: 8,
              background: "#3b4de8",
              color: "#fff",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Попробовать снова
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
