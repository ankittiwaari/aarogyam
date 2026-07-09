import { useTranslation } from "react-i18next";
import { Button } from "../ui/Button";
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "../../lib/i18n";
import { cn } from "../../lib/cn";

const LABEL_KEY: Record<SupportedLanguage, "common.english" | "common.hindi"> = {
  en: "common.english",
  hi: "common.hindi",
};

type LanguageSwitcherProps = {
  className?: string;
};

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation();
  const active = (SUPPORTED_LANGUAGES as readonly string[]).includes(
    i18n.resolvedLanguage ?? "",
  )
    ? (i18n.resolvedLanguage as SupportedLanguage)
    : "en";

  return (
    <div
      role="group"
      aria-label={t("common.english") + " / " + t("common.hindi")}
      className={cn("inline-flex gap-1", className)}
    >
      {SUPPORTED_LANGUAGES.map((lng) => {
        const isActive = lng === active;
        return (
          <Button
            key={lng}
            type="button"
            size="sm"
            variant={isActive ? "primary" : "ghost"}
            aria-pressed={isActive}
            onClick={() => {
              if (!isActive) void i18n.changeLanguage(lng);
            }}
          >
            {t(LABEL_KEY[lng])}
          </Button>
        );
      })}
    </div>
  );
}
