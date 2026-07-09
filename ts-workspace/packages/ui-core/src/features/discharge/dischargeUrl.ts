// Search-param contract for the Discharge page, so the active tab and the open
// history record survive refresh and are shareable. One place owns the param
// names and the tab whitelist; DischargePage and DischargeHistory read/write
// through it.

export const DISCHARGE_PARAM = {
  tab: "tab",
  record: "record",
} as const;

export type DischargeTab = "board" | "financials" | "history";

const TABS: DischargeTab[] = ["board", "financials", "history"];

export function isDischargeTab(value: string | null): value is DischargeTab {
  return value !== null && (TABS as string[]).includes(value);
}

// Active tab from the URL: an explicit ?tab wins; otherwise a bare ?record deep
// link implies History (so a shared record link opens its drawer); else Board,
// the default, which is kept out of the URL.
export function resolveDischargeTab(params: URLSearchParams): DischargeTab {
  const tab = params.get(DISCHARGE_PARAM.tab);
  if (isDischargeTab(tab)) return tab;
  if (params.get(DISCHARGE_PARAM.record)) return "history";
  return "board";
}
