import { Hospital } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../../app/providers/useAuth";
import { LanguageSwitcher } from "../../components/patterns/LanguageSwitcher";
import { LoginForm } from "./LoginForm";

export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from =
    (location.state as { from?: string } | null)?.from ?? "/";

  return (
    <main className="min-h-screen w-full flex items-center justify-center px-4 py-10 bg-[var(--color-bg)]">
      <div className="w-full max-w-[420px] flex flex-col gap-[var(--space-section)]">
        <div className="flex justify-end">
          <LanguageSwitcher />
        </div>

        <header className="flex flex-col items-center gap-2 text-center">
          <span
            aria-hidden
            className="flex items-center justify-center w-12 h-12 rounded-[var(--radius-lg)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]"
          >
            <Hospital className="w-6 h-6" />
          </span>
          <h1 className="text-xl font-[var(--fw-semibold)] text-[var(--color-text)]">
            {t("login.title")}
          </h1>
          <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
            {t("login.subtitle")}
          </p>
        </header>

        <section
          aria-labelledby="login-heading"
          className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-[var(--shadow-md)] p-6"
        >
          <h2 id="login-heading" className="sr-only">
            {t("common.signIn")}
          </h2>
          <LoginForm
            onSubmit={(values) => {
              const channel = /^\d{10}$/.test(values.identifier)
                ? "mobile"
                : "email";
              login({ identifier: values.identifier, channel });
              navigate(from, { replace: true });
            }}
          />
        </section>

        <p className="text-center text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
          {t("login.needAccess")}
        </p>
      </div>
    </main>
  );
}
