# Admin P0 Stakeholder Approval Pack

## Purpose

This package prepares the five P0 items from `docs/audits/ADMIN-DECISION-RESOLUTION-REPORT.md` for stakeholder confirmation before Admin Portal UI implementation.

It covers:

1. `DEC-011` remaining decisions.
2. `DEC-021` authoritative order and fulfilment state machines.
3. `DEC-022` unresolved decisions.
4. `DEC-006` unresolved decisions.
5. Admin role-to-route and permission matrix.

## Report boundary

- This package does not approve any decision.
- This package does not invent values, routes, permissions, statuses, policies or business rules.
- No approved G1–G8 decision is changed.
- No ADR is created or modified.
- No source code or UI is implemented.
- Every unresolved item below requires explicit human/stakeholder confirmation.
- Where documentation does not support a recommended option, this package states that no recommendation is made.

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
| `PERF`          | `docs/architecture/PERFORMANCE-STRATEGY.md`       |

## P0 confirmation summary

| Priority | Item                                                            | Human/stakeholder confirmation |
| -------- | --------------------------------------------------------------- | ------------------------------ |
| P0       | `DEC-011` remaining portal/workspace decisions                  | Required                       |
| P0       | `DEC-021` authoritative order and fulfilment state machines     | Required                       |
| P0       | `DEC-022` duplicate/content/tax/commission/reconciliation rules | Required                       |
| P0       | `DEC-006` commission/settlement/reserve/dispute rules           | Required                       |
| P0       | Admin role-to-route and permission matrix                       | Required                       |

No decision owner is specified in the canonical decision table (`SRS:602`). Where an owner is not documented, this package records **Owner not specified**.

---

## 1. DEC-011 — Remaining portal/workspace decisions

| Field               | Finding                                     |
| ------------------- | ------------------------------------------- |
| Confirmation status | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED** |
| Decision owner      | Owner not specified                         |
| Canonical record    | `SRS:614`                                   |
| Audit reference     | `REPORT:108-151`, `REPORT:351`              |

### Problem in simple language

The project must decide whether Support, Warehouse/Fulfilment, Delivery/Logistics and Finance staff work inside the Admin Portal as subareas or inside separate portals. A separate Admin Portal is already approved, but that approval does not decide how these operational workspaces are arranged (`SRS:614`, `SRS:641`).

### Existing documented options and approved baseline

| Documented item        | Meaning                                                                                                                                       |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Dedicated portals      | Explicitly named as one side of the unresolved question (`SRS:614`). Not approved.                                                            |
| Admin-console subareas | Explicitly named as the other side of the unresolved question (`SRS:614`). Not approved.                                                      |
| Separate Admin Portal  | Approved by G7 with centralized auth backend and shared PostgreSQL (`SRS:641`). This must be preserved.                                       |
| “Operations”           | Not an authoritative role or workspace label (`SRS:69-72`, `SRS:78`). It must not be introduced or retained without stakeholder confirmation. |

### Current proposed/default decision

- **None for the remaining question.**
- Do not assume dedicated portals.
- Do not assume Admin-console subareas.
- Do not assume “Operations” is an approved label.
- Preserve G7: a separate Admin Portal with centralized auth and shared PostgreSQL (`SRS:641`).

### Technical and business consequences

Technical:

- Navigation, deep links and workspace ownership stay unresolved.
- Role/permission scoping and staff-user relationships cannot be finalized (`ERD:903`).
- API portal access for operational endpoints cannot be finalized (`API:61`).
- UX wireframes for any in-scope support/warehouse/delivery/finance workspace remain blocked (`AC:169`).

Business:

- Operational responsibility boundaries remain unclear.
- Risk exists of duplicated or unintended operational access.
- Support, Finance, Warehouse/Fulfilment and Delivery/Logistics screens cannot be safely placed in the information architecture.

### Affected SRS

- Roles: `SRS-ROLE-006`–`SRS-ROLE-009` (`SRS:69-72`), `SRS-ROLE-015` (`SRS:78`).
- Portals: `SRS-PORTAL-001`–`SRS-PORTAL-003` (`SRS:84-86`), `FR-ADM-002` (`SRS:252`), `FR-ADM-007` (`SRS:257`), traceability (`SRS:651`).
- Deliverables: `DEL-ROLES-001` (`SRS:693`).
- Gates: G1/G2 (`SRS:635-636`), G7 (`SRS:641`), gate limitation (`SRS:631`).

### Affected ADR

- No ADR file exists and none is created by this pack.
- ADR process: `ARC-ADR-001`–`ARC-ADR-004` (`SYS:259-268`).
- Initial ADR candidate: `Portal decomposition` linked to `DEC-011` (`SYS:279`).
- G7 must not be changed without the required ADR review for auth/model boundary changes (`SYS:268`).

### Affected database

- Identity/role tables (`ERD:105-128`).
- `VENDOR_STAFF` (`ERD:174-180`).
- Append-only audit constraint `DB-CON-016` (`ERD:841`).
- Unresolved role/permission scoping (`ERD:903`).
- Shared portal data effect (`ERD:923`).

### Affected API

- Shipping/returns portal access pending `DEC-011` (`API:61`).
- Admin permission model: `API-PERM-005`–`API-PERM-008` (`API:301-308`).
- Admin endpoints: `/api/v1/admin/admins`, `/api/v1/admin/admins/{id}/permissions`, `/api/v1/admin/dashboard`, `/api/v1/admin/audit-logs` (`API:284-293`).

### Affected acceptance criteria

- `UX-PRES-001-01` workspace form depends on `DEC-011` (`AC:169`).
- `AC-009-01`–`AC-009-05` admin authorization and dashboard checks (`AC:125-129`).
- `AC-AUTH-007` authorization/deep-link behavior (`AC:286`).
- Approval gate (`AC:295`).

### Recommendation allowed by documentation

- No recommendation is made for the remaining portal/workspace decision.
- The documentation supports only the approved G7 baseline and the need for stakeholder confirmation.

### Stakeholder confirmation required

Stakeholders must explicitly confirm:

- Whether each of Support, Warehouse/Fulfilment, Delivery/Logistics and Finance uses a dedicated portal or an Admin-console subarea.
- Whether “Operations” is retained, replaced by authoritative role labels, or removed.
- Approved navigation placement for each confirmed workspace.
- Approved API portal-access scope.
- Approved role/permission scoping and staff-user relationship model.

---

## 2. DEC-021 — Authoritative order and fulfilment state machines

| Field               | Finding                                     |
| ------------------- | ------------------------------------------- |
| Confirmation status | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED** |
| Decision owner      | Owner not specified                         |
| Canonical record    | `SRS:624`                                   |
| Audit reference     | `REPORT:201-244`, `REPORT:352`              |

### Problem in simple language

The project needs one authoritative set of states and transition rules for orders and fulfilment, plus the related payment, refund, return, shipment, vendor and product states. Without this, different screens and services can disagree about what a record means and what actions are allowed.

### Existing documented options and documented inputs

| Documented item                    | Meaning                                                                                                        |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Dedicated full state machines      | Not documented. No authoritative option exists.                                                                |
| Illustrative business-rule diagram | A diagram exists at `BR:36-50`, but it marks policy/rule items to confirm. It is not an authoritative machine. |
| Mandatory product status values    | Product status values exist at `BR:30`, but transition permissions and conditions do not.                      |
| Controlled order transitions       | Some controlled transitions exist (`SRS:216`, `BR:155`), but they do not form a complete machine.              |
| Architecture rule                  | `ARC-DOMAIN-RULE-005` requires centralized documented status machines before implementation (`SYS:130`).       |

### Current proposed/default decision

- **None.**
- The illustrative diagram, mandatory product statuses and controlled order transitions are inputs only.
- No full authoritative state machine is documented.
- Development is explicitly blocked until the decision is recorded (`SRS:624`).

### Technical and business consequences

Technical:

- `StatusBadge`, workflow actions and status history cannot be deterministic.
- DB constraints and transactions dependent on transitions cannot be finalized (`ERD:829-835`, `ERD:853-858`).
- E2E workflows become non-deterministic.
- Async domain events and audit status histories cannot be agreed (`SYS:145`, `SEC:240`).

Business:

- Order, payment, return, shipment, vendor and product states may diverge across modules.
- Concurrency, oversell and fulfilment acceptance cannot be finalized.
- Encoding assumptions as delivered behavior conflicts with the architecture rule (`SYS:30`).

### Affected SRS

- Catalogue/order/payment/return requirements: `FR-CAT-006` (`SRS:107`), `FR-CHK-006` (`SRS:176`), `FR-ORD-002`–`FR-ORD-005` (`SRS:213-216`), `FR-PAY-003` (`SRS:186`), `FR-RET-003` (`SRS:240`), `FR-REV-002` (`SRS:277`).
- Decision record: `DEC-021` (`SRS:624`).
- QA: `QA-001` (`SRS:524`).
- Gate limitation: `SRS:631`, `SRS:635-642`.

### Affected ADR

- No ADR file exists and none is created by this pack.
- No ADR candidate is specifically mapped to `DEC-021` in `SYS:272-282`.
- ADR process remains mandatory (`ARC-ADR-001`–`ARC-ADR-004`, `SYS:259-268`).
- If the decision changes module boundaries, data ownership or event topology, ADR review is required (`SYS:268`).

### Affected database

- `DB-008` (`ERD:31`).
- Product/vendor status notes (`ERD:323`).
- Order/return status notes and unresolved impact (`ERD:527-528`, `ERD:908`).
- `VENDOR_STATUS_EVENT` (`ERD:196-204`).
- `PRODUCT.status` (`ERD:238-249`).
- `ORDER_STATUS_EVENT` (`ERD:448-456`).
- `FULFILMENT_UNIT` (`ERD:457-472`).
- `SHIPMENT_EVENT` (`ERD:488-495`).
- `RETURN_REQUEST` / `RETURN_INSPECTION` (`ERD:496-520`).
- Constraints `DB-CON-004`/`005` (`ERD:829-830`), `DB-CON-007`–`010` (`ERD:832-835`).
- Transactions `DB-TX-003`–`008` (`ERD:853-858`).

### Affected API

- Order, return, shipment and vendor status endpoints (`API:202-243`).
- Vendor status configuration endpoint (`API:288`).
- Audit and permission expectations remain in `API:293`, `API:301-308`.

### Affected acceptance criteria

- `AC-003-04` duplicate-review acceptance (`AC:56`).
- `AC-004-02` concurrency/oversell behavior (`AC:66`).
- `AC-005-01` fulfilment behavior (`AC:76`).
- `AC-ORD-001` order workflow acceptance (`AC:249`).
- `AC-QA-001` deterministic state-transition coverage (`AC:154`).
- Approval gate (`AC:295`).

### Recommendation allowed by documentation

- No specific state machine is recommended.
- The documentation supports only the requirement that state machines be centralized and documented before implementation (`SYS:130`).

### Stakeholder confirmation required

Stakeholders must explicitly confirm:

- Authoritative order state machine: states, transitions, actors, conditions and emitted events.
- Authoritative fulfilment state machine: receiving, stock movement, picking, packing, dispatch and returns-inspection states and transitions.
- Related payment, refund, return, shipment, vendor and product states and transitions.
- Which mandatory product status values may be displayed while full transition rules remain unresolved.
- Order split/grouping, oversell and fulfilment rules.
- Status event fields and required status history behavior.

---

## 3. DEC-022 — Duplicate, content, tax, commission and reconciliation rules

| Field               | Finding                                     |
| ------------------- | ------------------------------------------- |
| Confirmation status | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED** |
| Decision owner      | Owner not specified                         |
| Canonical record    | `SRS:625`                                   |
| Audit reference     | `REPORT:248-290`, `REPORT:353`              |

### Problem in simple language

The project needs agreed rules for duplicate listings, content quality, tax calculation, commission examples and reconciliation matching. Without them, moderation, tax display, finance calculations and reconciliation exceptions can be decided differently by different teams.

### Existing documented options and documented inputs

| Documented item                 | Meaning                                                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Duplicate-listing rules         | Named in the unresolved decision (`SRS:625`). No rule is documented.                                                 |
| Content guidelines              | Named in the unresolved decision (`SRS:625`). No guideline is documented.                                            |
| Tax calculation source of truth | Named in the unresolved decision (`SRS:625`); `INT-TAX` requires a decision (`SYS:193`). No source is selected.      |
| Commission calculation examples | Named in the unresolved decision (`SRS:625`). No example is documented.                                              |
| Reconciliation matching rules   | Named in the unresolved decision (`SRS:625`). No matching key, rule or tolerance is documented.                      |
| Mandatory capabilities          | Duplicate detection, content rules and finance capabilities are mandatory but rule-dependent (`SEC:209`, `ERD:817`). |

### Current proposed/default decision

- **None.**
- No authoritative duplicate rule, content guideline, tax source, commission example or reconciliation tolerance is documented.
- Development is explicitly blocked until the decision is recorded (`SRS:625`).

### Technical and business consequences

Technical:

- Moderation and duplicate flags cannot be deterministic.
- Tax calculation and finance audit evidence cannot be finalized (`SYS:193`, `SEC:237`).
- Commission/reconciliation exceptions can leave unmatched ledger entries.
- Admin tax and commission configuration screens cannot bind to authoritative values (`API:289-290`).

Business:

- Tax calculation may be legally or financially wrong.
- Sellers may be treated inconsistently if duplicate/content rules are invented.
- Finance reporting and reconciliation may be unreliable.

### Affected SRS

- Catalogue/pricing/payment requirements: `FR-CAT-007` (`SRS:108`), `FR-PRICE-006` (`SRS:164`), `FR-PAY-005` (`SRS:188`), `FR-PAY-007` (`SRS:190`).
- Related inputs: `DEC-001` (`SRS:604`), `DEC-004` (`SRS:607`), `DEC-006` (`SRS:609`), `DEC-021` (`SRS:624`).
- Decision record: `DEC-022` (`SRS:625`).
- Gate limitation: `SRS:631`, `SRS:635-642`.

### Affected ADR

- No ADR file exists and none is created by this pack.
- No ADR candidate is specifically mapped to `DEC-022` in `SYS:272-282`.
- ADR process remains mandatory (`ARC-ADR-001`–`ARC-ADR-004`, `SYS:259-268`).
- If tax, reconciliation or integration topology changes, ADR review is required (`SYS:268`).

### Affected database

- Unresolved fields/evidence (`ERD:909`).
- Values not assumed (`ERD:817`).
- `PRODUCT` (`ERD:238-249`).
- `PRICE_CALCULATION_AUDIT` (`ERD:591-602`).
- `LEDGER_ENTRY` (`ERD:641-652`).
- `WEBHOOK_EVENT` (`ERD:621-630`).
- `IDEMPOTENCY_RECORD` (`ERD:771-778`).
- `DB-CON-014` (`ERD:839`).
- `DB-IDX-006` (`ERD:871`).

### Affected API

- Provider/webhook reconciliation dependency (`API:65`).
- Commission config endpoint: `PATCH /api/v1/admin/config/commissions` (`API:289`).
- Tax config endpoint: `PATCH /api/v1/admin/config/tax` (`API:290`).
- Finance-sensitive permissions and audit: `API-PERM-007` (`API:307`).

### Affected acceptance criteria

- `AC-003-04` duplicate-review acceptance (`AC:56`).
- `AC-008-01` finance/tax-related acceptance (`AC:113`).
- Tax source/value note (`AC:204`).
- Approval gate (`AC:295`).

### Recommendation allowed by documentation

- No recommendation is made.
- The documentation supports only that these rules are decision-required before development (`SRS:625`) and that no values are assumed (`SRS:600`).

### Stakeholder confirmation required

Stakeholders must explicitly confirm:

- Duplicate-listing detection rules and thresholds.
- Content guidelines and flag criteria.
- Tax calculation source of truth and actual tax rules.
- Commission calculation examples and bases.
- Reconciliation matching keys, rules, tolerances and evidence requirements.
- Which review states are displayable, subject to `DEC-021`.

---

## 4. DEC-006 — Commission, settlement, reserve/holdback and dispute rules

| Field               | Finding                                     |
| ------------------- | ------------------------------------------- |
| Confirmation status | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED** |
| Decision owner      | Owner not specified                         |
| Canonical record    | `SRS:609`                                   |
| Audit reference     | `REPORT:61-104`, `REPORT:354`               |

### Problem in simple language

The project needs agreed rules for how commission is calculated, how often vendors are settled, whether money is held back or reserved, and how disputes are handled. These rules directly affect money movement and financial records.

### Existing documented options and documented inputs

| Documented item         | Meaning                                                                                                              |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Commission rules        | Named in the unresolved decision (`SRS:609`). No rule is documented.                                                 |
| Settlement frequency    | Named in the unresolved decision (`SRS:609`). No frequency is documented.                                            |
| Reserve/holdback        | Named in the unresolved decision (`SRS:609`). No value or rule is documented.                                        |
| Dispute policy          | Named in the unresolved decision (`SRS:609`). No policy is documented.                                               |
| Financial values        | Commission, payout, credit-note and reconciliation values are explicitly not assumed (`ERD:817`).                    |
| Recommendation baseline | `PHASE-005`/`MVP-004` are recommendation baselines only, not approved decisions (`SRS:562`, `SRS:574`; `REPORT:69`). |

### Current proposed/default decision

- **None documented.**
- No commission rule, settlement frequency, reserve/holdback value or dispute policy is approved.
- Do not derive values from recommendation baselines.

### Technical and business consequences

Technical:

- Finance UI can only be a non-authoritative configuration shell.
- Commission config cannot bind to approved values (`API:289`).
- Ledger, payout, credit-note and settlement behavior cannot be finalized (`ERD:631-700`).
- Immutable ledger constraints make invented or later-changed values unsafe (`ERD:836-837`).

Business:

- Incorrect commission or settlement rules can cause incorrect payouts.
- Reserve/holdback rules affect vendor cash flow and dispute handling.
- Dispute policy affects refund liability and reconciliation evidence.

### Affected SRS

- Admin/vendor/pricing/payment/order/return requirements: `FR-ADM-004` (`SRS:254`), `FR-VEN-008` (`SRS:124`), `FR-PRICE-006` (`SRS:164`), `FR-PAY-005`–`FR-PAY-007` (`SRS:188-190`), `FR-ORD-006` (`SRS:217`), `FR-RET-001` (`SRS:238`), `FR-RET-007` (`SRS:244`).
- Related inputs: `DEC-001` (`SRS:604`), `DEC-004` (`SRS:607`), `DEC-022` (`SRS:625`).
- Decision record: `DEC-006` (`SRS:609`).
- Launch note: `LAUNCH-007` (`SRS:588`).
- Gate limitation: `SRS:631`, `SRS:635-642`.

### Affected ADR

- No ADR file exists and none is created by this pack.
- No ADR candidate is specifically mapped to `DEC-006` in `SYS:272-282`.
- ADR process remains mandatory (`ARC-ADR-001`–`ARC-ADR-004`, `SYS:259-268`).
- If settlement topology or provider model changes, ADR review is required (`SYS:268`).

### Affected database

- Finance domain note (`ERD:51`).
- Unresolved impact (`ERD:902`).
- Values not assumed (`ERD:817`).
- `REFUND` (`ERD:631-640`).
- `LEDGER_ENTRY` (`ERD:641-652`).
- `CREDIT_NOTE` (`ERD:662-670`).
- `COMMISSION_CALCULATION` (`ERD:671-680`).
- `SETTLEMENT` (`ERD:681-691`).
- `PAYOUT` (`ERD:692-700`).
- `DISPUTE` (`ERD:719-726`).
- Constraints `DB-CON-011`/`012` (`ERD:836-837`).
- Transactions `DB-TX-004`/`005` (`ERD:854-855`).
- Index `DB-IDX-007` (`ERD:872`).
- Retention `DB-RET-002` (`ERD:884`).

### Affected API

- Commission config endpoint: `PATCH /api/v1/admin/config/commissions` (`API:289`).
- Finance-sensitive permission: `API-PERM-007` (`API:307`).
- Step-up requirement: `API-PERM-008` (`API:308`).

### Affected acceptance criteria

- `AC-007-01` payments/finance behavior (`AC:100`).
- `AC-008-01` and `AC-008-02` finance acceptance (`AC:113-114`).
- `AC-ADMIN-002` admin configuration behavior (`AC:264`).
- Approval gate (`AC:295`).

### Recommendation allowed by documentation

- No recommendation is made.
- The documentation states the decision is required and forbids assumed values (`SRS:609`, `SRS:600`, `ERD:817`).

### Stakeholder confirmation required

Stakeholders must explicitly confirm:

- Commission rules, bases, rates, precedence and examples.
- Settlement frequency and cycle rules.
- Reserve/holdback rules.
- Dispute policy.
- Return liability and commission reversal policy.
- Payout, credit-note and reconciliation values.

---

## 5. Admin role-to-route and permission matrix

| Field               | Finding                                               |
| ------------------- | ----------------------------------------------------- |
| Confirmation status | **HUMAN/STAKEHOLDER CONFIRMATION REQUIRED**           |
| Decision owner      | Owner not specified                                   |
| Canonical need      | `DEL-ROLES-001` (`SRS:693`), `FR-ADM-002` (`SRS:252`) |
| Audit reference     | `REPORT:298`, `REPORT:323`, `REPORT:355`              |

### Problem in simple language

The project needs a clear matrix that says which Admin roles can open which Admin screens and perform which actions. Frontend hiding is not enough; the backend must enforce permissions.

### Existing documented options and documented inputs

| Documented item                          | Meaning                                                                                            |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Server-side RBAC                         | Mandatory; authorization must be enforced on protected API/domain operations (`SEC:78`, `AC:125`). |
| Fine-grained admin/sub-admin permissions | Mandatory (`SRS:252`, `SEC:79`, `API:305`).                                                        |
| Role permission summary                  | Current role scopes and restrictions exist (`SEC:89-100`), but they are not a route matrix.        |
| API permission scopes                    | `API-PERM-001`–`API-PERM-008` exist (`API:301-308`), but they are not mapped to Admin UI routes.   |
| Frontend-only authorization              | Prohibited (`AGENTS.md:49-52`, `AC:126`).                                                          |
| Concrete role-to-route matrix            | Not documented.                                                                                    |

### Current proposed/default decision

- **None.**
- No authoritative Admin UI role-to-route matrix exists.
- The documentation supports constraints only: server-side enforcement, fine-grained permissions, finance-sensitive permissions, audit and step-up under G1/G2.

### Technical and business consequences

Technical:

- Route guards, deep links and navigation visibility cannot be finalized.
- Sensitive action controls and permission-denied behavior cannot be implemented deterministically.
- Backend enforcement cannot be aligned with UI routes without an approved matrix.
- Audit and step-up rules cannot be consistently applied.

Business:

- Unauthorized users may reach sensitive admin surfaces.
- Finance, vendor, customer and configuration actions may be exposed to the wrong roles.
- Permission-denied behavior may be inconsistent across portals and subareas.

### Affected SRS

- Roles/portals: `SRS-ROLE-005`–`SRS-ROLE-010` (`SRS:68-73`), `SRS-ROLE-015` (`SRS:78`), `SRS-PORTAL-003` (`SRS:86`).
- Admin requirements: `FR-ADM-002` (`SRS:252`), `FR-ADM-003` (`SRS:253`), `FR-ADM-007` (`SRS:257`).
- Deliverable: `DEL-ROLES-001` (`SRS:693`).
- Gates: G1/G2 inputs (`SRS:635-636`), gate limitation (`SRS:631`).

### Affected ADR

- No ADR file exists and none is created by this pack.
- G2 session model is approved (`SRS:636`) and must not be reopened.
- ADR process remains mandatory (`ARC-ADR-001`–`ARC-ADR-004`, `SYS:259-268`).
- Any change to the auth model requires review (`SYS:268`).

### Affected database

- `ROLE`, `PERMISSION`, `USER_ROLE`, `ROLE_PERMISSION` (`ERD:105-128`).
- Append-only audit constraint `DB-CON-016` (`ERD:841`).
- Unresolved role/permission scoping (`ERD:903`).

### Affected API

- Admin endpoints requiring permission mapping (`API:284-293`).
- `API-PERM-005` admin/sub-admin fine-grained enforcement (`API:305`).
- `API-PERM-006` super-admin global configuration (`API:306`).
- `API-PERM-007` finance-sensitive permissions and audit (`API:307`).
- `API-PERM-008` step-up under approved G1/G2 policy (`API:308`).

### Affected acceptance criteria

- `AC-009-01` server-side role and fine-grained permission checks (`AC:125`).
- `AC-009-02` denial for sub-admin without permission (`AC:126`).
- `AC-009-03` audit records for privileged actions (`AC:127`).
- `AC-009-05` role-scoped dashboard information (`AC:129`).
- `UX-PRES-001-01` workspace wireframe scope (`AC:169`).
- `AC-SEC-001`/`AC-SEC-002` security acceptance (`AC:265-266`).
- `AC-AUTH-007` authorization/deep links (`AC:286`).
- Approval gate (`AC:295`).

### Recommendation allowed by documentation

- No concrete role-to-route assignment is recommended.
- The documentation supports only mandatory constraints: server-side enforcement, fine-grained permissions, no frontend-only authorization, finance-sensitive permissions, audit and step-up under G1/G2.

### Stakeholder confirmation required

Stakeholders must explicitly confirm:

- Role-to-Admin-route mapping.
- Role-to-API-endpoint mapping.
- Fine-grained permission codes per route and action.
- Sensitive-action permission rules.
- Step-up/re-auth requirements consistent with G1/G2.
- Permission-denied presentation and fallback behavior.
- Whether “Operations” is retained or replaced, subject to `DEC-011`.

---

## Approval record requirements

No item in this package is approved. A human review record must capture, for each P0 item:

- Confirming stakeholder or authority.
- Decision date.
- Exact confirmed values, rules or matrix.
- Link to affected SRS IDs, ADRs if required, database entities, API contracts and acceptance criteria.
- Explicit note where no value was provided and the item remains blocked.

## Report boundary

This package prepares decisions for stakeholder confirmation only. It does not resolve decisions, approve implementation, modify ADRs or approved requirements, change source code, implement UI, commit or push. Stop for human review.
