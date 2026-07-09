import {
  ClipboardList,
  FlaskConical,
  ScanLine,
  Syringe,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { OrderCategory } from "./types";

export const ORDER_CATEGORIES: OrderCategory[] = [
  "lab",
  "radiology",
  "procedure",
  "nursing",
  "diet",
];

// Fixed icon per category so the same concept always reads the same (§13).
export const ORDER_CATEGORY_ICON: Record<OrderCategory, LucideIcon> = {
  lab: FlaskConical,
  radiology: ScanLine,
  procedure: Syringe,
  nursing: ClipboardList,
  diet: Utensils,
};
