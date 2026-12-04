# Admin Portal Wireframes

## Status

- Phase A design artifact.
- Documentation only; no UI source files are created or modified by this document.
- Wireframes describe structure and behavior, not final pixel measurements.
- All sample content is fictional and every preview surface must be clearly labeled.

## Visual baseline

Derived from `apps/admin-web/app/globals.css`:

| Concern             | Admin treatment                                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Background          | `steel-50` page background (`globals.css:17`, `globals.css:36`)                                                            |
| Primary text        | `ink-950` / `ink-900` (`globals.css:5-6`, `globals.css:37`)                                                                |
| Secondary text      | `ink-700` / `ink-500` (`globals.css:7-8`)                                                                                  |
| Admin brand         | `brand-50`, `brand-100`, `brand-200`, `brand-400`, `brand-500`, `brand-600`, `brand-700`, `brand-900` (`globals.css:9-16`) |
| Steel surfaces      | `steel-50`, `steel-100`, `steel-200`, `steel-800` (`globals.css:17-20`)                                                    |
| Panel shadow        | `--shadow-panel` (`globals.css:21`)                                                                                        |
| Control shadow      | `--shadow-control` (`globals.css:22`)                                                                                      |
| Panel radius        | `rounded-2xl`, matching existing panels                                                                                    |
| Control/card radius | `rounded-xl`, matching existing cards and controls                                                                         |
| Focus               | Global `3px` `brand-200` outline with `2px` offset (`globals.css:49-52`)                                                   |
| Motion              | Global reduced-motion reset (`globals.css:59-67`)                                                                          |
| Font                | `--font-sans` from the Admin theme (`globals.css:4`, `globals.css:38`)                                                     |

No Vendor or Customer visual tokens, components or imports are used.

## Wireframe conventions

- `[FICTIONAL]` means visible placeholder content that is not real data.
- `TBD` means a value must come from an unresolved decision; no value is proposed here.
- `PREVIEW ONLY` must be visible on all Phase A screens.
- No monetary values, dates, counts, percentages, trend directions, statuses, SLA values or workflow labels are invented.
- No numeric breakpoints are specified; exact responsive targets remain `TBD — DEC-020` (`docs/requirements/SRS.md:623`).
- No status labels or transitions are specified; exact state machines remain `TBD — DEC-021` (`docs/requirements/SRS.md:624`).

## AW-01 — Desktop Admin shell

Used for all approved Admin pages.

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ SKIP LINK: Skip to main content                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ TOPBAR                                                                       │
│ [BrandMark] Admin Portal [PREVIEW ONLY]  [Global search placeholder]         │
│                                          [Help placeholder] [User placeholder]│
├────────────────┬─────────────────────────────────────────────────────────────┤
│ SIDEBAR        │ BREADCRUMBS                                                 │
│ Dashboard      │ Admin Portal > [Section] > [Page]                           │
│ Admin mgmt     │                                                             │
│ Vendors        │ MAIN CONTENT                                                │
│ Customers      │ ┌─────────────────────────────────────────────────────────┐ │
│ Catalogue      │ │ Page title                                              │ │
│ Orders         │ │ Preview-only notice                                    │ │
│ Payments &     │ │                                                         │ │
│ Returns        │ │ Content region                                          │ │
│ Moderation     │ │                                                         │ │
│ Merchandising  │ └─────────────────────────────────────────────────────────┘ │
│ Configuration  │                                                             │
│ Reports        │                                                             │
│ Audit logs     │                                                             │
│ Conditional    │                                                             │
│ [UNRESOLVED]   │                                                             │
└────────────────┴─────────────────────────────────────────────────────────────┘
```

### Desktop shell requirements

- Sidebar is persistent and contains only approved groups.
- Conditional Support, Finance and Operations are non-interactive labels marked `UNRESOLVED — DEC-011`.
- Topbar separates branding, preview label, global utility placeholders and user placeholder.
- Breadcrumbs sit outside main content but before the page title.
- Main content uses the existing Admin `Container` pattern.
- Panels use `rounded-2xl` and `--shadow-panel`; controls and compact cards use `rounded-xl`.
- Active navigation uses Admin blue emphasis and `aria-current="page"`.

## AW-02 — Dashboard layout

Implements `FR-ADM-001` (`docs/requirements/SRS.md:251`) with fictional placeholders only.

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ BREADCRUMBS: Admin Portal > Dashboard                                        │
├──────────────────────────────────────────────────────────────────────────────┤
│ PREVIEW ONLY — ALL DATA ON THIS SCREEN IS FICTIONAL                          │
├──────────────────────────────────────────────────────────────────────────────┤
│ Platform overview                                                            │
│ [Date filter placeholder] [Scope filter placeholder] [No values applied]     │
├──────────────────────────────────────────────────────────────────────────────┤
│ KPI CARDS                                                                    │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                           │
│ │ Sales        │ │ Orders       │ │ Customers    │                           │
│ │ [FICTIONAL]  │ │ [FICTIONAL]  │ │ [FICTIONAL]  │                           │
│ │ —            │ │ —            │ │ —            │                           │
│ └──────────────┘ └──────────────┘ └──────────────┘                           │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                           │
│ │ Sellers      │ │ Inventory    │ │ Exceptions   │                           │
│ │ [FICTIONAL]  │ │ [FICTIONAL]  │ │ [FICTIONAL]  │                           │
│ │ —            │ │ —            │ │ —            │                           │
│ └──────────────┘ └──────────────┘ └──────────────┘                           │
├───────────────────────────────────────┬──────────────────────────────────────┤
│ Orders and marketplace overview       │ Exception summary                   │
│ [Fictional chart placeholder]         │ [Fictional count placeholders]       │
│ [Fictional queue placeholder]         │ [No workflow actions]                │
├───────────────────────────────────────┴──────────────────────────────────────┤
│ Recent activity preview                                                      │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ [Fictional actor] │ [Fictional action] │ [Fictional object]              │ │
│ │ [Fictional time]  │ [Fictional outcome]                                 │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Dashboard rules

- Six KPI cards correspond to the documented KPI categories: sales, orders, customers, sellers, inventory and exceptions.
- Values are placeholders; `—` indicates no real metric.
- Orders and marketplace overview is a visual placeholder, not a chart of real data.
- Exception summary lists fictional categories only; no severity values or resolution actions are specified.
- Recent activity mirrors audit fields from `AC-009-03` (`docs/requirements/ACCEPTANCE-CRITERIA.md:127`) using fictional placeholders.
- No card, chart row or activity row performs approval, rejection, refund, payout, moderation, export or configuration actions.

## AW-03 — Tablet navigation

Exact breakpoint values remain `TBD — DEC-020`.

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ [Menu] [BrandMark] Admin Portal [PREVIEW ONLY] [User placeholder]            │
├──────────────────────────────────────────────────────────────────────────────┤
│ BREADCRUMBS: Admin Portal > [Section] > [Page]                               │
├──────────────────────────────────────────────────────────────────────────────┤
│ MAIN CONTENT                                                                 │
│ KPI cards reduce visual density; overview and exception panels stack or      │
│ split according to available width.                                          │
└──────────────────────────────────────────────────────────────────────────────┘

Menu open:

┌──────────────────────────────┬───────────────────────────────────────────────┐
│ NAVIGATION DRAWER            │ Content remains present but inactive         │
│ Dashboard                    │                                               │
│ Admin management             │                                               │
│ Vendors                      │                                               │
│ Customers                    │                                               │
│ ...                          │                                               │
│ Conditional [UNRESOLVED]     │                                               │
│ Close [Escape]               │                                               │
└──────────────────────────────┴───────────────────────────────────────────────┘
```

### Tablet behavior

- Persistent sidebar collapses into a labeled menu trigger.
- Drawer contains the same approved groups as the desktop sidebar.
- Conditional sections remain non-interactive labels.
- Breadcrumbs remain visible and may wrap; full labels remain available to assistive technology.
- Data tables use horizontally scrollable regions rather than page-level horizontal overflow.

## AW-04 — Mobile navigation

```text
┌──────────────────────────────────────┐
│ [Menu] [Brand] [PREVIEW ONLY] [•••]  │
├──────────────────────────────────────┤
│ BREADCRUMB: [Current section]        │
│ [Expandable full breadcrumb]         │
├──────────────────────────────────────┤
│ Platform overview                    │
│ [Fictional filters]                  │
│ KPI 1                                │
│ KPI 2                                │
│ KPI 3                                │
│ ...                                  │
│ Orders and marketplace overview      │
│ Exception summary                    │
│ Recent activity preview              │
└──────────────────────────────────────┘

Menu open:

┌──────────────────────────────────────┐
│ Navigation        [Close]            │
├──────────────────────────────────────┤
│ Dashboard                            │
│ Admin management                     │
│ Vendors                              │
│ Customers                            │
│ Catalogue                            │
│ Orders                               │
│ Payments and returns                 │
│ Moderation                           │
│ Merchandising                        │
│ Configuration                        │
│ Reports                              │
│ Audit logs                           │
│ Conditional [UNRESOLVED]             │
└──────────────────────────────────────┘
```

### Mobile behavior

- Topbar prioritizes menu trigger, brand, preview label and overflow menu.
- Sidebar is hidden until opened from the menu trigger.
- Breadcrumbs show the current section and an accessible way to reveal the full path.
- Dashboard panels and KPI cards stack vertically.
- Tables become horizontally scrollable regions or stacked card previews; no real data actions are exposed.
- Drawer focus behavior is specified in `ADMIN-ACCESSIBILITY-SPEC.md`.

## AW-05 — Empty, loading, error and permission-denied states

These states apply to data views such as tables, card grids and report shells.

### AW-05a — Empty state

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ [Neutral icon placeholder]                                                   │
│ No fictional records to display                                              │
│ This preview does not load real data.                                        │
│ [No action]                                                                  │
└──────────────────────────────────────────────────────────────────────────────┘
```

- Does not claim a real zero count.
- Does not suggest importing, creating or approving records.
- Copy states that the view is a preview.

### AW-05b — Loading state

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ [Skeleton rows / cards]                                                      │
│ Loading fictional preview content                                            │
└──────────────────────────────────────────────────────────────────────────────┘
```

- Phase A does not trigger real requests.
- Skeleton shape mirrors the destination layout.
- Loading state exposes busy semantics to assistive technology.

### AW-05c — Error state

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ [Neutral warning icon placeholder]                                           │
│ Preview content could not be rendered                                        │
│ No backend request was made and no data was changed.                         │
│ [Retry placeholder — no action in Phase A]                                   │
└──────────────────────────────────────────────────────────────────────────────┘
```

- No internal errors, stack traces, tokens or sensitive values.
- Does not imply a real failed API call unless a later authenticated implementation phase defines one.

### AW-05d — Permission-denied state

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ [Neutral lock icon placeholder]                                              │
│ Access to this view is not available in this preview                         │
│ No dashboard metrics, user records, vendor information or audit content       │
│ are rendered.                                                                │
│ Return to Dashboard [preview link only]                                      │
└──────────────────────────────────────────────────────────────────────────────┘
```

- This is a visual state specimen, not real authorization.
- Backend RBAC remains mandatory (`AGENTS.md:49-52`; `AC-009-01`, `ACCEPTANCE-CRITERIA.md:125`).
- Reuses the intent of the existing static denied panel without adding enforcement.

## Preview labeling rules

- Shell-level `PREVIEW ONLY` badge is visible in desktop, tablet and mobile topbars.
- Dashboard-level banner states that all data is fictional.
- Every KPI, chart, queue and activity item uses `[FICTIONAL]` or sits under the global fictional-data banner.
- No sample value may resemble an authoritative business value.
- `SuccessNotice` examples must explicitly say no backend action occurred.

## Requirement traceability

| Wireframe section           | Requirement IDs                                                                                                                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AW-01 Desktop Admin shell   | `SRS-PORTAL-003` (`SRS.md:86`), `ARC-PRES-003` (`SYSTEM-ARCHITECTURE.md:81`), `AC-AUTH-007` (`ACCEPTANCE-CRITERIA.md:286`), `TEC-021`/`ARC-PRES-005` (`SRS.md:416`, `SYSTEM-ARCHITECTURE.md:83`) |
| AW-02 Dashboard             | `FR-ADM-001` (`SRS.md:251`), `US-ADMIN-001` (`USER-STORIES.md:93`), `AC-009-05` (`ACCEPTANCE-CRITERIA.md:129`), `FR-BI-001`–`FR-BI-007` (`SRS.md:307-313`)                                       |
| AW-03 Tablet navigation     | `UX-WIRE-001` (`SRS.md:678`), `UX-PRES-001-01`/`02` (`ACCEPTANCE-CRITERIA.md:169-170`), `DEC-020` (`SRS.md:623`)                                                                                 |
| AW-04 Mobile navigation     | `UX-WIRE-001` (`SRS.md:678`), `AC-ACC-001-04` (`ACCEPTANCE-CRITERIA.md:144`), `UX-PRES-001-04` (`ACCEPTANCE-CRITERIA.md:172`)                                                                    |
| AW-05 States                | `UX-STATE-001` (`SRS.md:681`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`)                                                                                                                   |
| Permission-denied state     | `FR-ADM-002` (`SRS.md:252`), `AC-009-01`/`02` (`ACCEPTANCE-CRITERIA.md:125-126`), `AC-SEC-001` (`ACCEPTANCE-CRITERIA.md:265`)                                                                    |
| Visual tokens and motion    | `UX-DS-001` (`SRS.md:679`), `apps/admin-web/app/globals.css:3-67`                                                                                                                                |
| Preview-only fictional data | `AGENTS.md:39`, `AGENTS.md:91-92`, `AC:17`                                                                                                                                                       |

## Unresolved decisions and design gaps

| Item                           | Impact                                                         | Treatment                                           |
| ------------------------------ | -------------------------------------------------------------- | --------------------------------------------------- |
| `DEC-011`                      | Conditional Support/Finance/Operations placement unresolved    | Labels only; no routes or nav targets               |
| `DEC-020`                      | Numeric breakpoints and NFR targets unresolved                 | No pixel values, breakpoints or thresholds          |
| `DEC-021`                      | Entity state machines unresolved                               | No statuses or workflow actions                     |
| `DEC-022`                      | Content, tax, commission and reconciliation rules unresolved   | No rule values or moderation outcomes               |
| `FR-BI-001`–`FR-BI-007` detail | Dashboard report drill-downs are not fully specified           | Placeholder panels only                             |
| Recent activity source         | Audit integration is backend-dependent                         | Fictional field values only                         |
| Final high-fidelity styling    | Design system sign-off still required                          | Wireframes are structural, not final production art |
| Toast/notification system      | Success/error presentation pattern not approved beyond notices | `SuccessNotice` and `ErrorState` are specimens only |

## Review boundary

These wireframes specify layout and state treatment only. They do not authorize implementing UI, routes, auth, RBAC, APIs, backend behavior or Vendor/Customer changes. Stop for review before UI implementation.
