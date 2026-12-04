# Admin Portal Sitemap

## Status

- Phase A design artifact.
- Documentation only; no UI, route, authentication, RBAC, API or backend behavior is implemented by this document.
- The navigation hierarchy was approved in the Phase A UX and Information Architecture plan and is recorded here for review before UI implementation.
- Route strings in this document are proposed Admin UI routes. They are not API paths and are not implemented by this change.

## Authority and constraints

- Documentation is the source of truth; do not invent business rules or silently change requirements (`AGENTS.md:25-41`).
- The Admin Portal is a separate permission-controlled frontend under G7 (`docs/requirements/SRS.md:641`) and `AC-AUTH-007` (`docs/requirements/ACCEPTANCE-CRITERIA.md:286`).
- Marketplace administrator and super administrator scopes drive the primary IA (`docs/requirements/SRS.md:68`, `docs/requirements/SRS.md:73`).
- Platform workspace scope comes from `ARC-PRES-003` (`docs/architecture/SYSTEM-ARCHITECTURE.md:81`).
- Support, Finance and Operations placement remains unresolved under `DEC-011` (`docs/requirements/SRS.md:614`; `docs/architecture/SYSTEM-ARCHITECTURE.md:68`, `docs/architecture/SYSTEM-ARCHITECTURE.md:92`; `docs/requirements/ACCEPTANCE-CRITERIA.md:169`).
- Preserve the blue/gray Admin identity from `apps/admin-web/app/globals.css:3-22`.
- No Vendor or Customer component imports; no shared component package.
- No navigable routes are defined for unresolved conditional sections.

## 1. Approved navigation hierarchy

```text
Admin Portal
├── Dashboard
│   └── Platform overview
├── Admin management
│   ├── Admins / sub-admins
│   ├── Roles and permissions
│   └── Security settings
├── Vendors
│   ├── Vendor queue
│   └── Vendor detail
├── Customers
│   ├── Customer queue
│   └── Customer detail
├── Catalogue
│   ├── Products
│   ├── Categories
│   └── Brands
├── Orders
│   ├── Orders overview
│   └── Order detail
├── Payments and returns
│   ├── Payments
│   ├── Refunds
│   └── Returns
├── Moderation
│   ├── Product moderation
│   ├── Review moderation
│   ├── Disputes
│   └── Fraud / compliance queue
├── Merchandising
│   ├── Coupons
│   ├── Banners
│   ├── Campaigns
│   ├── Homepage sections
│   ├── Content pages
│   └── Notification templates / suppression controls
├── Configuration
│   ├── Commissions and fees
│   ├── Tax rules
│   ├── Shipping rules
│   ├── Policies and serviceability
│   ├── Feature flags
│   └── System settings
├── Reports
│   ├── Sales / GMV / net revenue / AOV / conversion
│   ├── Vendor performance
│   ├── Product / catalogue quality
│   ├── Customers / cohorts
│   ├── Fulfilment / cancellation / delivery / returns
│   ├── Payments / refunds / reconciliation / tax
│   └── Export centre
├── Audit logs
│   ├── Audit search
│   ├── Admin actions
│   └── Status / event history
└── Conditional planning placeholders — unresolved
    ├── Support       [placement pending DEC-011]
    ├── Finance       [placement pending DEC-011]
    └── Operations    [placement pending DEC-011]
```

### Navigation grouping rationale

| Group                    | Inclusion basis                                                                                                         | Notes                                                                                                                     |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Dashboard                | `FR-ADM-001` (`SRS.md:251`), `US-ADMIN-001` (`USER-STORIES.md:93`), `AC-009-05` (`ACCEPTANCE-CRITERIA.md:129`)          | Platform KPI landing area. KPI visibility is role-permissioned in later phases; Phase A uses fictional placeholders only. |
| Admin management         | `FR-ADM-002` (`SRS.md:252`), `US-ADMIN-002` (`USER-STORIES.md:94`), `US-SUPERADMIN-002` (`USER-STORIES.md:159`)         | Covers admin/sub-admin creation, roles, permissions and super-admin security settings.                                    |
| Vendors                  | `FR-ADM-003` (`SRS.md:253`), `AC-ADMIN-001` (`ACCEPTANCE-CRITERIA.md:263`)                                              | Vendor queue/detail only. Vendor status labels and transitions remain `TBD — DEC-021`.                                    |
| Customers                | `FR-ADM-003` (`SRS.md:253`), `AC-ADMIN-001` (`ACCEPTANCE-CRITERIA.md:263`)                                              | Customer queue/detail only. No sensitive field display rules are invented.                                                |
| Catalogue                | `FR-ADM-003` (`SRS.md:253`), `FR-CAT-001`–`FR-CAT-010` (`SRS.md:102-111`)                                               | Products, categories and brands. Moderation actions remain in the Moderation group.                                       |
| Orders                   | `FR-ADM-003` (`SRS.md:253`), `FR-ORD-001`–`FR-ORD-009` (`SRS.md:212-220`)                                               | Overview/detail IA only. No order state machine is assumed.                                                               |
| Payments and returns     | `FR-ADM-003` (`SRS.md:253`), `FR-PAY-004`–`FR-PAY-009` (`SRS.md:187-192`), `FR-RET-001`–`FR-RET-008` (`SRS.md:238-245`) | Payment, refund and return pages. Finance workspace ownership remains unresolved.                                         |
| Moderation               | `FR-ADM-006` (`SRS.md:256`), `FR-CAT-007` (`SRS.md:108`), `FR-REV-003` (`SRS.md:278`)                                   | Queues only. Duplicate-listing/content rules remain `TBD — DEC-022`.                                                      |
| Merchandising            | `FR-ADM-005` (`SRS.md:255`), `US-ADMIN-005` (`USER-STORIES.md:97`), `US-ADMIN-009` (`USER-STORIES.md:197`)              | Content and communication configuration. No campaign values or message content are defined.                               |
| Configuration            | `FR-ADM-004` (`SRS.md:254`), `FR-ADM-007` (`SRS.md:257`), `AC-ADMIN-002` (`ACCEPTANCE-CRITERIA.md:264`)                 | Rule and flag containers only. Commission, tax, shipping and numeric values remain decision-dependent.                    |
| Reports                  | `FR-BI-001`–`FR-BI-007` (`SRS.md:307-313`), `AC-BI-001` (`ACCEPTANCE-CRITERIA.md:260`)                                  | Report categories are derived from documented report types; no metric values or filters are invented.                     |
| Audit logs               | `FR-ADM-007` (`SRS.md:257`), `US-SUPERADMIN-003` (`USER-STORIES.md:160`), `AC-009-03` (`ACCEPTANCE-CRITERIA.md:127`)    | Search/history surface for actor, action, object, time and outcome.                                                       |
| Conditional placeholders | `DEC-011` (`SRS.md:614`), `ARC-PRES-RULE-004` (`SYSTEM-ARCHITECTURE.md:92`)                                             | Not finalized as routes, portals or subareas.                                                                             |

## 2. Route hierarchy

### Current application baseline

The current Admin app contains only sample auth/access routes:

- `/` redirects to `/login` (`apps/admin-web/app/page.tsx:1-5`).
- `/login`, `/forgot-password`, `/mfa` and `/unauthorized` render sample-only auth/access screens.
- No `middleware.ts`, API client, session reads, role checks or route guards are present.

Phase A documentation does not change this baseline.

### Phase A preview route set

| Route                | Purpose                                                                 | Status                                                    |
| -------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------- |
| `/preview/dashboard` | Static dashboard wireframe implementation target with fictional content | Proposed only; not implemented by this documentation task |
| `/preview/shell`     | Optional shell/navigation specimen target                               | Proposed only; not implemented by this documentation task |
| `/unauthorized`      | Existing static denied-state specimen                                   | Existing sample-only route; no real enforcement           |

### Future logical route map

These routes describe the planned information architecture only. They are not API paths and must not be treated as approved implementation work until a later UI phase is authorized.

| Group                | Proposed route                        | Page purpose                                                      | Requirement basis                          |
| -------------------- | ------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------ |
| Dashboard            | `/`                                   | Platform overview landing page                                    | `FR-ADM-001`, `AC-009-05`                  |
| Admin management     | `/admins`                             | Admin/sub-admin list                                              | `FR-ADM-002`                               |
| Admin management     | `/admins/new`                         | Create admin/sub-admin shell                                      | `US-ADMIN-002`                             |
| Admin management     | `/admins/[id]/permissions`            | Fine-grained permission assignment view                           | `FR-ADM-002`, `AC-SEC-001`                 |
| Admin management     | `/configuration/system`               | System/security settings entry point for super-admin scope        | `US-SUPERADMIN-001`, `US-SUPERADMIN-003`   |
| Vendors              | `/vendors`                            | Vendor management queue                                           | `FR-ADM-003`, `API:287`                    |
| Vendors              | `/vendors/[id]`                       | Vendor detail and event-history placeholder                       | `FR-ADM-003`                               |
| Customers            | `/customers`                          | Customer management queue                                         | `FR-ADM-003`                               |
| Customers            | `/customers/[id]`                     | Customer detail placeholder                                       | `FR-ADM-003`                               |
| Catalogue            | `/catalogue/products`                 | Product management queue                                          | `FR-ADM-003`, `FR-CAT-001`–`FR-CAT-010`    |
| Catalogue            | `/catalogue/categories`               | Category hierarchy view                                           | `FR-CAT-002`                               |
| Catalogue            | `/catalogue/brands`                   | Brand management view                                             | `FR-CAT-003`                               |
| Orders               | `/orders`                             | Orders overview/list                                              | `FR-ADM-003`, `FR-ORD-008`                 |
| Orders               | `/orders/[id]`                        | Order detail                                                      | `FR-ORD-004`, `FR-ORD-005`                 |
| Payments and returns | `/payments-and-returns/payments`      | Payment status overview                                           | `FR-PAY-003`                               |
| Payments and returns | `/payments-and-returns/refunds`       | Refund overview                                                   | `FR-PAY-004`                               |
| Payments and returns | `/payments-and-returns/returns`       | Return overview                                                   | `FR-RET-001`–`FR-RET-008`                  |
| Moderation           | `/moderation/products`                | Product moderation queue                                          | `FR-CAT-007`, `AC-003-03`                  |
| Moderation           | `/moderation/reviews`                 | Flagged review queue                                              | `FR-REV-003`, `AC-REV-002`                 |
| Moderation           | `/moderation/disputes`                | Dispute queue                                                     | `FR-SUP-005`, `AC-SUP-002`                 |
| Moderation           | `/moderation/fraud`                   | Manual fraud/compliance review queue                              | `FR-COMP-007`, `AC-SEC-004`                |
| Merchandising        | `/merchandising/coupons`              | Coupon management                                                 | `FR-ADM-005`                               |
| Merchandising        | `/merchandising/banners`              | Banner management                                                 | `FR-ADM-005`, `AC-CMS-001`                 |
| Merchandising        | `/merchandising/campaigns`            | Campaign management                                               | `FR-ADM-005`, `AC-CMS-001`                 |
| Merchandising        | `/merchandising/home-sections`        | Homepage section management                                       | `AC-CMS-001`                               |
| Merchandising        | `/merchandising/pages`                | Static/content page management                                    | `AC-CMS-001`                               |
| Merchandising        | `/merchandising/notifications`        | Templates, bounce handling, suppression list and consent controls | `US-ADMIN-009`, `AC-MKT-001`, `AC-MKT-002` |
| Configuration        | `/configuration/commissions-and-fees` | Commission/fee configuration shell                                | `FR-ADM-004`, `DEC-006`, `DEC-022`         |
| Configuration        | `/configuration/tax`                  | Tax configuration shell                                           | `FR-ADM-004`, `DEC-001`, `DEC-022`         |
| Configuration        | `/configuration/shipping`             | Shipping/serviceability configuration shell                       | `FR-ADM-004`, `DEC-005`                    |
| Configuration        | `/configuration/policies`             | Policy configuration shell                                        | `FR-ADM-004`                               |
| Configuration        | `/configuration/serviceability`       | Serviceability configuration shell                                | `FR-ADM-004`                               |
| Configuration        | `/configuration/features`             | Feature flag shell                                                | `FR-ADM-007`, `AC-009-04`                  |
| Configuration        | `/configuration/system`               | System settings shell                                             | `US-SUPERADMIN-001`                        |
| Reports              | `/reports/sales`                      | Sales/GMV/net revenue/AOV/conversion report                       | `FR-BI-001`                                |
| Reports              | `/reports/vendors`                    | Vendor performance report                                         | `FR-BI-002`                                |
| Reports              | `/reports/products`                   | Product/catalogue quality report                                  | `FR-BI-003`                                |
| Reports              | `/reports/customers`                  | Customer/cohort report                                            | `FR-BI-004`                                |
| Reports              | `/reports/fulfilment`                 | Fulfilment/cancellation/delivery/return analytics                 | `FR-BI-005`                                |
| Reports              | `/reports/finance`                    | Payment/refund/reconciliation/tax report                          | `FR-BI-006`                                |
| Reports              | `/reports/exports`                    | Async export status/download shell                                | `FR-BI-007`, `ARC-ASYNC-005`               |
| Audit logs           | `/audit-logs`                         | Audit search                                                      | `SEC-AUDIT-001`, `AC-009-03`               |
| Audit logs           | `/audit-logs/admin-actions`           | Admin action history                                              | `US-SUPERADMIN-003`                        |
| Audit logs           | `/audit-logs/events`                  | Status/event history                                              | `SEC-AUDIT-004`                            |

### Conditional unresolved route policy

| Conditional section | DEC-011 status                                | Route policy                                             |
| ------------------- | --------------------------------------------- | -------------------------------------------------------- |
| Support             | Unresolved: dedicated portal vs Admin subarea | No `/support/*` route in Phase A; planning label only    |
| Finance             | Unresolved: dedicated portal vs Admin subarea | No `/finance/*` route in Phase A; planning label only    |
| Operations          | Unresolved: dedicated portal vs Admin subarea | No `/operations/*` route in Phase A; planning label only |

## 3. Active navigation behavior

| Behavior                 | Required treatment                                                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Current page             | Active nav item uses Admin blue/gray emphasis from `globals.css` and exposes `aria-current="page"`.                                                                      |
| Parent expansion         | The owning group remains expanded while any descendant page is active.                                                                                                   |
| Breadcrumbs              | Breadcrumbs reflect the approved hierarchy, not the unresolved conditional placeholders.                                                                                 |
| Keyboard focus           | Focus remains visible using the global `:focus-visible` rule (`globals.css:49-52`).                                                                                      |
| Hover and focus states   | Controls use Admin theme tokens only; no new palette or Vendor/Customer styling.                                                                                         |
| Preview mode             | All Phase A navigable specimens are labeled preview-only; fictional data must be visibly marked.                                                                         |
| Permission-aware display | Future phases may hide or disable nav items by role, but UI state is never authoritative authorization. Backend RBAC remains mandatory (`AGENTS.md:49-52`, `AC-009-01`). |
| Unresolved sections      | Rendered as non-interactive planning labels in diagrams only; no link, route, button or click target.                                                                    |
| Deep links               | Future deep links must resolve to an approved route from the table above; unresolved sections have no deep links.                                                        |
| Route changes            | Breadcrumbs, active item and document focus behavior are specified in `ADMIN-ACCESSIBILITY-SPEC.md`.                                                                     |

## 4. Requirement traceability

| Sitemap section                 | Requirement IDs                                                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Approved navigation hierarchy   | `SRS-PORTAL-003` (`SRS.md:86`), G7 (`SRS.md:641`), `ARC-PRES-003` (`SYSTEM-ARCHITECTURE.md:81`), `FR-ADM-001`–`FR-ADM-007` (`SRS.md:251-257`)                |
| Admin management group          | `FR-ADM-002` (`SRS.md:252`), `US-ADMIN-002` (`USER-STORIES.md:94`), `US-SUPERADMIN-002` (`USER-STORIES.md:159`), `AC-SEC-001` (`ACCEPTANCE-CRITERIA.md:265`) |
| Marketplace management groups   | `FR-ADM-003` (`SRS.md:253`), `US-ADMIN-003` (`USER-STORIES.md:95`), `AC-ADMIN-001` (`ACCEPTANCE-CRITERIA.md:263`)                                            |
| Configuration group             | `FR-ADM-004`, `FR-ADM-007` (`SRS.md:254`, `257`), `AC-ADMIN-002` (`ACCEPTANCE-CRITERIA.md:264`)                                                              |
| Merchandising group             | `FR-ADM-005` (`SRS.md:255`), `US-ADMIN-005` (`USER-STORIES.md:97`), `US-ADMIN-009` (`USER-STORIES.md:197`), `AC-CMS-001` (`ACCEPTANCE-CRITERIA.md:259`)      |
| Moderation group                | `FR-ADM-006` (`SRS.md:256`), `FR-CAT-007` (`SRS.md:108`), `FR-REV-003` (`SRS.md:278`), `AC-003-03` (`ACCEPTANCE-CRITERIA.md:55`)                             |
| Reports group                   | `FR-BI-001`–`FR-BI-007` (`SRS.md:307-313`), `AC-BI-001` (`ACCEPTANCE-CRITERIA.md:260`)                                                                       |
| Audit logs group                | `FR-ADM-007` (`SRS.md:257`), `US-SUPERADMIN-003` (`USER-STORIES.md:160`), `AC-009-03` (`ACCEPTANCE-CRITERIA.md:127`)                                         |
| Conditional unresolved sections | `DEC-011` (`SRS.md:614`), `ARC-PRES-RULE-004` (`SYSTEM-ARCHITECTURE.md:92`), `UX-PRES-001-01` (`ACCEPTANCE-CRITERIA.md:169`)                                 |
| Active navigation and states    | `UX-IA-001` (`SRS.md:677`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`), `UX-STATE-001` (`SRS.md:681`)                                                   |
| Accessibility and focus         | `UX-PRES-001-04` (`ACCEPTANCE-CRITERIA.md:172`), `AC-ACC-001-01`–`04` (`ACCEPTANCE-CRITERIA.md:141-144`), `globals.css:49-67`                                |
| Backend authorization boundary  | `AGENTS.md:49-52`, `AC-009-01` (`ACCEPTANCE-CRITERIA.md:125`), `AC-AUTH-007` (`ACCEPTANCE-CRITERIA.md:286`)                                                  |

## 5. Unresolved decisions and design gaps

| Item                 | Impact                                                                                         | Treatment in this document                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `DEC-011`            | Support, Finance and Operations portal/subarea placement unresolved                            | Plan placeholders only; no routes or navigation targets                    |
| `DEC-020`            | Numeric responsive breakpoints and NFR thresholds unresolved                                   | No pixel breakpoints or numeric layout values specified                    |
| `DEC-021`            | Order, payment, refund, return, shipment, vendor and product state machines unresolved         | No status labels, transitions or workflow actions specified                |
| `DEC-022`            | Duplicate-listing, content, tax source, commission example and reconciliation rules unresolved | No moderation, tax, commission or reconciliation values specified          |
| `DEC-006`            | Commission rules and settlement values unresolved                                              | Configuration route is a container only                                    |
| Exact URL slugs      | Authoritative docs define no Admin UI paths                                                    | All routes are proposed logical paths pending review                       |
| Role-to-route matrix | Detailed permission mapping is backend-dependent                                               | Active navigation behavior is display-level only; backend RBAC is deferred |
| Deep-link behavior   | No approved route guard or session architecture exists yet                                     | Defined as future behavior; no implementation in Phase A                   |

## 6. Review boundary

This document completes IA and navigation specification only. It does not authorize implementing routes, components, auth, RBAC, API calls, backend mutations or Vendor/Customer changes. Stop for review before UI implementation.
