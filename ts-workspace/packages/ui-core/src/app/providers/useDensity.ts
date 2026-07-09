import { createContext, useContext } from "react";

export type Density = "compact" | "comfortable" | "spacious";

export const DensityContext = createContext<Density>("comfortable");

export function useDensity(): Density {
  return useContext(DensityContext);
}
