# Admin Portal Stakeholder Decision Clarification Pack

## Purpose

This pack lists the decisions and clarifications required from stakeholders before TradeOrbit Admin Portal UI implementation.

It is derived from `docs/audits/ADMIN-DECISION-RESOLUTION-REPORT.md` and verified against authoritative requirement, architecture, API, security and database documents.

This pack:

- Does not resolve any decision.
- Does not propose business rules, values, permissions, defaults or routes.
- Does not modify SRS, Business Rules, architecture, design documents or source code.
- Does not reopen or alter the approved G1–G8 decisions.
- Separates confirmed facts from unanswered questions.
- Records `Owner not specified` wherever the authoritative documents do not name an owner.

## Source key

| Short reference | File                                              |
| --------------- | ------------------------------------------------- |
| `REPORT`        | `docs/audits/ADMIN-DECISION-RESOLUTION-REPORT.md` |
| `SRS`           | `docs/requirements/SRS.md`                        |
| `BR`            | `docs/requirements/BUSINESS-RULES.md`             |
| `US`            | `docs/requirements/USER-STORIES.md`               |
| `AC`            | `docs/requirements/ACCEPTANCE-CRITERIA.md`        |
| `SYS`           | `docs/architecture/SYSTEM-ARCHITECTURE.md`        |
| `API`           | `docs/architecture/API-DESIGN.md`                 |
| `SEC`           | `docs/architecture/SECURITY-ARCHITECTURE.md`      |
| `ERD`           | `docs/architecture/DATABASE-ERD.md`               |

## Cross-cutting confirmed facts

- Canonical unresolved decision records are in `SRS:598-627`, section `12. Unresolved decisions and items to confirm` (`REPORT:37-45`).
- Section 12 is carried forward unchanged in intent, and no values are assumed (`SRS:4`, `SRS:600`).
- Approved gates G1–G8 are recorded at `SRS:629-642` and approved on 2026-11-22 (`SRS:631`). This pack preserves them and does not propose changes.
- Gates resolve only the listed items and do not decide other unresolved DEC items (`SRS:631`).
- Acceptance of decision-required criteria is blocked until the relevant decision is recorded (`AC:295`).
- No ADR files exist; the ADR process is specified at `SYS:259-268`, with candidates at `SYS:270-282` (`REPORT:44`).
- No decision owner is specified in the canonical decision table. Its columns are `ID`, `Decision`, `Status`, `Impact` (`SRS:602`).
- For every item below, the decision owner is: **Owner not specified**.

---

## 1. DEC-011 — Portal/workspace decomposition

| Field             | Finding                                                                                                                |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Status            | Unresolved remainder; partly resolved by G7 only                                                                       |
| Decision owner    | Owner not specified                                                                                                    |
| Original question | “Whether support, warehouse, delivery, and finance roles use dedicated portals or admin-console subareas.” (`SRS:614`) |
| Report reference  | `REPORT:113-159`, `REPORT:351`                                                                                         |

### Confirmed facts

- G7 approves a separate Admin Portal with centralized auth backend and shared PostgreSQL; it does not approve dedicated operational portals (`SRS:641`; `SYS:68`, `SYS:81`, `SYS:92`; `SEC:319`; `ERD:923`).
- The separate portal shares user, role, permission, session and audit tables (`ERD:923`).
- Support, warehouse, delivery and finance roles are named in the SRS (`SRS:69-72`), but dedicated portals are not named (`SRS:78`).
- `UX-PRES-001-01` states that wireframe workspace form depends on DEC-011 (`AC:169`).
- Admin shipping/returns API portal access is pending DEC-011 (`API:61`).
- Role/permission scoping and staff-user relationships remain unresolved (`ERD:903`).
- The audit report flags “Operations” as not an authoritative role/workspace label (`REPORT:351`); authoritative roles are Support, Warehouse/Fulfilment, Delivery/Logistics and Finance (`SRS:69-72`).

### Why the decision is required

The IA, navigation, API access, permission scope and staff-user relationships cannot be finalized while portal/workspace form is undecided.

### Affected requirement IDs

- Roles/portals: `SRS-ROLE-006`–`SRS-ROLE-009` (`SRS:69-72`), `SRS-ROLE-015` (`SRS:78`), `SRS-PORTAL-001`–`SRS-PORTAL-003` (`SRS:84-86`), traceability (`SRS:651`).
- Stories: `US-ADMIN-008` (`US:193`).
- UX/acceptance: `UX-PRES-001-01` (`AC:169`), `AC-AUTH-007` (`AC:286`).
- Acceptance gate: `AC:295`.

### Affected architecture and database entities

- Architecture: workspace context (`SYS:68`), `ARC-PRES-003` (`SYS:81`), `ARC-PRES-RULE-004` (`SYS:92`), ADR candidate portal decomposition (`SYS:279`), security unresolved table (`SEC:300`), API portal access (`API:61`).
- Database: unresolved scoping impact (`ERD:903`), identity/role tables (`ERD:105-128`), `VENDOR_STAFF` (`ERD:174-180`), append-only audit constraint `DB-CON-016` (`ERD:841`), shared portal data effect (`ERD:923`).

### Specific information stakeholders must provide

- For each of Support, Warehouse/Fulfilment, Delivery/Logistics and Finance: whether the workspace is a dedicated portal or an Admin-console subarea.
- Whether the label `Operations` is retained, replaced with explicit authoritative role labels, or removed.
- Approved navigation placement for each role/workspace.
- Approved API portal-access scope for shipping/returns and related operational endpoints.
- Approved role/permission scoping and staff-user relationship model.

### Dependencies

- G1 MFA policy (`SRS:635`; `SEC:313-319`).
- G2 session model (`SRS:636`; `SEC:313-319`).
- G7 separate Admin Portal decision, which remains preserved (`SRS:641`).
- `UX-PRES-001-01` workspace wireframe form (`AC:169`).
- API portal-access rules (`API:61`).
- Acceptance gate (`AC:295`).

### Implementation blocked

- Conditional Admin navigation and deep links.
- Role-to-route matrix for Support/Finance/Operations roles.
- Workspace wireframes and high-fidelity screens.
- API portal-access implementation.
- Role/permission scoping and staff-user relationship implementation.

### Unanswered questions

- Dedicated portals versus Admin-console subareas for each named role.
- Whether “Operations” is an approved label.
- Exact navigation, API access and staff-user relationship model.

### Exact source references

`REPORT:113-159`, `REPORT:318`, `REPORT:351`; `SRS:69-72`, `SRS:78`, `SRS:614`, `SRS:631`, `SRS:635-636`, `SRS:641`, `SRS:651`; `US:193`; `AC:169`, `AC:286`, `AC:295`; `SYS:68`, `SYS:79-92`, `SYS:279`; `API:61`; `SEC:300`, `SEC:313-319`; `ERD:105-128`, `ERD:174-180`, `ERD:841`, `ERD:903`, `ERD:923`.

---

## 2. DEC-021 — State machines and transition rules

| Field             | Finding                                                                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Status            | Unresolved; decision required before development                                                                              |
| Decision owner    | Owner not specified                                                                                                           |
| Original question | “Exact state machines and transition rules for orders, payments, refunds, returns, shipments, vendors, products.” (`SRS:624`) |
| Report reference  | `REPORT:206-251`, `REPORT:352`                                                                                                |

### Confirmed facts

- No G1–G8 gate resolves DEC-021 (`SRS:631`, `SRS:635-642`; `REPORT:208`).
- The BR state diagram is illustrative and marks policy/rule items to confirm (`BR:36-50`).
- Product status values exist at `BR:30`, but transition permissions and conditions do not.
- Controlled order transitions exist (`SRS:216`; `BR:155`), while exact state machines remain unresolved.
- `ARC-DOMAIN-RULE-005` requires centralized, documented status machines before implementation (`SYS:130`).
- No authoritative default state machine is provided.

### Why the decision is required

The decision is explicitly required before development (`SRS:624`). Without agreed state machines, workflow actions, status history and E2E tests cannot be deterministic.

### Affected requirement IDs

- Catalogue/order/payment/return: `FR-CAT-006` (`SRS:107`), `FR-ORD-002` (`SRS:213`), `FR-ORD-003` (`SRS:214`), `FR-ORD-005` (`SRS:216`), `FR-CHK-006` (`SRS:176`), `FR-PAY-003` (`SRS:186`), `FR-RET-003` (`SRS:240`), `FR-REV-002` (`SRS:277`).
- Business rules: `BR-CAT-006` (`BR:30`), `BR-INV-010` (`BR:143`), `BR-ORD-003` (`BR:153`), `BR-ORD-005` (`BR:155`), `BR-REV-002` (`BR:230`).
- Acceptance/QA: `AC-003-04` (`AC:56`), `AC-004-02` (`AC:66`), `AC-005-01` (`AC:76`), `AC-ORD-001` (`AC:249`), coverage notes (`AC:208`, `AC:213`), `QA-001` (`SRS:524`), `AC-QA-001` (`AC:154`).
- Acceptance gate: `AC:295`.

### Affected architecture and database entities

- Architecture: `ARC-DOMAIN-RULE-005` (`SYS:130`), domain modules (`SYS:103-113`), async domain events (`SYS:145`), `SEC-AUDIT-004` status histories (`SEC:240`), order/return/shipment APIs (`API:202-243`), vendor status config (`API:288`).
- Database: `DB-008` (`ERD:31`), product/vendor status notes (`ERD:323`), order/return status notes (`ERD:527`), unresolved impact (`ERD:908`), `VENDOR_STATUS_EVENT` (`ERD:196-204`), `PRODUCT.status` (`ERD:238-249`), `ORDER_STATUS_EVENT` (`ERD:448-456`), `FULFILMENT_UNIT` (`ERD:457-472`), `SHIPMENT_EVENT` (`ERD:488-495`), `RETURN_REQUEST`/`RETURN_INSPECTION` (`ERD:496-520`), constraints `DB-CON-004`/`005` (`ERD:829-830`), `DB-CON-007`–`010` (`ERD:832-835`), transactions `DB-TX-003`–`008` (`ERD:853-858`).

### Specific information stakeholders must provide

- Exact states and transitions for orders, payments, refunds, returns, shipments, vendors and products.
- Allowed actors and conditions for each transition.
- Which mandatory product status values may be displayed while transition rules remain unresolved.
- Order split/grouping rules, oversell rules and fulfilment rules.
- Return, refund, shipment and reservation status names and transitions.
- Review eligibility and duplicate-review state behavior.
- Required status event fields and history presentation rules.

### Dependencies

- `DEC-004` for payment/refund/return state effects (`SRS:607`).
- `DEC-006` for finance effects (`SRS:609`).
- `DEC-022` for duplicate-flag review (`SRS:625`; `AC:56`).
- Acceptance gate (`AC:295`).

### Implementation blocked

- Status taxonomy and `StatusBadge` behavior.
- Workflow actions and transition controls.
- Status history views.
- DB constraints dependent on transitions.
- E2E workflow tests.
- Development is explicitly blocked by `SRS:624`.

### Unanswered questions

- Exact states/transitions for all seven named domains.
- Product transition permissions and conditions (`BR:30`).
- Illustrative transitions marked “policy/rule to confirm” (`BR:50`).
- Exact status names for fulfilment units, reservations, shipments and returns (`ERD:527`).
- Split, oversell, fulfilment and review eligibility rules (`AC:66`, `AC:76`, `AC:249`; `BR:230`).

### Exact source references

`REPORT:206-251`, `REPORT:352`; `SRS:107`, `SRS:176`, `SRS:213-216`, `SRS:240`, `SRS:277`, `SRS:524`, `SRS:607`, `SRS:609`, `SRS:624`, `SRS:625`, `SRS:631`, `SRS:635-642`; `BR:30`, `BR:36-50`, `BR:143`, `BR:153`, `BR:155`, `BR:230`; `AC:56`, `AC:66`, `AC:76`, `AC:154`, `AC:208`, `AC:213`, `AC:249`, `AC:295`; `SYS:103-113`, `SYS:130`, `SYS:145`; `API:202-243`, `API:288`; `SEC:240`; `ERD:31`, `ERD:196-204`, `ERD:238-249`, `ERD:323`, `ERD:448-520`, `ERD:527`, `ERD:829-835`, `ERD:853-858`, `ERD:908`.

---

## 3. DEC-022 — Duplicate, content, tax, commission and reconciliation rules

| Field             | Finding                                                                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status            | Unresolved; decision required before development                                                                                                            |
| Decision owner    | Owner not specified                                                                                                                                         |
| Original question | “Duplicate-listing rules, content guidelines, tax calculation source of truth, commission calculation examples, reconciliation matching rules.” (`SRS:625`) |
| Report reference  | `REPORT:253-286`, `REPORT:353`                                                                                                                              |

### Confirmed facts

- DEC-022 remains unresolved: no G1–G8 gate resolves DEC-022 (`SRS:631`, `SRS:635-642`; `REPORT:255`). This statement concerns only the DEC-022 section and does not decide the separate DEC-021 item.
- `INT-TAX` states the tax calculation source of truth must be decided (`SYS:193`).
- Duplicate detection, content rules and finance capabilities are mandatory but rule-dependent (`SEC:209`; `ERD:817`).
- No authoritative default duplicate rules, content guidelines, tax source, commission examples or reconciliation tolerances are provided.

### Why the decision is required

The decision is explicitly required before development (`SRS:625`). Without it, moderation, tax calculation, commission examples and reconciliation cannot be accepted deterministically.

### Affected requirement IDs

- Catalogue/pricing/payments: `FR-CAT-007` (`SRS:108`), `BR-CAT-007` (`BR:31`), `FR-PRICE-006` (`SRS:164`), `FR-PAY-005` (`SRS:188`), `FR-PAY-007` (`SRS:190`).
- Business rules: `BR-PRICE-006` (`BR:97`), `BR-FIN-007` (`BR:192`).
- Acceptance: `AC-003-04` (`AC:56`), `AC-008-01` (`AC:113`), tax source/value note (`AC:204`).
- Acceptance gate: `AC:295`.

### Affected architecture and database entities

- Architecture: tax integration `INT-TAX` (`SYS:193`), ERP reconciliation sequencing (`SYS:196`), catalogue/pricing/finance/integration domains (`SYS:104-120`), fraud/content control `SEC-FRAUD-002` (`SEC:209`), finance audit `SEC-AUDIT-001` (`SEC:237`), tax config endpoint (`API:290`).
- Database: unresolved fields/evidence (`ERD:909`), values not assumed (`ERD:817`), `PRODUCT` (`ERD:238-249`), `PRICE_CALCULATION_AUDIT` (`ERD:591-602`), `LEDGER_ENTRY` (`ERD:641-652`), `WEBHOOK_EVENT` (`ERD:621-630`), `IDEMPOTENCY_RECORD` (`ERD:771-778`), `DB-CON-014` (`ERD:839`), `DB-IDX-006` (`ERD:871`).

### Specific information stakeholders must provide

- Duplicate-listing detection rules and thresholds.
- Content guidelines and flag criteria.
- Tax calculation source of truth and actual tax rules.
- Commission calculation examples and bases.
- Reconciliation matching keys, rules, tolerances and evidence requirements.
- Which review states are needed, subject to DEC-021.

### Dependencies

- `DEC-001` jurisdiction/tax context (`SRS:604`; `BR:97`).
- `DEC-006` commission values (`SRS:609`; `ERD:817`).
- `DEC-021` duplicate-review state (`SRS:624`; `AC:56`).
- `DEC-004` provider reconciliation (`SRS:607`; `API:65`).
- Acceptance gate (`AC:295`).

### Implementation blocked

- Moderation rules and duplicate flags.
- Tax and commission configuration behavior.
- Reconciliation UI and exception handling.
- Audit evidence tied to tax/commission/reconciliation.
- Development is explicitly blocked by `SRS:625`.

### Unanswered questions

- Duplicate rules/thresholds and content guidelines.
- Tax source of truth and actual tax rules.
- Commission examples/bases.
- Reconciliation keys, rules, tolerances and evidence.

### Exact source references

`REPORT:253-286`, `REPORT:353`; `SRS:108`, `SRS:164`, `SRS:188`, `SRS:190`, `SRS:604`, `SRS:607`, `SRS:609`, `SRS:624`, `SRS:625`, `SRS:631`, `SRS:635-642`; `BR:31`, `BR:97`, `BR:192`; `AC:56`, `AC:113`, `AC:204`, `AC:295`; `SYS:104-120`, `SYS:193`, `SYS:196`; `API:65`, `API:290`; `SEC:209`, `SEC:237`; `ERD:238-249`, `ERD:591-602`, `ERD:621-652`, `ERD:771-778`, `ERD:817`, `ERD:839`, `ERD:871`, `ERD:909`.

---

## 4. DEC-006 — Commission and settlement policies

| Field             | Finding                                                                                 |
| ----------------- | --------------------------------------------------------------------------------------- |
| Status            | Unresolved                                                                              |
| Decision owner    | Owner not specified                                                                     |
| Original question | “Commission rules, settlement frequency, reserve/holdback, dispute policy.” (`SRS:609`) |
| Original impact   | “Finance rules, ledger, payouts, dispute handling.” (`SRS:609`)                         |
| Report reference  | `REPORT:61-111`, `REPORT:354`                                                           |

### Confirmed facts

- No G1–G8 gate resolves DEC-006 (`SRS:631`, `SRS:635-642`; `REPORT:68`).
- No authoritative default decision exists.
- Commission, payout, credit-note and reconciliation values are explicitly not assumed (`ERD:817`).
- Ledger entries are immutable, and client-side authoritative financial calculations are prohibited (`ERD:836-837`; `SYS:89`).
- Finance-sensitive actions require explicit permissions and audit (`SEC:200`; `API:307`; `SEC:237`).

### Why the decision is required

Commission, settlement, reserve/holdback and dispute rules determine financial calculations, ledger behavior, payouts and dispute handling. Inventing values risks incorrect money movement and non-auditable changes.

### Affected requirement IDs

- Admin/vendor/pricing/payment/order/return: `FR-ADM-004` (`SRS:254`), `FR-VEN-008` (`SRS:124`), `FR-PRICE-006` (`SRS:164`), `FR-PAY-005`/`006`/`007` (`SRS:188-190`), `FR-ORD-006` (`SRS:217`), `FR-RET-001` (`SRS:238`), `FR-RET-007` (`SRS:244`).
- Business rules: `BR-VEN-008` (`BR:65`), `BR-ORD-006` (`BR:156`), `BR-FIN-006`/`BR-FIN-007` (`BR:191-192`), `BR-RET-001`/`BR-RET-007` (`BR:202`, `BR:208`).
- Acceptance: `AC-007-01` (`AC:100`), `AC-008-01`/`AC-008-02` (`AC:113-114`), `AC-ADMIN-002` (`AC:264`), `LAUNCH-007` (`SRS:588`).
- Acceptance gate: `AC:295`.

### Affected architecture and database entities

- Architecture: `ARC-DOMAIN-FINANCE` (`SYS:112`), `ARC-DOMAIN-RETURNS` (`SYS:113`), `ARC-DOMAIN-ADMIN` (`SYS:118`), `ARC-ASYNC-006` (`SYS:145`), `ARC-PRES-RULE-001` (`SYS:89`), integrations `INT-PAY`/`INT-TAX`/`INT-ERP` (`SYS:189`, `SYS:193`, `SYS:196`).
- Security/API: `SEC-PAY-004` (`SEC:200`), `SEC-AUDIT-001` (`SEC:237`), commission config endpoint (`API:289`), `API-PERM-007` (`API:307`).
- Database: `DB-FIN` (`ERD:51`), unresolved impact (`ERD:902`), `REFUND` (`ERD:631-640`), `LEDGER_ENTRY` (`ERD:641-652`), `CREDIT_NOTE` (`ERD:662-670`), `COMMISSION_CALCULATION` (`ERD:671-680`), `SETTLEMENT` (`ERD:681-691`), `PAYOUT` (`ERD:692-700`), `DISPUTE` (`ERD:719-726`), constraints `DB-CON-011`/`012` (`ERD:836-837`), transactions `DB-TX-004`/`005` (`ERD:854-855`), retention `DB-RET-002` (`ERD:884`), index `DB-IDX-007` (`ERD:872`).

### Specific information stakeholders must provide

- Commission rules, bases, rates, precedence and examples.
- Settlement frequency and cycle rules.
- Reserve/holdback rules.
- Dispute policy.
- Return liability and commission reversal policy.
- Payout, credit-note and reconciliation values.

### Dependencies

- `DEC-004` payment provider and settlement capability (`SRS:607`).
- `DEC-022` commission examples and reconciliation matching (`SRS:625`; `ERD:817`).
- `DEC-001` jurisdiction/tax context (`SRS:604`; `SYS:193`).
- Acceptance gate (`AC:295`).

### Implementation blocked

- Finance workspace beyond a non-authoritative configuration shell.
- Commission configuration behavior.
- Settlement and payout views.
- Dispute handling.
- Return liability and commission reversal behavior.
- Ledger-backed acceptance.

### Unanswered questions

- Commission rules/rates/precedence.
- Settlement frequency.
- Reserve/holdback values.
- Dispute policy.
- Credit-note, payout and reconciliation values.

### Exact source references

`REPORT:61-111`, `REPORT:354`; `SRS:124`, `SRS:164`, `SRS:188-190`, `SRS:217`, `SRS:238`, `SRS:244`, `SRS:254`, `SRS:588`, `SRS:604`, `SRS:607`, `SRS:609`, `SRS:625`, `SRS:631`, `SRS:635-642`; `BR:65`, `BR:156`, `BR:191-192`, `BR:202`, `BR:208`; `AC:100`, `AC:113-114`, `AC:264`, `AC:295`; `SYS:89`, `SYS:112-118`, `SYS:145`, `SYS:189`, `SYS:193`, `SYS:196`; `API:289`, `API:307`; `SEC:200`, `SEC:237`; `ERD:51`, `ERD:631-726`, `ERD:817`, `ERD:836-837`, `ERD:854-855`, `ERD:872`, `ERD:884`, `ERD:902`.

---

## 5. Role-to-route and permission enforcement matrix

| Field             | Finding                                                                                                                                                                                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status            | Unresolved gap; not a numbered DEC record                                                                                                                                                                                                                         |
| Decision owner    | Owner not specified                                                                                                                                                                                                                                               |
| Original question | No explicit decision question exists in the authoritative documents. The need is created by `DEL-ROLES-001`: “User roles, permissions matrix, and process flows” (`SRS:693`), plus fine-grained admin permissions (`SRS:252`) and server-side RBAC (`SEC:78-79`). |
| Report reference  | `REPORT:298`, `REPORT:323`, `REPORT:355`                                                                                                                                                                                                                          |

### Confirmed facts

- Backend authorization is mandatory; frontend-only authorization is prohibited (`AGENTS.md:49-52`; `AC:125-126`; `SEC:78`).
- Admin/sub-admin permissions must be fine-grained and server-enforced (`FR-ADM-002`, `SRS:252`; `API-PERM-005`/`006`, `API:305-306`).
- Finance-sensitive actions require specific permissions and audit (`SEC-AUTHZ-007`, `SEC:84`; `API-PERM-007`, `API:307`).
- Sensitive admin/finance actions require step-up authentication under approved G1/G2 policy (`SYS:90`; `API:308`).
- The design docs contain display-level behavior only and no Admin role-to-route matrix (`REPORT:298`).

### Why the decision is required

Route guards, nav visibility, sensitive-action controls and permission-denied behavior cannot be implemented from role summaries alone. Backend enforcement must define the authoritative matrix.

### Affected requirement IDs

- Roles/admin: `SRS-ROLE-005` (`SRS:68`), `FR-ADM-002` (`SRS:252`), `FR-ADM-003` (`SRS:253`), `FR-ADM-007` (`SRS:257`), `DEL-ROLES-001` (`SRS:693`).
- Stories: `US-ADMIN-002` (`US:94`), `US-ADMIN-008` (`US:193`).
- Acceptance: `AC-009-01` (`AC:125`), `AC-009-02` (`AC:126`), `AC-009-05` (`AC:129`), `AC-SEC-001` (`AC:265`), `AC-SEC-002` (`AC:266`), `AC-AUTH-007` (`AC:286`).

### Affected architecture and database entities

- Architecture/security: `ARC-PRES-003` (`SYS:81`), `ARC-PRES-RULE-002` (`SYS:90`), `SEC-AUTHZ-001`–`008` (`SEC:78-85`), role summary (`SEC:89-100`), `API-PERM-001`–`008` (`API:301-308`), admin endpoint permission column (`API:282-293`).
- Database: `ROLE`, `PERMISSION`, `USER_ROLE`, `ROLE_PERMISSION` (`ERD:105-128`), unresolved role/permission scoping (`ERD:903`), audit constraint `DB-CON-016` (`ERD:841`).

### Specific information stakeholders must provide

- Role-to-Admin-route mapping.
- Role-to-API-endpoint mapping.
- Fine-grained permission codes per route and action.
- Sensitive-action permission rules.
- Step-up/re-auth requirements consistent with G1/G2.
- Permission-denied presentation and fallback behavior.
- Whether “Operations” is retained or replaced, pending DEC-011.

### Dependencies

- DEC-011 remainder for workspace decomposition and role scoping (`SRS:614`; `ERD:903`).
- G1 MFA policy and G2 session model as inputs, not open decisions (`SRS:635-636`).
- DEC-006 for finance-sensitive permission semantics (`SEC:84`; `API:289`).
- API/data contracts for endpoint-level enforcement (`API:301-308`).

### Implementation blocked

- Route guards and deep-link authorization.
- Sidebar/nav visibility rules.
- Sensitive-action controls.
- Permission-denied state behavior.
- Real backend authorization implementation.
- UI implementation authorization.

### Unanswered questions

- Which roles can access which Admin routes and endpoints.
- Which permission codes apply to each action.
- How step-up and sensitive-action rules are represented in the UI.
- How the unresolved Operations label maps to authoritative roles.

### Exact source references

`REPORT:298`, `REPORT:303`, `REPORT:323`, `REPORT:355`; `AGENTS.md:49-52`, `AGENTS.md:81`; `SRS:68`, `SRS:252-257`, `SRS:614`, `SRS:635-636`, `SRS:693`; `US:94`, `US:193`; `AC:125-129`, `AC:265-266`, `AC:286`, `AC:295`; `SYS:81`, `SYS:90`; `API:282-293`, `API:301-308`; `SEC:78-85`, `SEC:89-100`; `ERD:105-128`, `ERD:841`, `ERD:903`.

---

## 6. DEC-020 — Remaining numeric NFR and UX targets

| Field             | Finding                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| Status            | Partly resolved by G4 only; unresolved remainder                                                                   |
| Decision owner    | Owner not specified                                                                                                |
| Original question | “Numeric performance, availability, RPO/RTO, retention, and breakpoint targets. Not specified in PDF.” (`SRS:623`) |
| Report reference  | `REPORT:160-205`, `REPORT:356`                                                                                     |

### Confirmed facts

- G4 resolves auth security/retention values within DEC-020, including authentication rate limits; all other NFR targets remain unresolved (`SRS:638`).
- The SRS states numeric NFR values are not supplied (`SRS:369`).
- G4 auth values, including authentication rate limits, are canonical and preserved by this pack without modification (`SRS:638`; `SEC:316`; `ERD:920`; `AC:283`).
- Responsive breakpoints are explicitly decision-dependent (`SRS:678`; `AC:144`).
- Non-auth retention remains pending (`SEC:242`; `ERD:907`).

### Why the decision is required

Without numeric targets, performance tests, availability claims, SLO alerts, retention jobs, pagination policy and responsive behavior cannot have acceptance thresholds.

### Affected requirement IDs

- NFR/ops/UX: `NFR-PERF-001` (`SRS:373`), `NFR-AVAIL-001` (`SRS:377`), `NFR-COMP-001` (`SRS:381`), `NFR-REC-001` (`SRS:384`), `FR-OPS-006` (`SRS:347`), `UX-WIRE-001` (`SRS:678`).
- Acceptance/QA: `AC-ACC-001-04` (`AC:144`), `AC-QA-005` (`AC:158`), `AC-ADMIN-002` (`AC:264`), `AC-PRIV-001` (`AC:269`), `AC-MOB-001` (`AC:274`), approved G4 subset `AC-AUTH-004` (`AC:283`), `QA-007` (`SRS:530`), `LAUNCH-010` (`SRS:591`).
- Acceptance gate: `AC:295`.

### Affected architecture and database entities

- Architecture/API/security: `ARC-DATA-007` (`SYS:179`), `API-003` (`API:25`), `API-ENV-005` (`API:145`), `API-IDEMP-006` (`API:323`), `SEC-PRIV-004` (`SEC:161`), `SEC-FRAUD-005` (`SEC:212`), DoS threat (`SEC:224`), non-auth audit retention (`SEC:242`), unresolved security decision (`SEC:304`), G4 addendum (`SEC:316`).
- Performance: targets and exit rules at `PERFORMANCE-STRATEGY.md:75-87`, `:255`, `:283`.
- Database: `DB-RET-002`/`003`/`007` (`ERD:884-891`), unresolved impact (`ERD:907`), `CART.expiresAt` (`ERD:368`), `INVENTORY_RESERVATION.expiresAt`/`releasedAt` (`ERD:400-401`), `IDEMPOTENCY_RECORD` (`ERD:771-778`), G4 addendum (`ERD:920`).

### Specific information stakeholders must provide

- Numeric performance targets and percentiles.
- Availability/SLO targets.
- RPO/RTO and backup/restore targets.
- Non-auth retention periods.
- Responsive breakpoints and supported device targets.
- Page size, max request size and remaining non-authentication rate-limit values; authentication rate limits already approved under G4 are out of scope and are not reopened (`REPORT:163`; `SRS:638`).
- Idempotency-record retention.
- Cart and inventory-reservation expiry periods.
- Queue backlog and staleness limits.

### Dependencies

- `DEC-008` capacity inputs (`SRS:611`).
- `DEC-009` hosting/SLO model (`SRS:612`).
- `DEC-023` search quality targets (`SRS:626`).
- G4 auth values, including authentication rate limits, are already resolved and must not be reopened (`SRS:638`).
- Acceptance gate (`AC:295`).

### Implementation blocked

- Responsive implementation thresholds.
- Load/performance test verdicts.
- SLO alerts and remaining non-authentication rate limits.
- Backup/RPO/RTO proof.
- Retention jobs.
- Pagination policy.
- Final UX breakpoint specification.

### Unanswered questions

- All numeric targets listed above except the approved G4 subset, which includes authentication rate limits.
- Exact non-auth retention durations.
- Exact responsive breakpoints and device targets.

### Exact source references

`REPORT:160-205`, `REPORT:356`; `SRS:347`, `SRS:369`, `SRS:373`, `SRS:377`, `SRS:381`, `SRS:384`, `SRS:530`, `SRS:591`, `SRS:611-612`, `SRS:623`, `SRS:626`, `SRS:631`, `SRS:635-642`, `SRS:638`, `SRS:678`; `AC:144`, `AC:158`, `AC:264`, `AC:269`, `AC:274`, `AC:283`, `AC:295`; `SYS:179`; `API:25`, `API:145`, `API:323`; `SEC:161`, `SEC:212`, `SEC:224`, `SEC:242`, `SEC:304`, `SEC:316`; `PERFORMANCE-STRATEGY.md:75-87`, `PERFORMANCE-STRATEGY.md:255`, `PERFORMANCE-STRATEGY.md:283`; `ERD:368`, `ERD:400-401`, `ERD:771-778`, `ERD:884-891`, `ERD:907`, `ERD:920`.

---

## 7. Admin API/data contracts

| Field             | Finding                                                                                                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status            | Unresolved gap; not a numbered DEC record                                                                                                                                                 |
| Decision owner    | Owner not specified                                                                                                                                                                       |
| Original question | No explicit decision question exists in the authoritative documents. The need is created by `API-ADMIN` endpoints (`API:280-293`), `FR-ADM-003` (`SRS:253`) and `DEL-API-001` (`AC:187`). |
| Report reference  | `REPORT:302`, `REPORT:325-326`, `REPORT:357`                                                                                                                                              |

### Confirmed facts

- Admin API endpoints are documented at `API:280-293`.
- API list/envelope and error standards exist at `API:71-113`.
- Admin permission standards exist at `API:301-308`.
- Commission config values are pending DEC-006 (`API:289`).
- Tax config source is pending DEC-022 (`API:290`).
- Shipping config model is pending DEC-005 (`API:291`).
- Shipping/returns portal access is pending DEC-011 (`API:61`).
- The design docs do not contain a route-to-endpoint/schema mapping (`REPORT:302`, `REPORT:325-326`).

### Why the decision is required

UI tables, filters, exports, dashboard metrics and audit views need approved endpoint and schema contracts. The API document defines general contracts but not Admin UI route mapping.

### Affected requirement IDs

- Admin/reporting: `FR-ADM-001`–`FR-ADM-007` (`SRS:251-257`), `FR-ADM-003` (`SRS:253`), `FR-BI-001`–`FR-BI-007` (`AC:216`).
- Stories: `US-ADMIN-001`–`US-ADMIN-007` (`US:93-99`).
- Acceptance: `DEL-API-001` (`AC:187`), `AC-ADMIN-001` (`AC:263`), `AC-BI-001` (`AC:260`), `AC-MOB-003` (`AC:276`).

### Affected architecture and database entities

- Architecture/API: `ARC-PRES-003` (`SYS:81`), `ARC-PRES-RULE-001` (`SYS:89`), `ARC-PRES-RULE-003` (`SYS:91`), API groups (`API:55-65`), error/envelope standards (`API:71-113`), admin endpoints (`API:280-293`), permissions (`API:301-308`).
- Database: no new DB entity is created by the mapping decision; contract-backed fields depend on existing entities such as `ROLE`/`PERMISSION` (`ERD:105-128`) and audit tables (`ERD:841`). Entity values remain subject to DEC-006/011/020/021/022.

### Specific information stakeholders must provide

- Admin UI route-to-endpoint mapping.
- Request/response schema per screen.
- Filter, pagination and export contracts.
- Error envelope to UI-state mapping.
- Idempotency requirements for any future mutating actions.
- Field masking requirements for sensitive data.
- Approval of which screens remain preview-only until dependent DEC items resolve.

### Dependencies

- DEC-006 for commission config (`API:289`).
- DEC-022 for tax config (`API:290`).
- DEC-005 for shipping config (`API:291`).
- DEC-011 for portal access (`API:61`).
- DEC-004/DEC-005 for webhook providers (`API:65`).
- DEC-017 for support chat (`API:63`).
- Role/permission matrix (`API:301-308`).

### Implementation blocked

- Data display contracts.
- Tables, filters and pagination.
- Exports and export status.
- Audit view integration.
- Real data shapes in components.
- Final route-to-endpoint mapping.

### Unanswered questions

- Which route uses which endpoint.
- Exact schemas, pagination rules, filter and export contracts.
- Error mapping and masking behavior.
- How recent activity is sourced.

### Exact source references

`REPORT:302`, `REPORT:325-326`, `REPORT:336`, `REPORT:357`; `SRS:251-257`; `US:93-99`; `AC:187`, `AC:216`, `AC:260`, `AC:263`, `AC:276`; `SYS:81`, `SYS:89`, `SYS:91`; `API:55-65`, `API:61`, `API:63`, `API:65`, `API:71-113`, `API:280-293`, `API:289-291`, `API:301-308`; `ERD:105-128`, `ERD:841`.

---

## 8. Audit integration

| Field             | Finding                                                                                                                                                                                 |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status            | Unresolved integration gap; not a numbered DEC record                                                                                                                                   |
| Decision owner    | Owner not specified                                                                                                                                                                     |
| Original question | No explicit decision question exists in the authoritative documents. The need is created by `AC-009-03` (`AC:127`), `FR-ADM-007` (`SRS:257`) and `SEC-AUDIT-001`–`006` (`SEC:237-242`). |
| Report reference  | `REPORT:305`, `REPORT:326`, `REPORT:358`                                                                                                                                                |

### Confirmed facts

- Privileged actions and sensitive changes must be audited (`SEC-AUDIT-001`, `SEC:237`; `BR-SEC-002`, `BR:275`).
- Audit records must include actor, action, target/object, time, outcome and correlation ID (`SEC-AUDIT-002`, `SEC:238`; `AC:127`).
- Audit records are append-only (`SEC-AUDIT-003`, `SEC:239`; `DB-CON-016`, `ERD:841`) and must not be soft-deleted (`DB-CON-017`, `ERD:842`).
- Central collection and alerting are required (`SEC-AUDIT-005`, `SEC:241`).
- G4 auth retention values are approved and preserved: audit events `1 year`, login history `90 days`, revoked session metadata `90 days` (`SRS:638`; `SEC:242`; `ERD:920`).
- Non-auth retention remains pending (`SEC:242`; `ERD:907`).
- The design's audit field intent aligns, but event source, masking and retention integration remain a gap (`REPORT:305`, `REPORT:326`).

### Why the decision is required

The Admin dashboard and audit views need a defined event source, presentation contract and masking rules before they can display real audit-backed activity.

### Affected requirement IDs

- Admin/audit: `FR-ADM-007` (`SRS:257`), `AC-009-03` (`AC:127`), `AC-SEC-003` (`AC:267`), `AC-ADMIN-002` (`AC:264`), `AC-OPS-002` (`AC:272`).
- Stories/business: `US-ADMIN-007` (`US:99`), `BR-ADM-007` (`BR:273`), `BR-SEC-002` (`BR:275`).
- Traceability: `AC:131`.

### Affected architecture and database entities

- Architecture/security/API: `ARC-PRES-003` (`SYS:81`), `SEC-AUDIT-001`–`006` (`SEC:237-242`), `SEC-AUTHZ-008` (`SEC:85`), `GET /api/v1/admin/audit-logs` (`API:293`).
- Database: `DB-CON-016` append-only audit (`ERD:841`), `DB-CON-017` no soft deletion (`ERD:842`), `DB-RET-002`/`003`/`007` (`ERD:884-891`), unresolved non-auth retention (`ERD:907`), G4 addendum (`ERD:920`).

### Specific information stakeholders must provide

- Event source for dashboard “Recent activity”.
- Which privileged actions populate admin audit views.
- Exact fields to display and fields to hide.
- Masking rules for sensitive values.
- Correlation/request-ID display rules.
- Non-auth retention rules, subject to DEC-020.
- How audit alerting surfaces in the Admin Portal.

### Dependencies

- DEC-020 for non-auth retention (`SEC:242`; `ERD:907`).
- DEC-006 and DEC-022 for finance/commission/reconciliation evidence (`SEC:237`).
- DEC-021 for status-change event histories (`SEC:240`).
- G4 auth retention values are approved and must not be reopened (`SRS:638`).
- API/data contracts for audit endpoint and schemas (`API:293`).

### Implementation blocked

- Dashboard recent activity preview.
- Audit log search/detail views.
- Sensitive-field masking in audit UI.
- Integration with `GET /api/v1/admin/audit-logs` (`API:293`).
- Audit-linked acceptance.

### Unanswered questions

- Event source, masking rules, non-auth retention and correlation display.
- Which events appear in “Recent activity”.
- How alerting is presented in the Admin Portal.

### Exact source references

`REPORT:305`, `REPORT:326`, `REPORT:358`; `SRS:257`, `SRS:638`; `BR:273`, `BR:275`; `US:99`; `AC:127`, `AC:131`, `AC:264`, `AC:267`, `AC:272`, `AC:295`; `SYS:81`; `API:293`; `SEC:85`, `SEC:237-242`, `SEC:304`, `SEC:316`; `ERD:841-842`, `ERD:884-891`, `ERD:907`, `ERD:920`.

---

## 9. UX and high-fidelity design sign-off

| Field             | Finding                                                                                                                                                                                                                                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status            | Unresolved sign-off gap; not a numbered DEC record                                                                                                                                                                                                                                                                |
| Decision owner    | Owner not specified                                                                                                                                                                                                                                                                                               |
| Original question | No explicit decision question exists in the authoritative documents. The need is created by `UX-REVIEW-001` (“Usability review and sign-off before implementation of major flows”) (`SRS:682`) and `UX-PRES-001-05` (“Approved designs are linked to acceptance criteria and implementation tickets”) (`AC:173`). |
| Report reference  | `REPORT:306`, `REPORT:329`, `REPORT:342`, `REPORT:359`                                                                                                                                                                                                                                                            |

### Confirmed facts

- UX deliverables are mandatory from discovery through review (`SRS:676-682`).
- High-fidelity screens are required for the Admin console (`UX-HIFI-001`, `SRS:680`).
- Wireframes must cover the Admin console and any in-scope operational workspace (`UX-PRES-001-01`, `AC:169`).
- Design system, reusable components, states and responsive behavior are required (`UX-DS-001`, `SRS:679`; `UX-PRES-001-02`, `AC:170`).
- Approved designs must be linked to acceptance criteria and tickets (`UX-PRES-001-05`, `AC:173`).
- Usability review and sign-off are required before implementation of major flows (`UX-REVIEW-001`, `SRS:682`).
- No sign-off artifact was found (`REPORT:306`, `REPORT:329`).
- Design-document wording such as “approved” must not be treated as recorded stakeholder approval (`REPORT:342`).
- The audit report identifies a shared-component/design-system scope conflict that must not be silently resolved (`REPORT:330`, `REPORT:345`).

### Why the decision is required

Implementation of major Admin flows must not start before UX review and sign-off. Route labels, high-fidelity screens and scope boundaries require stakeholder confirmation.

### Affected requirement IDs

- UX: `UX-IA-001`, `UX-WIRE-001`, `UX-DS-001`, `UX-HIFI-001`, `UX-STATE-001`, `UX-REVIEW-001` (`SRS:677-682`).
- Acceptance/delivery: `UX-PRES-001-01`–`UX-PRES-001-05` (`AC:169-173`), `DEL-DESIGN-001` (`AC:184`), `DEL-UX-001` (`AC:186`), `DEL-UAT-001` (`AC:191`).
- Portal/content: `SRS-PORTAL-001`–`SRS-PORTAL-003` (`SRS:680`), `LAUNCH-013` (`SRS:594`).

### Affected architecture and database entities

- Architecture: `ARC-PRES-005` design system (`SYS:83`), `ARC-PRES-003` separate Admin Portal (`SYS:81`), `ARC-PRES-RULE-001` authoritative calculation boundary (`SYS:89`).
- Database: no DB entity is created by design sign-off. Relevant status-display constraints remain dependent on DEC-021 (`PRODUCT.status` at `ERD:238-249`; `DB-008` at `ERD:31`).

### Specific information stakeholders must provide

- A recorded UX review and sign-off artifact for the Admin Portal IA and major flows.
- Approved high-fidelity Admin console screen set.
- Approved route labels/slugs and resolution of the duplicate `/configuration/system` entry.
- Confirmation of which design wording may be described as approved.
- Decision on shared component/design-system scope conflict without silently changing architecture.
- Approved responsive behavior after DEC-020 targets are known.
- Approved status display subset after DEC-021 guidance.
- Linkage of designs to acceptance criteria and implementation tickets.

### Dependencies

- DEC-011 for workspace form (`AC:169`).
- DEC-020 for responsive breakpoints (`SRS:678`; `AC:274`).
- DEC-021 for displayable status labels (`SRS:624`; `BR:30`).
- DEC-006 and DEC-022 for deferred configuration values (`SRS:609`, `SRS:625`).
- Exact URL slugs and duplicate route correction (`REPORT:360`).
- Shared component/design-system scope conflict (`SYS:83`; `SRS:679`; `REPORT:330`, `REPORT:345`).

### Implementation blocked

- UI implementation authorization for major flows.
- High-fidelity screen implementation.
- Design-to-criteria/ticket linkage.
- `DEL-DESIGN-001` and `DEL-UX-001` acceptance.
- Final route/breadcrumb labels.

### Unanswered questions

- Who grants UX sign-off.
- Which screens are in the approved high-fidelity set.
- How “approved” wording is recorded.
- Whether shared component package scope is in or out.
- Which status labels may be displayed before DEC-021 is fully resolved.

### Exact source references

`REPORT:306`, `REPORT:315`, `REPORT:329`, `REPORT:330`, `REPORT:342`, `REPORT:345`, `REPORT:359-360`, `REPORT:367`; `SRS:594`, `SRS:676-682`; `AC:169-173`, `AC:184`, `AC:186`, `AC:191`, `AC:274`; `SYS:81`, `SYS:83`, `SYS:89`; `ERD:31`, `ERD:238-249`.

---

## Summary: required stakeholder inputs

| Order | Item                                                          | Classification                         | Owner               | Status in this pack                                |
| ----- | ------------------------------------------------------------- | -------------------------------------- | ------------------- | -------------------------------------------------- |
| 1     | DEC-011 portal/workspace decomposition                        | Numbered unresolved decision           | Owner not specified | Unresolved remainder; G7 facts preserved           |
| 2     | DEC-021 state machines and transitions                        | Numbered unresolved decision           | Owner not specified | Unresolved; required before development            |
| 3     | DEC-022 duplicate/content/tax/commission/reconciliation rules | Numbered unresolved decision           | Owner not specified | Unresolved; required before development            |
| 4     | DEC-006 commission and settlement policies                    | Numbered unresolved decision           | Owner not specified | Unresolved                                         |
| 5     | Role-to-route and permission enforcement matrix               | Unnumbered technical or governance gap | Owner not specified | Unresolved                                         |
| 6     | DEC-020 remaining numeric NFR and UX targets                  | Numbered unresolved decision           | Owner not specified | Unresolved remainder; G4 subset resolved/preserved |
| 7     | Admin API/data contracts                                      | Unnumbered technical or governance gap | Owner not specified | Unresolved                                         |
| 8     | Audit integration                                             | Unnumbered technical or governance gap | Owner not specified | Unresolved                                         |
| 9     | UX and high-fidelity design sign-off                          | Required approval/deliverable          | Owner not specified | Sign-off not recorded                              |

## Approval sequence

1. Stakeholder decisions are recorded for the numbered unresolved decisions, and required stakeholder inputs are recorded for the unnumbered technical or governance gaps.
2. Technical contracts and design are completed from those recorded inputs, including the role-to-route matrix, Admin API/data contracts, audit integration and high-fidelity design artifacts.
3. UX sign-off is recorded after the relevant technical contracts and design are complete and before implementation begins.
4. Explicit implementation authorization is granted only after stakeholder decisions, technical contracts/design and UX sign-off are recorded.

## Report boundary

This clarification pack does not approve, reject or resolve any item. It only organizes the information stakeholders must provide. UI and backend implementation remain blocked until the relevant decisions are recorded or explicitly deferred through an approved process and implementation authorization is explicitly granted.
