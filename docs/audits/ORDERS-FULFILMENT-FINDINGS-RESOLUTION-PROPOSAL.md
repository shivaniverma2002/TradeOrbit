# Orders and Fulfilment Findings Resolution Proposal

## 1. Purpose

Prepare proposed resolutions for every finding in `docs/audits/ORDERS-FULFILMENT-FINAL-REVIEW-REPORT.md` without changing any existing document, selecting a business answer, assigning an owner or approval date, authorizing Phase 4C implementation, or committing/pushing changes.

This proposal is for human review only. It recommends documentation wording and decision questions; it does not record approvals.

## 2. Source key

| Short reference | Document                                                        |
| --------------- | --------------------------------------------------------------- |
| `FINAL`         | `docs/audits/ORDERS-FULFILMENT-FINAL-REVIEW-REPORT.md`          |
| `APPROVAL`      | `docs/audits/ORDERS-FULFILMENT-STAKEHOLDER-APPROVAL-PACK.md`    |
| `CHECKLIST`     | `docs/audits/ORDERS-FULFILMENT-DECISION-REVIEW-CHECKLIST.md`    |
| `READY`         | `docs/audits/ORDERS-PHASE-4C-READINESS-REPORT.md`               |
| `PROPOSAL`      | `docs/audits/ORDERS-FULFILMENT-FINDINGS-RESOLUTION-PROPOSAL.md` |

## 3. Review boundary

- No existing document is edited by this proposal.
- No business rule, threshold, policy, provider, route, permission or approval value is selected.
- No decision owner or approval date is invented.
- No approved G1–G8 decision is changed; G4 auth/security/retention values and G7 Admin Portal baseline remain preserved.
- No ADR, SRS, business rule, acceptance criterion, source file, migration or database schema is changed.
- No Phase 4C implementation is authorized or performed.
- No commit or push is made.
- Existing working-tree changes are preserved.

## 4. Resolution classification definitions

| Classification                | Meaning                                                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Documentation clarification   | The finding can be resolved by wording, traceability or formatting changes without making a business decision. |
| Stakeholder decision required | The finding cannot be resolved without an explicit human decision or approval.                                 |
| Scope clarification           | The finding requires confirmation of workflow or project scope before wording can be finalized.                |

A single finding may contain both a documentation-only wording step and a later stakeholder decision. In those cases the canonical classification identifies the blocking issue; the proposed wording never supplies the answer.

## 5. Canonical finding index

Each finding ID from `FINAL` has one canonical entry below. The paired rows preserve the required duplicate-finding links while listing each ID once.

| Finding ID            | Classification                | Canonical proposal | Resolution status                                      |
| --------------------- | ----------------------------- | ------------------ | ------------------------------------------------------ |
| `FR-M-01`             | Documentation clarification   | `PROPOSAL-03`      | Exact item appears once; answer undecided.             |
| `FR-M-02`             | Documentation clarification   | `PROPOSAL-04`      | Wording only; no decision selected.                    |
| `FR-M-03` / `FR-H-02` | Scope clarification           | `PROPOSAL-02`      | Linked duplicate pair; scope undecided.                |
| `FR-M-04` / `FR-H-01` | Stakeholder decision required | `PROPOSAL-01`      | Linked duplicate pair; contract undecided.             |
| `FR-M-05`             | Documentation clarification   | `PROPOSAL-05`      | Traceability only; access scope undecided.             |
| `FR-M-06`             | Documentation clarification   | `PROPOSAL-06`      | Wording only; no option selected.                      |
| `FR-M-07`             | Documentation clarification   | `PROPOSAL-07`      | Status clarification only.                             |
| `FR-C-01`             | Scope clarification           | `PROPOSAL-08`      | Workflow scope undecided.                              |
| `FR-C-02`             | Documentation clarification   | No change          | No change required; existing status wording preserved. |
| `FR-L-04`             | Documentation clarification   | `PROPOSAL-09`      | Preservation note only; no gate changed.               |
| `FR-L-05`             | Documentation clarification   | `PROPOSAL-10`      | Redundancy note only; no approval state changed.       |

Coverage note: all findings in `FINAL` sections 3, 4 and 8 are represented once in this index. No duplicate finding rows are included.

## 6. Assessment coverage

| Requested assessment                               | Canonical proposal                                         | Duplicate-wording check                                          |
| -------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------- |
| WF-3 internal-notes contract                       | `PROPOSAL-01`                                              | Exact questions appear only in the canonical proposal entry.     |
| Dependency scope for payment and warehouse context | `PROPOSAL-02`                                              | Exact questions appear only in the canonical proposal entry.     |
| Shipping workflow-scope inconsistency              | `PROPOSAL-08`                                              | Exact scope options appear only in the canonical proposal entry. |
| Shipment state-machine item                        | `PROPOSAL-03`                                              | Exact item appears only in the canonical proposal entry.         |
| Checklist traceability                             | `PROPOSAL-04`, `PROPOSAL-05`, `PROPOSAL-06`, `PROPOSAL-09` | Exact wording appears only in the named proposal entries.        |
| Phase 4C implementation wording                    | `PROPOSAL-07`                                              | Exact wording appears only in the canonical proposal entry.      |
| Redundant confirmation/gate statements             | `PROPOSAL-10`                                              | Exact wording appears only in the canonical proposal entry.      |

## 7. Proposed changes

### PROPOSAL-01 — WF-3 internal notes contract

| Field                         | Detail                                                                                                                                                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical finding group       | WF-3 internal-notes contract                                                                                                                                                                              |
| Affected document and section | `APPROVAL` → “Purpose” list and “Confirmation summary”; `CHECKLIST` → new section after “6. Bulk order processing contract” or a clearly labelled ancillary section, before “Final review gate”           |
| Current issue                 | WF-3 is Partially ready (`READY:34`) and has no order-note actor, retention or visibility contract (`READY:211`, `READY:231`); `APPROVAL:56` lists the workflow but no matching approval question exists. |
| Stakeholder approval required | Yes. Approval is required for the actor, retention and visibility contract. No answer or owner is proposed.                                                                                               |
| Dependencies                  | `FR-ORD-007`, `BR-ORD-007`, note/audit storage, server-side authorization, `DEC-011` role/permission scope, and non-auth retention under `DEC-020`; G4 auth/security/retention values remain preserved.   |
| Affected workflows            | WF-3 directly. No change to WF-1, WF-2, WF-4, WF-5, WF-6 or WF-7 is proposed.                                                                                                                             |

Proposed wording/question:

> Should an ancillary decision gate be added for the WF-3 order internal-notes contract before WF-3 can move beyond Partially ready? If yes, stakeholders must confirm:
>
> - Which actor types may create, edit, delete or read order internal notes?
> - Which roles or ownership scopes may view internal notes, including cross-vendor and cross-team visibility?
> - What retention period applies to internal notes, and how does that period relate to audit retention without reopening the approved G4 subset?
> - Which server-side permission and audit fields are required?
>
> No actor, role, visibility rule, retention period or owner is selected by this proposal.

### PROPOSAL-02 — Dependency scope for payment and warehouse context

| Field                         | Detail                                                                                                                                                                                                                                                         |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical finding group       | Dependency scope for payment and warehouse context                                                                                                                                                                                                             |
| Affected document and section | `APPROVAL` → “1. DEC-021 — Authoritative order, fulfilment and shipment state machines” → “Exact unresolved questions”; `CHECKLIST` → “1. DEC-021” → “Exact question requiring approval”                                                                       |
| Current issue                 | `READY:83-84` records a payment-webhook dependency and optional multi-warehouse scope context, but `APPROVAL:127-132` and `CHECKLIST:53-58` do not ask whether those dependencies are in approval scope.                                                       |
| Stakeholder approval required | Yes for scope inclusion/exclusion. No dependency treatment or state behavior is selected by this proposal.                                                                                                                                                     |
| Dependencies                  | `DEC-021`, `DEC-004`, `DEC-016`, `DEC-024`, payment-event handling, order/payment state coupling, warehouse routing and split rules.                                                                                                                           |
| Affected workflows            | Payment dependency: WF-1, WF-5 and any WF-6 exception transitions that change order or payment state; WF-7 only if payment-event coupling is confirmed. Warehouse context: WF-2 and WF-4 directly; WF-6 and WF-7 only if multi-warehouse routing is confirmed. |

Proposed wording/questions:

> - Should the `DEC-021` approval question explicitly include the payment-webhook provider dependency for order states that depend on payment events, or should that dependency remain related context only?
> - Should the `DEC-021` approval question explicitly include optional multi-warehouse fulfilment scope context, or should that context remain outside the state-machine approval question?
>
> These questions ask only about scope representation. They do not approve any dependent decision, provider, warehouse rule or state transition.

### PROPOSAL-03 — Shipment state-machine item

| Field                         | Detail                                                                                                                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical finding group       | Shipment state-machine item                                                                                                                                                      |
| Affected document and section | `APPROVAL` → “1. DEC-021” → “Exact unresolved questions” and “Stakeholder confirmation required”; `CHECKLIST` → “1. DEC-021” → “Exact question requiring approval”               |
| Current issue                 | The decision title covers shipments, but the exact question list only mentions “related … shipment states and transitions” (`APPROVAL:127-132`, `CHECKLIST:53-58`, `READY:152`). |
| Stakeholder approval required | No for adding the item; Yes for the answer. Shipment states, transitions, actors, conditions and events remain human/stakeholder confirmation required.                          |
| Dependencies                  | `DEC-021`, `DEC-005` milestone/status alignment, `SEC-AUDIT-004`, `DB-008`, shipment event history and contractual label/webhook behavior.                                       |
| Affected workflows            | WF-7 directly; WF-2 and WF-6 where fulfilment or exceptions emit shipment state changes.                                                                                         |

Proposed wording/question:

> - [ ] Authoritative shipment state machine: states, transitions, actors, conditions and emitted events, including creation, cancellation, dispatch, tracking milestones, delivery exceptions, POD where supported, and alignment with `DEC-005`.
>
> Add the same requirement to `APPROVAL` → “Stakeholder confirmation required” without selecting any state or transition. No shipment mutation is authorized.

### PROPOSAL-04 — Dependency and implementation-impact summaries

| Field                         | Detail                                                                                                                                                                                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical finding group       | Checklist dependency and impact traceability                                                                                                                                                                                                            |
| Affected document and section | `CHECKLIST` → each of “1. DEC-021”, “2. DEC-005”, “3. DEC-011”, “4. DEC-006”, “5. DEC-009 / DEC-020” and “6. Bulk order processing contract”: insert “Dependency and implementation-impact summary” before “Documents requiring updates after approval” |
| Current issue                 | `CHECKLIST` lists documents to update but does not summarize why decisions block business, database, API, permission and test work; `APPROVAL` and `READY` contain that detail.                                                                         |
| Stakeholder approval required | No. This is traceability only; no impact conclusion may select a decision answer.                                                                                                                                                                       |
| Dependencies                  | Existing `APPROVAL` business/technical/API-impact sections and `READY` gap register.                                                                                                                                                                    |
| Affected workflows            | All six decision sections: WF-1, WF-2, WF-3 only through the internal-notes proposal cross-reference if added, WF-4, WF-5, WF-6 and WF-7.                                                                                                               |

Proposed wording:

> ### Dependency and implementation-impact summary
>
> - Business impact: see `APPROVAL` → “Business consequences” for this decision area.
> - Technical/data impact: see `APPROVAL` → “Technical and database implications” and `READY` → “7. API, permission and data-model gap register”.
> - API/permission impact: see `APPROVAL` → “API and permission implications” and `READY` → “7. API, permission and data-model gap register”.
> - Test impact: see `READY` → “5. Existing Orders types, reducers, validation and tests” and “6. Prisma schema and backend module readiness”.
>
> This summary is informational and does not select an option, value, owner, provider, route, permission or policy.

### PROPOSAL-05 — Shipping/returns portal-access dependency

| Field                         | Detail                                                                                                                                                                                               |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical finding group       | Shipping/returns portal-access dependency                                                                                                                                                            |
| Affected document and section | `CHECKLIST` → “2. DEC-005” → “Exact question requiring approval”, after the shipping configuration/webhook questions; `APPROVAL` → “2. DEC-005” → “Exact unresolved questions” for traceability only |
| Current issue                 | `APPROVAL:270` records shipping/returns portal access pending `DEC-011`, but `CHECKLIST:109-120` does not carry that dependency into its question list.                                              |
| Stakeholder approval required | No for adding the item; Yes for the access scope answer under `DEC-011`.                                                                                                                             |
| Dependencies                  | `DEC-005`, `DEC-011`, `API:61`, `API:291`, `API:452`, admin shipping configuration, shipping webhooks and returns workflow access.                                                                   |
| Affected workflows            | WF-7 directly; WF-6 where returns/exception access depends on portal ownership.                                                                                                                      |

Proposed wording/question:

> - [ ] Which shipping/returns portal-access scope applies under `DEC-011` for the selected shipping model, and which roles may access shipping configuration, tracking, delivery exceptions and POD actions? This item cannot be answered until portal/workspace ownership is confirmed.

### PROPOSAL-06 — Option/input table wording

| Field                         | Detail                                                                                                                                                                                                      |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical finding group       | Option/input table wording                                                                                                                                                                                  |
| Affected document and section | `CHECKLIST` → headings “Available documented options” in “1. DEC-021”, “2. DEC-005”, “3. DEC-011”, “4. DEC-006”, “5. DEC-009 / DEC-020” and “6. Bulk order processing contract”                             |
| Current issue                 | Tables include illustrative diagrams, sample statuses, comparison inputs, approved baselines and local previews, not only selectable options (`CHECKLIST:60-69`, `CHECKLIST:122-133`, `CHECKLIST:362-370`). |
| Stakeholder approval required | No. Wording change only; status values and “not selected” labels remain unchanged.                                                                                                                          |
| Dependencies                  | Existing table rows in `CHECKLIST`; no new options are introduced.                                                                                                                                          |
| Affected workflows            | All checklist decision sections; WF-1 through WF-7 depending on the section used.                                                                                                                           |

Proposed wording:

> ### Available documented options and inputs
>
> Rows below include selectable options where documented, comparison inputs, illustrative samples, approved baselines and non-authoritative evidence. The status column controls whether a row is an option; no row is selected by this checklist.

### PROPOSAL-07 — Qualified Phase 4C implementation statement

| Field                         | Detail                                                                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Canonical finding group       | Phase 4C implementation wording                                                                                                                  |
| Affected document and section | `CHECKLIST` → “Final review gate”, bullet currently at `CHECKLIST:399`                                                                           |
| Current issue                 | “Phase 4C remains unimplemented” is unqualified while `READY:172`, `READY:231` and `APPROVAL:637` acknowledge local/untracked preview artifacts. |
| Stakeholder approval required | No. Clarifies status without authorizing implementation.                                                                                         |
| Dependencies                  | `READY:172`, `READY:231`, `APPROVAL:637`, `PHASE4C:25-43`, `PHASE4C:95-105`.                                                                     |
| Affected workflows            | WF-1 through WF-4 preview status; WF-5 through WF-7 blocked status remains unchanged.                                                            |

Proposed wording:

> - [ ] No authoritative Phase 4C implementation exists; acknowledged local/untracked preview artifacts remain evidence only.

### PROPOSAL-08 — Shipping workflow-scope inconsistency

| Field                         | Detail                                                                                                                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical finding group       | Shipping workflow-scope inconsistency                                                                                                                                                                         |
| Affected document and section | `APPROVAL` → “Confirmation summary” row for “Shipping model and provider strategy”; `APPROVAL` → “2. DEC-005” field table row “Workflow effect”; `CHECKLIST` → “2. DEC-005” field table row “Workflow effect” |
| Current issue                 | The summary lists WF-6 and WF-7 (`APPROVAL:69`), while the section and checklist say WF-7 shipment lifecycle only (`APPROVAL:189`, `CHECKLIST:105`).                                                          |
| Stakeholder approval required | Yes. Human reviewers must confirm whether WF-6, WF-7 or both are affected before wording is finalized.                                                                                                        |
| Dependencies                  | `DEC-005`, `DEC-011` portal access, `DEC-009` / `DEC-020` SLA values, `DEC-021` shipment states, shipment exception and POD behavior.                                                                         |
| Affected workflows            | WF-6 and WF-7 are the workflows in question; WF-5 is indirectly affected if cancellation or refund requires shipment action.                                                                                  |

Proposed wording/question:

> Human reviewers must confirm one of the following scope statements before updating the affected-workflow rows:
>
> - Option A: `DEC-005` blocks WF-7 directly and affects WF-6 where shipment exceptions, ownership or SLA handling depend on the shipping model/provider strategy.
> - Option B: `DEC-005` blocks WF-7 only; WF-6 dependency is handled under `DEC-011`, `DEC-009` / `DEC-020` and `DEC-021`.
> - Option C: another explicitly documented scope.
>
> No option is selected by this proposal.

### PROPOSAL-09 — G1–G8 preservation note

| Field                         | Detail                                                                                                                       |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Canonical finding group       | G1–G8 preservation note                                                                                                      |
| Affected document and section | `APPROVAL` → “Report boundary” and paragraph after “Confirmation summary”; `CHECKLIST` → “Purpose” and “Global review gate”  |
| Current issue                 | G1, G2, G3, G5, G6 and G8 are covered by global preservation statements but are not itemized (`FINAL:110-119`, `FINAL:163`). |
| Stakeholder approval required | No. No gate value or status may change.                                                                                      |
| Dependencies                  | `ADMIN-DECISION-RESOLUTION-REPORT.md` and `SRS.md` G1–G8 records; G4 and G7 wording already present.                         |
| Affected workflows            | Global governance; no specific Phase 4C workflow classification changes.                                                     |

Proposed wording:

> G1, G2, G3, G5, G6 and G8 are preserved by the global “no approved G1–G8 decision is changed” statement and require no itemization in this pack. G4 auth/security/retention values and G7 Admin Portal baseline remain explicitly preserved and are not reopened.

### PROPOSAL-10 — Redundant confirmation/gate statements

| Field                         | Detail                                                                                                                                                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical finding group       | Redundant confirmation/gate statements                                                                                                                                                                     |
| Affected document and section | `APPROVAL` → “Confirmation summary”, each decision section confirmation status, “Approval status and review gate”; `CHECKLIST` → “Global review gate”, each section “Review decision”, “Final review gate” |
| Current issue                 | Confirmation/gate statements are repeated across summary, section, global and final gates; repetition is mostly intentional, and only one substantive scope inconsistency was found (`FINAL:164`).         |
| Stakeholder approval required | No. Wording note only.                                                                                                                                                                                     |
| Dependencies                  | Workflow-scope resolution under `PROPOSAL-08`; no new approval state.                                                                                                                                      |
| Affected workflows            | All six decision sections; no workflow status changes.                                                                                                                                                     |

Proposed wording:

> Repeated confirmation statements are intentional: `APPROVAL` is the canonical decision pack and `CHECKLIST` is the review copy. If wording differs, resolve the difference through the documented human decision process before changing either document; no repetition alone creates approval.

## 8. Resolution sequence

1. Resolve human scope and contract decisions carried by `PROPOSAL-01`, `PROPOSAL-02` and `PROPOSAL-08`.
2. Confirm the shipment state-machine item scope through `PROPOSAL-03`; keep the actual state-machine approval pending.
3. Apply documentation-only wording and traceability proposals: `PROPOSAL-04` through `PROPOSAL-07`, `PROPOSAL-09` and `PROPOSAL-10`.
4. Do not update `APPROVAL` or `CHECKLIST` with decisions until authoritative human approvals are recorded.
5. Keep WF-1 to WF-4 as Partially ready and WF-5 to WF-7 as Blocked until approved decisions and implementation evidence exist.
6. Rerun a consistency review after any approved document update.

## 9. Status preserved by this proposal

| Check                                                    | Status                                      |
| -------------------------------------------------------- | ------------------------------------------- |
| Findings resolved by this proposal file                  | Proposed only; no existing document changed |
| Business decision selected                               | None                                        |
| Owner or approval date selected                          | None                                        |
| Approvals recorded                                       | None                                        |
| G1–G8 changed                                            | No                                          |
| G4 auth/security/retention subset changed                | No                                          |
| G7 Admin Portal baseline changed                         | No                                          |
| Phase 4C authoritative implementation authorized         | No                                          |
| Preview artifacts treated as authoritative               | No                                          |
| Source code, schema, ADR or approved requirement changed | No                                          |
| Commit or push                                           | No                                          |

## 10. Decisions requiring human confirmation before approval-pack updates

The exact questions and undecided options are located once in the proposal entries listed below; this section is an index only.

1. WF-3 internal-notes contract — `PROPOSAL-01`.
2. Dependency scope for payment and warehouse context — `PROPOSAL-02`.
3. Shipment state-machine item scope — `PROPOSAL-03`.
4. Shipping workflow-scope inconsistency — `PROPOSAL-08`.
5. Shipping/returns portal-access dependency — `PROPOSAL-05`.
6. Whether a new decision identifier is required for WF-3 internal notes or the bulk order contract; none is assigned by this proposal.
7. Source for any stakeholder owner and approval date; none is inferred by this proposal.
