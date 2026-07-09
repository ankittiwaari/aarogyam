import {
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Plus,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DensityProvider } from "../../app/providers/DensityProvider";
import { PageHeader } from "../../components/patterns/PageHeader";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { Select } from "../../components/ui/Select";
import { TabPanel, Tabs } from "../../components/ui/Tabs";
import {
  DEPARTMENTS,
  DOCTORS,
  type Department,
  type Doctor,
  type VisitType,
} from "../../lib/clinic";
import { formatIndianDate } from "../../lib/format";
import { AppointmentStatusBadge } from "./AppointmentStatusBadge";
import { APPOINTMENT_STATUSES } from "./appointmentStatus";
import {
  BookAppointmentDrawer,
  type BookingContext,
} from "./BookAppointmentDrawer";
import { AppointmentDetailDrawer } from "./AppointmentDetailDrawer";
import { CancelAppointmentDialog } from "./CancelAppointmentDialog";
import { DoctorDayList } from "./DoctorDayList";
import { SchedulerGrid } from "./SchedulerGrid";
import type { BookingValues } from "./bookingSchema";
import { makeMockAppointments, makeMockDoctorDayOffs } from "./mockData";
import {
  TIME_SLOTS,
  addDays,
  currentSlot,
  isLunchSlot,
  isSameDay,
  startOfDay,
  toISODate,
} from "./scheduleSlots";
import type { AppointmentStatus } from "./appointmentStatus";

const DOCTOR_BY_ID = new Map(DOCTORS.map((d) => [d.id, d]));
const BOOKABLE_PER_DOCTOR = TIME_SLOTS.filter((s) => !isLunchSlot(s)).length;

export function AppointmentSchedulerPage() {
  const { t, i18n } = useTranslation();

  const today = startOfDay(new Date());
  const [appointments, setAppointments] = useState(() =>
    makeMockAppointments(toISODate(today)),
  );
  const [dayOffs] = useState(makeMockDoctorDayOffs);

  const [selectedDate, setSelectedDate] = useState(today);
  const [view, setView] = useState("board"); // "board" | "day"
  const [department, setDepartment] = useState<Department | "all">("all");
  const [doctorQuery, setDoctorQuery] = useState("");
  const [selectedDoctorId, setSelectedDoctorId] = useState(DOCTORS[0].id);

  const [booking, setBooking] = useState<BookingContext | null>(null);
  const [selectedApptId, setSelectedApptId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<typeof appointments[number] | null>(
    null,
  );

  const viewingToday = isSameDay(selectedDate, today);
  const selectedISO = toISODate(selectedDate);
  const nowSlot = viewingToday ? currentSlot() : null;
  // Doctor rosters (offs) are today's; other days come up all-open. Memoised so
  // the empty-array branch stays referentially stable across renders.
  const activeDayOffs = useMemo(
    () => (viewingToday ? dayOffs : []),
    [viewingToday, dayOffs],
  );

  const dayAppointments = useMemo(
    () => appointments.filter((a) => a.date === selectedISO),
    [appointments, selectedISO],
  );

  const visibleDoctors = useMemo(() => {
    const q = doctorQuery.trim().toLowerCase();
    return DOCTORS.filter(
      (d) => department === "all" || d.department === department,
    ).filter((d) => q === "" || d.name.toLowerCase().includes(q));
  }, [department, doctorQuery]);

  // Booked vs open across the doctors currently on screen.
  const { bookedCount, openCount } = useMemo(() => {
    const visibleIds = new Set(visibleDoctors.map((d) => d.id));
    const offByDoctor = new Map<string, number>();
    for (const off of activeDayOffs) {
      if (!visibleIds.has(off.doctorId)) continue;
      const slots = off.slots.filter((s) => !isLunchSlot(s));
      offByDoctor.set(off.doctorId, slots.length);
    }
    const booked = dayAppointments.filter((a) => visibleIds.has(a.doctorId)).length;
    const totalBookable = visibleDoctors.reduce(
      (sum, d) => sum + BOOKABLE_PER_DOCTOR - (offByDoctor.get(d.id) ?? 0),
      0,
    );
    return { bookedCount: booked, openCount: Math.max(0, totalBookable - booked) };
  }, [visibleDoctors, dayAppointments, activeDayOffs]);

  const selectedAppt =
    appointments.find((a) => a.id === selectedApptId) ?? null;

  function handleBook(context: BookingContext, values: BookingValues) {
    const iso = toISODate(context.date);
    const nextToken =
      appointments
        .filter((a) => a.date === iso && a.doctorId === context.doctor.id)
        .reduce((max, a) => Math.max(max, a.token), 0) + 1;

    setAppointments((prev) => [
      ...prev,
      {
        id: `appt_${Date.now()}`,
        date: iso,
        doctorId: context.doctor.id,
        slot: context.slot,
        token: nextToken,
        patientName: values.patientName,
        patientMrn: values.mrn,
        patientMobile: values.mobile,
        // Validated against VISIT_TYPES in the booking schema; narrow for the type.
        visitType: values.visitType as VisitType,
        status: "booked",
        note: values.note,
      },
    ]);
  }

  function handleChangeStatus(id: string, next: AppointmentStatus) {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: next } : a)),
    );
  }

  function requestCancel(appointment: typeof appointments[number]) {
    // Close the detail drawer before opening the confirm so overlays don't stack.
    setSelectedApptId(null);
    setCancelTarget(appointment);
  }

  function confirmCancel(id: string) {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
    setCancelTarget(null);
  }

  function clearFilters() {
    setDepartment("all");
    setDoctorQuery("");
  }

  function openBooking(doctor: Doctor, slot: string) {
    setBooking({ doctor, slot, date: selectedDate });
  }

  // The day-list view always has a valid doctor (defaults to the first).
  const dayDoctor = DOCTOR_BY_ID.get(selectedDoctorId) ?? DOCTORS[0];

  const weekday = selectedDate.toLocaleDateString(i18n.language, {
    weekday: "long",
  });

  const tabItems = [
    {
      value: "board",
      label: t("appointments.view.board"),
      icon: <LayoutGrid className="h-[var(--icon)] w-[var(--icon)]" />,
    },
    {
      value: "day",
      label: t("appointments.view.day"),
      icon: <CalendarRange className="h-[var(--icon)] w-[var(--icon)]" />,
    },
  ];

  return (
    <DensityProvider density="compact">
      <PageHeader
        title={t("appointments.title")}
        subtitle={t("appointments.subtitle")}
      />

      <div className="flex flex-col gap-[var(--space-section)]">
        {/* Shared day navigation */}
        <Card className="flex flex-wrap items-center gap-4 px-4 py-3">
          <div className="flex items-center gap-1">
            <Button
              variant="secondary"
              size="icon"
              aria-label={t("appointments.toolbar.previousDay")}
              onClick={() => setSelectedDate((d) => addDays(d, -1))}
            >
              <ChevronLeft className="h-[var(--icon)] w-[var(--icon)]" />
            </Button>
            <Button
              variant={viewingToday ? "primary" : "secondary"}
              size="sm"
              onClick={() => setSelectedDate(today)}
            >
              {t("appointments.toolbar.today")}
            </Button>
            <Button
              variant="secondary"
              size="icon"
              aria-label={t("appointments.toolbar.nextDay")}
              onClick={() => setSelectedDate((d) => addDays(d, 1))}
            >
              <ChevronRight className="h-[var(--icon)] w-[var(--icon)]" />
            </Button>
          </div>
          <div className="flex items-center gap-2 text-[var(--color-text)]">
            <CalendarDays
              aria-hidden
              className="h-[var(--icon)] w-[var(--icon)] text-[var(--color-text-muted)]"
            />
            <span className="font-[var(--fw-semibold)] tabular-nums">
              {formatIndianDate(selectedDate)}
            </span>
            <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
              {weekday}
            </span>
          </div>
        </Card>

        <Tabs value={view} onValueChange={setView} items={tabItems}>
          {/* Board: doctor × time-slot matrix across many doctors */}
          <TabPanel value="board">
            <div className="flex flex-col gap-[var(--space-section)]">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="flex flex-wrap items-end gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="sched-dept">
                      {t("appointments.toolbar.departmentLabel")}
                    </Label>
                    <Select
                      id="sched-dept"
                      value={department}
                      onChange={(e) =>
                        setDepartment(e.target.value as Department | "all")
                      }
                      className="min-w-[200px]"
                    >
                      <option value="all">
                        {t("appointments.toolbar.allDepartments")}
                      </option>
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {t(`registration.options.department.${d}`)}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="sched-doctor">
                      {t("appointments.toolbar.doctorSearchLabel")}
                    </Label>
                    <Input
                      id="sched-doctor"
                      type="search"
                      value={doctorQuery}
                      onChange={(e) => setDoctorQuery(e.target.value)}
                      placeholder={t("appointments.toolbar.doctorSearchPlaceholder")}
                      leadingIcon={
                        <Search className="h-[var(--icon)] w-[var(--icon)]" />
                      }
                      className="min-w-[200px]"
                    />
                  </div>
                </div>
                <p className="text-[length:var(--font-size-sm)] tabular-nums text-[var(--color-text-secondary)]">
                  {t("appointments.toolbar.summary", {
                    booked: bookedCount,
                    open: openCount,
                  })}
                </p>
              </div>

              {/* Legend */}
              <ul className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {APPOINTMENT_STATUSES.map((status) => (
                  <li key={status}>
                    <AppointmentStatusBadge status={status} />
                  </li>
                ))}
                <li className="inline-flex items-center gap-1 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                  <Plus aria-hidden className="h-3.5 w-3.5" />
                  {t("appointments.legend.open")}
                </li>
                <li className="inline-flex items-center gap-1 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                  <span
                    aria-hidden
                    className="inline-block h-3.5 w-3.5 rounded-[var(--radius-sm)] border border-[var(--color-border)]"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(135deg, var(--color-surface-2) 0, var(--color-surface-2) 3px, var(--color-bg) 3px, var(--color-bg) 6px)",
                    }}
                  />
                  {t("appointments.legend.unavailable")}
                </li>
              </ul>

              {visibleDoctors.length === 0 ? (
                <Card className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                  <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
                    {t("appointments.empty.noDoctors")}
                  </p>
                  <Button variant="secondary" size="sm" onClick={clearFilters}>
                    {t("appointments.empty.clearFilters")}
                  </Button>
                </Card>
              ) : (
                <SchedulerGrid
                  doctors={visibleDoctors}
                  appointments={dayAppointments}
                  dayOffs={activeDayOffs}
                  currentSlot={nowSlot}
                  onBook={openBooking}
                  onViewAppointment={setSelectedApptId}
                />
              )}
            </div>
          </TabPanel>

          {/* Day list: one doctor's whole day as a chronological agenda */}
          <TabPanel value="day">
            <div className="flex flex-col gap-[var(--space-section)]">
              <div className="flex flex-col gap-1.5 max-w-[320px]">
                <Label htmlFor="day-doctor">
                  {t("appointments.day.doctorLabel")}
                </Label>
                <Select
                  id="day-doctor"
                  value={dayDoctor.id}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                >
                  {DEPARTMENTS.map((dep) => (
                    <optgroup
                      key={dep}
                      label={t(`registration.options.department.${dep}`)}
                    >
                      {DOCTORS.filter((d) => d.department === dep).map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </Select>
              </div>

              <DoctorDayList
                doctor={dayDoctor}
                appointments={dayAppointments}
                dayOffs={activeDayOffs}
                currentSlot={nowSlot}
                onBook={openBooking}
                onViewAppointment={setSelectedApptId}
              />
            </div>
          </TabPanel>
        </Tabs>
      </div>

      <BookAppointmentDrawer
        context={booking}
        onClose={() => setBooking(null)}
        onBook={handleBook}
      />

      <AppointmentDetailDrawer
        appointment={selectedAppt}
        doctor={selectedAppt ? DOCTOR_BY_ID.get(selectedAppt.doctorId) : undefined}
        date={selectedDate}
        onClose={() => setSelectedApptId(null)}
        onChangeStatus={handleChangeStatus}
        onRequestCancel={requestCancel}
      />

      <CancelAppointmentDialog
        appointment={cancelTarget}
        doctor={cancelTarget ? DOCTOR_BY_ID.get(cancelTarget.doctorId) : undefined}
        date={selectedDate}
        onClose={() => setCancelTarget(null)}
        onConfirm={confirmCancel}
      />
    </DensityProvider>
  );
}
