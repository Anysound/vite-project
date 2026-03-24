import { useEffect } from "react";
import "./Toast.scss";

const IcoCheck = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

interface Props {
  message:   string;
  onClose:   () => void;
  duration?: number;
}

export const Toast = ({ message, onClose, duration = 3000 }: Props) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className="toast" role="alert" aria-live="polite">
      <span className="toast__icon"><IcoCheck /></span>
      <span className="toast__message">{message}</span>
      <button className="toast__close" onClick={onClose} aria-label="Закрыть уведомление">✕</button>
    </div>
  );
};
