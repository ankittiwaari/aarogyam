import type { ReactNode } from "react";
import "../../lib/i18n";
import { AuthProvider } from "./AuthProvider";
import { DensityProvider } from "./DensityProvider";
import type { Density } from "./useDensity";

type AppProvidersProps = {
  density?: Density;
  children: ReactNode;
};

export function AppProviders({
  density = "comfortable",
  children,
}: AppProvidersProps) {
  return (
    <DensityProvider density={density}>
      <AuthProvider>{children}</AuthProvider>
    </DensityProvider>
  );
}
