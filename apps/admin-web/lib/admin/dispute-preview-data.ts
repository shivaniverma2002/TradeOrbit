/**
 * Fictional dispute fixtures for the Admin moderation preview. `Dispute` is a
 * readonly record holding preview identifiers, a display timestamp, and an ISO
 * sort key; its type, status, and resolution fields are single-value unions that
 * explicitly mark unresolved decisions instead of inventing backend enums.
 * `DisputesPage` consumes `INITIAL_DISPUTES`. These are static sample records,
 * not backend data, and no dispute workflow rule is enforced here.
 */

export type DisputeTypeValue = "TBD — type values unresolved";
export type DisputeStatusValue = "TBD — status values unresolved";
export type DisputeResolutionCodeValue = "TBD — DEC-006";

export type Dispute = Readonly<{
  id: string;
  ticketId: string;
  orderId: string;
  vendorId: string;
  requesterUserId: string;
  disputeType: DisputeTypeValue;
  status: DisputeStatusValue;
  resolutionCode: DisputeResolutionCodeValue;
  openedAtLabel: string;
  openedAtSortKey: string;
}>;

export const INITIAL_DISPUTES: readonly Dispute[] = [
  {
    id: "FICT-DISP-001",
    ticketId: "FICT-TICK-001",
    orderId: "FICT-ORD-001",
    vendorId: "FICT-VEND-001",
    requesterUserId: "FICT-USER-001",
    disputeType: "TBD — type values unresolved",
    status: "TBD — status values unresolved",
    resolutionCode: "TBD — DEC-006",
    openedAtLabel: "20 Nov 2026, 09:30 preview time",
    openedAtSortKey: "2026-11-20T09:30:00Z",
  },
  {
    id: "FICT-DISP-002",
    ticketId: "FICT-TICK-002",
    orderId: "FICT-ORD-002",
    vendorId: "FICT-VEND-002",
    requesterUserId: "FICT-USER-002",
    disputeType: "TBD — type values unresolved",
    status: "TBD — status values unresolved",
    resolutionCode: "TBD — DEC-006",
    openedAtLabel: "19 Nov 2026, 15:10 preview time",
    openedAtSortKey: "2026-11-19T15:10:00Z",
  },
  {
    id: "FICT-DISP-003",
    ticketId: "FICT-TICK-003",
    orderId: "FICT-ORD-003",
    vendorId: "FICT-VEND-003",
    requesterUserId: "FICT-USER-003",
    disputeType: "TBD — type values unresolved",
    status: "TBD — status values unresolved",
    resolutionCode: "TBD — DEC-006",
    openedAtLabel: "18 Nov 2026, 11:45 preview time",
    openedAtSortKey: "2026-11-18T11:45:00Z",
  },
  {
    id: "FICT-DISP-004",
    ticketId: "FICT-TICK-004",
    orderId: "FICT-ORD-004",
    vendorId: "FICT-VEND-004",
    requesterUserId: "FICT-USER-004",
    disputeType: "TBD — type values unresolved",
    status: "TBD — status values unresolved",
    resolutionCode: "TBD — DEC-006",
    openedAtLabel: "17 Nov 2026, 08:20 preview time",
    openedAtSortKey: "2026-11-17T08:20:00Z",
  },
  {
    id: "FICT-DISP-005",
    ticketId: "FICT-TICK-005",
    orderId: "FICT-ORD-005",
    vendorId: "FICT-VEND-005",
    requesterUserId: "FICT-USER-005",
    disputeType: "TBD — type values unresolved",
    status: "TBD — status values unresolved",
    resolutionCode: "TBD — DEC-006",
    openedAtLabel: "16 Nov 2026, 16:05 preview time",
    openedAtSortKey: "2026-11-16T16:05:00Z",
  },
  {
    id: "FICT-DISP-006",
    ticketId: "FICT-TICK-006",
    orderId: "FICT-ORD-006",
    vendorId: "FICT-VEND-006",
    requesterUserId: "FICT-USER-006",
    disputeType: "TBD — type values unresolved",
    status: "TBD — status values unresolved",
    resolutionCode: "TBD — DEC-006",
    openedAtLabel: "15 Nov 2026, 13:40 preview time",
    openedAtSortKey: "2026-11-15T13:40:00Z",
  },
];
