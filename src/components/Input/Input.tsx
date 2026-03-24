import { type InputHTMLAttributes, type ReactNode } from "react";
import "./Input.scss";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  onRightIconClick?: () => void;
  rightIconLabel?: string;
  error?: string;
}

export const Input = ({
  label,
  leftIcon,
  rightIcon,
  onRightIconClick,
  rightIconLabel,
  error,
  ...rest
}: InputProps) => (
  <div className="input-field">
    {label && <label className="input-label">{label}</label>}
    <div className="input-wrap" data-error={Boolean(error)}>
      {leftIcon && (
        <span className="input-icon input-icon--left">{leftIcon}</span>
      )}
      <input
        className="input-element"
        data-has-left={Boolean(leftIcon)}
        data-has-right={Boolean(rightIcon)}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      {rightIcon && (
        <span
          className="input-icon input-icon--right"
          onClick={onRightIconClick}
          role={onRightIconClick ? "button" : undefined}
          tabIndex={onRightIconClick ? 0 : undefined}
          aria-label={rightIconLabel}
          onKeyDown={
            onRightIconClick
              ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onRightIconClick(); } }
              : undefined
          }
        >
          {rightIcon}
        </span>
      )}
    </div>
    {error && <span className="input-error">{error}</span>}
  </div>
);
