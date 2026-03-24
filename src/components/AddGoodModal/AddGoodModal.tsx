import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { addGoodSchema, type AddGoodErrors, type NewGood } from "../../lib/addGoodSchema";
import "./AddGoodModal.scss";

// ─── Field config ──────────────────────────────────────────────────────────────
interface FieldConfig {
  field: keyof NewGood;
  label: string;
  type: "text" | "number";
  placeholder: string;
}

const FIELDS: FieldConfig[] = [
  { field: "title", label: "Наименование", type: "text",   placeholder: "Введите наименование" },
  { field: "price", label: "Цена, ₽",      type: "number", placeholder: "0.00" },
  { field: "brand", label: "Вендор",       type: "text",   placeholder: "Введите вендора" },
  { field: "sku",   label: "Артикул",      type: "text",   placeholder: "Введите артикул" },
];

// All form values are stored as strings; zod coerces price to number on submit
type FormValues = Record<keyof NewGood, string>;
const EMPTY: FormValues = { title: "", price: "", brand: "", sku: "" };

// ─── Props ─────────────────────────────────────────────────────────────────────
interface Props {
  onClose: () => void;
  onSave:  (values: NewGood) => void;
}

// ─── Component ─────────────────────────────────────────────────────────────────
export const AddGoodModal = ({ onClose, onSave }: Props) => {
  const [values,    setValues]    = useState<FormValues>(EMPTY);
  const [errors,    setErrors]    = useState<AddGoodErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const validateField = (field: keyof NewGood, value: string) => {
    const result = addGoodSchema.shape[field].safeParse(value);
    setErrors((prev) => ({
      ...prev,
      [field]: result.success ? undefined : result.error.issues[0].message,
    }));
  };

  const handleChange = (field: keyof NewGood) => (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setValues((prev) => ({ ...prev, [field]: value }));
    if (submitted) validateField(field, value);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    const result = addGoodSchema.safeParse(values);
    if (!result.success) {
      const fieldErrors: AddGoodErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof NewGood;
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    onSave(result.data);
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={(e) => e.stopPropagation()}>

        <div className="modal__header">
          <h2 className="modal__title" id="modal-title">Добавить товар</h2>
          <button className="modal__close" type="button" onClick={onClose} aria-label="Закрыть">✕</button>
        </div>

        <form className="modal__body" onSubmit={handleSubmit} noValidate>
          {FIELDS.map(({ field, label, type, placeholder }) => (
            <div key={field} className="modal-field">
              <label className="modal-field__label" htmlFor={`modal-${field}`}>{label}</label>
              <input
                id={`modal-${field}`}
                className={`modal-field__input${errors[field] ? " modal-field__input--error" : ""}`}
                type={type}
                placeholder={placeholder}
                value={values[field]}
                onChange={handleChange(field)}
                onBlur={() => submitted && validateField(field, values[field])}
                min={type === "number" ? "0" : undefined}
                step={type === "number" ? "0.01" : undefined}
                aria-invalid={Boolean(errors[field])}
                aria-describedby={errors[field] ? `modal-${field}-error` : undefined}
              />
              {errors[field] && (
                <span className="modal-field__error" id={`modal-${field}-error`}>{errors[field]}</span>
              )}
            </div>
          ))}

          <div className="modal__footer">
            <button type="button" className="modal__btn modal__btn--cancel" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="modal__btn modal__btn--save">
              Сохранить
            </button>
          </div>
        </form>

      </div>
    </div>,
    document.body,
  );
};
