# Orders and Fulfilment Stakeholder Decision Approval Pack

## Purpose

Prepare the decision gates identified by `docs/audits/ORDERS-PHASE-4C-READINESS-REPORT.md` for stakeholder confirmation before any authoritative Phase 4C implementation.

This pack covers:

1. `DEC-021` — authoritative order, fulfilment and shipment state machines.
2. `DEC-005` — shipping model and provider strategy.
3. `DEC-011` — warehouse and delivery operational ownership.
4. `DEC-006` — cancellation and dispute policies.
5. `DEC-009` / `DEC-020` — exception deadlines, SLA and numeric targets.
6. Bulk order processing contract — an unnumbered decision gate under `FR-ORD-008`.

## Report boundary

- This package does **not** approve any decision.
- No answer, default, status value, threshold, policy, provider, route or permission is selected by this pack.
- No approved G1–G8 decision is changed. The approved G4 authentication/retention subset within `DEC-020` and the approved G7 separate Admin Portal within `DEC-011` are preserved.
- No ADR is created or modified.
- No source code, database schema, migration, approved requirement or Phase 4C implementation is changed.
- No shipment mutation is introduced.
- No commit or push is made.
- Every item below carries **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED** status.
- No decision owner or approval owner is documented for any item. The canonical decision table has only `ID`, `Decision`, `Status` and `Impact` columns (`SRS:602`), and related audit packs record “Owner not specified” (`P0:50`, `CLARIFY:41`). This pack therefore records **Owner not specified** for every item.

## Source key

| Short reference | File                                                           |
| --------------- | -------------------------------------------------------------- |
| `SRS`           | `docs/requirements/SRS.md`                                     |
| `BR`            | `docs/requirements/BUSINESS-RULES.md`                          |
| `US`            | `docs/requirements/USER-STORIES.md`                            |
| `AC`            | `docs/requirements/ACCEPTANCE-CRITERIA.md`                     |
| `SYS`           | `docs/architecture/SYSTEM-ARCHITECTURE.md`                     |
| `API`           | `docs/architecture/API-DESIGN.md`                              |
| `SEC`           | `docs/architecture/SECURITY-ARCHITECTURE.md`                   |
| `ERD`           | `docs/architecture/DATABASE-ERD.md`                            |
| `PERF`          | `docs/architecture/PERFORMANCE-STRATEGY.md`                    |
| `AUTHPLAN`      | `docs/audits/AUTHENTICATION-IMPLEMENTATION-PLAN.md`            |
| `REPORT`        | `docs/audits/ADMIN-DECISION-RESOLUTION-REPORT.md`              |
| `P0`            | `docs/audits/ADMIN-P0-STAKEHOLDER-APPROVAL-PACK.md`            |
| `CLARIFY`       | `docs/audits/ADMIN-STAKEHOLDER-DECISION-CLARIFICATION-PACK.md` |
| `PHASE4C`       | `docs/audits/PHASE-4C-ORDERS-BULK-PREVIEW-REPORT.md`           |
| `READY`         | `docs/audits/ORDERS-PHASE-4C-READINESS-REPORT.md`              |

## Accepted workflow classification

The Phase 4C classification is carried forward without change (`READY:28-38`):

| Workflow                                                                                      | Classification  |
| --------------------------------------------------------------------------------------------- | --------------- |
| WF-1 Vendor accept/reject an assigned order                                                   | Partially ready |
| WF-2 Pick, pack, dispatch and partial fulfilment                                              | Partially ready |
| WF-3 Add internal notes to an order                                                           | Partially ready |
| WF-4 Bulk order processing                                                                    | Partially ready |
| WF-5 Order cancellation and partial cancellation                                              | Blocked         |
| WF-6 Order/fulfilment exception queue, ownership, resolution and escalation                   | Blocked         |
| WF-7 Shipment creation/cancellation, labels, tracking milestones, delivery exceptions and POD | Blocked         |

No workflow is `Ready`.

## Confirmation summary

| Item                                                        | Canonical record                                                                       | Owner               | Confirmation status                         | Affected workflows           |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------- | ---------------------------- |
| Authoritative order, fulfilment and shipment state machines | `DEC-021` (`SRS:624`)                                                                  | Owner not specified | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED** | WF-1, WF-2, WF-5, WF-6, WF-7 |
| Shipping model and provider strategy                        | `DEC-005` (`SRS:608`)                                                                  | Owner not specified | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED** | WF-6, WF-7                   |
| Warehouse and delivery operational ownership                | `DEC-011` remainder (`SRS:614`); G7 partial resolution (`SRS:641`)                     | Owner not specified | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED** | WF-6, WF-7                   |
| Cancellation and dispute policies                           | `DEC-006` (`SRS:609`)                                                                  | Owner not specified | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED** | WF-5, WF-6                   |
| Exception deadlines, SLA and numeric targets                | `DEC-009` (`SRS:612`), `DEC-020` (`SRS:623`)                                           | Owner not specified | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED** | WF-6, WF-7                   |
| Bulk order processing contract                              | No numbered `DEC`; mandatory need at `FR-ORD-008` (`SRS:219`), `BR-ORD-008` (`BR:158`) | Owner not specified | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED** | WF-4                         |

Acceptance is blocked for decision-required criteria until the relevant `SRS` §12 decision is recorded (`AC:295`). G1–G8 resolve only the items shown and do not decide any other unresolved `DEC-*` item (`SRS:631`).

---

## 1. DEC-021 — Authoritative order, fulfilment and shipment state machines

| Field                                | Finding                                                          |
| ------------------------------------ | ---------------------------------------------------------------- |
| Confirmation status                  | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED**                      |
| Stakeholder responsible for approval | Owner not specified (`SRS:602`, `P0:156`)                        |
| Canonical record                     | `SRS:624`                                                        |
| Original status                      | “Decision required before development” (`SRS:624`)               |
| Audit reference                      | `REPORT:195-244`, `P0:151-255`, `READY:42-57`                    |
| Workflow effect                      | Blocks authoritative WF-1, WF-2, WF-5, WF-6 and WF-7 transitions |

### Problem in simple language

The project needs one authoritative set of states and transition rules for orders, fulfilment units and shipments, with related payment, refund, return, vendor and product states aligned. Without that, different screens and services can disagree about what a record means and which actions are allowed (`SRS:624`, `P0:162`).

### Existing documented requirements

| ID                    | Requirement                                                                                                            | Status / source                                         |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `FR-ORD-002`          | Order splitting by vendor, warehouse, or shipment while retaining a customer-facing parent order.                      | Mandatory (`SRS:213`)                                   |
| `FR-ORD-003`          | Vendor assignment, acceptance/rejection rules, and processing deadlines.                                               | Mandatory (`SRS:214`)                                   |
| `FR-ORD-004`          | Pick, pack, dispatch, and partial fulfilment workflows.                                                                | Mandatory (`SRS:215`)                                   |
| `FR-ORD-005`          | Order statuses with controlled transitions and event history.                                                          | Mandatory (`SRS:216`)                                   |
| `BR-ORD-003`          | Vendor assignment, acceptance/rejection rules, and processing deadlines apply.                                         | Mandatory; exact rules/deadlines to define (`BR:153`)   |
| `BR-ORD-004`          | Pick, pack, dispatch, and partial fulfilment workflows are supported.                                                  | Mandatory (`BR:154`)                                    |
| `BR-ORD-005`          | Order statuses use controlled transitions and event history.                                                           | Mandatory; exact state machine to define (`BR:155`)     |
| `US-VEND-010`         | Vendor processes assigned orders, accepts/rejects under rules, picks/packs/dispatches and supports partial fulfilment. | Mandatory; exact rules decision required (`US:69`)      |
| `US-WAREHOUSE-001`    | Warehouse operator manages receiving, stock movements, picking, packing and dispatch.                                  | Mandatory (`US:120`)                                    |
| `ARC-DOMAIN-RULE-005` | Status machines are centralized in the owning domain and documented before implementation.                             | Mandatory; exact states depend on `DEC-021` (`SYS:130`) |
| `SEC-AUDIT-004`       | Order, payment, shipment, return, vendor and product status changes have event histories.                              | Mandatory (`SEC:240`)                                   |
| `DB-008`              | Maintain status/event histories for orders, payments, shipments, returns, vendor approvals and products.               | Mandatory (`ERD:31`)                                    |

### Existing documented options and inputs

| Documented item                         | Meaning                                                                                                         |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Dedicated full state machines           | Not documented; no authoritative option exists (`P0:168`).                                                      |
| Illustrative business-rule diagram      | Exists at `BR:36-50` but marks policy/rule items to confirm; not authoritative (`P0:169`, `BR:50`).             |
| Mandatory product status values         | Values exist at `BR:30`, but transition permissions and conditions do not (`P0:170`).                           |
| Controlled order transitions            | Partial input only; does not form a complete machine (`P0:171`).                                                |
| Frontend sample statuses                | Illustrative sample-only values in `orders-types.ts:3-18`; not an authoritative state machine (`READY:98-103`). |
| Current proposed/default decision       | **None.** No full authoritative state machine is documented (`P0:176-179`, `REPORT:209`).                       |
| Recommendation allowed by documentation | No specific state machine is recommended (`P0:241`).                                                            |

### Exact unresolved questions

Stakeholders must explicitly confirm (`P0:246-253`):

- Authoritative order state machine: states, transitions, actors, conditions and emitted events.
- Authoritative fulfilment state machine: receiving, stock movement, picking, packing, dispatch and returns-inspection states and transitions.
- Related payment, refund, return, shipment, vendor and product states and transitions.
- Which mandatory product status values may be displayed while full transition rules remain unresolved.
- Order split/grouping, oversell and fulfilment rules.
- Status event fields and required status history behavior.

### Business consequences

- Order, payment, return, shipment, vendor and product states can diverge across modules (`REPORT:235-237`).
- Concurrency and oversell acceptance cannot be finalized (`REPORT:238`).
- E2E workflows become non-deterministic (`REPORT:239`).
- Encoding assumptions as delivered behavior conflicts with the documented architecture rule (`P0:194`, `SYS:130`).
- Fulfilment acceptance rules cannot be finalized (`P0:193`).

### Technical and database implications

- Status machines must be centralized in the owning domain and documented before implementation (`SYS:130`).
- Event histories are mandatory for orders, shipments and related stateful records (`SEC:240`, `ERD:31`).
- Exact status names and transitions for orders, fulfilment units, reservations, shipments and returns remain unresolved (`ERD:527`).
- Relevant conceptual entities: `ORDER_STATUS_EVENT` (`ERD:448-456`), `FULFILMENT_UNIT` and `FULFILMENT_UNIT_LINE` (`ERD:457-472`), `SHIPMENT_EVENT` (`ERD:488-495`).
- Relevant integrity and transaction rules: `DB-CON-007`–`DB-CON-010` (`ERD:832-835`), `DB-TX-003`–`DB-TX-008` (`ERD:853-858`).
- Current implementation gap: no Prisma `Order`, `OrderStatusEvent`, `FulfilmentUnit`, `FulfilmentUnitLine`, shipment or append-only status-event model exists (`READY:194`, `:202`).
- Performance rules for reservations and controlled oversell are pending `DEC-021` (`PERF:188`, `PERF:284`).

### API and permission implications

- Affected endpoints include `GET /api/v1/orders/{id}` (`API:204`), `POST /api/v1/orders/{id}/cancellation` (`API:205`), `GET /api/v1/vendor/orders` (`API:226`) and `PATCH /api/v1/vendor/fulfilment-units/{id}` (`API:227`).
- Vendor stock users must be scoped to the owning vendor and hold the required vendor permission (`API-PERM-003`, `API:303`; `SEC-AUTHZ-006`, `SEC:83`).
- Admin actions must be fine-grained and server-enforced (`API-PERM-005`, `API:305`).
- Current gap: these routes are absent and no order/shipment-specific permission is enforced (`READY:197-199`, `:209-210`).

### Affected acceptance criteria

| ID             | Criterion                                                                                                   | Status / source                                           |
| -------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `AC-003-04`    | Duplicate or guideline-violating product submitted; flagged for review once rules defined.                  | Decision required: `DEC-021`, `DEC-022` (`AC:56`)         |
| `AC-004-02`    | Fulfilment units grouped by vendor/warehouse/shipment according to configured split rules.                  | Mandatory; exact rules depend on `DEC-021` (`AC:66`)      |
| `AC-005-01`    | Concurrent reservations are atomic and do not oversell beyond configured rules.                             | Mandatory; configured rules depend on `DEC-021` (`AC:76`) |
| `AC-ORD-001`   | Vendor/warehouse users accept/reject, pick/pack/dispatch and record partial fulfilment under defined rules. | Mandatory; exact rules pending `DEC-021` (`AC:249`)       |
| `AC-QA-001`    | Deterministic unit coverage for permissions and state transitions.                                          | Mandatory (`AC:154`)                                      |
| Coverage notes | Orders/fulfilment and reviews state machines pending `DEC-021`.                                             | `AC:208`, `AC:213`                                        |

### Recommendation allowed by documentation

No recommendation is made. The documentation supports only the requirement that centralized status machines be documented before implementation (`SRS:624`, `SYS:130`).

### Stakeholder confirmation required

Record the approved machine before implementation: states, transitions, actors, conditions, emitted events, status-history fields, split/oversell/fulfilment rules and displayable status values. No values are selected in this pack.

---

## 2. DEC-005 — Shipping model and provider strategy

| Field                                | Finding                                                                      |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| Confirmation status                  | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED**                                  |
| Stakeholder responsible for approval | Owner not specified (`SRS:602`; no DEC-005 owner found in `P0` or `CLARIFY`) |
| Canonical record                     | `SRS:608`                                                                    |
| Original status                      | “Decision required” (`SRS:608`)                                              |
| Audit reference                      | `READY:59-73`, `COMPLETE-PROJECT-AUDIT.md:44`                                |
| Workflow effect                      | Blocks WF-7 shipment lifecycle, tracking, delivery exceptions and POD        |

### Problem in simple language

The project must decide whether shipping is handled through a single aggregator, direct carriers, seller-fulfilled operations, marketplace-fulfilled operations, or a mixed model. This decision controls adapters, rate lookup, labels, webhooks and POD support (`SRS:608`).

### Existing documented requirements

| ID                          | Requirement                                                                                         | Status / source                                           |
| --------------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `FR-ORD-009`                | Delivery confirmation and proof-of-delivery reference where supported.                              | Conditional; `DEC-005` (`SRS:220`)                        |
| `FR-SHIP-002`               | Courier aggregator or carrier integrations, shipment creation and cancellation.                     | Mandatory; provider model decision required (`SRS:227`)   |
| `FR-SHIP-003`               | AWB/tracking number, shipping label and manifest generation.                                        | Mandatory (`SRS:228`)                                     |
| `FR-SHIP-004`               | Pickup scheduling, shipment tracking and milestone webhooks.                                        | Mandatory (`SRS:229`)                                     |
| `FR-SHIP-005`               | Estimated delivery date, delivery notifications and exception management.                           | Mandatory (`SRS:230`)                                     |
| `FR-SHIP-006`               | Failed delivery, reattempt, return-to-origin and reverse pickup workflows.                          | Mandatory (`SRS:231`)                                     |
| `FR-SHIP-007`               | Multiple shipments for split orders and shipment-level status tracking.                             | Mandatory (`SRS:232`)                                     |
| `INT-SHIP`                  | Rate lookup, serviceability, shipment booking, labels, tracking, reverse pickup.                    | Mandatory capability; model decision required (`SRS:491`) |
| `DEL-INT-001`               | Integration adapters and sandbox configuration for selected providers.                              | Mandatory (`SRS:699`)                                     |
| `BR-SHIP-002`               | Courier aggregator or carrier integrations handle shipment creation/cancellation; model unresolved. | Mandatory capability; model decision required (`BR:161`)  |
| `BR-SHIP-003`–`BR-SHIP-007` | Labels/AWB, pickup/tracking, ETA/exceptions, failed-delivery workflows, split shipment status.      | Mandatory (`BR:162-166`)                                  |
| `US-VEND-011`               | Vendor wants shipment creation, labels, tracking, pickup scheduling and exception handling.         | Mandatory; provider/model decision required (`US:70`)     |
| `US-DELIVERY-001`–`004`     | Delivery assignments, milestones, exceptions and POD where supported.                               | Mandatory/conditional (`US:133-136`)                      |

### Existing documented options and inputs

| Documented item                         | Meaning                                                                                                            |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Single aggregator                       | Candidate named in the original decision (`SRS:608`). Not selected.                                                |
| Direct carriers                         | Candidate named in the original decision (`SRS:608`). Not selected.                                                |
| Seller-fulfilled                        | Candidate named in the original decision (`SRS:608`). Not selected.                                                |
| Marketplace-fulfilled                   | Candidate named in the original decision (`SRS:608`). Not selected.                                                |
| Mixed                                   | Candidate named in the original decision (`SRS:608`). Not selected.                                                |
| Comparison input                        | Compare direct carrier APIs with a shipping aggregator; validate service coverage and webhook quality (`SRS:491`). |
| Current proposed/default decision       | None found. G1–G8 do not resolve `DEC-005` (`SRS:631`, `:635-642`; `READY:67`, `:70`).                             |
| Recommendation allowed by documentation | No recommendation is made by this pack.                                                                            |

### Exact unresolved questions

- Which shipping model is approved: single aggregator, direct carriers, seller-fulfilled, marketplace-fulfilled, or mixed (`SRS:608`)?
- Which provider or provider set is in scope, and how sandbox configuration is established (`SRS:699`)?
- How service coverage and webhook quality are validated for the selected model (`SRS:491`)?
- What normalized milestone codes and shipment statuses are used; exact shipment states depend on `DEC-021` (`ERD:527`, `READY:153`).
- What carrier-specific label/AWB contract is supported (`SRS:228`, `READY:153`)?
- What pickup scheduling rules apply (`SRS:229`, `READY:153`)?
- What reattempt limits, RTO eligibility and reverse-pickup ownership apply (`SRS:231`, `BR:165`, `READY:153`)?
- What POD evidence format is supported, given POD is conditional and “where supported” (`SRS:220`, `API:232`, `READY:153`)?
- What shipping configuration model is exposed to admins (`API:291`, `CLARIFY:497`)?
- Which shipping webhook providers are in scope (`API:452`, `CLARIFY:532`)?

### Business consequences

- Provider-specific shipment creation, cancellation, labels/AWB, tracking webhooks, POD references and delivery exception integration remain blocked (`READY:73`).
- Vendor and customer expectations for tracking and delivery confirmation cannot be made deterministic while the model and provider set are unresolved (`SRS:491`, `US:70`, `US:134`).
- Service coverage and webhook-quality claims cannot be validated without selecting the model/provider basis (`SRS:491`).
- Any invented model risks encoding a provider strategy not approved by stakeholders (`SRS:600`).

### Technical and database implications

- `INT-SHIP` requires an adapter with a normalized shipment model, milestone webhooks and exception handling; mandatory capability, model pending `DEC-005` (`SYS:190`).
- Shipping provider model is an ADR candidate linked to `DEC-005` (`SYS:281`).
- Logistics integrations are conditionally independent-deployment candidates; the condition depends on `DEC-005` (`SYS:294`).
- `DEC-005` impact covers shipment/carrier references, webhook milestones and rate objects (`ERD:901`).
- Conceptual shipment entities exist at `ERD:473-495`; no Prisma `Shipment`, `ShipmentItem`, `ShipmentEvent`, POD, webhook-event or outbox model exists (`READY:194`).
- Signed webhooks, verification before processing, event-ID dedupe, at-most-once effects, dead-letter visibility and adapter normalization are mandatory (`API:427-433`).
- No shipping adapter, signature verification, event dedupe or dead-letter handling exists (`READY:202`).

### API and permission implications

| Endpoint                                    | Purpose                                         | Permission / status                                                 |
| ------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------- |
| `GET /api/v1/checkout/shipping-options`     | Serviceability, rates, delivery estimates       | Cart owner; mandatory (`API:225`)                                   |
| `GET /api/v1/vendor/orders`                 | Vendor-assigned order queue                     | Vendor/warehouse permission (`API:226`)                             |
| `POST /api/v1/shipments`                    | Create shipment and label                       | Vendor/warehouse permission (`API:228`)                             |
| `DELETE /api/v1/shipments/{id}`             | Cancel shipment where provider allows           | Vendor/warehouse permission (`API:229`)                             |
| `GET /api/v1/shipments/{id}/tracking`       | Tracking milestones                             | Order party or operator (`API:230`)                                 |
| `POST /api/v1/shipments/{id}/exceptions`    | Failed delivery, reattempt, RTO, reverse pickup | Delivery/warehouse permission (`API:231`)                           |
| `POST /api/v1/shipments/{id}/pod`           | Attach POD reference                            | Delivery permission; conditional (`API:232`)                        |
| `PATCH /api/v1/admin/config/shipping`       | Configure zones/serviceability                  | Admin with shipping permission; model pending `DEC-005` (`API:291`) |
| `POST /api/v1/webhooks/shipping/{provider}` | Shipping provider events                        | Mandatory; model pending `DEC-005` (`API:452`)                      |

- Shipping/returns portal access is pending `DEC-011` (`API:61`).
- Vendor owner scope includes assigned shipments; delivery operators are scoped to assigned shipments, milestones, exceptions and POD (`SEC:93`, `SEC:98`).
- Current gap: no shipment/delivery permission is enforced and seeded `operations.delivery.manage` is unused (`READY:199`, `:215`).

### Affected acceptance criteria

| ID            | Criterion                                                                             | Status / source                                  |
| ------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `AC-SHIP-001` | Shipment creation, labels, AWB/tracking and manifests work with configured providers. | Mandatory; provider pending `DEC-005` (`AC:250`) |
| `AC-SHIP-002` | Tracking milestones visible to customers and operators.                               | Mandatory (`AC:251`)                             |
| `AC-SHIP-003` | Failed delivery, reattempt, RTO and reverse pickup recorded.                          | Mandatory (`AC:252`)                             |
| `AC-SHIP-004` | POD references attached where supported.                                              | Conditional (`AC:253`)                           |
| `AC-QA-002`   | Shipping adapter, queues, storage and webhook handlers pass contract/failure tests.   | Mandatory (`AC:155`)                             |
| `AC-QA-004`   | Customer purchase journey passes with configured test integrations.                   | Mandatory (`AC:157`)                             |
| Coverage note | Shipping model pending `DEC-005`.                                                     | `AC:209`                                         |

### Recommendation allowed by documentation

No recommendation is made. The documentation lists candidate models but does not select one (`SRS:600`, `SRS:608`).

### Stakeholder confirmation required

Record the approved shipping model/provider strategy and the associated serviceability, label/AWB, milestone, webhook, reattempt/RTO/reverse-pickup and POD contracts. No provider, adapter or model is selected in this pack.

---

## 3. DEC-011 — Warehouse and delivery operational ownership

| Field                                | Finding                                                                                                                       |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Confirmation status                  | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED**                                                                                   |
| Stakeholder responsible for approval | Owner not specified (`P0:60`, `CLARIFY:50`)                                                                                   |
| Canonical record                     | `SRS:614`; G7 partial resolution at `SRS:641`                                                                                 |
| Original status                      | “Partly resolved by G7: separate admin portal approved; dedicated operations workspaces remain decision-required” (`SRS:614`) |
| Audit reference                      | `REPORT:108-151`, `P0:54-149`, `READY:79`                                                                                     |
| Workflow effect                      | Affects WF-6 and WF-7 ownership, navigation and API access                                                                    |

### Problem in simple language

The project must decide whether Support, Warehouse/Fulfilment, Delivery/Logistics and Finance staff work in dedicated portals or in Admin-console subareas. G7 approves a separate Admin Portal with centralized auth and shared PostgreSQL, but that does not decide the operational workspace arrangement (`SRS:614`, `SRS:641`, `P0:65`).

### Existing documented requirements

| ID                      | Requirement                                                                                     | Status / source                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `SRS-ROLE-006`–`009`    | Support agent, Warehouse/Fulfilment operator, Delivery/Logistics operator, Finance operator.    | Mandatory (`SRS:69-72`)                                   |
| `SRS-ROLE-015`          | Support, warehouse, delivery, finance workspaces; PDF does not name dedicated portals.          | Decision required (`SRS:78`)                              |
| `SRS-PORTAL-001`–`003`  | Customer storefront, Vendor portal, Admin console/admin portal.                                 | Mandatory (`SRS:84-86`)                                   |
| `G7`                    | Separate admin portal with centralized auth backend and shared PostgreSQL.                      | Approved; partly resolves `DEC-011` (`SRS:641`)           |
| `BR` G7 addendum        | Admin portal uses centralized auth, shared RBAC, shared sessions and shared PostgreSQL.         | Approved baseline (`BR:308`)                              |
| `US-ADMIN-008`          | Separate admin portal using centralized backend auth and shared PostgreSQL.                     | Mandatory (`US:193`)                                      |
| `US-WAREHOUSE-001`      | Warehouse receiving, stock movements, picking, packing and dispatch.                            | Mandatory (`US:120`)                                      |
| `US-DELIVERY-001`–`004` | Shipment assignments, milestones, exceptions and POD where supported.                           | Mandatory/conditional (`US:133-136`)                      |
| `UX-PRES-001-01`        | Wireframes cover any in-scope support/warehouse/delivery/finance workspace.                     | Mandatory; workspace form depends on `DEC-011` (`AC:169`) |
| `AC-AUTH-007`           | Separate admin portal uses centralized auth, RBAC, sessions, PostgreSQL, CSRF and audit events. | Mandatory (`AC:286`)                                      |

### Existing documented options and approved baseline

| Documented item                   | Meaning                                                                                                                    |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Dedicated portals                 | Named side of the unresolved question; not approved (`SRS:614`, `P0:71`).                                                  |
| Admin-console subareas            | Named side of the unresolved question; not approved (`SRS:614`, `P0:72`).                                                  |
| Separate Admin Portal             | Approved under G7; must be preserved (`SRS:641`, `P0:73`).                                                                 |
| “Operations”                      | Not an authoritative role or workspace label; do not assume it is approved (`SRS:69-72`, `SRS:78`, `P0:74`, `REPORT:299`). |
| Current proposed/default decision | None for the remainder. Do not assume dedicated portals, subareas or an “Operations” label (`P0:76-82`).                   |

### Exact unresolved questions

Stakeholders must explicitly confirm (`P0:141-147`):

- Whether each of Support, Warehouse/Fulfilment, Delivery/Logistics and Finance uses a dedicated portal or an Admin-console subarea.
- Whether “Operations” is retained, replaced by authoritative role labels, or removed.
- Approved navigation placement for each confirmed workspace.
- Approved API portal-access scope.
- Approved role/permission scoping and staff-user relationship model.

### Business consequences

- Operational responsibility boundaries remain unclear (`P0:95`).
- Duplicated or unintended operational access may result (`P0:96`).
- Support, Finance, Warehouse/Fulfilment and Delivery/Logistics screens cannot be safely placed in the information architecture (`P0:97`).
- Workspace ownership for order/shipment exceptions remains unresolved (`READY:79`, `READY:126`).

### Technical and database implications

- Remaining workspace decomposition is governed by `ARC-PRES-RULE-004` and `DEC-011` (`SYS:92`).
- Portal decomposition is an ADR candidate linked to `DEC-011`; no ADR file exists (`SYS:279`, `P0:108-111`).
- G7 must not be changed without required ADR review for auth/model boundary changes (`P0:111`).
- Relevant database areas are identity/role tables (`ERD:105-128`), `VENDOR_STAFF` (`ERD:174-180`), append-only audit constraint `DB-CON-016` (`ERD:841`), unresolved role/permission scoping (`ERD:903`) and shared portal data effect (`ERD:923`).
- No concrete role-to-route matrix is documented (`REPORT:298`, `REPORT:323`, `REPORT:355`, `P0:490`).

### API and permission implications

- Shipping/returns portal access is pending `DEC-011` (`API:61`).
- Admin endpoints and permission model use the same backend authorization, session, CSRF and audit contracts under G7 (`API:284-293`, `API:301-308`, `API:515`).
- Server-side RBAC is mandatory on every protected operation (`SEC-AUTHZ-001`, `SEC:78`); vendor staff act only under vendor-owner-assigned permissions (`SEC-AUTHZ-003`, `SEC:80`).
- Current gap: seeded `operations.warehouse.manage` and `operations.delivery.manage` permissions are unused by any controller (`READY:199`, `READY:215`).

### Affected acceptance criteria

| ID                      | Criterion                                                         | Status / source                            |
| ----------------------- | ----------------------------------------------------------------- | ------------------------------------------ |
| `UX-PRES-001-01`        | Wireframes cover in-scope operational workspace form.             | Mandatory; depends on `DEC-011` (`AC:169`) |
| `AC-AUTH-007`           | Separate admin portal uses centralized controls.                  | Mandatory (`AC:286`)                       |
| `AC-009-01`–`AC-009-05` | Admin authorization and role-protected dashboard behavior.        | Mandatory (`AC:125-129`)                   |
| `AC-SEC-002`            | Vendor staff and sub-admin permissions limited to assigned scope. | Mandatory negative RBAC test (`AC:266`)    |

### Recommendation allowed by documentation

No recommendation is made for the remaining portal/workspace question. Only the G7 baseline is approved (`SRS:641`, `P0:134-137`).

### Stakeholder confirmation required

Record the approved workspace form, authoritative role labels, navigation placement, API portal-access scope, role/permission scoping and staff-user relationship model. No portal arrangement or “Operations” label is selected in this pack.

---

## 4. DEC-006 — Cancellation and dispute policies

| Field                                | Finding                                                                                  |
| ------------------------------------ | ---------------------------------------------------------------------------------------- |
| Confirmation status                  | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED**                                              |
| Stakeholder responsible for approval | Owner not specified (`P0:365`, `CLARIFY:266`)                                            |
| Canonical record                     | `SRS:609`                                                                                |
| Original status                      | “Decision required” (`SRS:609`)                                                          |
| Audit reference                      | `REPORT:61-104`, `P0:360-465`, `READY:80`, `READY:213`                                   |
| Workflow effect                      | Blocks WF-5 cancellation/partial cancellation and affects WF-6 dispute-linked resolution |

### Problem in simple language

The project needs approved rules for commission, settlement frequency, reserve/holdback and dispute handling. For this Order pack, the directly relevant parts are cancellation before/after fulfilment, partial cancellation support, dispute policy and commission/liability reversal where a cancellation or dispute changes money (`SRS:609`, `BR:156`, `BR:208`).

### Existing documented requirements

| ID                        | Requirement                                                                                                                            | Status / source                                              |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `FR-ORD-006`              | Cancellation before/after fulfilment according to policy; partial cancellation where supported.                                        | Conditional for partial cancellation (`SRS:217`)             |
| `BR-ORD-006`              | Cancellation before/after fulfilment follows policy; partial cancellation only where supported.                                        | Conditional; `DEC-006` (`BR:156`)                            |
| `FR-VEN-008`              | Commission plans by vendor, category, product or campaign; fixed and percentage models.                                                | Mandatory; `DEC-006` (`SRS:124`)                             |
| `BR-VEN-008`              | Commission plans can be defined by vendor, category, product or campaign using fixed and percentage models; numeric values unresolved. | Mandatory; values decision required (`BR:65`)                |
| `FR-RET-001`              | Configurable return window, product eligibility and return policy by category/vendor.                                                  | Mandatory; policy values decision required (`SRS:238`)       |
| `BR-RET-001`              | Return window, product eligibility and return policy configurable; actual values unresolved.                                           | Mandatory configuration; values decision required (`BR:202`) |
| `FR-RET-007`              | Vendor liability and commission reversal rules.                                                                                        | Mandatory; calculation values decision required (`SRS:244`)  |
| `BR-RET-007`              | Vendor liability and commission reversal rules apply; exact reversal policy unresolved.                                                | Mandatory; policy decision required (`BR:208`)               |
| `FR-ADM-004`              | Configure commissions, fees, taxes, shipping rules, policies and serviceability.                                                       | Mandatory; `DEC-006` (`SRS:254`)                             |
| `FR-PAY-005`–`FR-PAY-007` | Ledger, payouts and financial documents.                                                                                               | Mandatory (`SRS:188-190`)                                    |
| `US-VEND-013`             | Vendor wants commission plans, settlement statements, payout requests/status and reconciliation.                                       | Mandatory; values decision required (`US:72`)                |
| `US-FINANCE-003`          | Finance operator wants commissions, settlement cycles, payout approval and reconciliation.                                             | Mandatory; values decision required (`US:147`)               |

### Existing documented options and inputs

| Documented item                                                          | Meaning                                                                                                                   |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Commission bases                                                         | Vendor, category, product or campaign are named bases (`SRS:124`, `BR:65`). None selected.                                |
| Fixed and percentage models                                              | Named commission models (`SRS:124`, `BR:65`). None selected.                                                              |
| Commission rules, settlement frequency, reserve/holdback, dispute policy | Named unresolved parts of `DEC-006` (`SRS:609`). No approved values.                                                      |
| Cancellation policy                                                      | Required by `FR-ORD-006`/`BR-ORD-006`; partial cancellation conditional; no rule values documented (`SRS:217`, `BR:156`). |
| Recommendation baselines                                                 | `PHASE-005`/`MVP-004` are recommendation baselines only, not approved decisions (`REPORT:69`, `SRS:562`, `SRS:574`).      |
| Current proposed/default decision                                        | **None documented** (`P0:384-388`; `CLARIFY:274`).                                                                        |

### Exact unresolved questions

Stakeholders must explicitly confirm (`P0:455-464`, `SRS:609`, `BR:156`):

- Commission rules, bases, rates, precedence and examples.
- Settlement frequency and cycle rules.
- Reserve/holdback rules.
- Dispute policy.
- Return liability and commission reversal policy.
- Payout, credit-note and reconciliation values.
- Cancellation before/after fulfilment policy and the conditions, if any, under which partial cancellation is supported.
- Whether a dispute or cancellation changes order, fulfilment, refund or ledger state; dependent on `DEC-021` (`REPORT:231`).

### Business consequences

- Incorrect commission or settlement rules can cause incorrect payouts (`P0:401`).
- Reserve/holdback rules affect vendor cash flow and dispute handling (`P0:402`).
- Dispute policy affects refund liability and reconciliation evidence (`P0:403`).
- Finance UI can only be a non-authoritative configuration shell until values are approved (`P0:394`).
- WF-5 cancellation/partial cancellation remains Blocked until policy values are recorded (`READY:36`, `READY:105`, `AC:295`).

### Technical and database implications

- Relevant conceptual entities: `REFUND` (`ERD:631-640`), `LEDGER_ENTRY` (`ERD:641-652`), `CREDIT_NOTE` (`ERD:662-670`), `COMMISSION_CALCULATION` (`ERD:671-680`), `SETTLEMENT` (`ERD:681-691`), `PAYOUT` (`ERD:692-700`), `DISPUTE` (`ERD:719-726`).
- Financial ledger rows are immutable and corrected with compensating entries (`DB-CON-012`, `ERD:837`); monetary values require explicit currency codes (`DB-CON-011`, `ERD:836`).
- Relevant transactions: refund (`DB-TX-004`, `ERD:854`) and commission/settlement preparation (`DB-TX-005`, `ERD:855`).
- Financial values are not assumed (`ERD:817`); `DEC-006` impact remains unresolved (`ERD:902`).
- Current Order-side gap: no Prisma cancellation, order-status-event or order model exists (`READY:194`, `READY:213`).

### API and permission implications

- `POST /api/v1/orders/{id}/cancellation` is documented as conditional and permitted for order owner or permitted operator (`API:205`).
- `PATCH /api/v1/admin/config/commissions` is documented as mandatory with values pending `DEC-006` (`API:289`).
- Finance-sensitive actions require explicit permissions and audit records (`API-PERM-007`, `API:307`).
- Sensitive admin/finance actions require step-up under the approved G1/G2 auth policy (`API-PERM-008`, `API:308`).
- No cancellation endpoint, commission endpoint implementation or order-specific ownership enforcement exists (`READY:197-199`, `READY:213`).

### Affected acceptance criteria

| ID             | Criterion                                                                                                       | Status / source                                                                         |
| -------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `AC-007-01`    | Eligible return/exchange request recorded for approval and review.                                              | Mandatory (`AC:100`)                                                                    |
| `AC-008-01`    | Settlement derived from immutable ledger entries.                                                               | Mandatory; calculation values depend on `DEC-006`/`DEC-022` (`AC:113`)                  |
| `AC-008-02`    | Commission deductions match applicable rule once defined.                                                       | Decision required for exact values (`AC:114`)                                           |
| `AC-ADMIN-002` | Commission, fee, tax, shipping, policy, serviceability and feature-flag configuration controlled and auditable. | Mandatory; values pending `DEC-006`/`DEC-020` (`AC:264`)                                |
| `AC-ORD-001`   | Fulfilment workflow under defined rules.                                                                        | Mandatory; exact rules pending `DEC-021`; cancellation has no separate AC ID (`AC:249`) |

### Recommendation allowed by documentation

No recommendation is made. The documentation states the decision is required and forbids assumed values (`SRS:600`, `SRS:609`, `ERD:817`, `P0:450-453`).

### Stakeholder confirmation required

Record the approved commission/settlement/reserve/dispute values and the cancellation/partial-cancellation policy, including any dispute or commission-reversal consequences. No value or policy is selected in this pack.

---

## 5. DEC-009 / DEC-020 — Exception deadlines, SLA and numeric targets

| Field                                | Finding                                                                                                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Confirmation status                  | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED**                                                                                                             |
| Stakeholder responsible for approval | Owner not specified (`SRS:602`; `CLARIFY:411`; no DEC-009 owner found)                                                                                  |
| Canonical records                    | `DEC-009` (`SRS:612`), `DEC-020` (`SRS:623`)                                                                                                            |
| Original statuses                    | `DEC-009`: “Decision required” (`SRS:612`). `DEC-020`: “Auth security/retention values resolved by G4; other NFR targets decision required” (`SRS:623`) |
| Audit reference                      | `REPORT:155-193`, `CLARIFY:406-475`, `READY:81-82`, `READY:121`, `READY:225`                                                                            |
| Workflow effect                      | Blocks WF-6 exception deadlines/escalation and affects WF-7 SLO/tracking targets                                                                        |

### Problem in simple language

The project needs an approved support/SLO model (`DEC-009`) and numeric targets (`DEC-020`) before exception deadlines, escalation thresholds, retention periods and acceptance thresholds can be specified. G4 already resolved the authentication security/retention subset of `DEC-020`; that subset is preserved and is not reopened by this pack (`SRS:638`, `AUTHPLAN:20`, `CLARIFY:417-419`).

### Existing documented requirements

| ID                        | Requirement                                                                                        | Status / source                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `FR-SUP-006`              | SLA tracking, resolution codes, CSAT and support analytics.                                        | Mandatory (`SRS:291`)                                     |
| `BR-SUP-006`              | SLA tracking, resolution codes, CSAT and support analytics required; SLA values unresolved.        | Mandatory; values decision required; `DEC-009` (`BR:239`) |
| `US-SUPPORT-006`          | Support agent wants SLA tracking, resolution codes, CSAT and analytics.                            | Mandatory; SLA values decision required (`US:112`)        |
| `FR-OPS-006`              | Disaster recovery objectives (RPO/RTO) agreed before production launch.                            | Decision required; `DEC-009` (`SRS:347`)                  |
| `NFR-PERF-001`            | Set measurable page/API latency targets.                                                           | Decision required (`SRS:373`)                             |
| `NFR-AVAIL-001`           | Define uptime objective, maintenance windows, failover design and dependencies.                    | Decision required (`SRS:377`)                             |
| `NFR-COMP-001`            | Support current major browsers and agreed mobile/tablet breakpoints.                               | Mandatory; breakpoints to agree (`SRS:381`)               |
| `NFR-REC-001`             | Agree RPO/RTO, backup retention, restoration drills and DR procedures.                             | Decision required (`SRS:384`)                             |
| `UX-WIRE-001`             | Wireframes for critical screens and responsive breakpoints; numeric breakpoints decision-required. | Mandatory (`SRS:678`)                                     |
| `API-ENV-005`             | Page size, maximum request size and rate-limit values agreed before implementation.                | Decision required (`API:145`)                             |
| `API-IDEMP-006`           | Idempotency record retention long enough for realistic retry windows; exact duration to be agreed. | Decision required; `DEC-020` (`API:323`)                  |
| `GET /api/v1/support/sla` | SLA queue and status.                                                                              | Mandatory; SLA values pending `DEC-009` (`API:267`)       |
| `SLA_EVENT`               | Conceptual ticket-linked milestone/status/dueAt/occurredAt entity.                                 | Conceptual ERD only (`ERD:727-734`)                       |

### Existing documented options and partial resolutions

| Documented item                         | Meaning                                                                                                                                                               |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DEC-009` scope                         | Hosting preference, budget, team size, timeline, support model and SLOs (`SRS:612`). No option values documented.                                                     |
| `DEC-020` scope                         | Numeric performance, availability, RPO/RTO, retention and breakpoint targets; not specified in PDF (`SRS:623`). No default values documented.                         |
| Approved G4 subset                      | Auth security/retention values, including authentication rate limits, are resolved and must not be reopened (`SRS:638`, `AUTHPLAN:20`, `CLARIFY:417`, `CLARIFY:456`). |
| Current proposed/default decision       | No approved default for the unresolved remainder (`REPORT:163`, `CLARIFY:410-412`).                                                                                   |
| Recommendation allowed by documentation | No recommendation is made by this pack.                                                                                                                               |

### Exact unresolved questions

Stakeholders must provide the inputs identified at `CLARIFY:439-449`:

- Numeric performance targets and percentiles.
- Availability/SLO targets.
- RPO/RTO and backup/restore targets.
- Non-auth retention periods.
- Responsive breakpoints and supported device targets.
- Page size, maximum request size and remaining non-authentication rate-limit values; approved G4 authentication rate limits are out of scope.
- Idempotency-record retention.
- Cart and inventory-reservation expiry periods.
- Queue backlog and staleness limits.

For the order exception workflow specifically, stakeholders must also confirm (`READY:121`, `READY:225`):

- Whether the support SLA framework applies to order/fulfilment/shipment exceptions or whether a separate contract is required.
- Deadline start and stop events for each exception category.
- Deadline and SLA values once the model is selected.
- Escalation route and threshold behavior.
- Resolution-code set and required evidence.
- No numeric value is selected in this pack.

### Business consequences

- Without numeric targets, performance tests, availability claims, SLO alerts, retention jobs, pagination policy and responsive behavior cannot have acceptance thresholds (`CLARIFY:425`).
- No final load/performance verdict, defensible SLO alerts, rate-limit/page-size policy or availability claim can be produced (`REPORT:188-191`).
- Backup/RPO/RTO proof and non-auth retention periods cannot be finalized (`REPORT:192-193`).
- Exception ownership/resolution/escalation remains Blocked (WF-6) because the deadline/SLA contract is absent (`READY:133`, `READY:232-233`).

### Technical and database implications

- Relevant architecture/API/security targets: `ARC-DATA-007` (`SYS:179`), `API-003` (`API:25`), `API-ENV-005` (`API:145`), `API-IDEMP-006` (`API:323`), non-auth audit retention (`SEC:242`), G4 addendum (`SEC:316`).
- Performance tests cannot receive a final pass/fail result until numeric targets are agreed (`PERF:255`).
- Relevant retention rules: `DB-RET-002` (`ERD:884`), `DB-RET-003` (`ERD:883` area), `DB-RET-007` (`ERD:890`).
- `SLA_EVENT` exists conceptually but is not a physical Prisma model (`ERD:727-734`, `READY:194`).
- No Prisma exception, assignment, deadline, escalation or resolution model exists (`READY:194`).
- G4 auth retention values are already approved and preserved (`SRS:638`, `AUTHPLAN:20`).

### API and permission implications

- `GET /api/v1/support/sla` is documented with support permission and SLA values pending `DEC-009` (`API:267`).
- No exception queue, assignment, resolution or escalation endpoint is documented; only `POST /api/v1/shipments/{id}/exceptions` records shipment exceptions (`API:231`, `READY:214`).
- Fine-grained server-enforced permissions are mandatory for admin/operations actions (`API-PERM-005`, `API:305`); customer resource ownership and vendor scoping remain mandatory (`API-PERM-002`/`003`, `API:302-303`).
- No implemented permission codes for exception creation, assignment, resolution or escalation exist (`READY:215`).

### Affected acceptance criteria

| ID              | Criterion                                                                                   | Status / source                                          |
| --------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `AC-ACC-001-04` | Responsive behavior at agreed breakpoints.                                                  | Mandatory; breakpoints depend on `DEC-020` (`AC:144`)    |
| `AC-QA-005`     | Performance/load/compatibility thresholds recorded only after decisions.                    | Mandatory; thresholds decision required (`AC:158`)       |
| `AC-ADMIN-002`  | Configuration controlled and auditable.                                                     | Mandatory; values pending `DEC-006`/`DEC-020` (`AC:264`) |
| `AC-PRIV-001`   | Retention handling works according to policy.                                               | Mandatory; retention pending `DEC-020` (`AC:269`)        |
| `AC-MOB-001`    | Mobile behavior at agreed breakpoints.                                                      | Mandatory; breakpoints pending `DEC-020` (`AC:274`)      |
| `AC-AUTH-004`   | G4 auth/security/retention values enforced.                                                 | Approved G4 subset; not reopened (`AC:283`)              |
| `AC-SUP-001`    | Support tickets categorized, prioritized, assigned and escalated.                           | Mandatory (`AC:256`)                                     |
| `AC-SHIP-003`   | Failed delivery, reattempt, RTO and reverse pickup recorded.                                | Mandatory (`AC:252`)                                     |
| Coverage notes  | Support SLA pending `DEC-009`; platform operations RPO/RTO/SLO pending `DEC-009`/`DEC-020`. | `AC:214`, `AC:219`                                       |

### Recommendation allowed by documentation

No recommendation is made. The G4 subset is approved and preserved; all other values remain decision-required (`SRS:638`, `CLARIFY:469-473`).

### Stakeholder confirmation required

Record the approved support/SLO model and all applicable numeric targets, including exception deadline/SLA values, escalation thresholds, resolution-code requirements, retention, page/request/rate limits and queue limits. No value is selected in this pack.

---

## 6. Bulk order processing contract

| Field                                | Finding                                                                    |
| ------------------------------------ | -------------------------------------------------------------------------- |
| Confirmation status                  | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED**                                |
| Stakeholder responsible for approval | Owner not specified; no canonical numbered decision record exists          |
| Canonical need                       | `FR-ORD-008` (`SRS:219`), `BR-ORD-008` (`BR:158`)                          |
| Current classification               | WF-4 Partially ready (`READY:35`)                                          |
| Audit reference                      | `PHASE4C:25-43`, `:95-105`; `READY:124`, `:195-203`, `:212`, `:226`        |
| Workflow effect                      | Blocks authoritative bulk order processing beyond the local sample preview |

### Problem in simple language

The documentation mandates bulk order processing, exception queues and operational dashboards, but it does not define the contract for a bulk run. The untracked Phase 4C preview accepts visible sample orders locally; that preview is not an approved contract and has no persistence, backend authorization, idempotency or audit trail (`SRS:219`, `PHASE4C:5`, `PHASE4C:95-105`).

### Existing documented requirements

| ID                    | Requirement                                                                                                            | Status / source                                    |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `FR-ORD-008`          | Bulk order processing, exception queues, and operational dashboards.                                                   | Mandatory (`SRS:219`)                              |
| `BR-ORD-008`          | Bulk order processing, exception queues, and operational dashboards are supported.                                     | Mandatory (`BR:158`)                               |
| `US-VEND-010`         | Vendor wants to process assigned orders, accept/reject under rules, pick/pack/dispatch and support partial fulfilment. | Mandatory; exact rules decision required (`US:69`) |
| `API-002`             | Publish OpenAPI specification with schemas, examples, errors, authentication and endpoint permissions.                 | Mandatory (`API:24`)                               |
| `API-004`             | Apply authentication and server-side role/permission checks to every protected operation.                              | Mandatory (`API:26`)                               |
| `API-005`             | Use idempotency keys for sensitive create/payment operations and correlation IDs.                                      | Mandatory (`API:27`)                               |
| `API-007`             | Keep public, customer, vendor, support/operations, admin and super-admin permissions distinct.                         | Mandatory (`API:29`)                               |
| `API-IDEMP-001`–`005` | Sensitive POST operations accept `Idempotency-Key`; scope, fingerprint, conflict and at-most-once requirements.        | Mandatory (`API:318-322`)                          |
| `SEC-AUDIT-002`–`004` | Audit actor/action/target/time/outcome/correlation; append-only audit; status event histories.                         | Mandatory (`SEC:238-240`)                          |
| `DB-CON-014`          | Idempotency scope plus key is unique; fingerprint mismatches rejected.                                                 | Mandatory (`ERD:839`)                              |
| `DB-CON-016`          | Audit records append-only and linked to actor, action, target, time and outcome.                                       | Mandatory (`ERD:841`)                              |
| `DB-IDX-005`          | Fulfilment and shipment queues by status and vendor/warehouse.                                                         | Index intent for `FR-ORD-008` (`ERD:870`)          |

### Existing documented options and inputs

| Documented item                   | Meaning                                                                                                                                                                                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Approved bulk contract            | None found. `API-DESIGN.md` contains no bulk order endpoint (`READY:212`).                                                                                                                                                                 |
| Local sample preview              | Exists only in untracked vendor-web source; accepts visible sample orders still marked `Awaiting decision`, skips ineligible rows, checks each reducer result and guards duplicate submit (`PHASE4C:25-43`; `BulkOrderActions.tsx:24-86`). |
| Preview limits                    | Frontend eligibility is not authorization; no backend, persistence, notification, finance or shipping integration (`PHASE4C:54-62`, `:95-105`).                                                                                            |
| Current proposed/default decision | **None.** The preview is not an approved contract (`READY:226`).                                                                                                                                                                           |

### Exact unresolved questions

Stakeholders must explicitly confirm the contract identified at `READY:212` and `READY:226`:

- Which bulk actions are allowed. The preview exposes only local accept (`PHASE4C:33-36`).
- Batch limits and page/request-size limits; numeric limits are decision-required (`API:145`, `API:369`).
- Partial-failure semantics and result reporting, including accepted, skipped and failed handling.
- Idempotency semantics for a bulk run, including key scope, fingerprint and original-result replay (`API:318-323`).
- Whether a bulk operation produces one audited job or per-order results, and what evidence is retained (`READY:226`).
- Eligibility and selection rules under authoritative `DEC-021` transitions (`READY:212`).
- Server-side vendor/warehouse permission rule and cross-vendor scope enforcement (`API-PERM-003`, `API:303`; `SEC-AUTHZ-006`, `SEC:83`).
- Correlation/audit fields for each processed order or job (`SEC:238-240`, `ERD:841`).
- Whether notifications, dashboards or exception queues are part of the bulk result contract (`SRS:219`).

### Business consequences

- The local preview resets on reload and modifies no production data (`PHASE4C:95-100`).
- Without an approved contract, users may assume local eligibility checks are authoritative authorization (`PHASE4C:57`, `READY:212`).
- Duplicate or partial bulk execution could cause inconsistent order states if idempotency and failure semantics are not defined (`API:318-323`, `READY:226`).
- WF-4 remains Partially ready and Group 3 remains not fully product-complete (`PHASE4C:105`, `READY:35`).

### Technical and database implications

- No Prisma `Order`, `OrderStatusEvent`, `FulfilmentUnit`, `FulfilmentUnitLine`, `IdempotencyRecord`, webhook-event or outbox model exists (`READY:194`).
- Conceptual order/fulfilment entities exist at `ERD:427-472`; they are not physical schema tables (`READY:195`).
- `IDEMPOTENCY_RECORD` is conceptual with scope/key as PK, fingerprint, status and response reference (`ERD:771-778`).
- Status event history is mandatory but absent for orders/fulfilment (`SEC:240`, `READY:202`).
- No automated vendor-web tests exist; its package scripts are `dev`, `build`, `start` and `typecheck` only (`apps/vendor-web/package.json:5-10`, `READY:187-190`).

### API and permission implications

- Existing documented fulfilment endpoints are non-bulk: `GET /api/v1/vendor/orders` and `PATCH /api/v1/vendor/fulfilment-units/{id}` (`API:226-227`).
- No bulk order endpoint appears in `API-DESIGN.md` (`READY:212`).
- Vendor callers must belong to the owning vendor and hold the required permission (`API-PERM-003`, `API:303`); privileged actions must be server-enforced and audited (`API-PERM-005`, `API:305`; `SEC:78`).
- No bulk-action permission rule is documented and the local visibility check is not authorization (`PHASE4C:57`, `READY:212`).
- Generic idempotency requirements apply to sensitive POST operations (`API:318-323`) but no implementation exists (`READY:202`).

### Affected acceptance criteria

| ID            | Criterion                                                                                                                     | Status / source                                     |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `AC-QA-003`   | Authentication, authorization, validation, pagination, errors, idempotency and rate limits verified against OpenAPI contract. | Mandatory (`AC:156`)                                |
| `AC-ORD-001`  | Vendor/warehouse users accept/reject, pick/pack/dispatch and record partial fulfilment under defined rules.                   | Mandatory; exact rules pending `DEC-021` (`AC:249`) |
| `AC-SEC-001`  | Authentication and RBAC deny unauthenticated/unauthorized access.                                                             | Mandatory (`AC:265`)                                |
| `AC-SEC-003`  | Privileged actions and sensitive changes produce audit records.                                                               | Mandatory (`AC:267`)                                |
| `AC-BI-001`   | Role-protected dashboards and reports show operational metrics.                                                               | Mandatory (`AC:260`)                                |
| Coverage note | Orders/fulfilment state machines pending `DEC-021`.                                                                           | `AC:208`                                            |

### Recommendation allowed by documentation

No recommendation is made. The documentation states the capability is mandatory but does not define its contract (`SRS:219`, `BR:158`, `READY:226`).

### Stakeholder confirmation required

Record the approved bulk action set, batch/request limits, eligibility rules, idempotency semantics, partial-failure reporting, audit/job granularity, permission scope and result contract. The local sample preview is not selected as an approved contract in this pack.

---

## Approval status and review gate

| Requirement                                      | Status   |
| ------------------------------------------------ | -------- |
| Human/stakeholder confirmation for all six items | Required |
| Approvals recorded by this pack                  | None     |
| Default answers or values selected               | None     |
| Source code changed                              | No       |
| Database schema or migration changed             | No       |
| ADR created or modified                          | No       |
| Approved requirements changed                    | No       |
| Phase 4C implemented                             | No       |
| Shipment mutations implemented                   | No       |
| Commit or push                                   | No       |

This pack is prepared for review only. Stakeholder approvals must be recorded through the documented decision process; decision-required acceptance criteria remain blocked until the relevant `SRS` §12 decisions or newly required contracts are recorded (`AC:295`).
