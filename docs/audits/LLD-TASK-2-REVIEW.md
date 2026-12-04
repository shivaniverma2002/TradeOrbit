# LLD Task 2 Review File — System Component Architecture

**Implementation readiness:** Not approved for implementation
**Authoritative source:** `docs/requirements/Task_2_Complete_Ecommerce_Marketplace_Specification.pdf`
**Canonical requirements:** `docs/requirements/SRS.md`
**Primary architecture source:** `docs/architecture/SYSTEM-ARCHITECTURE.md`
**Report scope:** Review artifact for the 10-part System Architecture LLD program. This is not the original project Task 2 PDF verification report.

This file was created after explicit user request. Earlier LLD Task 1 and Task 2 outputs were delivered read-only. This review artifact does not constitute implementation evidence.

---

## 1. Executive review status

| Area | Result | Notes |
|---|---|---|
| Component inventory | Ready for review | Derived from canonical `ARC-DOMAIN` module table at `docs/architecture/SYSTEM-ARCHITECTURE.md:98-130`. |
| Frontend boundaries | Ready for review | Three independent Next.js apps plus optional mobile; centralized auth remains backend-owned. |
| Backend boundaries | Ready for review | One NestJS modular monolith; no microservices in current architecture. |
| Data boundaries | Ready for review with gaps | PostgreSQL system of record; conceptual ERD is not physical DDL. Auth/outbox/audit model gaps remain. |
| Async and outbox boundary | Ready for review | Transactional outbox architecture (REC-001) is APPROVED; canonical source documentation still needs alignment. Detailed publisher retry/DLQ/retention/concurrency/replay policy remains a separate design task. |
| Recommendation policies | Pending explicit approval | REC-005 (audit-write failure blocks sensitive actions) and REC-006 (cache fallback and Redis session failure behavior) remain recommendations, not approved policies. |
| Authorization boundary | Ready for review | Centralized backend RBAC, ownership, session, CSRF, MFA, unverified-session, and step-up controls. |
| Provider boundary | Ready for review | Provider-specific formats remain inside adapters. |
| Business decisions | Blocked | Most `DEC-001`–`DEC-024` items remain unresolved. No values were invented. |
| Implementation evidence | Absent | No application code, Prisma schema, migrations, tests, Docker configuration, or OpenAPI artifact is claimed. |

**Review decision:** Pending human approval.

---

## 2. Scope

### In scope

- Component inventory and responsibility boundaries.
- Frontend application boundaries.
- NestJS modular-monolith boundary map.
- PostgreSQL, Redis, BullMQ, object storage, CDN, and integration adapter placement.
- Transactional outbox and worker boundary.
- Failure boundaries and degraded behavior.
- Traceability to canonical architecture and requirements.
- Conflicts, unresolved decisions, and review checklist.

### Out of scope

- Application source code.
- Prisma schema, SQL DDL, migrations, or seed data.
- Endpoint-level request/response contracts.
- UI page/component implementation.
- Provider credentials, contracts, tax rates, commission values, settlement schedules, SLA values, or capacity targets.
- Claims that tests, builds, deployments, or runtime verification were executed.

---

## 3. Status vocabulary

| Label | Meaning |
|---|---|
| **Approved** | Approved in canonical documentation, G1–G8, `AGENTS.md`, or prior human-approved LLD decision. |
| **Recommendation** | Recommended architecture direction that still needs final confirmation. |
| **Unresolved** | Source documentation explicitly leaves the value, provider, topology, threshold, or state decision open. |
| **Contradiction** | Source documents contain stale or conflicting status text; preserve and resolve through human decision. |

---

## 4. Approved baseline

| Decision | Status | Review note | Source |
|---|---|---|---|
| Begin with one NestJS modular monolith | Approved for LLD baseline | Source labels monolith as Recommendation; LLD program accepted it as baseline. | `SYSTEM-ARCHITECTURE.md:19-30`, `SRS.md:421-436` |
| No microservices in current architecture | Approved for LLD baseline | Future extraction candidates are not current scope. | `SYSTEM-ARCHITECTURE.md:286-297` |
| Three independent Next.js apps | Approved | `apps/customer-web/`, `apps/vendor-web/`, `apps/admin-web/`. | `SRS.md:629-642`, `SYSTEM-ARCHITECTURE.md:73-92` |
| Centralized backend auth and authorization | Approved | No frontend-only authorization and no second identity authority. | `SECURITY-ARCHITECTURE.md:74-101`, `SRS.md:629-642` |
| G7 separate admin portal | Approved | Shared principal, RBAC, session store, CSRF policy, audit pipeline, and PostgreSQL. | `SRS.md:641`, `SYSTEM-ARCHITECTURE.md:66-70` |
| PostgreSQL system of record | Approved | Conceptual ERD is not physical DDL. | `DATABASE-ERD.md:8-10,22-33`, `SRS.md:444` |
| Prisma ORM | Approved | Prisma is approved. `DEC-013` is a stale documentation conflict requiring correction, not a pending technical approval. | `SRS.md:403,616`, `AGENTS.md` |
| Redis for sessions, caching, rate limiting, supporting operations | Approved | Approved architecture baseline: sessions (G2), caching, rate limiting, short-lived operational state and queues. Detailed cache policies and failure/fallback behavior are tracked separately under REC-006. | `SRS.md:404,636`, `SYSTEM-ARCHITECTURE.md:26,174`, `SECURITY-ARCHITECTURE.md:45` |
| BullMQ background jobs | Approved for LLD baseline | Source stack names Redis + BullMQ; no queue names or tuning values are defined. | `SRS.md:404` |
| REST with OpenAPI | Approved | Versioned `/api/v1/...` contract surface. | `API-DESIGN.md:19-31` |
| pnpm workspaces | Approved | `pnpm-lock.yaml` is absent and must not be generated without explicit approval. | `SRS.md:642`, `AGENTS.md`, `AUTHENTICATION-IMPLEMENTATION-PLAN.md:39,647,670` |
| Transactional outbox (REC-001) | APPROVED | Explicitly approved by the user. Canonical source documentation still needs alignment (`ARC-ASYNC-001` remains `Recommendation`). Physical outbox entity is a Database LLD handoff. | `SYSTEM-ARCHITECTURE.md:134-165`, `DATABASE-ERD.md:771-809` |

### 4.1 LLD decision register

| ID | Decision | LLD status | Note |
|---|---|---|---|
| REC-001 | Transactional outbox architecture | **APPROVED** | Explicitly approved by the user; no further approval is requested. Canonical source documentation still needs alignment. |
| REC-005 | Audit-write failure blocks sensitive actions | RECOMMENDATION — pending explicit approval | Not an approved mandatory policy. |
| REC-006 | Cache fallback and Redis session failure behavior | RECOMMENDATION — pending explicit approval | Not an approved mandatory policy. |

---

## 5. Component architecture

```mermaid
flowchart LR
    Guest[Guest visitor] --> CW[apps/customer-web]
    Customer[Customer] --> CW
    Vendor[Vendor / staff] --> VW[apps/vendor-web]
    Admin[Admin / support / finance / warehouse / delivery] --> AW[apps/admin-web]

    CW --> API[/api/v1 REST API/]
    VW --> API
    AW --> API

    API --> ID[Identity / Session / MFA / Authorization]
    API --> DOM[Domain modules]
    DOM --> PG[(PostgreSQL)]
    DOM --> REDIS[(Redis)]
    DOM --> OUT[(Outbox records)]
    OUT --> WORKER[Worker process]
    WORKER --> REDIS
    WORKER --> PG
    DOM --> AD[Integration adapters]
    AD --> PAY[Payment provider]
    AD --> SHIP[Courier / logistics]
    AD --> MSG[Email / SMS / push]
    AD --> TAX[Tax / invoicing]
    AD --> ANA[Analytics / ERP / CRM]
```

### 5.1 Frontend boundaries

| Surface | Boundary | Status | Source |
|---|---|---|---|
| Customer storefront | Public catalogue, search, product detail, cart, checkout, account, orders, returns, reviews, support entry points, SEO pages. | Mandatory | `SYSTEM-ARCHITECTURE.md:79` |
| Vendor portal | Onboarding, KYC, store profile, products, inventory, prices, orders, shipments, returns, commissions, payouts, staff management. | Mandatory | `SYSTEM-ARCHITECTURE.md:80` |
| Admin portal | Platform dashboards, moderation, configuration, audit, and role-aware operational subareas. Separate frontend, centralized auth. | Mandatory under G7 | `SYSTEM-ARCHITECTURE.md:81` |
| Optional mobile apps | Shared versioned API contracts; mobile-specific endpoints require justification. | Conditional | `SYSTEM-ARCHITECTURE.md:82,91`, `SRS.md:619,627` |
| Design system | Shared accessible components, responsive patterns, error/loading/empty/success states. | Mandatory | `SYSTEM-ARCHITECTURE.md:83`, `AGENTS.md` |

**Boundary rules**

- Clients do not calculate authoritative totals, tax, commission, or stock commitments.
- Sensitive admin actions require server-side permission checks and approved step-up authentication.
- Web and optional mobile use the same API contract surface.
- Remaining operational workspace decomposition is unresolved under `DEC-011`.

### 5.2 Backend domain boundaries

Canonical modules come from `SYSTEM-ARCHITECTURE.md:98-130`.

| Domain module group | Owns | Consumes / publishes |
|---|---|---|
| Identity and access | Users, credentials, roles, permissions, consents linkage | Publishes user/role events |
| Vendor management | Vendor applications, KYC state, store profiles, staff invitations, status history | Publishes vendor status events |
| Catalogue | Products, variants, media, categories, brands, attributes, groups, moderation state | Publishes product visibility/index events |
| Pricing, tax, promotions | Prices, coupons, campaigns, rules, calculation audit records | Uses catalogue/customer context |
| Cart | Cart lines, saved-for-later state, cart persistence | Uses catalogue/pricing/inventory |
| Checkout and order placement | Checkout sessions, idempotency, reservation intent, checkout orchestration | Orchestrates checkout only; calls Inventory, Orders and Payments through their owned interfaces. It does not write their data or state transitions directly. Publishes order-placed events. |
| Inventory and warehouse | Stock balances, reservations, movements, locations, low-stock state | Publishes stock-changed/reservation-expired events |
| Orders and fulfilment | Parent orders, fulfilment units, status history, invoices, internal notes | Publishes order-status events |
| Shipping and logistics | Shipments, labels, tracking, milestones, exceptions | Uses provider adapter; publishes shipment-status events |
| Payments and refunds | Payment attempts, provider references, refund state, webhook records | Publishes payment/refund events |
| Finance and settlements | Immutable ledger, commission results, settlements, payouts, statements | Uses payment/order/refund data |
| Returns and exchanges | Return requests, approvals, pickup, inspection, disposition, replacements | Uses order/inventory/payment/finance |
| Support and disputes | Tickets, messages, internal notes, disputes, SLA state | Uses order/payment/return/vendor context |
| Marketing and notifications | Campaigns, segments, notification events, consent-aware templates | Uses customer/order/product events |
| Content and SEO | Pages, banners, navigation, redirects, SEO metadata, sitemap inputs | Publishes content-change events |
| Reporting and BI | Reporting models, export jobs, dashboard queries | Consumes read models/events |
| Platform configuration | Feature flags, configuration, admin permission linkage, operational controls | Publishes configuration-change events |
| Audit and compliance | Audit records, sensitive-action history, event history views | Consumes protected action events |
| Integration adapters | Provider-specific mapping, signing, retries, normalization | Used by payment/shipping/tax/messaging modules |

**Boundary rules**

- A module owns its data; other modules access it through application interfaces or published events, not direct cross-module writes.
- Checkout orchestrates the checkout flow only. Inventory, Orders and Payments retain ownership of their respective data and state transitions; Checkout performs no direct cross-module writes.
- Checkout, stock reservation, payment-state transition, refund, and ledger operations are transactional and idempotent.
- Provider-specific formats stay inside integration adapters.
- Reporting never bypasses authorization.
- Status machines are centralized in the owning domain; exact states remain unresolved under `DEC-021`.

### 5.3 Infrastructure and data components

| Component | Role | Status | Notes |
|---|---|---|---|
| PostgreSQL | System of record | Approved | Business data, status histories, immutable ledger, idempotency records, durable auth metadata. |
| Redis | Sessions, caching, rate limiting, supporting operational state, queues | Approved | Approved architecture baseline. Detailed cache policies and failure/fallback behavior are not approved here and remain REC-006 recommendations. |
| BullMQ | Background jobs | Approved for LLD baseline | No job names, concurrency, priorities, retry counts, or payload schemas are defined. |
| Outbox publisher | Reads committed outbox events and enqueues BullMQ jobs | Approved (REC-001) | Detailed retry/backoff, DLQ, retention, concurrency and replay policy requires design and approval. |
| Object storage | Product media, private documents | Recommended baseline | Public media uses CDN-friendly references; private documents use signed URLs. |
| CDN/edge | Public static/media delivery | Recommended baseline | Confidential/restricted data is not public cache content. |
| Search index | Optional escalation from PostgreSQL full-text | Conditional | Threshold and quality targets unresolved under `DEC-015` / `DEC-023`. |
| Worker process | Outbox job consumption, webhooks, notifications, exports, scheduled jobs | Recommended | Separate deployment unit recommended. |
| Integration adapters | Payment, shipping, messaging, tax, analytics/ERP/CRM | Mandatory capability | Provider choice and credential details are unresolved. |

---

## 6. Responsibility matrix

| Layer | Owns | Must not own |
|---|---|---|
| Controller / API layer | Route mapping, DTO validation boundary, auth guard declaration, response envelope | Business rules, transaction scope, direct repository access |
| Application layer | Use-case orchestration, transaction boundaries, idempotency checks, module interface calls | HTTP concerns, provider protocol details |
| Domain layer | Entities, value objects, policies, state-transition rules | Prisma, Redis, NestJS request/response objects |
| Infrastructure layer | Prisma repositories, Redis clients, BullMQ producers, adapters, outbox publisher | Business decisions |
| Worker layer | Idempotent async handlers, retries, DLQ processing, scheduled jobs | Client-authoritative state changes |
| Integration adapter layer | Provider mapping, signing, retries, normalization | Domain state ownership |

---

## 7. Transactional outbox and worker boundary

```mermaid
sequenceDiagram
    participant Client as Client
    participant API as API use-case
    participant DB as PostgreSQL
    participant Publisher as Outbox publisher
    participant Worker as Worker process

    Client->>API: Submit sensitive operation with Idempotency-Key
    API->>DB: BEGIN transaction
    API->>DB: business writes + idempotency record + outbox record
    DB-->>API: COMMIT
    API-->>Client: sanitized result
    Publisher->>DB: read committed outbox events
    Publisher->>Worker: enqueue BullMQ job
    Worker->>DB: apply side effect idempotently
```

### Approved architecture (REC-001)

| Element | Approved boundary |
|---|---|
| Outbox persistence | The owning domain transaction persists the outbox record in the same PostgreSQL transaction as the business write. |
| Publisher | A separate publisher reads only committed outbox events. |
| Job enqueueing | The publisher enqueues BullMQ jobs for workers. |
| Consumers | Consumers handle duplicate delivery idempotently. |
| Webhooks | Webhook events are signature-verified, persisted, deduplicated, and processed idempotently. |
| Domain services | Do not directly publish reliable side effects to BullMQ. |

### Requires detailed design and approval

- Retry/backoff policy.
- DLQ configuration.
- Outbox/event retention.
- Publisher and consumer concurrency.
- Replay policy.

These are unresolved implementation details, not approved mandatory settings. No explicit at-least-once transport guarantee is documented; do not assume one.

### Database LLD handoff

The conceptual ERD has no dedicated physical outbox entity. Physical outbox, audit and authentication entities are handoff items for the Database LLD; do not treat the conceptual ERD as physical DDL.

Sources: `SYSTEM-ARCHITECTURE.md:134-165`, `API-DESIGN.md:421-453`, `PERFORMANCE-STRATEGY.md:197-207`, `DATABASE-ERD.md:771-809`.

---

## 8. Failure boundaries and degraded behavior

| Failure | Boundary behavior | Status |
|---|---|---|
| Duplicate checkout submit | Idempotency key returns original result or conflict; only one order and reservation. | Mandatory |
| Stock contention | Atomic reservation; no oversell beyond agreed rules. Rules unresolved under `DEC-021`. | Partially defined |
| Failed/expired checkout | Release reservation once and write outbox event. | Mandatory |
| Payment provider outage | Accurate pending/failed state; no success claim before verified provider state. | Mandatory |
| Webhook replay | Persist event, dedupe by provider event ID, process business effect at most once. | Mandatory |
| Queue backlog | Monitor depth, age, processing rate, oldest job age; alert and DLQ unprocessable jobs. | Mandatory |
| Search index lag | Update search documents after approved catalogue visibility changes; initial search may use PostgreSQL full-text. | Recommendation |
| Cache stale data | Invalidate on product visibility, price/promotion, inventory, content, vendor status, and config changes. | Approved baseline for Redis caching; detailed cache policy is REC-006, pending approval |
| Redis session store failure | Candidate fallback/fail-closed behavior on protected requests; test revocation and session-store latency. | REC-006 recommendation — pending explicit approval |
| Audit-write failure on sensitive action | Candidate behavior: block the sensitive action when the audit write fails. | REC-005 recommendation — pending explicit approval |
| Email/SMS/push provider failure | Queue with bounded retries and DLQ; do not roll back committed business transactions. | Mandatory capability |

REC-005 and REC-006 are recommendations pending explicit approval. They are not approved mandatory policies; G1–G8 and other approved decisions are unchanged.

---

## 9. Traceability

| Review area | Source anchors |
|---|---|
| Architecture intent | `SYSTEM-ARCHITECTURE.md:19-30` |
| System context | `SYSTEM-ARCHITECTURE.md:34-69` |
| Presentation boundaries | `SYSTEM-ARCHITECTURE.md:73-92` |
| Domain modules | `SYSTEM-ARCHITECTURE.md:96-130` |
| Async architecture | `SYSTEM-ARCHITECTURE.md:134-165` |
| Data architecture | `DATABASE-ERD.md:8-33,822-891` |
| Transaction boundaries | `DATABASE-ERD.md:847-858`, `BUSINESS-RULES.md:116-126` |
| API boundaries | `API-DESIGN.md:19-31,71-145,312-380` |
| Auth boundaries | `SECURITY-ARCHITECTURE.md:36-101`, `AUTHENTICATION-IMPLEMENTATION-PLAN.md:139-163,232-276` |
| G1–G8 decisions | `SRS.md:629-642` |
| Performance and observability | `PERFORMANCE-STRATEGY.md:20-35,197-238` |
| Unresolved decisions | `SRS.md:598-627`, `COMPLETE-PROJECT-AUDIT.md:42-57` |

---

## 10. Review findings

| ID | Status | Finding | Required action |
|---|---|---|---|
| R-01 | Ready | Component inventory matches canonical `ARC-DOMAIN` modules. | Approve module list. |
| R-02 | Ready | No microservices are introduced; modular monolith remains current baseline. | Approve current boundary. |
| R-03 | Ready | Three frontend applications are separated from backend via versioned API. | Approve boundary. |
| R-04 | Ready | Admin portal is separate but shares centralized auth and PostgreSQL. | Approve G7 implementation boundary. |
| R-05 | Approved | Transactional outbox architecture (REC-001) is APPROVED; canonical source still labels `ARC-ASYNC-001` as Recommendation. | Align canonical source documentation; no further outbox approval request. Detailed publisher policy remains a separate design task. |
| R-06 | Contradiction (documentation only) | Prisma is approved; `DEC-013` at `SRS.md:616` is a stale documentation conflict. | Correct stale `DEC-013` documentation; no technical approval is pending. |
| R-07 | Blocked | Most business decisions remain unresolved. | Do not implement dependent behavior until decisions are recorded. |
| R-08 | Blocked | Numeric rate limits, page sizes, SLOs, RPO/RTO, capacity, and hosting topology are unresolved. | Record decision values or keep features decision-gated. |
| R-09 | Clarification | Auth error-code precedence and pipeline branch details are not fully reconciled. | Confirm public error-code behavior for G3, rate limiting, session expiry, and unauthenticated requests. |
| R-10 | Gap | Conceptual ERD lacks explicit physical outbox, audit, and authentication entities. | Handoff to Database LLD; do not treat ERD as physical schema. |
| R-11 | Ready | Provider-specific logic is confined to integration adapters. | Approve adapter boundary. |
| R-12 | Ready | No implementation claims were made. | Keep as review artifact only. |
| R-13 | Recommendation | REC-005 (audit-write failure blocks sensitive actions) and REC-006 (cache fallback and Redis session failure behavior) are pending explicit approval. | Do not treat as approved mandatory policies; record explicit approval or rejection. |
| R-14 | Clarification | Checkout orchestrates checkout; Inventory, Orders and Payments retain data and state ownership. | Preserve the no-direct-cross-module-writes boundary. |

---

## 11. Human approval requests

1. Approve or reject the component architecture in this file.
2. Correct stale `DEC-013` documentation in canonical SRS to reflect Prisma approval (documentation correction only; Prisma is already approved).
3. Documentation follow-up only: align canonical source documentation with approved REC-001 (transactional outbox); no further approval of the outbox architecture is requested.
4. Approve or reject REC-005 (audit-write failure blocks sensitive actions) and REC-006 (cache fallback and Redis session failure behavior). Both remain recommendations pending explicit approval.
5. Approve detailed outbox publisher retry/backoff, DLQ configuration, retention, concurrency and replay policy in a later detailed design task.
6. Record remaining `DEC-001`–`DEC-024` decisions before dependent implementation.
7. Confirm guest-order eligibility details under G5 before implementing guest claim behavior.
8. Confirm Google OAuth configuration and MFA encryption-key management before auth implementation.
9. Resolve non-auth retention and legal-hold policy before retention implementation.
10. Explicitly approve dependency installation before generating `pnpm-lock.yaml`.

---

## 12. Reviewer checklist

- [ ] Component inventory is complete and correctly named.
- [ ] Backend remains a modular monolith.
- [ ] Frontend boundaries match three approved apps.
- [ ] Admin portal uses centralized auth and shared PostgreSQL.
- [ ] Domain ownership boundaries are accepted.
- [ ] Checkout orchestrates checkout without direct writes to Inventory, Orders or Payments data.
- [ ] Transactional and idempotent operations are correctly identified.
- [ ] REC-001 transactional outbox is recorded as APPROVED; canonical source alignment is a documentation follow-up.
- [ ] Detailed outbox publisher policy (retry/backoff, DLQ, retention, concurrency, replay) remains pending design and approval.
- [ ] Prisma approval is recorded; stale `DEC-013` is a documentation correction, not a technical approval.
- [ ] REC-005 and REC-006 are not treated as approved mandatory policies.
- [ ] Missing physical outbox, audit and authentication entities are handed off to Database LLD.
- [ ] Provider adapters are correctly isolated.
- [ ] Worker responsibilities are accepted.
- [ ] Failure/degradation behavior is accepted.
- [ ] Unresolved decisions are explicitly accepted as blockers.
- [ ] No unresolved business value has been silently assumed.
- [ ] Reviewer approves progression to the next LLD task.

---

## 13. Approval record

| Field | Value |
|---|---|
| Reviewer | Pending |
| Review date | Pending |
| Decision | Approve / Approve with changes / Reject |
| Change requests | Pending |
| Follow-up LLD task authorization | Pending |
| Repository implementation authorization | Not granted by this file |
