import { Building2, LogOut, Search, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../app/providers/useAuth";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function TopBar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  return (
    <header
      className="sticky top-0 z-[var(--z-sticky)] h-14 bg-[var(--color-surface)] border-b border-[var(--color-border)] shadow-[var(--shadow-sm)]"
      role="banner"
    >
      <div className="h-full flex items-center gap-4 px-4">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden
            className="flex items-center justify-center w-8 h-8 rounded-[var(--radius-md)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]"
          >
            <Building2 className="w-[var(--icon)] h-[var(--icon)]" />
          </span>
          <span className="hidden md:block text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)] truncate">
            {t("app.branch")}
          </span>
        </div>

        <div className="flex-1 flex justify-center">
          <div className="w-full max-w-[480px]">
            <Input
              type="search"
              aria-label={t("shell.patientSearchPlaceholder")}
              placeholder={t("shell.patientSearchPlaceholder")}
              leadingIcon={
                <Search className="w-[var(--icon)] h-[var(--icon)]" />
              }
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-[var(--color-border)]">
            <span
              aria-hidden
              className="flex items-center justify-center w-7 h-7 rounded-[var(--radius-full)] bg-[var(--color-surface-2)] text-[var(--color-text-secondary)]"
            >
              <User className="w-4 h-4" />
            </span>
            {user && (
              <span className="text-[length:var(--font-size-sm)] text-[var(--color-text)] max-w-[180px] truncate">
                {user.identifier}
              </span>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              leadingIcon={
                <LogOut className="w-[var(--icon)] h-[var(--icon)]" />
              }
            >
              {t("common.signOut")}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
