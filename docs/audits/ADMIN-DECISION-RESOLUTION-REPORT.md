# Admin Portal Decision Resolution Audit

## Scope

Audit-only review before Admin Portal UI implementation.

This report:

- Locates the original decision records for `DEC-006`, `DEC-011`, `DEC-020`, `DEC-021` and `DEC-022`.
- Reports each decision's original problem, documented current position, affected requirements, architecture/DB impact, blockers and unresolved risk.
- Reviews Admin Portal design gaps.
- Cross-checks the four Admin design documents against requirements, business rules, architecture and acceptance criteria.
- Produces a prioritized decision list for stakeholder approval.

No business decision is resolved by this report. No decision value, status, threshold, route permission or workflow rule is proposed by the audit.

## Source boundary

### Authoritative sources used

- `AGENTS.md`
- `docs/requirements/SRS.md`
- `docs/requirements/BUSINESS-RULES.md`
- `docs/requirements/USER-STORIES.md`
- `docs/requirements/ACCEPTANCE-CRITERIA.md`
- `docs/architecture/SYSTEM-ARCHITECTURE.md`
- `docs/architecture/API-DESIGN.md`
- `docs/architecture/SECURITY-ARCHITECTURE.md`
- `docs/architecture/DATABASE-ERD.md`
- `docs/architecture/PERFORMANCE-STRATEGY.md`
- Admin design documents:
  - `docs/design/admin-portal/ADMIN-SITEMAP.md`
  - `docs/design/admin-portal/ADMIN-WIREFRAMES.md`
  - `docs/design/admin-portal/ADMIN-COMPONENT-SPEC.md`
  - `docs/design/admin-portal/ADMIN-ACCESSIBILITY-SPEC.md`

### Original decision-record location

The canonical decision records are in `docs/requirements/SRS.md:598-627`, section `12. Unresolved decisions and items to confirm`.

- The SRS states the PDF remains authoritative and section 12 is carried forward unchanged in intent, with no values assumed (`SRS.md:4`, `SRS.md:600`).
- Approved gates G1–G8 are recorded at `SRS.md:629-642` and approved on 2026-11-22 (`SRS.md:631`).
- Gates resolve only the listed items and do not decide other unresolved DEC items (`SRS.md:631`).
- No ADR files exist. Only the ADR process is specified at `SYSTEM-ARCHITECTURE.md:259-268`, with candidates at `SYSTEM-ARCHITECTURE.md:270-282`.
- Acceptance criteria state that decision-required criteria remain blocked until the relevant section 12 decision is recorded (`ACCEPTANCE-CRITERIA.md:295`).

Audit reports and design documents were not treated as original decision sources.

## Executive finding

The Admin Portal design docs are suitable as Phase A structural artifacts only. They are not ready to authorize UI implementation because:

1. Four of the five audited decisions have no authoritative default decision.
2. `DEC-011` and `DEC-020` are only partly resolved by approved gates.
3. The design docs correctly defer many values, but contain wording and traceability issues that could imply approval where none is recorded.
4. Business-rule traceability is missing from all four design docs.
5. UI implementation requires a role-to-route permission matrix, API/data contracts, audit integration decisions and high-fidelity UX sign-off.

## 1. Decision records

### DEC-006 — Commission rules, settlement frequency, reserve/holdback, dispute policy

| Field                             | Finding                                                                                                                                                                                                                               |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Original record                   | `docs/requirements/SRS.md:609`                                                                                                                                                                                                        |
| Original problem                  | “Commission rules, settlement frequency, reserve/holdback, dispute policy.”                                                                                                                                                           |
| Original impact                   | “Finance rules, ledger, payouts, dispute handling.”                                                                                                                                                                                   |
| Status                            | `Decision required`; no G1–G8 gate resolves it (`SRS.md:609`, `SRS.md:629-642`).                                                                                                                                                      |
| Current proposed/default decision | **None documented.** The ERD explicitly says commission, payout, credit-note and reconciliation values are not assumed (`DATABASE-ERD.md:817`). `PHASE-005`/`MVP-004` are recommendation baselines only (`SRS.md:562`, `SRS.md:574`). |

#### Affected requirements

- Platform administration/configuration: `FR-ADM-004` (`SRS.md:254`).
- Vendor/pricing: `FR-VEN-008` (`SRS.md:124`), `FR-PRICE-006` (`SRS.md:164`).
- Payments/finance: `FR-PAY-005`, `FR-PAY-006`, `FR-PAY-007` (`SRS.md:188-190`).
- Orders/returns: `FR-ORD-006` (`SRS.md:217`), `FR-RET-001`, `FR-RET-007` (`SRS.md:238`, `SRS.md:244`).
- Business rules: `BR-VEN-008` (`BUSINESS-RULES.md:65`), `BR-ORD-006` (`BUSINESS-RULES.md:156`), `BR-FIN-006`, `BR-FIN-007` (`BUSINESS-RULES.md:191-192`), `BR-RET-001`, `BR-RET-007` (`BUSINESS-RULES.md:202`, `BUSINESS-RULES.md:208`).
- Acceptance: `AC-007-01` (`ACCEPTANCE-CRITERIA.md:100`), `AC-008-01`, `AC-008-02` (`ACCEPTANCE-CRITERIA.md:113-114`), `AC-ADMIN-002` (`ACCEPTANCE-CRITERIA.md:264`), `LAUNCH-007` (`SRS.md:588`).

#### Affected architecture and database entities

- Architecture: finance domain `ARC-DOMAIN-FINANCE` (`SYSTEM-ARCHITECTURE.md:112`), returns domain (`SYSTEM-ARCHITECTURE.md:113`), platform config domain (`SYSTEM-ARCHITECTURE.md:118`), async settlement/export work (`SYSTEM-ARCHITECTURE.md:145`), payment/tax/ERP integrations (`SYSTEM-ARCHITECTURE.md:189`, `SYSTEM-ARCHITECTURE.md:193`, `SYSTEM-ARCHITECTURE.md:196`).
- Authoritative calculation boundary: clients must not calculate final payable amounts (`SYSTEM-ARCHITECTURE.md:89`).
- Security: finance-sensitive permissions and audit `SEC-PAY-004` (`SECURITY-ARCHITECTURE.md:200`), privileged action audit `SEC-AUDIT-001` (`SECURITY-ARCHITECTURE.md:237`).
- API: commission config endpoint `PATCH /api/v1/admin/config/commissions` (`API-DESIGN.md:289`), finance permission `API-PERM-007` (`API-DESIGN.md:307`).
- DB: `DB-FIN` (`DATABASE-ERD.md:51`), unresolved impact `DATABASE-ERD.md:902`, `LEDGER_ENTRY` (`DATABASE-ERD.md:641-652`), `REFUND` (`DATABASE-ERD.md:631-640`), `COMMISSION_CALCULATION` (`DATABASE-ERD.md:671-680`), `SETTLEMENT` (`DATABASE-ERD.md:681-691`), `PAYOUT` (`DATABASE-ERD.md:692-700`), `CREDIT_NOTE` (`DATABASE-ERD.md:662-670`), `DISPUTE` (`DATABASE-ERD.md:719-726`).
- Constraints/transactions: immutable ledger `DB-CON-011`/`DB-CON-012` (`DATABASE-ERD.md:836-837`), refund and settlement transactions `DB-TX-004`/`DB-TX-005` (`DATABASE-ERD.md:854-855`), retention `DB-RET-002` (`DATABASE-ERD.md:884`), index `DB-IDX-007` (`DATABASE-ERD.md:872`).

#### Dependencies and implementation blockers

- `DEC-004` payment provider and settlement capability (`SRS.md:607`).
- `DEC-022` commission examples and reconciliation matching rules (`SRS.md:625`; `DATABASE-ERD.md:817`).
- `DEC-001` jurisdiction/tax context (`SRS.md:604`; `SYSTEM-ARCHITECTURE.md:193`).
- Acceptance remains blocked by `ACCEPTANCE-CRITERIA.md:295`.

#### Consequences of leaving unresolved

- Commission, settlement, payout and dispute behaviour cannot be finalized.
- Finance UI can only be a non-authoritative configuration shell.
- Invented values risk incorrect payouts, non-auditable commission changes and ledger inconsistency (`SECURITY-ARCHITECTURE.md:237`; `DATABASE-ERD.md:836-837`).

#### Must not be invented

Commission bases/rates/precedence, settlement frequency, reserve/holdback values, dispute policy, return liability and commission reversal rules, payout amounts, credit-note amounts and reconciliation values.

---

### DEC-011 — Dedicated portals or Admin-console subareas

| Field                             | Finding                                                                                                                                                                                                   |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Original record                   | `docs/requirements/SRS.md:614`                                                                                                                                                                            |
| Original problem                  | “Whether support, warehouse, delivery, and finance roles use dedicated portals or admin-console subareas.”                                                                                                |
| Original impact                   | “Portal decomposition and navigation.”                                                                                                                                                                    |
| Status                            | Partly resolved by G7 (`SRS.md:614`, `SRS.md:641`). The separate Admin Portal with centralized auth backend and shared PostgreSQL is approved. Dedicated operational workspaces remain decision-required. |
| Current proposed/default decision | **None for the remainder.** Do not assume dedicated portals for support, warehouse, delivery or finance. Only `SRS-PORTAL-001`–`003` are mandatory surfaces (`SRS.md:84-86`).                             |

#### Affected requirements

- Roles: `SRS-ROLE-006`–`SRS-ROLE-009` (`SRS.md:69-72`), legacy pointer `SRS-ROLE-015` (`SRS.md:78`).
- Portals: `SRS-PORTAL-001`–`003` (`SRS.md:84-86`), traceability `SRS.md:651`.
- Separate portal story: `US-ADMIN-008` (`USER-STORIES.md:193`).
- UX: `UX-PRES-001-01` workspace form (`ACCEPTANCE-CRITERIA.md:169`).
- Auth: `AC-AUTH-007` (`ACCEPTANCE-CRITERIA.md:286`).

#### Affected architecture and database entities

- Context note: `SYSTEM-ARCHITECTURE.md:68`.
- Admin console scope: `ARC-PRES-003` (`SYSTEM-ARCHITECTURE.md:81`).
- Remaining decomposition rule: `ARC-PRES-RULE-004` (`SYSTEM-ARCHITECTURE.md:92`).
- ADR candidate: portal decomposition (`SYSTEM-ARCHITECTURE.md:279`).
- Security unresolved table: `SECURITY-ARCHITECTURE.md:300`.
- API: returns/shipping portal access pending DEC-011 (`API-DESIGN.md:61`).
- DB: unresolved role/permission scoping and staff-user relationships (`DATABASE-ERD.md:903`); identity/role tables `DATABASE-ERD.md:105-128`, `VENDOR_STAFF` (`DATABASE-ERD.md:174-180`), audit constraint `DB-CON-016` (`DATABASE-ERD.md:841`).

#### Dependencies and implementation blockers

- G1 MFA policy and G2 session model govern the shared Admin Portal (`SRS.md:635-636`; `SECURITY-ARCHITECTURE.md:313-319`).
- UX wireframes and workspace form cannot be finalized (`ACCEPTANCE-CRITERIA.md:169`).
- API portal access cannot be finalized (`API-DESIGN.md:61`).
- Acceptance remains blocked by `ACCEPTANCE-CRITERIA.md:295`.

#### Consequences of leaving unresolved

- Navigation, workspace ownership, permission scoping and staff-user relationships stay ambiguous.
- Risk exists of duplicate user authorities or unintended operational access, contrary to centralized auth under G7 (`SRS.md:641`).
- Support, Finance, Warehouse/Fulfilment and Delivery/Logistics screens cannot be safely placed in the IA.

#### Must not be invented

Dedicated portal decisions, Admin subarea ownership, "Operations" as an authoritative workspace label, role/route access for unresolved groups and API portal access rules.

---

### DEC-020 — Numeric NFR and breakpoint targets

| Field                             | Finding                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Original record                   | `docs/requirements/SRS.md:623`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Original problem                  | “Numeric performance, availability, RPO/RTO, retention, and breakpoint targets. Not specified in PDF.”                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Original impact                   | “NFR acceptance thresholds.”                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Status                            | Partly resolved by G4 (`SRS.md:623`, `SRS.md:638`). G4 resolves the approved auth security/retention subset only. All other targets remain decision-required.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Current proposed/default decision | **Only approved G4 auth values exist; no defaults for the rest.** G4 includes Argon2id `19 MiB`, `2` iterations, parallelism `1` subject to benchmarking; privileged session idle `30 minutes`/absolute `8 hours`; customer idle `12 hours`/absolute `30 days`; verification link `24 hours`; password reset `1 hour`; `5` failed logins → `15-minute` lockout; `5` failed MFA attempts with rate limiting; `10` recovery codes; TOTP `6 digits`, `30-second` interval, `±1`; resend `1/hour`, `3/day`; login history `90 days`; audit events `1 year`; revoked session metadata `90 days` (`AUTHENTICATION-IMPLEMENTATION-PLAN.md:20`; restated in `BUSINESS-RULES.md:305`, `SECURITY-ARCHITECTURE.md:316`, `DATABASE-ERD.md:920`, `PERFORMANCE-STRATEGY.md:308`, `ACCEPTANCE-CRITERIA.md:283`). |

#### Affected requirements

- NFRs: `NFR-PERF-001` (`SRS.md:373`), `NFR-AVAIL-001` (`SRS.md:377`), `NFR-COMP-001` (`SRS.md:381`), `NFR-REC-001` (`SRS.md:384`).
- Operations: `FR-OPS-006` (`SRS.md:347`).
- UX: `UX-WIRE-001` (`SRS.md:678`).
- Acceptance: `AC-ACC-001-04` (`ACCEPTANCE-CRITERIA.md:144`), `AC-QA-005` (`ACCEPTANCE-CRITERIA.md:158`), `AC-PRIV-001` (`ACCEPTANCE-CRITERIA.md:269`), `AC-MOB-001` (`ACCEPTANCE-CRITERIA.md:274`), `AC-ADMIN-002` (`ACCEPTANCE-CRITERIA.md:264`), approved G4 subset `AC-AUTH-004` (`ACCEPTANCE-CRITERIA.md:283`).
- QA/launch: `QA-007` (`SRS.md:530`), `LAUNCH-010` (`SRS.md:591`).

#### Affected architecture and database entities

- Architecture: pending RPO/RTO `ARC-DATA-007` (`SYSTEM-ARCHITECTURE.md:179`), API limits `API-003` (`API-DESIGN.md:25`), `API-ENV-005` (`API-DESIGN.md:145`), idempotency retention `API-IDEMP-006` (`API-DESIGN.md:323`).
- Security: privacy retention `SEC-PRIV-004` (`SECURITY-ARCHITECTURE.md:161`), fraud limits `SEC-FRAUD-005` (`SECURITY-ARCHITECTURE.md:212`), DoS threat (`SECURITY-ARCHITECTURE.md:224`), non-auth audit retention pending (`SECURITY-ARCHITECTURE.md:242`).
- Performance: `PERF-001` (`PERFORMANCE-STRATEGY.md:24`), `PERF-007` (`PERFORMANCE-STRATEGY.md:30`), targets `PERF-TGT-001`–`PERF-TGT-009` (`PERFORMANCE-STRATEGY.md:75-87`), cache/query/checks (`PERFORMANCE-STRATEGY.md:135`, `PERFORMANCE-STRATEGY.md:166`, `PERFORMANCE-STRATEGY.md:193`), alert dashboard (`PERFORMANCE-STRATEGY.md:238`), test exit rule (`PERFORMANCE-STRATEGY.md:255`), decision gate (`PERFORMANCE-STRATEGY.md:283`).
- DB: retention `DB-RET-002`, `DB-RET-003`, `DB-RET-007` (`DATABASE-ERD.md:884-891`), unresolved impact `DATABASE-ERD.md:907`, `CART.expiresAt` (`DATABASE-ERD.md:368`), `INVENTORY_RESERVATION.expiresAt/releasedAt` (`DATABASE-ERD.md:400-401`), `IDEMPOTENCY_RECORD` (`DATABASE-ERD.md:771-778`).

#### Dependencies and implementation blockers

- `DEC-008` capacity inputs (`SRS.md:611`; `PERFORMANCE-STRATEGY.md:278`).
- `DEC-009` hosting and SLO model (`SRS.md:612`; `PERFORMANCE-STRATEGY.md:279`).
- `DEC-023` search quality targets (`SRS.md:626`; `PERFORMANCE-STRATEGY.md:285`).
- Performance tests cannot receive a final pass/fail verdict until thresholds are agreed (`PERFORMANCE-STRATEGY.md:255`).
- Acceptance remains blocked by `ACCEPTANCE-CRITERIA.md:295`.

#### Consequences of leaving unresolved

- No final load/performance verdict.
- No defensible SLO alerts, rate limits, page-size policy or availability claims.
- No agreed backup/RPO/RTO proof.
- Responsive breakpoints and non-auth retention periods could be chosen arbitrarily.

#### Must not be invented

Latency targets/percentiles, uptime/SLO/failover targets, RPO/RTO, backup frequency, restore cadence, non-auth retention periods, responsive breakpoints/device targets, page size, max request size, rate limits, idempotency retention, cart/reservation expiry and queue backlog/staleness limits. G4 auth values are approved and must not be reopened by this audit.

---

### DEC-021 — Exact state machines and transition rules

| Field                             | Finding                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Original record                   | `docs/requirements/SRS.md:624`                                                                                                                                                                                                                                                                                                                           |
| Original problem                  | “Exact state machines and transition rules for orders, payments, refunds, returns, shipments, vendors, products.”                                                                                                                                                                                                                                        |
| Original impact                   | “Business-rule finalization.”                                                                                                                                                                                                                                                                                                                            |
| Status                            | `Decision required before development`; no G1–G8 gate resolves it (`SRS.md:624`, `SRS.md:629-642`).                                                                                                                                                                                                                                                      |
| Current proposed/default decision | **None.** The illustrative state diagram at `BUSINESS-RULES.md:36-50` marks policy/rule items to confirm. `ARC-DOMAIN-RULE-005` requires centralized documented status machines before implementation (`SYSTEM-ARCHITECTURE.md:130`). Mandatory product status values exist at `BUSINESS-RULES.md:30`, but transition permissions and conditions do not. |

#### Affected requirements

- Catalogue/product: `FR-CAT-006` (`SRS.md:107`), `FR-REV-002` (`SRS.md:277`).
- Orders: `FR-ORD-002`, `FR-ORD-003`, `FR-ORD-005` (`SRS.md:213-216`).
- Checkout/payment/returns: `FR-CHK-006` (`SRS.md:176`), `FR-PAY-003` (`SRS.md:186`), `FR-RET-003` (`SRS.md:240`).
- Business rules: `BR-CAT-006` (`BUSINESS-RULES.md:30`), `BR-INV-010` (`BUSINESS-RULES.md:143`), `BR-ORD-003`, `BR-ORD-005` (`BUSINESS-RULES.md:153`, `BUSINESS-RULES.md:155`), `BR-REV-002` (`BUSINESS-RULES.md:230`).
- Acceptance: `AC-003-04` (`ACCEPTANCE-CRITERIA.md:56`), `AC-004-02` (`ACCEPTANCE-CRITERIA.md:66`), `AC-005-01` (`ACCEPTANCE-CRITERIA.md:76`), `AC-ORD-001` (`ACCEPTANCE-CRITERIA.md:249`), coverage matrix (`ACCEPTANCE-CRITERIA.md:208`, `ACCEPTANCE-CRITERIA.md:213`).
- QA: `QA-001` (`SRS.md:524`), `AC-QA-001` (`ACCEPTANCE-CRITERIA.md:154`).

#### Affected architecture and database entities

- Architecture: domain rule `ARC-DOMAIN-RULE-005` (`SYSTEM-ARCHITECTURE.md:130`); catalogue/vendor/order/payment/returns domains (`SYSTEM-ARCHITECTURE.md:103-113`); async domain events (`SYSTEM-ARCHITECTURE.md:145`).
- Security: status event histories `SEC-AUDIT-004` (`SECURITY-ARCHITECTURE.md:240`).
- API: order, return, shipment and vendor status endpoints (`API-DESIGN.md:202-243`, `API-DESIGN.md:288`).
- DB: status/history support `DB-008` (`DATABASE-ERD.md:31`), notes (`DATABASE-ERD.md:323`, `DATABASE-ERD.md:527-528`), unresolved impact `DATABASE-ERD.md:908`; entities `VENDOR_STATUS_EVENT` (`DATABASE-ERD.md:196-204`), `PRODUCT.status` (`DATABASE-ERD.md:238-249`), `ORDER_STATUS_EVENT` (`DATABASE-ERD.md:448-456`), `FULFILMENT_UNIT` (`DATABASE-ERD.md:457-472`), `SHIPMENT_EVENT` (`DATABASE-ERD.md:488-495`), `RETURN_REQUEST`/`RETURN_INSPECTION` (`DATABASE-ERD.md:496-520`).
- Constraints/transactions: `DB-CON-004`/`DB-CON-005` (`DATABASE-ERD.md:829-830`), `DB-CON-007`–`DB-CON-010` (`DATABASE-ERD.md:832-835`), `DB-TX-003`–`DB-TX-008` (`DATABASE-ERD.md:853-858`).
- Performance checks: `PERF-CHK-002` (`PERFORMANCE-STRATEGY.md:188`), `PERF-TGT-005` (`PERFORMANCE-STRATEGY.md:81`), decision gate (`PERFORMANCE-STRATEGY.md:284`).

#### Dependencies and implementation blockers

- Payment/refund/return state effects depend on `DEC-004` (`SRS.md:607`) and `DEC-006` (`SRS.md:609`).
- Duplicate-flag review depends on `DEC-022` (`SRS.md:625`; `ACCEPTANCE-CRITERIA.md:56`).
- Development is explicitly blocked (`SRS.md:624`) and acceptance remains blocked (`ACCEPTANCE-CRITERIA.md:295`).

#### Consequences of leaving unresolved

- Order, payment, return, shipment, vendor and product states can diverge across modules.
- Concurrency and oversell acceptance cannot be finalized.
- E2E workflows become non-deterministic.
- Encoding assumptions conflicts with the architecture rule not to encode assumptions as delivered behaviour (`SYSTEM-ARCHITECTURE.md:30`).

#### Must not be invented

Exact states/transitions for the seven named domains, product/vendor transition permissions, oversell rules, vendor assignment/acceptance/rejection rules, processing deadlines, fulfilment grouping rules, review eligibility, return/refund/shipment/reservation status names and transitions, or illustrative resubmit/restock/reactivate transitions.

---

### DEC-022 — Duplicate/content/tax/commission/reconciliation rules

| Field                             | Finding                                                                                                                                                                            |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Original record                   | `docs/requirements/SRS.md:625`                                                                                                                                                     |
| Original problem                  | “Duplicate-listing rules, content guidelines, tax calculation source of truth, commission calculation examples, reconciliation matching rules.”                                    |
| Original impact                   | “Business rule finalization.”                                                                                                                                                      |
| Status                            | `Decision required before development`; no G1–G8 gate resolves it (`SRS.md:625`, `SRS.md:629-642`).                                                                                |
| Current proposed/default decision | **None.** Duplicate detection and tax/finance capabilities are mandatory but rule-dependent (`SECURITY-ARCHITECTURE.md:209`; `SYSTEM-ARCHITECTURE.md:193`; `DATABASE-ERD.md:817`). |

#### Affected requirements

- Catalogue/product: `FR-CAT-007` (`SRS.md:108`), `BR-CAT-007` (`BUSINESS-RULES.md:31`).
- Pricing/payment: `FR-PRICE-006` (`SRS.md:164`), `FR-PAY-005`, `FR-PAY-007` (`SRS.md:188`, `SRS.md:190`).
- Business rules: `BR-PRICE-006` (`BUSINESS-RULES.md:97`), `BR-FIN-007` (`BUSINESS-RULES.md:192`).
- Acceptance: `AC-003-04` (`ACCEPTANCE-CRITERIA.md:56`), `AC-008-01` (`ACCEPTANCE-CRITERIA.md:113`), tax source/value note (`ACCEPTANCE-CRITERIA.md:204`).

#### Affected architecture and database entities

- Architecture: tax source of truth must be decided `INT-TAX` (`SYSTEM-ARCHITECTURE.md:193`), ERP reconciliation sequencing (`SYSTEM-ARCHITECTURE.md:196`), catalogue/pricing/finance/integration domains (`SYSTEM-ARCHITECTURE.md:104-120`).
- Security: duplicate/suspicious content detection `SEC-FRAUD-002` (`SECURITY-ARCHITECTURE.md:209`), finance audit `SEC-AUDIT-001` (`SECURITY-ARCHITECTURE.md:237`).
- API: tax config source pending `PATCH /api/v1/admin/config/tax` (`API-DESIGN.md:290`).
- DB: unresolved fields/evidence `DATABASE-ERD.md:909`, values not assumed `DATABASE-ERD.md:817`; entities `PRODUCT` (`DATABASE-ERD.md:238-249`), `PRICE_CALCULATION_AUDIT` (`DATABASE-ERD.md:591-602`), `LEDGER_ENTRY` (`DATABASE-ERD.md:641-652`), `WEBHOOK_EVENT` (`DATABASE-ERD.md:621-630`), `IDEMPOTENCY_RECORD` (`DATABASE-ERD.md:771-778`).
- Constraint/index: `DB-CON-014` (`DATABASE-ERD.md:839`), `DB-IDX-006` (`DATABASE-ERD.md:871`).

#### Dependencies and implementation blockers

- `DEC-001` jurisdiction/tax rules (`SRS.md:604`; `BUSINESS-RULES.md:97`).
- `DEC-006` commission values (`SRS.md:609`; `DATABASE-ERD.md:817`).
- `DEC-021` duplicate-review state (`SRS.md:624`; `ACCEPTANCE-CRITERIA.md:56`).
- `DEC-004` provider reconciliation (`SRS.md:607`; `API-DESIGN.md:65`).
- Acceptance remains blocked by `ACCEPTANCE-CRITERIA.md:295`.

#### Consequences of leaving unresolved

- Duplicate moderation is non-deterministic.
- Tax calculation may be legally or financially wrong.
- Commission/reconciliation exceptions can leave unmatched ledger entries.
- Inventing examples or tolerances misrepresents undecided business rules.

#### Must not be invented

Duplicate-listing rules/thresholds, content guidelines, tax calculation source of truth, actual tax rules, commission calculation examples/bases, reconciliation matching keys/rules and tolerances.

## 2. Admin design-gap review

| Gap                                        | Audit status         | Finding and required resolution                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------ | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Exact Admin URL slugs                      | Deferred             | Design routes are explicitly proposed (`ADMIN-SITEMAP.md:8`, `:115-173`); authority defines API paths (`API-DESIGN.md:55-65`, `:280-293`) but no Admin UI slugs. Requires IA/route naming sign-off.                                                                                                                                                                                                                     |
| Duplicate `/configuration/system` route    | Conflict             | Used for “system/security settings entry point” (`ADMIN-SITEMAP.md:133`) and “system settings shell” (`ADMIN-SITEMAP.md:162`). Must be merged or split before implementation.                                                                                                                                                                                                                                           |
| Role-to-route authorization matrix         | Gap                  | Authority requires permissions matrix and server-side RBAC (`SRS.md:693`; `SECURITY-ARCHITECTURE.md:78-85`; `API-DESIGN.md:297-308`; `ACCEPTANCE-CRITERIA.md:125-126`). Design provides display-level behavior only (`ADMIN-SITEMAP.md:192`; `ADMIN-COMPONENT-SPEC.md:818`).                                                                                                                                            |
| Support, Finance and Operations navigation | Conflict/deferred    | G7 approves only the separate Admin Portal (`SRS.md:641`); dedicated operational workspaces remain unresolved (`SRS.md:614`; `SYSTEM-ARCHITECTURE.md:68`, `:92`). “Operations” is not an authoritative named role/workspace (`SRS.md:69-72`). Need explicit DEC-011 outcome and role labels.                                                                                                                            |
| Numeric responsive breakpoints             | Aligned/deferred     | Design correctly says no numbers (`ADMIN-WIREFRAMES.md:37`, `:129`; `ADMIN-ACCESSIBILITY-SPEC.md:18`); authority leaves targets unresolved (`SRS.md:381`, `:623`, `:678`; `ACCEPTANCE-CRITERIA.md:144`). Need DEC-020 subset decision before UI implementation.                                                                                                                                                         |
| Status taxonomy                            | Conflict/deferred    | Transition rules are deferred (`SRS.md:624`), but product status values are mandatory (`SRS.md:107`; `BUSINESS-RULES.md:30`) and controlled order transitions exist (`SRS.md:216`; `BUSINESS-RULES.md:155`). Design's blanket “no real statuses / TBD” (`ADMIN-WIREFRAMES.md:36-38`; `ADMIN-COMPONENT-SPEC.md:456-457`) is over-broad. Decide which approved labels may be displayed while transitions remain deferred. |
| API/data contracts                         | Gap                  | API groups/envelopes/admin endpoints exist (`API-DESIGN.md:86-113`, `:280-293`), but design has no route-to-endpoint/schema mapping (`ADMIN-SITEMAP.md:127-173`; `ADMIN-COMPONENT-SPEC.md:819`). Need approved contract mapping before implementation.                                                                                                                                                                  |
| Permission enforcement                     | Aligned/deferred     | Design correctly denies real enforcement (`ADMIN-COMPONENT-SPEC.md:8`; `ADMIN-ACCESSIBILITY-SPEC.md:251`); authority requires backend enforcement (`AGENTS.md:51-52`; `SECURITY-ARCHITECTURE.md:78-85`; `ACCEPTANCE-CRITERIA.md:125-126`, `:286`). Need implementation boundary and route guard/API permission design.                                                                                                  |
| Toast/notification pattern                 | Gap                  | Notification/template/consent requirements exist (`USER-STORIES.md:196-197`; `ACCEPTANCE-CRITERIA.md:278-279`), but no approved global toast/dialog pattern. `SuccessNotice` is only a specimen (`ADMIN-COMPONENT-SPEC.md:645`, `:817`).                                                                                                                                                                                |
| Audit integration                          | Aligned/gap/deferred | Audit fields align with `AC-009-03` (`ACCEPTANCE-CRITERIA.md:127`; `SECURITY-ARCHITECTURE.md:237-242`). Recent activity source remains fictional/deferred (`ADMIN-WIREFRAMES.md:306`; `ADMIN-COMPONENT-SPEC.md:651`). Need event source, masking and retention contract.                                                                                                                                                |
| High-fidelity design sign-off              | Gap                  | Design uses existing Admin theme as baseline and states sign-off pending (`ADMIN-WIREFRAMES.md:307`; `ADMIN-COMPONENT-SPEC.md:816`; `ADMIN-ACCESSIBILITY-SPEC.md:247`). Authority requires UX design system, high-fidelity screens and review (`SRS.md:679-682`; `ACCEPTANCE-CRITERIA.md:170`, `:173`, `:184-186`). No sign-off artifact found.                                                                         |

## 3. Cross-check of the four Admin design documents

### Summary matrix

| Area                                 | Design refs                                                                                                                                                                                                     | Authority refs                                                                                                                                                                                      | Finding                                                                                                                                                                                         |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Phase A review boundary              | `ADMIN-SITEMAP.md:5-8`, `:125`, `:227-229`; `ADMIN-WIREFRAMES.md:307-312`; `ADMIN-COMPONENT-SPEC.md:5-8`, `:821-823`; `ADMIN-ACCESSIBILITY-SPEC.md:7`, `:253-255`                                               | `AGENTS.md:41`; `SRS.md:682`; `ACCEPTANCE-CRITERIA.md:173`, `:184-186`                                                                                                                              | Deferred/gap: doc-only boundary is correct; mandatory UX sign-off is not evidenced.                                                                                                             |
| “Approved” navigation/routes wording | `ADMIN-SITEMAP.md:7`, `:21`, `:188`, `:194`, `:201`; `ADMIN-WIREFRAMES.md:42`, `:73`, `:159`; `ADMIN-COMPONENT-SPEC.md:64`, `:109`, `:113`, `:119`, `:201`, `:212`, `:243`; `ADMIN-ACCESSIBILITY-SPEC.md:95-96` | `AGENTS.md:39-41`; `SRS.md:631`, `:676-682`; `ACCEPTANCE-CRITERIA.md:173`, `:184-186`                                                                                                               | Conflict: docs call hierarchy/routes/groups approved; authority approves only listed gates and requires UX sign-off.                                                                            |
| G7 separate Admin Portal             | `ADMIN-SITEMAP.md:13`, `:201`, `:224-225`; `ADMIN-ACCESSIBILITY-SPEC.md:251`                                                                                                                                    | `SRS.md:641`; `SYSTEM-ARCHITECTURE.md:68`, `:81`, `:92`; `ACCEPTANCE-CRITERIA.md:211`, `:286`                                                                                                       | Aligned.                                                                                                                                                                                        |
| Admin UI slugs                       | `ADMIN-SITEMAP.md:8`, `:115-173`, `:223-225`                                                                                                                                                                    | `API-DESIGN.md:55-65`, `:280-293`; `SRS.md:253`                                                                                                                                                     | Gap/deferred: proposed only; no authoritative slugs.                                                                                                                                            |
| DEC-011 operational sections         | `ADMIN-SITEMAP.md:16`, `:79-82`, `:101`, `:174-180`, `:218`; `ADMIN-WIREFRAMES.md:74`, `:301`; `ADMIN-COMPONENT-SPEC.md:122`, `:812`; `ADMIN-ACCESSIBILITY-SPEC.md:245`                                         | `SRS.md:69-72`, `:78`, `:614`, `:631`, `:641`; `SYSTEM-ARCHITECTURE.md:68`, `:81`, `:92`; `SECURITY-ARCHITECTURE.md:89-100`; `ACCEPTANCE-CRITERIA.md:169`                                           | Conflict/deferred: only separate Admin Portal is approved; "Operations" label is not authoritative.                                                                                             |
| DEC-020 numeric targets              | `ADMIN-SITEMAP.md:219`; `ADMIN-WIREFRAMES.md:37`, `:129`, `:302`; `ADMIN-COMPONENT-SPEC.md:813`; `ADMIN-ACCESSIBILITY-SPEC.md:18`, `:117`, `:244`                                                               | `SRS.md:381`, `:623`, `:678`; `ACCEPTANCE-CRITERIA.md:144`, `:158`, `:274`; `PERFORMANCE-STRATEGY.md:24`, `:30`, `:255`, `:283`                                                                     | Aligned/deferred.                                                                                                                                                                               |
| DEC-021 statuses                     | `ADMIN-SITEMAP.md:91`, `:220`; `ADMIN-WIREFRAMES.md:36-38`, `:303`; `ADMIN-COMPONENT-SPEC.md:34`, `:456-457`, `:801`, `:814`; `ADMIN-ACCESSIBILITY-SPEC.md:246`                                                 | `SRS.md:107`, `:216`, `:624`; `BUSINESS-RULES.md:30`, `:36-50`, `:155`; `DATABASE-ERD.md:323`, `:527`, `:908`; `SECURITY-ARCHITECTURE.md:240`                                                       | Conflict/deferred: approved product status values and controlled transitions exist; design defers too broadly.                                                                                  |
| DEC-006 rule values                  | `ADMIN-SITEMAP.md:98`, `:156-158`, `:221-222`; `ADMIN-WIREFRAMES.md:304`; `ADMIN-COMPONENT-SPEC.md:815`                                                                                                         | `SRS.md:254`, `:609`; `BUSINESS-RULES.md:65`, `:156`, `:191`, `:202`, `:208`; `API-DESIGN.md:289`; `ACCEPTANCE-CRITERIA.md:264`                                                                     | Aligned/deferred.                                                                                                                                                                               |
| DEC-022 rule values                  | `ADMIN-SITEMAP.md:96`, `:156-157`, `:221`; `ADMIN-WIREFRAMES.md:304`; `ADMIN-COMPONENT-SPEC.md:815`                                                                                                             | `SRS.md:625`; `BUSINESS-RULES.md:31`; `SECURITY-ARCHITECTURE.md:209`, `:305`; `SYSTEM-ARCHITECTURE.md:193`; `API-DESIGN.md:290`; `ACCEPTANCE-CRITERIA.md:56`, `:113`; `DATABASE-ERD.md:817`, `:909` | Aligned/deferred.                                                                                                                                                                               |
| Role-to-route matrix                 | `ADMIN-SITEMAP.md:192`, `:224`; `ADMIN-COMPONENT-SPEC.md:818`; `ADMIN-ACCESSIBILITY-SPEC.md:251`                                                                                                                | `SRS.md:693`; `SECURITY-ARCHITECTURE.md:78-85`, `:89-100`; `API-DESIGN.md:297-308`; `ACCEPTANCE-CRITERIA.md:125-126`, `:265`; `AGENTS.md:81`                                                        | Gap/deferred.                                                                                                                                                                                   |
| Permission enforcement               | `ADMIN-SITEMAP.md:107-113`, `:121`, `:225`; `ADMIN-COMPONENT-SPEC.md:8`, `:818`, `:823`; `ADMIN-ACCESSIBILITY-SPEC.md:251`                                                                                      | `AGENTS.md:51-52`, `:81`; `SECURITY-ARCHITECTURE.md:78-85`; `ACCEPTANCE-CRITERIA.md:125-126`, `:286`; `API-DESIGN.md:305-308`                                                                       | Aligned/deferred.                                                                                                                                                                               |
| API/data contracts                   | `ADMIN-SITEMAP.md:8`, `:125`, `:127-173`; `ADMIN-WIREFRAMES.md:36`, `:306`; `ADMIN-COMPONENT-SPEC.md:819`                                                                                                       | `API-DESIGN.md:55-65`, `:71-84`, `:86-113`, `:280-293`; `SRS.md:253`                                                                                                                                | Gap/deferred.                                                                                                                                                                                   |
| Audit integration                    | `ADMIN-SITEMAP.md:75-78`, `:100`, `:170-172`; `ADMIN-WIREFRAMES.md:306`; `ADMIN-COMPONENT-SPEC.md:651`                                                                                                          | `ACCEPTANCE-CRITERIA.md:127`; `SECURITY-ARCHITECTURE.md:237-242`; `API-DESIGN.md:293`; `BUSINESS-RULES.md:275`; `SRS.md:257`                                                                        | Aligned/gap/deferred.                                                                                                                                                                           |
| Reports/detail                       | `ADMIN-SITEMAP.md:89`, `:99`, `:163-169`; `ADMIN-WIREFRAMES.md:305`                                                                                                                                             | `SRS.md:251`, `:307-313`; `ACCEPTANCE-CRITERIA.md:129`                                                                                                                                              | Aligned/gap/deferred: categories align; drill-down and metric values unspecified.                                                                                                               |
| Toast/dialog pattern                 | `ADMIN-SITEMAP.md:155`; `ADMIN-WIREFRAMES.md:308`; `ADMIN-COMPONENT-SPEC.md:645`, `:817`; `ADMIN-ACCESSIBILITY-SPEC.md:250`                                                                                     | `USER-STORIES.md:196-197`; `ACCEPTANCE-CRITERIA.md:278-279`                                                                                                                                         | Gap/deferred.                                                                                                                                                                                   |
| High-fidelity/design-system source   | `ADMIN-WIREFRAMES.md:307`; `ADMIN-COMPONENT-SPEC.md:816`; `ADMIN-ACCESSIBILITY-SPEC.md:247`; `ADMIN-SITEMAP.md:229`                                                                                             | `SRS.md:679-682`; `ACCEPTANCE-CRITERIA.md:170`, `:173`, `:184-186`; `SYSTEM-ARCHITECTURE.md:83`                                                                                                     | Gap/missing sign-off.                                                                                                                                                                           |
| Shared component package boundary    | `ADMIN-SITEMAP.md:18`; `ADMIN-COMPONENT-SPEC.md:12-14`, `:823`                                                                                                                                                  | `SRS.md:679`; `SYSTEM-ARCHITECTURE.md:83`; `AGENTS.md:86`; `ACCEPTANCE-CRITERIA.md:170`                                                                                                             | Conflict: design forbids shared component package/imports; authority requires reusable components and shared design-system components across clients. Needs scope clarification.                |
| Business-rule traceability           | `ADMIN-SITEMAP.md:197-212`; `ADMIN-WIREFRAMES.md:284-295`; `ADMIN-COMPONENT-SPEC.md:794-806`; `ADMIN-ACCESSIBILITY-SPEC.md:226-238`                                                                             | `BUSINESS-RULES.md:30`, `:60`, `:155`, `:205`, `:267-277`; `AGENTS.md:27-37`                                                                                                                        | Gap: all four traceability tables omit `BR-*` IDs. Relevant omitted rules include `BR-ADM-001`–`BR-ADM-007`, `BR-SEC-001`–`BR-SEC-004`, `BR-CAT-006`, `BR-VEN-003`, `BR-ORD-005`, `BR-RET-004`. |
| `AC:17` reference                    | `ADMIN-WIREFRAMES.md:295`; `ADMIN-COMPONENT-SPEC.md:752`, `:792`, `:804`                                                                                                                                        | `ACCEPTANCE-CRITERIA.md:17`                                                                                                                                                                         | Conflict/ambiguity: `AC:17` is a note about numeric values, not an acceptance-criterion ID. Needs correction.                                                                                   |
| Screen-reader tooling                | `ADMIN-ACCESSIBILITY-SPEC.md:248`                                                                                                                                                                               | `ACCEPTANCE-CRITERIA.md:172`, `:186`, `:188`; `SRS.md:409`, `:590`                                                                                                                                  | Gap/deferred: tooling choice not approved.                                                                                                                                                      |
| Route-focus behavior                 | `ADMIN-ACCESSIBILITY-SPEC.md:249`; `ADMIN-SITEMAP.md:188`, `:195`                                                                                                                                               | `ACCEPTANCE-CRITERIA.md:141`, `:172`; `SRS.md:681`                                                                                                                                                  | Gap/deferred: intent documented; real route integration future.                                                                                                                                 |
| Deep links                           | `ADMIN-SITEMAP.md:194`, `:225`; `ADMIN-ACCESSIBILITY-SPEC.md:249`                                                                                                                                               | `ACCEPTANCE-CRITERIA.md:286`; `SECURITY-ARCHITECTURE.md:78-85`                                                                                                                                      | Gap/deferred: no approved route guard/session architecture.                                                                                                                                     |
| Real data shapes                     | `ADMIN-COMPONENT-SPEC.md:819`; `ADMIN-WIREFRAMES.md:36`, `:306`; `ADMIN-SITEMAP.md:127-173`                                                                                                                     | `API-DESIGN.md:86-113`, `:280-293`; `SRS.md:253`                                                                                                                                                    | Gap/deferred.                                                                                                                                                                                   |

### Cross-check conclusion

The design docs generally preserve preview-only boundaries and avoid inventing business values. The material issues are not missing screens; they are approval, traceability and implementation-boundary issues:

- Do not treat design-document "approved" wording as recorded stakeholder approval.
- Do not proceed with status-specific UI until the displayable subset of any mandatory statuses is clarified.
- Do not add BR mappings, route fixes or wording corrections during UI implementation; handle them as a separate documentation correction pass after approval.
- Do not resolve shared component/design-system scope by silently choosing either side of the conflict.

## 4. Prioritized decisions requiring stakeholder approval

| Priority | Decision / gap                                                                                                                                                                         | Why approval is required                                                                                                                                         | Blocks                                                                                 |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| P0       | `DEC-011` remainder: support, warehouse, delivery and finance as dedicated portals or Admin subareas; decide whether “Operations” is retained or replaced by authoritative role labels | Determines navigation, permission scoping, API access and staff-user relationships (`SRS.md:614`; `SYSTEM-ARCHITECTURE.md:68`, `:92`; `DATABASE-ERD.md:903`).    | Conditional navigation, deep links, role/route matrix, API access.                     |
| P0       | `DEC-021`: exact state machines and transitions for orders, payments, refunds, returns, shipments, vendors and products; clarify displayable mandatory product status values           | Explicitly required before development (`SRS.md:624`); mandatory product/order status rules already exist (`BUSINESS-RULES.md:30`, `:155`).                      | StatusBadge taxonomy, workflow actions, status history, DB constraints, E2E workflows. |
| P0       | `DEC-022`: duplicate-listing rules, content guidelines, tax source of truth, commission examples and reconciliation matching rules                                                     | Explicitly required before development (`SRS.md:625`); affects moderation, tax, finance and ledger evidence.                                                     | Moderation rules, tax/commission config, reconciliation UI, audit evidence.            |
| P0       | `DEC-006`: commission rules, settlement frequency, reserve/holdback and dispute policy                                                                                                 | Financial correctness and immutable ledger consequences (`SRS.md:609`; `DATABASE-ERD.md:817`, `:836-837`).                                                       | Finance workspace, commission config, settlement/payout views, dispute handling.       |
| P0       | Role-to-route authorization matrix and permission enforcement model                                                                                                                    | Backend RBAC is mandatory and frontend-only authorization is prohibited (`AGENTS.md:49-52`; `ACCEPTANCE-CRITERIA.md:125-126`; `SECURITY-ARCHITECTURE.md:78-85`). | Route guards, nav visibility, sensitive action controls, permission-denied behavior.   |
| P1       | `DEC-020` non-auth subset: numeric breakpoints, performance targets, availability/SLO, RPO/RTO, non-auth retention, page size and rate limits                                          | G4 resolved only auth values (`SRS.md:638`); performance acceptance cannot pass without thresholds (`PERFORMANCE-STRATEGY.md:255`).                              | Responsive implementation, load tests, alerting, retention jobs, pagination policy.    |
| P1       | API/data contracts for Admin routes                                                                                                                                                    | API design exists but design docs contain no route-to-endpoint/schema mapping (`API-DESIGN.md:86-113`, `:280-293`).                                              | Data display contracts, tables, filters, exports, audit integration.                   |
| P1       | Audit integration contract for recent activity and admin actions                                                                                                                       | Audit fields are documented (`ACCEPTANCE-CRITERIA.md:127`; `SECURITY-ARCHITECTURE.md:237-242`) but source/masking/retention are not integrated into design.      | Dashboard activity preview, audit log views, sensitive-data masking.                   |
| P1       | High-fidelity design sign-off and approved IA/route wording                                                                                                                            | `UX-REVIEW-001` and `UX-PRES-001-05` require review and design-to-criteria linkage (`SRS.md:682`; `ACCEPTANCE-CRITERIA.md:173`). No sign-off artifact was found. | UI implementation authorization.                                                       |
| P2       | Exact Admin URL slugs and duplicate `/configuration/system` route                                                                                                                      | Authority defines no UI slugs; design contains one duplicate route (`ADMIN-SITEMAP.md:133`, `:162`).                                                             | Final route table and breadcrumbs.                                                     |
| P2       | Toast/global notification and dialog pattern                                                                                                                                           | Notification requirements exist (`USER-STORIES.md:196-197`; `ACCEPTANCE-CRITERIA.md:278-279`) but no approved UI pattern.                                        | Feedback patterns beyond `SuccessNotice`.                                              |
| P2       | Documentation correction pass: add BR traceability, replace ambiguous `AC:17`, and resolve shared component/design-system scope wording                                                | Current traceability and boundary wording conflict with authority (`BUSINESS-RULES.md:267-277`; `ACCEPTANCE-CRITERIA.md:17`; `SYSTEM-ARCHITECTURE.md:83`).       | Documentation completeness; not UI runtime behavior.                                   |
| P2       | Screen-reader tooling and real route-focus verification approach                                                                                                                       | Accessibility annotations are required, but approved tooling is not recorded (`ACCEPTANCE-CRITERIA.md:172`, `:186`, `:188`).                                     | Accessibility verification evidence.                                                   |

## 5. Implementation readiness conclusion

Admin Portal UI implementation should not start until all P0 items are approved and the P1 route/API/audit/sign-off items are resolved or explicitly deferred by stakeholders.

The audit does not select values, statuses, routes, permissions or policies. It records only what authority documents state and what remains unresolved.

## Report boundary

This report modifies no requirements, ADRs, design documents or source code. It resolves no business decision. Stop for review before any UI implementation.
