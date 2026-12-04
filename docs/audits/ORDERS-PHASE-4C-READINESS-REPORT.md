# Orders Phase 4C Readiness Report

## Scope

Read-only readiness audit for the proposed Phase 4C order, fulfilment, exception and shipment workflows. This report does not implement Phase 4C, define business rules, modify source code, ADRs or approved requirements, add shipment mutations, commit or push.

Evidence reviewed:

- Phase 4B implementation report: `docs/audits/ORDERS-ACTIONS-PHASE-4B-IMPLEMENTATION-REPORT.md`
- Existing Phase 4C preview artifact: `docs/audits/PHASE-4C-ORDERS-BULK-PREVIEW-REPORT.md`
- Decision records: `docs/requirements/SRS.md:598-642`
- Order, fulfilment, exception and shipment requirements: `docs/requirements/SRS.md:208-232`, `docs/requirements/BUSINESS-RULES.md:147-178`, `docs/requirements/USER-STORIES.md:69-70`, `:116-137`, `docs/requirements/ACCEPTANCE-CRITERIA.md:249-253`
- Vendor Orders implementation: `apps/vendor-web/lib/orders-*`, `apps/vendor-web/components/orders/**`, `apps/vendor-web/app/(portal)/orders/**`
- Backend implementation: `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/**`, `apps/api/src/**`
- Architecture: `docs/architecture/API-DESIGN.md`, `DATABASE-ERD.md`, `SECURITY-ARCHITECTURE.md`, `SYSTEM-ARCHITECTURE.md`
- Related decision audits: `ADMIN-DECISION-RESOLUTION-REPORT.md`, `ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md`, `ADMIN-STAKEHOLDER-DECISION-CLARIFICATION-PACK.md`

Working-tree note: a Phase 4C bulk-preview report and related vendor Orders source files are already present as uncommitted/untracked artifacts. They were inspected as existing evidence only. No working-tree change other than this report was made, and all pre-existing uncommitted changes were preserved.

## Classification criteria

- **Ready** — authoritative requirement and decision basis, persistent data model, implemented API, server-enforced permissions, and relevant automated tests all exist.
- **Partially ready** — credible local/preview implementation and QA evidence exists, but authoritative rules, persistence, backend authorization, API contracts or automated tests remain missing.
- **Blocked** — an unresolved decision or missing requirement prevents a deterministic implementation; no authoritative workflow, persistent data model, API, permission set or test coverage exists.

No proposed workflow is classified `Ready`.

## Workflow classifications

| ID   | Proposed workflow                                                                        | Classification  | Primary basis                                                                                                                                                                                   |
| ---- | ---------------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WF-1 | Vendor accept/reject an assigned order                                                   | Partially ready | `FR-ORD-003`, `FR-ORD-005`, `BR-ORD-003`, `BR-ORD-005`, `AC-ORD-001`; local `decideOrder` preview only; `DEC-021` unresolved                                                                    |
| WF-2 | Pick, pack, dispatch and record partial fulfilment                                       | Partially ready | `FR-ORD-004`, `BR-ORD-004`, `AC-ORD-001`; local reducers only; no authoritative stage sequence; `DEC-021` unresolved                                                                            |
| WF-3 | Add internal notes to an order                                                           | Partially ready | `FR-ORD-007`, `BR-ORD-007`; local `addInternalNote` preview only; no persistence, audit actor or authorization                                                                                  |
| WF-4 | Bulk order processing                                                                    | Partially ready | `FR-ORD-008`, `BR-ORD-008`; untracked local bulk-accept preview only; no documented bulk API, batch rules or backend enforcement                                                                |
| WF-5 | Order cancellation and partial cancellation                                              | Blocked         | `FR-ORD-006` is conditional; `BR-ORD-006` depends on `DEC-006`; no model, API, permission or test exists                                                                                        |
| WF-6 | Order/fulfilment exception queue, ownership, resolution and escalation                   | Blocked         | Mandatory high-level requirements exist, but exception taxonomy, owner, deadlines, resolution codes and escalation routing are not defined; no persistent model, API, permission or test exists |
| WF-7 | Shipment creation/cancellation, labels, tracking milestones, delivery exceptions and POD | Blocked         | `FR-SHIP-002`–`FR-SHIP-007`, `FR-ORD-009`; `DEC-005` and `DEC-021` unresolved; no shipment model, API, webhook, permission or shipment mutation exists                                          |

## 1. Decision-record readiness

### DEC-021

Original record (`docs/requirements/SRS.md:624`):

> `DEC-021 | Exact state machines and transition rules for orders, payments, refunds, returns, shipments, vendors, products. | Decision required before development | Business-rule finalization.`

Findings:

- The canonical table has no owner column (`SRS.md:602`); related audits record “Owner not specified” (`ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:156`) and “Decision owner: Owner not specified” (`ADMIN-STAKEHOLDER-DECISION-CLARIFICATION-PACK.md:122`).
- G1–G8 resolve only the items shown and do not resolve `DEC-021` (`SRS.md:631`, `:635-642`).
- Existing reports do not supply a default decision: “Current proposed/default decision: **None.**” (`ADMIN-DECISION-RESOLUTION-REPORT.md:209`) and “No specific state machine is recommended.” (`ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:241`).
- Stakeholder confirmation is still required for states, transitions, actors, conditions, emitted events, fulfilment stages, split/oversell/fulfilment rules and status-history behavior (`ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:246-253`).
- Architecture mandates documented centralized status machines before implementation and makes exact states dependent on `DEC-021` (`SYSTEM-ARCHITECTURE.md:130`).
- Sample statuses in the vendor app are explicitly illustrative and are not an authoritative state machine (`apps/vendor-web/lib/orders-sample-data.ts:5-6`; `docs/audits/PHASE-4B-IMPLEMENTATION-REPORT.md:106-111`).

Effects: blocks authoritative accept/reject, fulfilment transitions, cancellation, exception resolution, shipment state changes and status-history behavior.

### DEC-005

Original record (`docs/requirements/SRS.md:608`):

> `DEC-005 | Shipping model: single aggregator, direct carriers, seller-fulfilled, marketplace-fulfilled, or mixed. | Decision required | Shipping adapters, rate lookup, labels, webhooks.`

Findings:

- No G1–G8 gate resolves it (`SRS.md:631`, `:635-642`).
- Delivery/POD is conditional and cross-references `DEC-005` (`SRS.md:220`); carrier integrations, shipment creation and cancellation are mandatory but require the provider-model decision (`SRS.md:227`); `INT-SHIP` is mandatory with model decision required (`SRS.md:491`).
- Shipping configuration is “Mandatory; model pending DEC-005” (`API-DESIGN.md:291`) and shipping webhooks are “Mandatory; model pending DEC-005” (`API-DESIGN.md:452`).
- `DEC-005` is not one of the decision records addressed by `ADMIN-DECISION-RESOLUTION-REPORT.md:9`; no approval resolving it was found.
- `COMPLETE-PROJECT-AUDIT.md:44` lists `DEC-005` as an open high finding.

Effects: blocks provider-specific shipment creation, cancellation, labels/AWB, tracking webhooks, POD references and delivery exception integration.

### Related decisions

| Decision                                     | Current status                                                                                                                        | Phase 4C relevance                                                                                                                                    |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DEC-011` (`SRS.md:614`)                     | Partly resolved by G7 only; dedicated operational workspaces remain decision-required (`ADMIN-DECISION-RESOLUTION-REPORT.md:115-116`) | Delivery/warehouse workspace ownership, navigation and API access for exception and shipment work (`ADMIN-DECISION-RESOLUTION-REPORT.md:299`, `:351`) |
| `DEC-006` (`SRS.md:609`)                     | Decision required                                                                                                                     | Cancellation and dispute policy values (`SRS.md:217`, `:238`, `:244`; `BUSINESS-RULES.md:156`)                                                        |
| `DEC-009` (`SRS.md:612`)                     | Decision required                                                                                                                     | Support model/SLOs; support SLA values are explicitly unresolved (`BUSINESS-RULES.md:239`)                                                            |
| `DEC-020` (`SRS.md:623`)                     | Only auth/security values resolved by G4; other NFR targets decision required                                                         | Exception deadline/SLA numeric targets and idempotency retention (`API-DESIGN.md:323`)                                                                |
| `DEC-004` (`SRS.md:607`)                     | Decision required                                                                                                                     | Payment webhook provider dependency; relevant only where order state depends on payment events (`ADMIN-DECISION-RESOLUTION-REPORT.md:231`)            |
| `DEC-016` / `DEC-024` (`SRS.md:619`, `:627`) | Partly resolved/decision required                                                                                                     | Scope context for optional multi-warehouse fulfilment; not treated here as a resolved fulfilment rule                                                 |

## 2. State-machine and workflow requirement readiness

Mandatory requirements exist, but they specify capability rather than authoritative behavior:

- `FR-ORD-003` vendor assignment, acceptance/rejection rules and processing deadlines (`SRS.md:214`); `BR-ORD-003` marks exact rules/deadlines to define (`BUSINESS-RULES.md:153`).
- `FR-ORD-004` pick, pack, dispatch and partial fulfilment (`SRS.md:215`); `BR-ORD-004` restates the capability without transition conditions (`BUSINESS-RULES.md:154`).
- `FR-ORD-005` controlled order transitions and event history (`SRS.md:216`); `BR-ORD-005` marks the exact state machine to define (`BUSINESS-RULES.md:155`).
- `AC-ORD-001` requires fulfilment E2E behavior but notes exact rules pending `DEC-021` (`ACCEPTANCE-CRITERIA.md:249`).
- The order/fulfilment coverage matrix explicitly says state machines are pending `DEC-021` (`ACCEPTANCE-CRITERIA.md:208`).

Current frontend evidence is preview-only:

- `SampleOrderStatus` is only `Awaiting decision | Accepted | Rejected` (`apps/vendor-web/lib/orders-types.ts:3`).
- `SampleFulfilmentStatus` is only `Pending | Picking | Packed | Dispatched | Partially fulfilled | Fulfilled` (`orders-types.ts:7-13`).
- Validation blocks decisions after an existing decision, requires a reason to reject, blocks fulfilment on rejected orders, and enforces remaining-line quantities (`orders-validation.ts:64-94`, `:96-124`, `:126-191`). These are local preview rules, not documented authoritative transitions.
- The stage reducer maps `Pick/Pack/Dispatch` directly to `Picking/Packed/Dispatched` and does not check the current state or a documented sequence (`orders-actions.ts:83-88`, `:122-162`).
- The partial-fulfilment reducer sets `Partially fulfilled` or `Fulfilled` from sample line quantities (`orders-actions.ts:164-216`).
- Phase 4B verification confirms local only behavior: in-memory actions, page reload reset, no API request, no persistence, no authorization and illustrative timeline events (`ORDERS-ACTIONS-PHASE-4B-IMPLEMENTATION-REPORT.md:106-120`).

Conclusion: WF-1, WF-2 and WF-3 are **Partially ready**; WF-5 is **Blocked** because cancellation policy values remain conditional and unresolved.

## 3. Exception ownership, resolution and escalation readiness

Documented requirements:

- `FR-ORD-008` bulk order processing, exception queues and operational dashboards (`SRS.md:219`); `BR-ORD-008` restates the mandatory capability (`BUSINESS-RULES.md:158`).
- `FR-SHIP-005` estimated delivery, notifications and exception management (`SRS.md:230`); `BR-SHIP-005` restates it (`BUSINESS-RULES.md:164`).
- `FR-SHIP-006` failed delivery, reattempt, RTO and reverse pickup (`SRS.md:231`); `BR-SHIP-006` restates it (`BUSINESS-RULES.md:165`); `AC-SHIP-003` requires these to be recorded (`ACCEPTANCE-CRITERIA.md:252`).
- Vendor users want shipment exception handling (`USER-STORIES.md:70`); delivery operators want to record delivery exceptions and reattempt/RTO/reverse pickup (`USER-STORIES.md:135`).
- Role scope says warehouse operators handle picking/packing/dispatch/return inspection, delivery operators handle assigned shipments, milestones, exceptions and POD, and support agents handle tickets/conversations/disputes/escalations (`SECURITY-ARCHITECTURE.md:96-98`).
- Support workflows separately require ticket categories, priorities, assignment and escalation (`BR-SUP-001`, `BUSINESS-RULES.md:234`; `AC-SUP-001`, `ACCEPTANCE-CRITERIA.md:256`; `US-SUPPORT-001`, `USER-STORIES.md:107`) and SLA tracking with unresolved values (`BR-SUP-006`, `BUSINESS-RULES.md:239`).

Missing or undetermined:

- No authoritative order/fulfilment exception taxonomy or definition of which conditions create an exception.
- No authoritative owner, assignment rule, resolution action, resolution-code set, escalation route, deadline or SLA value for order/fulfilment exceptions. The high-level support rules are for support tickets, not a documented order-exception workflow.
- No documented threshold or rule connecting an exception to order, fulfilment or shipment state changes; such transitions depend on `DEC-021`.
- No delivery workspace decision for operational ownership (`DEC-011`, `SRS.md:614`).
- No exception queue API, assignment API, resolution API or escalation API in `API-DESIGN.md:221-232`; only `POST /api/v1/shipments/{id}/exceptions` is documented for recording four shipment exception types.
- No Prisma exception, assignment, deadline, escalation or resolution model (`apps/api/prisma/schema.prisma:1-371`).
- No implemented permission codes for exception creation, assignment, resolution or escalation; seeded `operations.warehouse.manage` and `operations.delivery.manage` are not used by any controller (`apps/api/prisma/seed.mjs:17-18`, `:68-81`).

Current frontend evidence:

- The exception queue derives four sample types only: `Awaiting decision`, `Rejection recorded`, `Partial fulfilment` and `Shipment exception` (`apps/vendor-web/lib/orders-preview.ts:15-19`, `:21-30`, `:209-277`).
- The queue renders sample records and explicitly states it is illustrative; it has no resolution, assignment, escalation or deadline action (`apps/vendor-web/components/orders/OrderExceptionsQueue.tsx:23-47`, `:188-192`).

Conclusion: WF-6 is **Blocked**. The mandatory capability is documented, but the workflow contract is not.

## 4. Shipment lifecycle and tracking readiness

Documented requirements and APIs:

- `FR-SHIP-002` carrier integrations, shipment creation and cancellation, provider decision required (`SRS.md:227`).
- `FR-SHIP-003` AWB/tracking number, label and manifest generation (`SRS.md:228`).
- `FR-SHIP-004` pickup scheduling, tracking and milestone webhooks (`SRS.md:229`).
- `FR-SHIP-005` ETA, notifications and exception management (`SRS.md:230`).
- `FR-SHIP-006` failed delivery, reattempt, RTO and reverse pickup (`SRS.md:231`).
- `FR-SHIP-007` multiple shipments for split orders and shipment-level status tracking (`SRS.md:232`).
- `FR-ORD-009` delivery confirmation and POD reference where supported (`SRS.md:220`).
- Required endpoints: vendor order queue, fulfilment-unit update, shipment create/cancel, tracking, exceptions and POD (`API-DESIGN.md:225-232`).
- Required webhook behavior: signed endpoints, signature verification before processing, provider event-ID deduplication, at-most-once business effects, dead-letter visibility and adapter normalization (`API-DESIGN.md:427-433`).

Missing or undetermined:

- `DEC-005` shipping model/provider is unresolved (`SRS.md:608`).
- Exact shipment states and transitions depend on `DEC-021` (`SRS.md:624`; `DATABASE-ERD.md:527`, `:901`, `:908`).
- No documented milestone code set, carrier-specific label/AWB contract, pickup scheduling rules, reattempt limits, RTO eligibility, reverse-pickup ownership or POD evidence format; the documentation marks POD as “where supported” and cancellation as “where provider allows” (`SRS.md:220`, `:229`; `API-DESIGN.md:229`, `:232`).
- No `Shipment`, `ShipmentItem`, `ShipmentEvent`, idempotency, webhook-event or outbox model exists in Prisma (`apps/api/prisma/schema.prisma:1-371`).
- The required shipment/tracking/webhook endpoints do not exist in the API (`apps/api/src/app.module.ts:16-29`; `apps/api/src/**`).
- No shipping adapter, webhook signature verification, event dedupe, dead-letter handling or normalized provider event exists.
- No shipment mutation exists in the Orders store API: only `decideOrder`, `updateFulfilmentStage`, `recordPartialFulfilment` and `addInternalNote` are exposed (`apps/vendor-web/lib/orders-store.tsx:37-45`).
- `ShipmentInfoPanel` is read-only and states that no carrier, tracking service, label provider or delivery status is connected (`apps/vendor-web/components/orders/ShipmentInfoPanel.tsx:56-72`).
- `SampleShipmentStatus` values are sample-only (`orders-types.ts:17-18`); `shipmentStatusOptions` are declared but have no mutation consumer (`orders-validation.ts:36-45`).

Conclusion: WF-7 is **Blocked**. No shipment mutation was added during this audit.

## 5. Existing Orders types, reducers, validation and tests

Present:

- Sample order, fulfilment, shipment, event and note types (`apps/vendor-web/lib/orders-types.ts:1-174`).
- Preview-only status, exception, sort and direction options/guards (`apps/vendor-web/lib/orders-preview.ts:12-99`).
- In-memory reducer implementations for decision, stage, partial fulfilment and internal notes (`apps/vendor-web/lib/orders-actions.ts:90-254`).
- Central React context/store with validation before every local mutation (`apps/vendor-web/lib/orders-store.tsx:72-150`).
- Existing disabled states, validation errors, ARIA references and status notices verified in Phase 4B (`ORDERS-ACTIONS-PHASE-4B-IMPLEMENTATION-REPORT.md:51-56`, `:91-99`).
- Untracked local bulk-accept preview that selects visible rows, skips ineligible sample orders, checks each reducer result and guards duplicate submit (`apps/vendor-web/components/orders/BulkOrderActions.tsx:24-86`; `PHASE-4C-ORDERS-BULK-PREVIEW-REPORT.md:25-43`).

Missing:

- No automated unit tests for reducers or validators. No `*.test.*`, `*.spec.*` or `__tests__` files exist under `apps/vendor-web`, and its `package.json` has only `dev`, `build`, `start` and `typecheck` scripts (`apps/vendor-web/package.json:5-10`).
- Phase 4A/4B/4C verification relies on manual/static typecheck, build and Chrome CDP QA reports; QA result JSON and screenshots are stored outside the repository (`ORDERS-ACTIONS-PHASE-4B-IMPLEMENTATION-REPORT.md:57-104`; `PHASE-4C-ORDERS-BULK-PREVIEW-REPORT.md:64-93`).
- No authorized state-transition tests, cross-user/cross-vendor authorization tests, malicious input tests, idempotency tests, persistence tests or E2E workflow tests exist for Orders.
- The untracked bulk preview covers only accept; bulk reject, pick/pack/dispatch, partial fulfilment, cancellation and shipment actions remain out of scope (`PHASE-4C-ORDERS-BULK-PREVIEW-REPORT.md:95-105`).

## 6. Prisma schema and backend module readiness

Present:

- Identity, session, MFA, consent, role/permission, vendor, vendor-application and generic `AuditLog` models (`apps/api/prisma/schema.prisma:87-371`).
- One initial migration (`apps/api/prisma/migrations/20261123160457_init/migration.sql`).
- NestJS modules for config, Prisma, Redis, core/security, session, identity, auth, admin, vendor and health (`apps/api/src/app.module.ts:16-29`).
- Global validation, auth/session/CSRF/MFA/role/permission/step-up guards and error normalization (`apps/api/src/main.ts:15-23`; `apps/api/src/common/security.module.ts:22-27`).
- Generic audit service and admin/auth audit writes (`apps/api/src/common/services/audit.service.ts:21-65`; `apps/api/src/admin/admin.service.ts:69-77`, `:86-94`, `:111-132`).
- Backend tests limited to auth, MFA, authorization metadata/integration and cookie configuration under `apps/api/test/**`.

Missing for Phase 4C:

- No `Order`, `OrderLine`, `OrderStatusEvent`, `FulfilmentUnit`, `FulfilmentUnitLine`, shipment, exception, POD, idempotency, webhook-event or outbox model exists (`apps/api/prisma/schema.prisma:1-371`).
- The conceptual entities required by the ERD are not physical schema tables (`DATABASE-ERD.md:427-495`).
- No order, fulfilment, shipment or exception NestJS module, controller, service or DTO exists (`apps/api/src/**`).
- None of the required order or shipping endpoints listed at `API-DESIGN.md:202-205` and `:225-232` is implemented.
- No shipping webhook endpoint exists (`API-DESIGN.md:449-453`).
- No order/shipment-specific permission is enforced; seeded generic `operations.warehouse.manage` and `operations.delivery.manage` are unused (`apps/api/prisma/seed.mjs:17-18`, `:68-81`).
- No transaction covers order creation/reservation or shipment/status state changes (`DATABASE-ERD.md:851-858`; `SYSTEM-ARCHITECTURE.md:127`).
- No idempotency-key handling, request fingerprint, original-result replay, conflict handling, webhook dedupe or dead-letter queue exists (`API-DESIGN.md:314-333`, `:425-433`).
- No append-only status-event history for orders, fulfilment or shipments exists (`SECURITY-ARCHITECTURE.md:240`).
- No automated API/database tests exist for any of these workflows (`apps/api/test/**`).

## 7. API, permission and data-model gap register

| Workflow                               | Decision/requirement gap                                                                                                                                                 | Data-model gap                                               | API gap                                                                                                                      | Permission gap                                                                                                                                                        | Test gap                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| WF-1 Accept/reject                     | `DEC-021`; exact rules/deadlines to define (`SRS.md:214`; `BUSINESS-RULES.md:153`)                                                                                       | No order/status-event tables                                 | `GET /api/v1/vendor/orders`, `PATCH /api/v1/vendor/fulfilment-units/{id}` documented but absent (`API-DESIGN.md:226-227`)    | Vendor data scoping/server enforcement required (`API-PERM-003`, `API-DESIGN.md:303`; `SEC-AUTHZ-006`, `SECURITY-ARCHITECTURE.md:83`) but not applied to these routes | No unit/integration/E2E/negative-RBAC tests                               |
| WF-2 Fulfilment and partial fulfilment | `DEC-021`; no authoritative sequence or split rule                                                                                                                       | No fulfilment unit/line tables                               | Fulfilment-unit endpoint absent (`API-DESIGN.md:227`)                                                                        | Vendor/warehouse permission required (`API-DESIGN.md:227`; `SECURITY-ARCHITECTURE.md:97`) but no implemented permission                                               | No sequence, quantity, authorization or persistence tests                 |
| WF-3 Internal notes                    | Documented requirement exists (`SRS.md:218`; `BUSINESS-RULES.md:157`) but no actor/retention/visibility contract for order notes                                         | No order-note table; generic `AuditLog` is not a note store  | No order-note endpoint documented or implemented                                                                             | No documented note-specific write permission; local composer has no server authorization                                                                              | No automated tests                                                        |
| WF-4 Bulk processing                   | `FR-ORD-008` exists, but batch size, partial-failure semantics, idempotency and allowed bulk actions are not documented                                                  | No persistent order records                                  | No bulk order endpoint exists in `API-DESIGN.md`                                                                             | No bulk-action permission rule documented; local visibility check is not authorization                                                                                | Only manual local QA; no automated tests                                  |
| WF-5 Cancellation                      | Conditional `FR-ORD-006`; policy values depend on `DEC-006` (`BUSINESS-RULES.md:156`)                                                                                    | No cancellation/order-status-event model                     | `POST /api/v1/orders/{id}/cancellation` documented as conditional and absent (`API-DESIGN.md:205`)                           | Customer ownership or permitted operator rule documented but unenforced (`API-DESIGN.md:205`, `:302`)                                                                 | No tests                                                                  |
| WF-6 Exceptions                        | No authoritative taxonomy, owner, deadline, resolution code or escalation routing; workspace ownership depends on `DEC-011`; SLA values unresolved (`DEC-009`/`DEC-020`) | No exception/assignment/escalation/resolution table          | No queue/assign/resolve/escalate endpoints; only shipment exception recording is documented (`API-DESIGN.md:231`)            | Delivery/warehouse/support scope documented (`SECURITY-ARCHITECTURE.md:96-98`) but not implemented/enforced                                                           | No tests; sample queue is illustrative only                               |
| WF-7 Shipments                         | `DEC-005` provider model and `DEC-021` shipment states unresolved; exception/POD details conditional                                                                     | No shipment, item, event, POD, webhook-event or outbox table | Create/cancel/tracking/exceptions/POD and shipping webhook endpoints documented but absent (`API-DESIGN.md:225-232`, `:452`) | No shipment/delivery permission enforced; generic seed permission unused                                                                                              | No integration, webhook, idempotency, E2E or negative authorization tests |

## 8. Required decisions before authoritative Phase 4C implementation

These are decision gates identified from existing documents, not proposed answers:

1. **DEC-021** — confirm authoritative order, fulfilment and shipment states, transitions, actors, conditions, emitted events, status-history fields and split/fulfilment rules (`SRS.md:624`; `ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md:246-253`).
2. **DEC-005** — confirm the shipping model/provider shape before adapters, labels, webhooks, tracking and POD behavior are implemented (`SRS.md:608`; `API-DESIGN.md:291`, `:452`).
3. **DEC-011 remainder** — confirm whether delivery/warehouse operations are dedicated workspaces or admin-console subareas and the resulting navigation/API access (`SRS.md:614`; `ADMIN-DECISION-RESOLUTION-REPORT.md:115-116`, `:351`).
4. **DEC-006 and applicable policy values** — resolve cancellation/dispute policy before cancellation or exception resolution can affect finance or returns (`SRS.md:609`, `:217`, `:238`, `:244`; `BUSINESS-RULES.md:156`).
5. **SLA/numeric values** — resolve support model/SLO and non-numeric gaps under `DEC-009` and numeric targets under `DEC-020` before exception deadlines and escalation thresholds can be specified (`SRS.md:612`, `:623`; `BUSINESS-RULES.md:239`; `API-DESIGN.md:323`).
6. **Bulk order contract** — no approved document defines allowed bulk actions, batch limits, partial-failure reporting, idempotency semantics, or whether bulk operations produce one audited job or per-order results. These must be specified before a bulk API is implemented.

## 9. Readiness conclusion

- **Ready:** none.
- **Partially ready:** WF-1 order decision, WF-2 fulfilment/partial fulfilment, WF-3 internal notes, WF-4 bulk order preview. Evidence is local, in-memory and preview-only; Phase 4B/4C QA reports confirm no backend or persistence.
- **Blocked:** WF-5 cancellation/partial cancellation, WF-6 exception ownership/resolution/escalation, WF-7 shipment lifecycle/tracking/POD. These require unresolved decisions and missing authoritative workflow definitions, data models, APIs, permissions and tests.
- Phase 4C authoritative implementation should not start until the applicable decision gates and workflow contracts above are approved. This report intentionally adds no source mutations, no shipment mutations, no ADR/requirement changes, no commit and no push.

## Status

Readiness audit complete. No Phase 4C implementation was performed.
