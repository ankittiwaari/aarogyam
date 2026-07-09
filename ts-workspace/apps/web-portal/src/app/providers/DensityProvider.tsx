import type { ReactNode } from "react";
import { DensityContext, type Density } from "./useDensity";

type DensityProviderProps = {
  density: Density;
  children: ReactNode;
};

export function DensityProvider({ density, children }: DensityProviderProps) {
  return (
    <DensityContext.Provider value={density}>
      <div data-density={density} className="contents">
        {children}
      </div>
    </DensityContext.Provider>
  );
}
