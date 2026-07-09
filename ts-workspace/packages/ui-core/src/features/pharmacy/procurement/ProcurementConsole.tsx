import { Building2, ClipboardList, PackagePlus, Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Tabs, TabPanel } from "../../../components/ui/Tabs";
import { useToast } from "../../../components/ui/useToast";
import { lowStockReorderIds } from "../stockStatus";
import { usePharmacyStore } from "../usePharmacyStore";
import type { PurchaseOrder } from "../types";
import { CreatePoDrawer } from "./CreatePoDrawer";
import { PoDetailDrawer } from "./PoDetailDrawer";
import { PurchaseOrderTable } from "./PurchaseOrderTable";
import { ReceiveGoodsDrawer } from "./ReceiveGoodsDrawer";
import { VendorsPanel } from "./VendorsPanel";

type SubTab = "orders" | "vendors";

export function ProcurementConsole() {
  const { t } = useTranslation();
  const { inventory, vendors, purchaseOrders, isLoading, submitPo, approvePo } =
    usePharmacyStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState<SubTab>("orders");
  // Seed-keyed CreatePoDrawer: bumping the seed remounts it so `initialItemIds`
  // / `initialVendorId` apply fresh on every open (no prop→state syncing).
  const [createOpen, setCreateOpen] = useState(false);
  const [createItemIds, setCreateItemIds] = useState<string[]>([]);
  const [createVendorId, setCreateVendorId] = useState<string | undefined>(undefined);
  const [createSeed, setCreateSeed] = useState(0);
  const [detailPo, setDetailPo] = useState<PurchaseOrder | null>(null);
  const [grnPo, setGrnPo] = useState<PurchaseOrder | null>(null);

  const reorderIds = lowStockReorderIds(inventory);

  function openCreate(itemIds: string[] = [], vendorId?: string) {
    setCreateItemIds(itemIds);
    setCreateVendorId(vendorId);
    setCreateSeed((s) => s + 1);
    setCreateOpen(true);
  }

  function notify(message: string) {
    showToast({ title: message, variant: "success" });
  }

  function handleSubmit(id: string) {
    submitPo(id);
    setDetailPo(null);
    notify(t("pharmacy.po.submittedNote"));
  }

  function handleApprove(id: string) {
    approvePo(id);
    setDetailPo(null);
    notify(t("pharmacy.po.approvedNote"));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
          {t("pharmacy.po.intro")}
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          {reorderIds.length > 0 && (
            <Button
              variant="secondary"
              leadingIcon={<PackagePlus className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={() => openCreate(reorderIds)}
            >
              {t("pharmacy.inv.reorderLow", { count: reorderIds.length })}
            </Button>
          )}
          <Button
            variant="primary"
            leadingIcon={<Plus className="w-[var(--icon)] h-[var(--icon)]" />}
            onClick={() => openCreate()}
          >
            {t("pharmacy.po.create")}
          </Button>
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as SubTab)}
        items={[
          {
            value: "orders",
            label: t("pharmacy.po.tabs.orders"),
            icon: <ClipboardList aria-hidden className="w-[var(--icon)] h-[var(--icon)]" />,
          },
          {
            value: "vendors",
            label: t("pharmacy.po.tabs.vendors"),
            icon: <Building2 aria-hidden className="w-[var(--icon)] h-[var(--icon)]" />,
          },
        ]}
      >
        <TabPanel value="orders" className="pt-4">
          <PurchaseOrderTable
            orders={purchaseOrders}
            isLoading={isLoading}
            onOpen={(po) => setDetailPo(po)}
            onSubmit={handleSubmit}
            onApprove={handleApprove}
            onReceive={(po) => setGrnPo(po)}
          />
        </TabPanel>
        <TabPanel value="vendors" className="pt-4">
          <VendorsPanel
            vendors={vendors}
            purchaseOrders={purchaseOrders}
            isLoading={isLoading}
            onCreatePo={(vendorId) => openCreate([], vendorId)}
          />
        </TabPanel>
      </Tabs>

      <CreatePoDrawer
        key={createSeed}
        open={createOpen}
        onOpenChange={setCreateOpen}
        initialItemIds={createItemIds}
        initialVendorId={createVendorId}
        onComplete={notify}
      />

      <PoDetailDrawer
        po={detailPo}
        open={detailPo !== null}
        onOpenChange={(open) => !open && setDetailPo(null)}
        onSubmit={handleSubmit}
        onApprove={handleApprove}
        onReceive={(po) => {
          setDetailPo(null);
          setGrnPo(po);
        }}
      />

      <ReceiveGoodsDrawer
        key={grnPo?.id ?? "none"}
        open={grnPo !== null}
        onOpenChange={(open) => !open && setGrnPo(null)}
        po={grnPo}
        onComplete={notify}
      />
    </div>
  );
}
