import { useTranslation } from "react-i18next";
import { Card } from "../../components/ui/Card";
import type { Room } from "../../lib/ipd";
import { BedSquare } from "./BedSquare";

type RoomCardProps = {
  room: Room;
};

export function RoomCard({ room }: RoomCardProps) {
  const { t } = useTranslation();
  const occupied = room.beds.filter((b) => b.status === "OCCUPIED").length;

  return (
    <Card className="p-4 flex flex-col gap-3">
      <header className="flex items-center justify-between gap-2">
        <h3 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]">
          {t("ipd.bedManagement.room", { number: room.number })}
        </h3>
        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
          {occupied}/{room.beds.length}
        </span>
      </header>
      <div className="grid grid-cols-2 gap-2">
        {room.beds.map((bed) => (
          <BedSquare key={bed.id} bed={bed} />
        ))}
      </div>
    </Card>
  );
}
