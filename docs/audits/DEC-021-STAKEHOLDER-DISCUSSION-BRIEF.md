# DEC-021 Stakeholder Discussion Brief

## Purpose and boundary

This brief supports stakeholder discussion of `DEC-021` only. It does not approve a decision, select a state, transition, actor, condition or event, or authorize Phase 4C implementation.

`DEC-021` is recorded as: “Exact state machines and transition rules for orders, payments, refunds, returns, shipments, vendors, products,” with status “Decision required before development” (`SRS:624`). The canonical decision table has no owner column (`SRS:602`), and the related audit records identify “Owner not specified.” This brief does not invent an owner, approver, date, numeric value or business policy.

All approved G1–G8 decisions remain unchanged. G4 authentication/security/retention values and G7 separate Admin Portal architecture are preserved and are not reopened by this brief (`SRS:635-642`).

Sources used for this brief:

- `docs/audits/ORDERS-FULFILMENT-STAKEHOLDER-DECISION-AGENDA.md`
- `docs/audits/ORDERS-FULFILMENT-STAKEHOLDER-APPROVAL-PACK.md`
- `docs/audits/ORDERS-FULFILMENT-DECISION-REVIEW-CHECKLIST.md`
- `docs/requirements/SRS.md`
- `docs/requirements/BUSINESS-RULES.md`
- `docs/architecture/API-DESIGN.md`
- `docs/architecture/DATABASE-ERD.md`

## 1. Exact unresolved state-machine questions

### 1.1 Order state-machine questions

- What are the authoritative order states, transitions, actors, conditions and emitted events?
- What order split/grouping, oversell and fulfilment rules apply?
- Which related payment, refund, return, shipment, vendor and product states and transitions are in scope?
- What order status event fields and required status history behavior apply?

Source basis: `APPROVAL:123-132`, `APPROVAL:174-176`, `CHECKLIST:53-58`, `SRS:212-220`, `SRS:624`.

### 1.2 Fulfilment state-machine questions

- What are the authoritative fulfilment states and transitions for receiving, stock movement, picking, packing, dispatch and returns inspection?
- Which vendor assignment, acceptance/rejection rules and processing deadlines apply?
- How are partial fulfilment and split fulfilment units represented without changing the customer-facing parent order?
- What fulfilment status event fields and required status history behavior apply?

Source basis: `FR-ORD-002`–`FR-ORD-005` (`SRS:213-216`), `BR-ORD-002`–`BR-ORD-005` (`BUSINESS-RULES.md:152-155`), `APPROVAL:94-132`, `CHECKLIST:53-58`.

### 1.3 Shipment state-machine questions

- What is the standalone authoritative shipment state machine: states, transitions, actors, conditions and emitted events, including creation, cancellation, dispatch, tracking milestones, delivery exceptions, POD where supported, and alignment with `DEC-005`?
- How are multiple shipments for split orders represented while preserving shipment-level status tracking?
- Which normalized milestone codes and shipment statuses are used, subject to `DEC-005`?
- What shipment event fields and required status history behavior apply?

Source basis: `FR-SHIP-002`–`FR-SHIP-007` (`SRS:227-232`), `BR-SHIP-002`–`BR-SHIP-007` (`BUSINESS-RULES.md:161-166`), `APPROVAL:111-132`, `CHECKLIST:53-58`.

### 1.4 Related stateful-record questions

- Which related payment, refund, return, vendor and product states and transitions are in scope for `DEC-021`?
- Which mandatory product status values may be displayed while full transition rules remain unresolved?
- What event-history fields, reasons and actor records are required for each in-scope stateful record?

Source basis: `SRS:624`, `BR-CAT-006` and the illustrative product-state diagram (`BUSINESS-RULES.md:30-50`), `DB-008` (`SRS:451`), `ERD:448-495`.

### 1.5 Decision-scope questions carried by the agenda

- Should the `DEC-021` approval question explicitly include the payment-webhook provider dependency for order states that depend on payment events, or should that dependency remain related context only?
- Should the `DEC-021` approval question explicitly include optional multi-warehouse fulfilment scope context, or should that context remain outside the state-machine approval question?

Source basis: `APPROVAL:96-112` and `findings-resolution-proposal:96-112` as summarized in the agenda; `SRS:607`, `SRS:619`, `SRS:627`.

## 2. Existing documented requirements and constraints

| Area                         | Documented requirement or constraint                                                                                                                                                                                          | Status                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Decision record              | `DEC-021` requires exact state machines and transition rules before development (`SRS:624`).                                                                                                                                  | Decision required; no owner or value assumed.                            |
| Order capability             | Order creation, confirmation, payment state and customer notifications are required (`FR-ORD-001`, `SRS:212`).                                                                                                                | Mandatory capability.                                                    |
| Order splitting              | Orders split by vendor, warehouse or shipment while retaining a customer-facing parent order (`FR-ORD-002`, `SRS:213`; `BR-ORD-002`, `BUSINESS-RULES.md:152`).                                                                | Mandatory capability; exact rules depend on `DEC-021`.                   |
| Vendor assignment            | Vendor assignment, acceptance/rejection rules and processing deadlines apply (`FR-ORD-003`, `SRS:214`; `BR-ORD-003`, `BUSINESS-RULES.md:153`).                                                                                | Mandatory; exact rules/deadlines to define.                              |
| Fulfilment capability        | Pick, pack, dispatch and partial fulfilment workflows are supported (`FR-ORD-004`, `SRS:215`; `BR-ORD-004`, `BUSINESS-RULES.md:154`).                                                                                         | Mandatory capability; transition sequence unresolved.                    |
| Controlled order transitions | Order statuses use controlled transitions and event history (`FR-ORD-005`, `SRS:216`; `BR-ORD-005`, `BUSINESS-RULES.md:155`).                                                                                                 | Mandatory; exact machine to define.                                      |
| Cancellation dependency      | Cancellation before/after fulfilment follows policy; partial cancellation is conditional (`FR-ORD-006`, `SRS:217`; `BR-ORD-006`, `BUSINESS-RULES.md:156`).                                                                    | Depends on `DEC-006`; state effects remain a `DEC-021` question.         |
| Shipping capability          | Shipment creation/cancellation, AWB/labels, pickup scheduling, tracking milestones, exceptions, multiple shipments and shipment-level status tracking are required (`SRS:227-232`; `BUSINESS-RULES.md:161-166`).              | Mandatory capability; model pending `DEC-005`, states pending `DEC-021`. |
| POD                          | Delivery confirmation and proof-of-delivery reference apply “where supported” (`FR-ORD-009`, `SRS:220`; `BR-ORD-009`, `BUSINESS-RULES.md:159`).                                                                               | Conditional; linked to `DEC-005`.                                        |
| Product status values        | Product status values are draft, submitted, under review, approved, rejected, published, inactive and out of stock; exact transition permissions and conditions remain to be detailed (`BR-CAT-006`, `BUSINESS-RULES.md:30`). | Mandatory values; transition rules decision required.                    |
| Illustrative diagram         | The product-state diagram marks “policy/rule to confirm” transitions as illustrative and still subject to `DEC-021` (`BUSINESS-RULES.md:36-50`).                                                                              | Non-authoritative input.                                                 |
| Centralized state machines   | The related audits record the architecture rule that state machines are centralized in the owning domain and documented before implementation.                                                                                | Recorded constraint; exact values remain unresolved.                     |
| Status/event history         | Status/event histories are mandatory for orders, payments, shipments, returns, vendor approvals and products (`DB-008`, `SRS:451`; `ERD:31`).                                                                                 | Mandatory; exact fields and transition behavior unresolved.              |
| Order entities               | `orders`, `order_items`, `vendor_orders`, `order_status_history`, `invoices`, `shipments` and `shipment_events` have mandatory coverage (`SRS:467`).                                                                          | Conceptual coverage; not authoritative transition values.                |
| G1–G8                        | G1–G8 resolve only the items shown and do not resolve `DEC-021`; G4 and G7 remain preserved (`SRS:631-642`).                                                                                                                  | Approved baseline; unchanged.                                            |

No authoritative state value, transition rule, actor, condition or emitted event is supplied by these requirements.

## 3. Documented options, where available

| Documented item                    | What the documentation says                                                                                                       | Selection status                           |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Dedicated full state machines      | Not documented; no authoritative option exists (`APPROVAL:111-121`).                                                              | None.                                      |
| Illustrative business-rule diagram | Exists but marks policy/rule items to confirm; not authoritative (`BUSINESS-RULES.md:36-50`).                                     | Non-authoritative input only.              |
| Mandatory product status values    | Values exist, but transition permissions and conditions do not (`BUSINESS-RULES.md:30`).                                          | Values documented; transitions unresolved. |
| Controlled order transitions       | Partial input only; does not form a complete machine (`APPROVAL:111-121`).                                                        | Non-authoritative input only.              |
| Frontend sample statuses           | Illustrative sample-only values; not an authoritative state machine (`APPROVAL:111-121`).                                         | Non-authoritative evidence.                |
| Current proposed/default decision  | “None.” No full authoritative state machine is documented (`APPROVAL:111-121`).                                                   | No default.                                |
| Shipping model candidates          | Single aggregator, direct carriers, seller-fulfilled, marketplace-fulfilled and mixed are documented under `DEC-005` (`SRS:608`). | Not selected; outside `DEC-021` authority. |
| Multi-warehouse scope              | Optional/conditional feature scope under `DEC-016`, with day-one subset under `DEC-024` (`SRS:619`, `SRS:627`).                   | Not selected; not a fulfilment rule.       |

## 4. Dependencies

### 4.1 Dependency on `DEC-005` — shipping model and provider strategy

- `DEC-005` controls the shipping adapter/rate/label/webhook model (`SRS:608`, `SRS:491`).
- The shipment state machine must be aligned with documented milestone/status behavior, but normalized milestone codes and provider event translation remain unresolved (`API-DESIGN.md:427-433`, `API-DESIGN.md:451-452`).
- Shipment creation/cancellation endpoints are documented with vendor/warehouse permission, and shipment exception/POD endpoints are documented with delivery/warehouse or delivery permission (`API-DESIGN.md:228-232`).
- POD is conditional and “where supported” (`SRS:220`, `BUSINESS-RULES.md:159`).
- `DEC-021` must not select a provider model, provider, label behavior, webhook milestone or POD rule.

### 4.2 Dependency on `DEC-006` — cancellation and dispute policies

- Cancellation before/after fulfilment and partial cancellation depend on policy values under `DEC-006` (`SRS:217`, `BUSINESS-RULES.md:156`).
- The open state question is whether a dispute or cancellation changes order, fulfilment, refund or ledger state (`APPROVAL:430-441`, `CHECKLIST:229-236`).
- `POST /api/v1/orders/{id}/cancellation` is conditional and “under policy” (`API-DESIGN.md:205`).
- `DEC-021` must not select cancellation conditions, dispute outcomes, refund rules or ledger effects.

### 4.3 Dependency on `DEC-004` — payment provider and webhook dependency

- Payment webhooks are signed, deduplicated and idempotent, and update payment, order, refund, ledger and notification state (`API-DESIGN.md:427-445`).
- `DB-TX-003` requires webhook persistence, deduplication and consistent payment/order state updates (`DATABASE-ERD.md:853`).
- The agenda carries the question of whether the payment-webhook provider dependency is explicitly in the `DEC-021` approval scope or remains related context only.
- `DEC-021` must not select a payment provider, provider event behavior, payment state or order state coupling rule.

### 4.4 Dependency on `DEC-016` — optional feature scope

- `DEC-016` decides which optional/conditional features are launch requirements, including multi-warehouse (`SRS:619`).
- Orders may split by warehouse in the documented requirements, but multi-warehouse enablement is not assumed (`SRS:213`, `SRS:619`, `DATABASE-ERD.md:526`).
- `DEC-021` must not assume multi-warehouse fulfilment routing or warehouse-specific transition conditions.

### 4.5 Dependency on `DEC-024` — day-one-mandatory subset

- `DEC-024` is subordinate to `DEC-016` and asks which optional items are mandatory from day one (`SRS:627`).
- Multi-region capability is distinct from multi-warehouse fulfilment, and no answer is assumed (`SRS:627`).
- `DEC-021` must not infer day-one state-machine scope from unresolved `DEC-024` answers.

## 5. Business consequences of each unresolved choice

| Unresolved choice                                                                                                                       | Business consequence if it remains unresolved                                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Authoritative order states, transitions, actors, conditions and emitted events                                                          | Different modules can disagree on what an order means and which actions are allowed; authoritative accept/reject and later order actions remain non-deterministic. |
| Authoritative fulfilment states and transitions, including receiving, stock movement, picking, packing, dispatch and returns inspection | WF-2 cannot move beyond a local preview; partial fulfilment and operational handoffs cannot be consistently described.                                             |
| Standalone shipment state machine                                                                                                       | WF-7 remains blocked; tracking milestones, delivery exceptions, cancellation and POD references can diverge from order and fulfilment behavior.                    |
| Related payment, refund, return, vendor and product states in scope                                                                     | Status labels may diverge across customer, vendor, support and finance surfaces; refund/return/financial reconciliation evidence may be ambiguous.                 |
| Displayable mandatory product status values                                                                                             | Frontend and admin surfaces may expose product statuses without agreed transition meaning.                                                                         |
| Order split/grouping, oversell and fulfilment rules                                                                                     | Multi-vendor, warehouse or shipment splits cannot be finalized; oversell acceptance and parent-order presentation remain ambiguous.                                |
| Status event fields and required history behavior                                                                                       | Business actors cannot rely on a complete record of why and when a state changed; dispute, support and exception evidence remain incomplete.                       |
| Vendor assignment, acceptance/rejection rules and deadlines                                                                             | Vendor workflow obligations are not deterministic; operational deadlines cannot be treated as approved policy.                                                     |
| Whether payment-webhook dependency is inside the `DEC-021` question                                                                     | Provider-driven order state behavior may be omitted from the approval record or conflated with `DEC-004`.                                                          |
| Whether multi-warehouse context is inside the `DEC-021` question                                                                        | Scope may either omit a real fulfilment dependency or prematurely encode optional warehouse rules still owned by `DEC-016`/`DEC-024`.                              |
| Cancellation/dispute state effects under `DEC-006`                                                                                      | WF-5 and dispute-linked resolution remain blocked; monetary and fulfilment consequences cannot be reliably described.                                              |

## 6. Technical consequences

### 6.1 APIs

- The documented endpoints exist as capability definitions, not approved transition contracts: `GET /api/v1/orders/{id}`, `POST /api/v1/orders/{id}/cancellation`, `GET /api/v1/vendor/orders`, `PATCH /api/v1/vendor/fulfilment-units/{id}`, shipment lifecycle endpoints and webhook endpoints (`API-DESIGN.md:204-232`, `API-DESIGN.md:451-452`).
- Without approved transitions, the API cannot determine valid `409 CONFLICT` state conflicts or `422 BUSINESS_RULE_VIOLATION` outcomes (`API-DESIGN.md:73-84`).
- Order creation, payment requests, refunds, webhook processing and payouts require idempotent handling; status transitions must preserve at-most-once effects (`API-DESIGN.md:318-333`).
- Signed payment webhooks must be verified, deduplicated and translated into normalized events before order state is updated (`API-DESIGN.md:427-445`).
- Shipping webhooks are mandatory but provider/model pending `DEC-005`; shipment state normalization cannot be finalized until `DEC-005` and `DEC-021` boundaries are settled (`API-DESIGN.md:452`).

### 6.2 Database models

- Conceptual models already include `ORDER_STATUS_EVENT`, `FULFILMENT_UNIT`, `FULFILMENT_UNIT_LINE`, `SHIPMENT`, `SHIPMENT_ITEM` and `SHIPMENT_EVENT` (`DATABASE-ERD.md:448-495`).
- `ORDER_STATUS_EVENT` records `fromStatus`, `toStatus`, `reason`, `actorUserId` and `occurredAt`, but exact status domains and transition rules require `DEC-021` (`DATABASE-ERD.md:448-456`, `DATABASE-ERD.md:527`).
- `FULFILMENT_UNIT` and `SHIPMENT` carry `status` fields without approved value sets or transition rules (`DATABASE-ERD.md:457-481`).
- `SHIPMENT_EVENT` carries milestone code, description, source and occurrence time (`DATABASE-ERD.md:488-495`); milestone semantics remain tied to `DEC-005`.
- Constraints require one or more fulfilment units per parent order and shipment items from the same fulfilment unit (`DATABASE-ERD.md:833-834`).
- Payment status updates must persist webhook events, deduplicate and update payment/order state consistently (`DATABASE-ERD.md:853`).
- Idempotency scope plus key is unique and fingerprint mismatches are rejected (`DATABASE-ERD.md:839`).

### 6.3 Permissions and actor handling

- Customer callers must own the resource; vendor callers must belong to the owning vendor and hold the required vendor permission; admin/sub-admin actions are fine-grained and server-enforced (`API-DESIGN.md:301-305`).
- Vendor staff permissions are assigned by the vendor owner and cannot be self-granted (`API-DESIGN.md:304`).
- Finance-sensitive actions require specific permissions and audit records, and sensitive actions require step-up authentication under approved G1/G2 policy (`API-DESIGN.md:307-308`).
- No transition actor, ownership scope or permission rule is selected by `DEC-021` in this brief.

### 6.4 Audit and status history

- Status/event histories are mandatory for orders, payments, shipments, returns, vendor approvals and products (`SRS:451`; `DATABASE-ERD.md:31`).
- Audit records are append-only and linked to actor, action, target, time and outcome (`DATABASE-ERD.md:841`).
- Webhook events are unique by provider and provider event ID (`DATABASE-ERD.md:838`).
- Status event fields, reasons and required actor evidence remain subject to stakeholder confirmation.

### 6.5 Vendor workflows

- WF-1 vendor accept/reject and WF-2 pick/pack/dispatch/partial fulfilment are Partially ready primarily because `DEC-021` rules are unresolved; WF-7 shipment lifecycle is Blocked because `DEC-005` and `DEC-021` are unresolved.
- `PATCH /api/v1/vendor/fulfilment-units/{id}` is documented for accept/reject/process fulfillment-unit action with vendor/warehouse permission, but valid causes and effects are not approved (`API-DESIGN.md:227`).
- Shipment creation, cancellation, tracking, exceptions and POD endpoints require vendor/warehouse or delivery/warehouse permissions; their state transitions are not approved (`API-DESIGN.md:228-232`).
- Local preview status values and reducers are evidence only and do not constitute an authoritative state machine or Phase 4C authorization.

## 7. PROPOSALS — NOT APPROVED

The following are possible discussion aids only. Every item below is a PROPOSAL — NOT APPROVED. None is an existing requirement, approved decision, selected state, selected transition, selected actor, selected condition or selected event.

### PROPOSAL P1 — NOT APPROVED: Separate per-aggregate decision records

- Status: PROPOSAL — NOT APPROVED.
- Possible approach: structure the eventual decision record into distinct parent-order, fulfilment-unit and shipment sections, with a separate list of related stateful records explicitly marked in or out of scope.
- Trade-off: clearer ownership and review boundaries, but synchronization rules between aggregates still need explicit confirmation.
- This proposal does not select any state, transition, actor, condition or event.

### PROPOSAL P2 — NOT APPROVED: Define an event-history contract before full transition values

- Status: PROPOSAL — NOT APPROVED.
- Possible approach: confirm the required event fields, actor references, reasons, timestamps, correlation fields and append-only behavior before agreeing every transition label.
- Trade-off: improves auditability and implementation sequencing, but does not by itself resolve workflow behavior.
- This proposal does not select any state, transition, actor, condition or event.

### PROPOSAL P3 — NOT APPROVED: Treat webhook-derived changes as explicitly scoped dependencies

- Status: PROPOSAL — NOT APPROVED.
- Possible approach: record payment and shipping webhook effects as explicit dependency questions under `DEC-004` and `DEC-005`, and state whether those effects are inside the `DEC-021` approval question or remain related context.
- Trade-off: avoids silently embedding provider behavior in the state-machine decision, but may require later reconciliation if cross-domain effects are significant.
- This proposal does not select any provider, milestone, state, transition, actor, condition or event.

### PROPOSAL P4 — NOT APPROVED: Keep multi-warehouse behavior gated by `DEC-016` / `DEC-024`

- Status: PROPOSAL — NOT APPROVED.
- Possible approach: treat warehouse-specific routing and split behavior as context unless or until the day-one scope questions are answered through the documented process.
- Trade-off: reduces premature scope expansion, but leaves warehouse-dependent fulfilment behavior unresolved until those decisions are made.
- This proposal does not select a warehouse rule, state, transition, actor, condition or event.

### PROPOSAL P5 — NOT APPROVED: Confirm transition authority separately from transition labels

- Status: PROPOSAL — NOT APPROVED.
- Possible approach: ask stakeholders to confirm who may initiate each class of change and what evidence is required, independently from naming the states themselves.
- Trade-off: improves permission and audit design, but authority rules remain incomplete until the actual transitions are approved.
- This proposal does not select any transition actor, condition or event.

### PROPOSAL P6 — NOT APPROVED: Use a staged approval sequence

- Status: PROPOSAL — NOT APPROVED.
- Possible approach: discuss the questions in this order: parent order, fulfilment unit, shipment, related records, event history and dependency scope.
- Trade-off: supports a manageable review, but sequencing discussion does not approve any answer.
- This proposal does not select any state, transition, actor, condition or event.

## 8. Questions a business stakeholder must answer before implementation

- Which order states, transitions, actors, conditions and emitted events are approved?
- Which fulfilment states and transitions are approved for receiving, stock movement, picking, packing, dispatch and returns inspection?
- Which standalone shipment states, transitions, actors, conditions and emitted events are approved, including creation, cancellation, dispatch, tracking milestones, delivery exceptions and POD where supported?
- Which related payment, refund, return, vendor and product states and transitions are in scope for this decision?
- Which mandatory product status values may be displayed while full transition rules remain unresolved?
- Which order split/grouping, oversell and fulfilment rules apply?
- Which status event fields and required status history behavior apply?
- Which vendor assignment, acceptance/rejection and processing rules apply?
- Should payment-webhook provider dependency be explicitly included in the `DEC-021` approval question or remain related context only?
- Should optional multi-warehouse fulfilment scope be explicitly included in the `DEC-021` approval question or remain outside it?
- Which dispute or cancellation state effects are in scope for `DEC-021`, without selecting `DEC-006` policy values?
- Which shipment milestone/status alignment questions require `DEC-005` answers before `DEC-021` can be finalized?
