import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Navigate, useLocation, useNavigate } from "react-router";
import { authSchema } from "../schemas/forms";
import type { LoginData } from "../schemas/forms";
import { useAuth } from "../context/authContext";
import { errorMessage } from "../api/httpClient";
import "./LoginPage.scss";
export function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from: unknown = location.state?.from;
  const target =
    typeof from === "string" && from.startsWith("/") && !from.startsWith("//")
      ? from
      : "/profile";
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginData>({ resolver: zodResolver(authSchema) });
  if (auth.isAuthenticated) return <Navigate to={target} replace />;
  async function submit(data: LoginData) {
    try {
      await auth.login(data.username, data.password);
      navigate(target, { replace: true });
    } catch (e) {
      setError("root", { message: errorMessage(e) });
    }
  }
  return (
    <section className="login-page">
      <h1>Вхід</h1>
      <p>Навчальний акаунт DummyJSON: emilys / emilyspass</p>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <fieldset disabled={isSubmitting}>
          <label>
            Ім’я користувача
            <input autoComplete="username" {...register("username")} />
            <span role="alert">{errors.username?.message}</span>
          </label>
          <label>
            Пароль
            <input
              type="password"
              autoComplete="current-password"
              {...register("password")}
            />
            <span role="alert">{errors.password?.message}</span>
          </label>
          {errors.root && <p role="alert">{errors.root.message}</p>}
          <button>{isSubmitting ? "Вхід…" : "Увійти"}</button>
        </fieldset>
      </form>
    </section>
  );
}
