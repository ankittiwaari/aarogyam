// Stub data source for the administrator dashboard. Returns deterministic numbers
// so the UI is demonstrable without a backend. Swap the body for a TanStack Query
// hook against /api/dashboards/admin when that endpoint exists; the shape is the
// contract this module owns.

import { useMemo } from "react";

export type AdminRange = "today" | "week" | "month";

export type FlowPoint = { date: string; admissions: number; discharges: number };
export type DeptRevenue = { dept: string; revenue: number };

export type AdminDashboardData = {
  occupancyPct: number;
  admissionsToday: number;
  admissionsDelta: number;
  dischargesToday: number;
  dischargesDelta: number;
  revenueToday: number;
  revenueDelta: number;
  alosDays: number;
  tpaPending: number;
  flow14d: FlowPoint[];
  revenueByDept: DeptRevenue[];
};

const RANGE_MULT: Record<AdminRange, number> = {
  today: 1,
  week: 6.2,
  month: 24,
};

function pad2(n: number) {
  return n.toString().padStart(2, "0");
}

function buildFlow(): FlowPoint[] {
  const today = new Date();
  return Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (13 - i));
    return {
      date: `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`,
      admissions: 8 + ((i * 3) % 7),
      discharges: 6 + ((i * 5) % 6),
    };
  });
}

const DEPT_BASE: DeptRevenue[] = [
  { dept: "Cardiology", revenue: 420000 },
  { dept: "Orthopaedics", revenue: 360000 },
  { dept: "Paediatrics", revenue: 180000 },
  { dept: "OB-Gyn", revenue: 240000 },
  { dept: "General Med.", revenue: 150000 },
];

export function useAdminDashboardData(range: AdminRange): {
  data: AdminDashboardData;
  isLoading: boolean;
} {
  const data = useMemo<AdminDashboardData>(() => {
    const m = RANGE_MULT[range];
    return {
      occupancyPct: 82,
      admissionsToday: Math.round(14 * m),
      admissionsDelta: 3,
      dischargesToday: Math.round(11 * m),
      dischargesDelta: -2,
      revenueToday: Math.round(420000 * m),
      revenueDelta: 7,
      alosDays: 4.2,
      tpaPending: 12,
      flow14d: buildFlow(),
      revenueByDept: DEPT_BASE.map((d) => ({
        ...d,
        revenue: Math.round(d.revenue * (range === "today" ? 0.18 : m / 6.2)),
      })),
    };
  }, [range]);

  return { data, isLoading: false };
}
