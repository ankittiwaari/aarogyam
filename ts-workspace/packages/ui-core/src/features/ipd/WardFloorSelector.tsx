import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "../../components/ui/Card";
import { Label } from "../../components/ui/Label";
import { Select } from "../../components/ui/Select";
import type { Floor } from "../../lib/ipd";

type WardFloorSelectorProps = {
  floors: Floor[];
  selectedFloorId: string;
  selectedWardId: string;
  onFloorChange: (floorId: string) => void;
  onWardChange: (wardId: string) => void;
};

export function WardFloorSelector({
  floors,
  selectedFloorId,
  selectedWardId,
  onFloorChange,
  onWardChange,
}: WardFloorSelectorProps) {
  const { t } = useTranslation();
  const floorId = useId();
  const wardId = useId();

  const selectedFloor =
    floors.find((f) => f.id === selectedFloorId) ?? floors[0];
  const wards = selectedFloor?.wards ?? [];
  // With a single floor there is no choice to make — lock the control so it
  // reads as "fixed", not "interactive but pointless".
  const floorLocked = floors.length <= 1;

  return (
    <Card className="p-3 flex flex-col sm:flex-row gap-3 sm:items-end">
      <div className="flex flex-col gap-1.5 sm:w-56">
        <Label htmlFor={floorId}>
          {t("ipd.bedManagement.selectors.floor")}
        </Label>
        <Select
          id={floorId}
          value={selectedFloorId}
          disabled={floorLocked}
          onChange={(e) => onFloorChange(e.target.value)}
        >
          {floors.map((floor) => (
            <option key={floor.id} value={floor.id}>
              {t(floor.nameKey as never)}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-col gap-1.5 sm:w-64">
        <Label htmlFor={wardId}>
          {t("ipd.bedManagement.selectors.ward")}
        </Label>
        <Select
          id={wardId}
          value={selectedWardId}
          onChange={(e) => onWardChange(e.target.value)}
        >
          {wards.map((ward) => (
            <option key={ward.id} value={ward.id}>
              {t(ward.nameKey as never)}
            </option>
          ))}
        </Select>
      </div>
    </Card>
  );
}
