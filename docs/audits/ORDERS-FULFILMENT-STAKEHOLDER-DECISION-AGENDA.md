# Orders and Fulfilment Stakeholder Decision Agenda

## 1. Meeting objective

The purpose of this meeting is to resolve outstanding business and scope decisions before authoritative Phase 4C implementation. The agenda consolidates the decision gates prepared in the stakeholder approval pack, the gaps identified by the final review, and the proposal resolutions for workflow scope and cross-decision dependencies.

No decision is approved by this agenda. Business approvers, technical reviewers, decisions, rationales and approval dates are intentionally blank for completion through the documented human decision process.

Source documents:

- `docs/audits/ORDERS-FULFILMENT-FINDINGS-RESOLUTION-PROPOSAL.md`
- `docs/audits/ORDERS-FULFILMENT-FINAL-REVIEW-REPORT.md`
- `docs/audits/ORDERS-FULFILMENT-STAKEHOLDER-APPROVAL-PACK.md`
- `docs/audits/ORDERS-FULFILMENT-DECISION-REVIEW-CHECKLIST.md`
- `docs/audits/ORDERS-PHASE-4C-READINESS-REPORT.md`

## 2. Decision agenda

### 2.1 DEC-021 — Order, fulfilment and shipment state machines

| Field                      | Detail                                                                                                                                                                                                                                                                                             |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision identifier        | `DEC-021`                                                                                                                                                                                                                                                                                          |
| Why the decision is needed | An authoritative set of states and transition rules is required before implementation so orders, fulfilment units, shipments and related stateful records do not diverge across modules (`APPROVAL:90-108`, `READY:48-57`).                                                                        |
| Documented options, if any | No full authoritative state machine is documented. Inputs only: illustrative business-rule diagram, mandatory product status values, partial controlled order transitions and frontend sample statuses; all are non-authoritative (`APPROVAL:111-121`, `CHECKLIST:60-69`).                         |
| Dependencies               | `DEC-004` payment-webhook dependency where order state depends on payment events; `DEC-016` / `DEC-024` optional multi-warehouse scope context; `DEC-005` milestone/status alignment; `DEC-006` dispute/cancellation state effects; status/event-history requirements (`SEC-AUDIT-004`, `DB-008`). |
| Affected workflows         | WF-1, WF-2, WF-5, WF-6 and WF-7. Shipment item directly affects WF-7 and also WF-2/WF-6 where fulfilment or exceptions emit shipment state changes.                                                                                                                                                |
| Business approver          |                                                                                                                                                                                                                                                                                                    |
| Technical reviewer         |                                                                                                                                                                                                                                                                                                    |
| Decision                   |                                                                                                                                                                                                                                                                                                    |
| Rationale                  |                                                                                                                                                                                                                                                                                                    |
| Approval date              |                                                                                                                                                                                                                                                                                                    |
| Follow-up actions          |                                                                                                                                                                                                                                                                                                    |

Questions requiring answers:

- What are the authoritative order states, transitions, actors, conditions and emitted events?
- What are the authoritative fulfilment states and transitions for receiving, stock movement, picking, packing, dispatch and returns inspection?
- What is the standalone authoritative shipment state machine: states, transitions, actors, conditions and emitted events, including creation, cancellation, dispatch, tracking milestones, delivery exceptions, POD where supported, and alignment with `DEC-005`?
- What related payment, refund, return, shipment, vendor and product states and transitions are in scope?
- Which mandatory product status values may be displayed while full transition rules remain unresolved?
- What order split/grouping, oversell and fulfilment rules apply?
- What status event fields and required status history behavior apply?
- Should the `DEC-021` approval question explicitly include the payment-webhook provider dependency for order states that depend on payment events, or should that dependency remain related context only?
- Should the `DEC-021` approval question explicitly include optional multi-warehouse fulfilment scope context, or should that context remain outside the state-machine approval question?

No state, transition, actor, condition, event, provider or warehouse rule is selected by this agenda.

### 2.2 DEC-005 — Shipping model and provider strategy

| Field                      | Detail                                                                                                                                                                                                                             |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision identifier        | `DEC-005`                                                                                                                                                                                                                          |
| Why the decision is needed | The shipping model controls adapters, rate lookup, labels, webhooks, milestone tracking and POD support; without it, provider-specific shipment behavior remains blocked (`APPROVAL:191-209`, `READY:59-73`).                      |
| Documented options, if any | Single aggregator, direct carriers, seller-fulfilled, marketplace-fulfilled and mixed; all are documented candidates and none is selected (`APPROVAL:213-224`, `CHECKLIST:122-133`).                                               |
| Dependencies               | `DEC-021` shipment states; `DEC-011` shipping/returns portal access and operational ownership; `DEC-009` / `DEC-020` SLA and numeric targets; `DEC-005` affected-workflow scope confirmation; shipment exception and POD behavior. |
| Affected workflows         | WF-7 directly. WF-6 is in question because the approval summary lists WF-6 and WF-7 while the section/checklist list WF-7 only; WF-5 is indirectly affected if cancellation or refund requires shipment action.                    |
| Business approver          |                                                                                                                                                                                                                                    |
| Technical reviewer         |                                                                                                                                                                                                                                    |
| Decision                   |                                                                                                                                                                                                                                    |
| Rationale                  |                                                                                                                                                                                                                                    |
| Approval date              |                                                                                                                                                                                                                                    |
| Follow-up actions          |                                                                                                                                                                                                                                    |

Questions requiring answers:

- Which shipping model is approved: single aggregator, direct carriers, seller-fulfilled, marketplace-fulfilled, or mixed?
- Which provider or provider set is in scope, and how is sandbox configuration established?
- How are service coverage and webhook quality validated for the selected model?
- What normalized milestone codes and shipment statuses are used, subject to `DEC-021`?
- What carrier-specific label/AWB contract is supported?
- What pickup scheduling rules apply?
- What reattempt limits, RTO eligibility and reverse-pickup ownership apply?
- What POD evidence format is supported, given POD is conditional and “where supported”?
- What shipping configuration model is exposed to admins?
- Which shipping webhook providers are in scope?
- Which shipping/returns portal-access scope applies under `DEC-011`, and which roles may access shipping configuration, tracking, delivery exceptions and POD actions?
- Is `DEC-005` recorded as affecting WF-7 only or WF-6 and WF-7, including where shipment exceptions, ownership or SLA handling depend on the shipping model/provider strategy?

No shipping model, provider, route, permission or workflow scope is selected by this agenda.

### 2.3 DEC-011 — Warehouse, delivery and support ownership

| Field                      | Detail                                                                                                                                                                                                                                                     |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision identifier        | `DEC-011` remainder; G7 partial resolution is preserved                                                                                                                                                                                                    |
| Why the decision is needed | Operational responsibility boundaries, workspace placement, navigation and API access remain unresolved for Support, Warehouse/Fulfilment, Delivery/Logistics and Finance staff (`APPROVAL:307-324`, `READY:79`).                                          |
| Documented options, if any | Dedicated portals or Admin-console subareas are the unresolved alternatives. G7 separate Admin Portal is an approved baseline and is not reopened. “Operations” is not an authoritative role or workspace label (`APPROVAL:326-334`, `CHECKLIST:178-189`). |
| Dependencies               | `DEC-005` shipping/returns portal access; WF-3 note role/permission scope; WF-6/WF-7 exception and shipment ownership; shared RBAC, sessions and audit controls under G7.                                                                                  |
| Affected workflows         | WF-6 and WF-7 directly. WF-3 is affected through note actor/visibility permission scope.                                                                                                                                                                   |
| Business approver          |                                                                                                                                                                                                                                                            |
| Technical reviewer         |                                                                                                                                                                                                                                                            |
| Decision                   |                                                                                                                                                                                                                                                            |
| Rationale                  |                                                                                                                                                                                                                                                            |
| Approval date              |                                                                                                                                                                                                                                                            |
| Follow-up actions          |                                                                                                                                                                                                                                                            |

Questions requiring answers:

- Does each of Support, Warehouse/Fulfilment, Delivery/Logistics and Finance use a dedicated portal or an Admin-console subarea?
- Is “Operations” retained, replaced by authoritative role labels, or removed?
- What navigation placement is approved for each confirmed workspace?
- What API portal-access scope is approved?
- What role/permission scoping and staff-user relationship model are approved?

No portal arrangement, role label, navigation placement, permission scope or “Operations” label is selected by this agenda. The G7 separate Admin Portal baseline remains preserved.

### 2.4 DEC-006 — Cancellation and dispute policies

| Field                      | Detail                                                                                                                                                                                                                                                                                    |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision identifier        | `DEC-006`                                                                                                                                                                                                                                                                                 |
| Why the decision is needed | Cancellation, dispute, commission, settlement, reserve and liability values affect payouts, refunds and reconciliation; WF-5 remains blocked until policy values are recorded (`APPROVAL:398-417`, `READY:224`).                                                                          |
| Documented options, if any | Commission bases (vendor, category, product, campaign) and fixed/percentage models are named but not selected. Cancellation policy is required but has no rule values. `PHASE-005` / `MVP-004` are recommendation baselines only, not approved (`APPROVAL:419-428`, `CHECKLIST:238-247`). |
| Dependencies               | `DEC-021` for whether a dispute or cancellation changes order, fulfilment, refund or ledger state; return liability and commission reversal policy; finance ledger and payout rules.                                                                                                      |
| Affected workflows         | WF-5 cancellation/partial cancellation and WF-6 dispute-linked resolution.                                                                                                                                                                                                                |
| Business approver          |                                                                                                                                                                                                                                                                                           |
| Technical reviewer         |                                                                                                                                                                                                                                                                                           |
| Decision                   |                                                                                                                                                                                                                                                                                           |
| Rationale                  |                                                                                                                                                                                                                                                                                           |
| Approval date              |                                                                                                                                                                                                                                                                                           |
| Follow-up actions          |                                                                                                                                                                                                                                                                                           |

Questions requiring answers:

- What commission rules, bases, rates, precedence and examples apply?
- What settlement frequency and cycle rules apply?
- What reserve/holdback rules apply?
- What dispute policy applies?
- What return liability and commission reversal policy applies?
- What payout, credit-note and reconciliation values apply?
- What cancellation before/after fulfilment policy applies, and under what conditions, if any, is partial cancellation supported?
- Does a dispute or cancellation change order, fulfilment, refund or ledger state, subject to `DEC-021`?

No commission, settlement, reserve, dispute, refund, cancellation or reversal value is selected by this agenda.

### 2.5 DEC-009 / DEC-020 — SLA, deadlines and non-auth numeric targets

| Field                      | Detail                                                                                                                                                                                                     |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision identifier        | `DEC-009` / `DEC-020` unresolved remainder; G4 auth/security/retention subset preserved                                                                                                                    |
| Why the decision is needed | Numeric targets are required for performance tests, SLO alerts, retention jobs, pagination, responsive behavior, exception deadlines and escalation thresholds (`APPROVAL:498-551`, `READY:81-82`).        |
| Documented options, if any | No option values or approved defaults are documented for the unresolved remainder. The G4 authentication/security/retention subset is resolved and out of scope (`APPROVAL:520-528`, `CHECKLIST:301-311`). |
| Dependencies               | WF-6 exception deadline/SLA contract; WF-7 tracking/SLO targets; WF-3 non-auth retention; idempotency retention; page/request/rate limits; queue backlog and staleness limits.                             |
| Affected workflows         | WF-6 and WF-7 directly; WF-3 retention dependency.                                                                                                                                                         |
| Business approver          |                                                                                                                                                                                                            |
| Technical reviewer         |                                                                                                                                                                                                            |
| Decision                   |                                                                                                                                                                                                            |
| Rationale                  |                                                                                                                                                                                                            |
| Approval date              |                                                                                                                                                                                                            |
| Follow-up actions          |                                                                                                                                                                                                            |

Questions requiring answers:

- What numeric performance targets and percentiles apply?
- What availability/SLO targets apply?
- What RPO/RTO and backup/restore targets apply?
- What non-auth retention periods apply?
- What responsive breakpoints and supported device targets apply?
- What page size, maximum request size and remaining non-authentication rate-limit values apply? Approved G4 authentication rate limits are out of scope.
- What idempotency-record retention applies?
- What cart and inventory-reservation expiry periods apply?
- What queue backlog and staleness limits apply?
- Does the support SLA framework apply to order/fulfilment/shipment exceptions, or is a separate contract required?
- What deadline start and stop events apply for each exception category?
- What deadline and SLA values apply once the model is selected?
- What escalation route and threshold behavior apply?
- What resolution-code set and required evidence apply?

No numeric value, retention period, breakpoint, rate limit, SLA value or escalation threshold is selected by this agenda.

### 2.6 Bulk order processing contract

| Field                      | Detail                                                                                                                                                                                                                                                      |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision identifier        | No numbered `DEC`; mandatory need under `FR-ORD-008` / `BR-ORD-008`                                                                                                                                                                                         |
| Why the decision is needed | A bulk contract is required before authoritative bulk API implementation; the local sample preview is not an approved contract and has no backend, persistence, authorization, idempotency or audit trail (`APPROVAL:600-639`, `READY:212`).                |
| Documented options, if any | No approved bulk contract is documented. A local sample preview exists but is explicitly not selected and is evidence only (`APPROVAL:632-639`, `CHECKLIST:362-370`).                                                                                       |
| Dependencies               | `DEC-021` eligibility/selection transitions; `DEC-011` server-side vendor/warehouse permission scope; `DEC-020` page/request-size and idempotency retention inputs; audit and idempotency requirements (`API-IDEMP-001`–`005`, `DB-CON-014`, `DB-CON-016`). |
| Affected workflows         | WF-4 directly; WF-1/WF-2 where allowed bulk actions depend on authoritative transitions; WF-6 if exception queues are part of the result contract.                                                                                                          |
| Business approver          |                                                                                                                                                                                                                                                             |
| Technical reviewer         |                                                                                                                                                                                                                                                             |
| Decision                   |                                                                                                                                                                                                                                                             |
| Rationale                  |                                                                                                                                                                                                                                                             |
| Approval date              |                                                                                                                                                                                                                                                             |
| Follow-up actions          |                                                                                                                                                                                                                                                             |

Questions requiring answers:

- Which bulk actions are allowed?
- What batch limits and page/request-size limits apply?
- What partial-failure semantics and result reporting apply, including accepted, skipped and failed handling?
- What idempotency semantics apply for a bulk run, including key scope, fingerprint and original-result replay?
- Does a bulk operation produce one audited job or per-order results, and what evidence is retained?
- What eligibility and selection rules apply under authoritative `DEC-021` transitions?
- What server-side vendor/warehouse permission rule and cross-vendor scope enforcement apply?
- What correlation/audit fields apply for each processed order or job?
- Are notifications, dashboards or exception queues part of the bulk result contract?

No bulk action, batch limit, idempotency rule, permission rule or result contract is selected by this agenda.

### 2.7 Proposed WF-3 internal-notes decision gate

| Field                      | Detail                                                                                                                                                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision identifier        | Proposed ancillary decision gate for WF-3 internal notes; no numbered `DEC` is assigned by the source documents                                                                                                                  |
| Why the decision is needed | WF-3 is Partially ready, but no actor, retention or visibility contract is documented; the local note composer has no persistence, audit actor or server authorization (`READY:34`, `READY:211`, `READY:231`, `PROPOSAL:74-94`). |
| Documented options, if any | No actor, visibility, retention or permission options are documented. `FR-ORD-007` / `BR-ORD-007` establish the capability only.                                                                                                 |
| Dependencies               | `FR-ORD-007`, `BR-ORD-007`, note/audit storage, server-side authorization, `DEC-011` role/permission scope, non-auth retention under `DEC-020`; G4 auth/security/retention values remain preserved.                              |
| Affected workflows         | WF-3 directly. No change to WF-1, WF-2, WF-4, WF-5, WF-6 or WF-7 is proposed.                                                                                                                                                    |
| Business approver          |                                                                                                                                                                                                                                  |
| Technical reviewer         |                                                                                                                                                                                                                                  |
| Decision                   |                                                                                                                                                                                                                                  |
| Rationale                  |                                                                                                                                                                                                                                  |
| Approval date              |                                                                                                                                                                                                                                  |
| Follow-up actions          |                                                                                                                                                                                                                                  |

Questions requiring answers:

- Should an ancillary decision gate be added for the WF-3 order internal-notes contract before WF-3 can move beyond Partially ready?
- Which actor types may create, edit, delete or read order internal notes?
- Which roles or ownership scopes may view internal notes, including cross-vendor and cross-team visibility?
- What retention period applies to internal notes, and how does that period relate to audit retention without reopening the approved G4 subset?
- Which server-side permission and audit fields are required?

No actor, role, visibility rule, retention period, permission or decision identifier is selected by this agenda.

### 2.8 Cross-decision dependency confirmations

These confirmations are not separate decision records. They must be answered inside the decision entries listed above so that approval-pack and checklist wording can be finalized without inventing answers.

| Dependency                                                                             | Source basis                                                                  | Resolution location                                                             |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| WF-3 actor/visibility with `DEC-011` role/permission scope                             | `PROPOSAL:82-94`; `READY:211`                                                 | WF-3 internal-notes gate and `DEC-011` role/permission questions                |
| WF-3 retention with `DEC-020` non-auth retention                                       | `PROPOSAL:82-94`; G4 subset preserved at `APPROVAL:20` and `APPROVAL:524-527` | WF-3 internal-notes gate and `DEC-009` / `DEC-020` non-auth retention questions |
| `DEC-004` payment-webhook provider dependency                                          | `READY:83`; `PROPOSAL:96-112`                                                 | `DEC-021` payment dependency scope question                                     |
| `DEC-016` / `DEC-024` optional multi-warehouse scope context                           | `READY:84`; `PROPOSAL:96-112`                                                 | `DEC-021` multi-warehouse scope question                                        |
| `DEC-021` shipment state alignment with `DEC-005` milestones/status                    | `PROPOSAL:114-129`; `READY:152`                                               | `DEC-021` shipment item and `DEC-005` milestone/status question                 |
| `DEC-005` shipping/returns portal access with `DEC-011` ownership                      | `APPROVAL:270`; `PROPOSAL:153-166`                                            | `DEC-005` portal-access question and `DEC-011` portal-access question           |
| `DEC-005` WF-6/WF-7 workflow scope with `DEC-011`, `DEC-009` / `DEC-020` and `DEC-021` | `APPROVAL:69`, `APPROVAL:189`, `CHECKLIST:105`; `PROPOSAL:200-219`            | `DEC-005` workflow-scope question                                               |
| `DEC-006` dispute/cancellation state effects with `DEC-021`                            | `APPROVAL:430-441`; `READY:80`                                                | `DEC-006` dispute/cancellation state-change question                            |
| Bulk eligibility/selection with `DEC-021` transitions                                  | `APPROVAL:641-653`; `READY:212`                                               | Bulk contract eligibility question                                              |
| Bulk request/idempotency limits with `DEC-020` inputs                                  | `APPROVAL:641-653`; `PROPOSAL:131-151`                                        | Bulk contract limits question and `DEC-009` / `DEC-020` numeric questions       |
| Checklist traceability and redundant gate wording                                      | `PROPOSAL:131-151`, `PROPOSAL:236-249`; `FINAL:80-86`, `FINAL:164`            | Documentation wording updates after decisions; no business value selected       |

## 3. Per-decision field coverage

Each decision entry in section 2 includes the decision identifier, why the decision is needed, questions requiring answers, documented options if any, dependencies, affected workflows, and blank fields for business approver, technical reviewer, decision, rationale, approval date and follow-up actions. Blank fields remain blank for completion through the documented human decision process.

## 4. Decision tracking matrix

| #   | Decision                                                    | Status                     |
| --- | ----------------------------------------------------------- | -------------------------- |
| 1   | `DEC-021` — order, fulfilment and shipment state machines   | PENDING HUMAN CONFIRMATION |
| 2   | `DEC-005` — shipping model and provider strategy            | PENDING HUMAN CONFIRMATION |
| 3   | `DEC-011` — warehouse, delivery and support ownership       | PENDING HUMAN CONFIRMATION |
| 4   | `DEC-006` — cancellation and dispute policies               | PENDING HUMAN CONFIRMATION |
| 5   | `DEC-009` / `DEC-020` — SLA, deadlines and non-auth targets | PENDING HUMAN CONFIRMATION |
| 6   | Bulk order processing contract                              | PENDING HUMAN CONFIRMATION |
| 7   | Proposed WF-3 internal-notes decision gate                  | PENDING HUMAN CONFIRMATION |

## 5. Explicit exclusions

- All approved G1–G8 decisions are preserved and are not reopened by this agenda.
- G4 authentication/security/retention values, including authentication rate limits, are resolved and remain out of scope.
- G7 separate Admin Portal architecture with centralized auth, shared RBAC, shared sessions and shared PostgreSQL is preserved and not reopened.
- No “Operations” workspace, dedicated portal, Admin-console subarea or “Operations” role label is approved by this agenda.
- No numeric value, retention period, threshold, provider, shipping model, commission value, dispute policy, state machine, permission scope or bulk contract term is selected.
- No stakeholder owner, business approver, technical reviewer, decision, rationale or approval date is invented or filled in by this agenda.
- No ADR, SRS, business rule, acceptance criterion, source file, migration or database schema is changed by this agenda.

## 6. Implementation gate

Phase 4C authoritative implementation remains unauthorized until the required decisions in this agenda are approved and recorded through the documented human decision process.

WF-1 to WF-4 remain Partially ready and WF-5 to WF-7 remain Blocked until the applicable decision gates and workflow contracts are approved and supported by implementation evidence. Existing local/untracked preview artifacts are evidence only and are not authoritative implementation. No shipment mutation is authorized by this agenda.
