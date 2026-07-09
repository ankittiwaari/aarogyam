// IPD bed-management domain types + mock data factory. Replace makeMockFloors
// with a TanStack Query call against /api/buildings/{id}/floors once the backend
// exists; the shapes here are the consumer contract.

export const BED_STATUSES = [
  "VACANT",
  "OCCUPIED",
  "CLEANING",
  "MAINTENANCE",
] as const;
export type BedStatus = (typeof BED_STATUSES)[number];

export const WARD_KINDS = ["ICU", "PRIVATE", "SEMI_PRIVATE", "GENERAL"] as const;
export type WardKind = (typeof WARD_KINDS)[number];

export interface Patient {
  id: string;
  name: string;
  mrn: string;
  condition: string;
}

export interface Bed {
  id: string;
  number: string;
  status: BedStatus;
  patient?: Patient;
}

export interface Room {
  id: string;
  number: string;
  beds: Bed[];
}

export interface Ward {
  id: string;
  // Translation key under `ipd.bedManagement.ward.*` — keeps wall-display
  // labels translatable without storing English text in state.
  nameKey: string;
  kind: WardKind;
  rooms: Room[];
}

export interface Floor {
  id: string;
  // Translation key under `ipd.bedManagement.floor.*`.
  nameKey: string;
  wards: Ward[];
}

// Initials for the OCCUPIED bed glyph. Honorifics ("Dr.", "Mr.") are stripped
// so the bed shows the person's initials, not their title.
export function patientInitials(name: string): string {
  const stripped = name.replace(/^(Mr|Mrs|Ms|Dr|Master|Baby of)\.?\s+/i, "");
  const parts = stripped.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function makeMockPendingAdmissions(): Patient[] {
  return [
    {
      id: "p_001",
      name: "Anita Sharma",
      mrn: "MRN-50421",
      condition: "Post-op observation",
    },
    {
      id: "p_002",
      name: "Rajesh Kumar",
      mrn: "MRN-50422",
      condition: "Pneumonia",
    },
    {
      id: "p_003",
      name: "Fatima Begum",
      mrn: "MRN-50423",
      condition: "Diabetic ketoacidosis",
    },
    {
      id: "p_004",
      name: "Vikram Patel",
      mrn: "MRN-50424",
      condition: "Acute appendicitis",
    },
  ];
}

// ---- Bed builders (keep the mock tree readable) ----
const vacant = (id: string, number: string): Bed => ({
  id,
  number,
  status: "VACANT",
});
const cleaning = (id: string, number: string): Bed => ({
  id,
  number,
  status: "CLEANING",
});
const maintenance = (id: string, number: string): Bed => ({
  id,
  number,
  status: "MAINTENANCE",
});
const occupied = (
  id: string,
  number: string,
  name: string,
  mrn: string,
  condition: string,
): Bed => ({
  id,
  number,
  status: "OCCUPIED",
  patient: { id: `p_${id}`, name, mrn, condition },
});

export function makeMockFloors(): Floor[] {
  return [
    {
      id: "floor_g",
      nameKey: "ipd.bedManagement.floor.ground",
      wards: [
        {
          id: "ward_gen_a",
          nameKey: "ipd.bedManagement.ward.generalA",
          kind: "GENERAL",
          rooms: [
            {
              id: "room_101",
              number: "101",
              beds: [
                occupied("101_a1", "A1", "Sunil Verma", "MRN-50180", "Recovery"),
                vacant("101_a2", "A2"),
                occupied("101_a3", "A3", "Lata Iyer", "MRN-50181", "Observation"),
                cleaning("101_a4", "A4"),
              ],
            },
            {
              id: "room_102",
              number: "102",
              beds: [
                vacant("102_b1", "B1"),
                occupied(
                  "102_b2",
                  "B2",
                  "Mohammed Ali",
                  "MRN-50182",
                  "Cardiac monitoring",
                ),
              ],
            },
            {
              id: "room_103",
              number: "103",
              beds: [
                occupied("103_c1", "C1", "Priya Reddy", "MRN-50183", "Asthma"),
                vacant("103_c2", "C2"),
                maintenance("103_c3", "C3"),
              ],
            },
            {
              id: "room_104",
              number: "104",
              beds: [
                vacant("104_d1", "D1"),
                vacant("104_d2", "D2"),
                occupied(
                  "104_d3",
                  "D3",
                  "Arjun Nair",
                  "MRN-50184",
                  "Post-surgical",
                ),
              ],
            },
          ],
        },
        {
          id: "ward_gen_b",
          nameKey: "ipd.bedManagement.ward.generalB",
          kind: "GENERAL",
          rooms: [
            {
              id: "room_105",
              number: "105",
              beds: [
                occupied("105_e1", "E1", "Deepa Menon", "MRN-50190", "Dengue"),
                vacant("105_e2", "E2"),
              ],
            },
            {
              id: "room_106",
              number: "106",
              beds: [
                vacant("106_f1", "F1"),
                vacant("106_f2", "F2"),
                cleaning("106_f3", "F3"),
              ],
            },
          ],
        },
      ],
    },
    {
      id: "floor_1",
      nameKey: "ipd.bedManagement.floor.first",
      wards: [
        {
          id: "ward_icu",
          nameKey: "ipd.bedManagement.ward.icu",
          kind: "ICU",
          rooms: [
            {
              id: "room_201",
              number: "201",
              beds: [
                occupied(
                  "201_i1",
                  "ICU-1",
                  "Geeta Rao",
                  "MRN-50200",
                  "Sepsis · ventilated",
                ),
                occupied(
                  "201_i2",
                  "ICU-2",
                  "Harish Gupta",
                  "MRN-50201",
                  "Post-CABG",
                ),
                vacant("201_i3", "ICU-3"),
                maintenance("201_i4", "ICU-4"),
              ],
            },
          ],
        },
        {
          id: "ward_pvt",
          nameKey: "ipd.bedManagement.ward.private",
          kind: "PRIVATE",
          rooms: [
            {
              id: "room_202",
              number: "202",
              beds: [
                occupied(
                  "202_p1",
                  "P1",
                  "Neha Kapoor",
                  "MRN-50210",
                  "Day-care surgery",
                ),
              ],
            },
            {
              id: "room_203",
              number: "203",
              beds: [vacant("203_p2", "P2")],
            },
            {
              id: "room_204",
              number: "204",
              beds: [vacant("204_p3", "P3")],
            },
          ],
        },
      ],
    },
  ];
}

// Immutably assign a patient to a vacant bed inside one ward of the floor tree.
// Returns the updated tree + whether an assignment actually happened (the target
// must still be VACANT).
export function assignPatientToBed(
  floors: Floor[],
  wardId: string,
  bedId: string,
  patient: Patient,
): { floors: Floor[]; assigned: boolean } {
  let assigned = false;
  const nextFloors = floors.map((floor) => ({
    ...floor,
    wards: floor.wards.map((ward) => {
      if (ward.id !== wardId) return ward;
      return {
        ...ward,
        rooms: ward.rooms.map((room) => ({
          ...room,
          beds: room.beds.map((bed) => {
            if (bed.id === bedId && bed.status === "VACANT") {
              assigned = true;
              return { ...bed, status: "OCCUPIED" as const, patient };
            }
            return bed;
          }),
        })),
      };
    }),
  }));
  return { floors: nextFloors, assigned };
}
