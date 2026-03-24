import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "./components/Input";
import { IconUser, IconLock, IconX, IconEye, IconWave } from "./icons";
import { loginSchema, type LoginErrors } from "./lib/loginSchema";
import { setToken } from "./lib/auth";
import { API, loginResponseSchema, apiErrorSchema } from "./lib/api";
import "./LoginForm.scss";

export const LoginForm = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Validate a single field and update only its error slot
  const validateField = (field: keyof LoginErrors, value: string) => {
    const result = loginSchema.shape[field].safeParse(value);
    setErrors((prev) => ({
      ...prev,
      [field]: result.success ? undefined : result.error.issues[0].message,
    }));
  };

  // Full validation on submit
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setApiError(null);

    const result = loginSchema.safeParse({ login, password });

    if (!result.success) {
      const fieldErrors: LoginErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof LoginErrors;
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const res = await fetch(API.login, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: login,
          password: password,
          expiresInMins: 30,
        }),
        credentials: "omit",
      });

      const raw: unknown = await res.json();

      if (!res.ok) {
        const parsed = apiErrorSchema.safeParse(raw);
        setApiError(parsed.success ? parsed.data.message : "Неверный логин или пароль");
        return;
      }

      const data = loginResponseSchema.parse(raw);
      setToken(data.accessToken, remember);
      navigate("/goods");
    } catch (err) {
      if (err instanceof Error && err.name === "ZodError") {
        setApiError("Сервер вернул неожиданный ответ");
      } else {
        setApiError("Ошибка сети. Попробуйте ещё раз.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <div className="card">
        <div className="logo">
          <IconWave />
        </div>

        <h1>Добро пожаловать!</h1>
        <p className="subtitle">Пожалуйста, авторизируйтесь</p>

        <form onSubmit={handleSubmit} noValidate>
          <Input
            label="Логин"
            value={login}
            placeholder="Введите логин"
            aria-label="Логин"
            leftIcon={<IconUser />}
            rightIcon={login ? <IconX /> : undefined}
            onRightIconClick={() => {
              setLogin("");
              if (submitted) validateField("login", "");
            }}
            rightIconLabel="Очистить логин"
            error={errors.login}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              setLogin(e.target.value);
              if (submitted) validateField("login", e.target.value);
            }}
            onBlur={() => submitted && validateField("login", login)}
          />

          <Input
            label="Пароль"
            type={showPassword ? "text" : "password"}
            value={password}
            placeholder="Введите пароль"
            aria-label="Пароль"
            leftIcon={<IconLock />}
            rightIcon={<IconEye crossed={!showPassword} />}
            onRightIconClick={() => setShowPassword((v) => !v)}
            rightIconLabel={showPassword ? "Скрыть пароль" : "Показать пароль"}
            error={errors.password}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              setPassword(e.target.value);
              if (submitted) validateField("password", e.target.value);
            }}
            onBlur={() => submitted && validateField("password", password)}
          />

          <div className="remember">
            <label className="checkbox-wrap">
              <input
                type="checkbox"
                checked={remember}
                onChange={() => setRemember((v) => !v)}
              />
              <span className="checkbox-box" />
              <span>Запомнить данные</span>
            </label>
          </div>

          {apiError && <p className="api-error">{apiError}</p>}

          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Вход..." : "Войти"}
          </button>
        </form>

        <div className="divider">или</div>

        <p className="signup">
          Нет аккаунта? <a href="#">Создать</a>
        </p>
      </div>
    </div>
  );
};
