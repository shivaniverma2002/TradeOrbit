# Admin Portal Component Specification

## Status

- Phase A design artifact.
- Documentation only; no Admin, Vendor or Customer source files are changed.
- Components below are specifications for future Admin-local implementation.
- No authentication, RBAC, API client, backend mutation or persistence behavior is authorized.

## Design boundaries

- All components are Admin-local and must live under `apps/admin-web` if implemented later.
- Do not import components from Vendor or Customer applications.
- Do not create or introduce a shared component package.
- Reuse existing Admin primitives where they already fit:
  - `BrandMark` — `apps/admin-web/components/common/BrandMark.tsx`
  - `Container` — `apps/admin-web/components/common/Container.tsx`
  - `TextField`, `PasswordField`, `SubmitButton` — `apps/admin-web/components/common/`
  - `FormNotice`, `SecurityCallout` — `apps/admin-web/components/common/`
  - `AuthShell` — auth-only shell; not the application shell
- Theme source: `apps/admin-web/app/globals.css:3-67`.

## Theme rules

| Concern          | Requirement                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------- |
| Colors           | Use existing Admin `brand-*`, `steel-*`, `ink-*` tokens (`globals.css:5-20`).               |
| Panels           | `rounded-2xl` and `--shadow-panel` (`globals.css:21`).                                      |
| Controls/cards   | `rounded-xl` and `--shadow-control` where appropriate (`globals.css:22`).                   |
| Focus            | Preserve global `:focus-visible` outline (`globals.css:49-52`).                             |
| Motion           | Respect global reduced-motion reset (`globals.css:59-67`).                                  |
| Typography       | Use `--font-sans` and form controls inheriting font (`globals.css:4`, `globals.css:42-47`). |
| Preview identity | `PREVIEW ONLY` badge and `FictionalDataBadge` on sample content.                            |
| Business values  | No real values, statuses, thresholds, rules or workflow labels.                             |

## Component summary

| Component               | Type               | Primary responsibility                                  |
| ----------------------- | ------------------ | ------------------------------------------------------- |
| `AdminAppShell`         | Layout             | Composes topbar, sidebar, breadcrumbs and main landmark |
| `AdminSidebar`          | Navigation         | Approved navigation groups and active item state        |
| `AdminTopbar`           | Navigation/utility | Brand, preview badge, utility placeholders              |
| `Breadcrumbs`           | Navigation         | Accessible path trail                                   |
| `ResponsiveNav`         | Navigation         | Tablet/mobile drawer behavior                           |
| `DataTable`             | Data display       | Semantic table structure and state slots                |
| `FilterBar`             | Input              | Labeled filter controls and reset affordance            |
| `Pagination`            | Navigation         | Accessible page navigation specimen                     |
| `StatusBadge`           | Data display       | Non-color-only status label placeholder                 |
| `MetricCard`            | Dashboard          | KPI placeholder presentation                            |
| `EmptyState`            | State              | No fictional records message                            |
| `LoadingState`          | State              | Skeleton/busy presentation                              |
| `ErrorState`            | State              | Sanitized error presentation                            |
| `SuccessNotice`         | Feedback           | Preview success/status notice                           |
| `PermissionDeniedState` | State              | Static denied-state specimen                            |
| `PreviewBanner`         | Compliance         | Screen-level preview notice                             |
| `FictionalDataBadge`    | Compliance         | Item-level fictional-data marker                        |

---

## 1. AdminAppShell

### Purpose

Provides the common Admin layout for approved screens.

### Structure

- Skip link to main content.
- `AdminTopbar`.
- `AdminSidebar` on persistent layouts.
- `Breadcrumbs`.
- `<main>` content region.
- `PreviewBanner` wherever preview framing is required.

### Responsibilities

- Establish landmark regions and consistent spacing.
- Compose responsive navigation behavior through `ResponsiveNav`.
- Keep content area independent of navigation state.
- Do not read session, role, permission, tenant or user data.

### States

- Desktop: persistent sidebar.
- Tablet/mobile: collapsed sidebar exposed through `ResponsiveNav`.
- Preview: visible preview badge and fictional-data notice.

### Accessibility

- Skip link is first focusable control.
- `header`, `nav`, `main` landmarks are present.
- Focus is not trapped except inside an open responsive drawer.

### Preview-only limits

- No auth guard, role guard, route protection or API access.
- No real user identity in the topbar.

### Requirement basis

`ARC-PRES-003` (`SYSTEM-ARCHITECTURE.md:81`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`), frontend standards (`AGENTS.md:84-92`).

---

## 2. AdminSidebar

### Purpose

Displays the approved Admin navigation hierarchy.

### Structure

- Grouped list of approved sections.
- Active item emphasis.
- Non-interactive unresolved placeholders for Support, Finance and Operations.

### Responsibilities

- Render only approved groups from `ADMIN-SITEMAP.md`.
- Mark active page using Admin blue emphasis and `aria-current="page"`.
- Keep parent group expanded for active descendants.
- Mark conditional sections as `UNRESOLVED — DEC-011`.

### States

- Default.
- Hover.
- Keyboard focus.
- Active/current page.
- Collapsed within `ResponsiveNav`.
- Unresolved non-interactive label.

### Accessibility

- Navigation landmark with accessible label.
- Link text is descriptive and not icon-only unless an accessible name is supplied.
- Conditional labels are not links and are not focusable.

### Preview-only limits

- No navigable routes for unresolved conditional sections.
- No permission-driven hiding as real authorization.
- No real counts or badges.

### Requirement basis

`UX-IA-001` (`SRS.md:677`), `UX-PRES-001-01`/`02` (`ACCEPTANCE-CRITERIA.md:169-170`), `DEC-011` (`SRS.md:614`).

---

## 3. AdminTopbar

### Purpose

Provides global branding and utility placeholders without implying real account state.

### Structure

- `BrandMark`.
- Product label: `Admin Portal`.
- `PREVIEW ONLY` badge.
- Global search placeholder.
- Help placeholder.
- User menu placeholder.

### Responsibilities

- Maintain Admin visual identity.
- Keep utility controls visually separated from navigation.
- Preserve compact tablet/mobile behavior.

### States

- Default.
- Hover/focus on placeholder controls.
- Compact mobile state.
- Overflow menu state.

### Accessibility

- Placeholder controls must have accessible names.
- Search placeholder must not be presented as a working search input unless labeled as disabled preview.
- User menu placeholder must not expose fake identity data.

### Preview-only limits

- No real search.
- No help content delivery.
- No user session, profile or role display.

### Requirement basis

`UX-DS-001` (`SRS.md:679`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`), `globals.css:3-22`.

---

## 4. Breadcrumbs

### Purpose

Displays the current approved IA path.

### Structure

- `Admin Portal` root.
- Section label.
- Current page label.
- Mobile expandable full-path treatment.

### Responsibilities

- Reflect the approved sitemap hierarchy.
- Never include unresolved conditional sections as navigable ancestors.
- Use text labels only; no business values.

### States

- Desktop full path.
- Tablet wrapped path.
- Mobile current section with expandable full path.

### Accessibility

- Wrapped in a navigation landmark labeled `Breadcrumb`.
- Current item uses `aria-current="page"`.
- Separators are presentational and not read as meaningful text.

### Preview-only limits

- No deep-link authorization behavior.
- No route guard semantics.

### Requirement basis

`UX-IA-001` (`SRS.md:677`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`), `AC-ACC-001-02` (`ACCEPTANCE-CRITERIA.md:142`).

---

## 5. ResponsiveNav

### Purpose

Provides tablet and mobile access to the approved navigation hierarchy.

### Structure

- Menu trigger.
- Drawer container.
- `AdminSidebar` content.
- Close control.
- Optional scrim/overlay placeholder.

### Responsibilities

- Open and close navigation drawer.
- Present the same groups as desktop navigation.
- Keep unresolved sections non-interactive.
- Manage focus according to `ADMIN-ACCESSIBILITY-SPEC.md`.

### States

- Closed.
- Open.
- Focus inside drawer.
- Escape close.
- Close by control.
- Reduced motion.

### Accessibility

- Trigger exposes expanded state.
- Drawer has accessible name.
- Focus moves into drawer on open and returns to trigger on close.
- Focus is contained while drawer is open.

### Preview-only limits

- No route transition side effects except visual specimen navigation.
- No auth/session behavior.

### Requirement basis

`UX-WIRE-001` (`SRS.md:678`), `UX-PRES-001-04` (`ACCEPTANCE-CRITERIA.md:172`), `DEC-020` (`SRS.md:623`).

---

## 6. DataTable

### Purpose

Presents structured records in a semantic, accessible table layout.

### Structure

- Caption or associated heading.
- Column headers.
- Rows of fictional cells.
- Optional row action placeholders.
- Slots for `LoadingState`, `EmptyState` and `ErrorState`.

### Responsibilities

- Preserve header-to-cell relationships.
- Support horizontal scrolling without page-level overflow.
- Keep row actions visually separate and clearly named.
- Accept fictional rows only in Phase A.

### States

- Fictional data rows.
- Empty.
- Loading.
- Error.
- Permission-denied replacement.

### Accessibility

- Semantic `table`, `thead`, `tbody`, `th` and `td`.
- `scope="col"`/`scope="row"` where applicable.
- Scrollable region is focusable and labeled.
- Row action labels include record context without revealing sensitive data.

### Preview-only limits

- No sorting, filtering or pagination side effects that query data.
- No bulk actions.
- No authoritative status or workflow labels.

### Requirement basis

`UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`), `UX-STATE-001` (`SRS.md:681`), `AC-ACC-001-02` (`ACCEPTANCE-CRITERIA.md:142`).

---

## 7. FilterBar

### Purpose

Provides a consistent labeled filter area for list and report screens.

### Structure

- Filter controls with visible labels.
- Apply control placeholder.
- Reset control placeholder.
- Preview note that no values are applied.

### Responsibilities

- Group related inputs.
- Avoid hidden or unlabeled filters.
- Keep filter values fictional or empty.

### States

- Default/no filters applied.
- Focus on individual controls.
- Disabled preview apply/reset where no behavior exists.
- Compact/mobile stacked layout.

### Accessibility

- Every input has a programmatic label.
- Grouped filters use a labeled group where appropriate.
- Disabled controls are announced as unavailable.

### Preview-only limits

- No query execution.
- No persisted filter state.
- No default business filters or date windows.

### Requirement basis

`FR-BI-007` (`SRS.md:313`), `UX-DS-001` (`SRS.md:679`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`).

---

## 8. Pagination

### Purpose

Provides an accessible page-navigation specimen for lists and reports.

### Structure

- Previous/next controls.
- Page number placeholders.
- Page-size placeholder.
- Result-range placeholder marked fictional or `TBD`.

### Responsibilities

- Show pagination semantics without loading data.
- Keep controls reachable by keyboard.
- Preserve Admin control styling.

### States

- First page specimen.
- Middle page specimen.
- Last page specimen.
- Disabled previous/next.
- Compact mobile state.

### Accessibility

- Navigation landmark labeled `Pagination`.
- Current page uses `aria-current="page"`.
- Previous/next controls have accessible names.

### Preview-only limits

- No page-size values from business decisions.
- No real record counts.
- No data fetch on interaction.

### Requirement basis

`DB-009`/`DB-INDEX` guidance for bounded lists (`DATABASE-ERD.md:32`), `DEC-020` (`SRS.md:623`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`).

---

## 9. StatusBadge

### Purpose

Displays a neutral status label without inventing a workflow.

### Structure

- Text label.
- Optional neutral dot/shape.
- Fictional-data marker when used in preview.

### Responsibilities

- Communicate status through text, not color alone.
- Accept only approved taxonomy labels in later phases.
- Use Admin blue/gray styling without assigning meaning by hue.

### States

- Placeholder label specimen.
- Focus is not applicable unless badge is interactive; Phase A badges are non-interactive.
- Reduced motion unaffected.

### Accessibility

- Text is always visible.
- Decorative shapes are `aria-hidden` if present.
- No reliance on color-only meaning.

### Preview-only limits

- No real order, vendor, product, payment, refund, return or shipment statuses.
- Exact status taxonomy remains `TBD — DEC-021` (`SRS.md:624`).

### Requirement basis

`DEC-021` (`SRS.md:624`), `UX-PRES-001-04` (`ACCEPTANCE-CRITERIA.md:172`), `AC-ACC-001-03` (`ACCEPTANCE-CRITERIA.md:143`).

---

## 10. MetricCard

### Purpose

Presents a KPI placeholder on the dashboard.

### Structure

- KPI label.
- Placeholder value.
- Optional supporting line.
- `FictionalDataBadge`.

### Responsibilities

- Support the six documented dashboard KPI categories: sales, orders, customers, sellers, inventory and exceptions.
- Keep all values non-authoritative.
- Avoid trend arrows, percentages or direction unless explicitly marked fictional.

### States

- Default placeholder.
- Compact/tablet.
- Stacked/mobile.
- Loading skeleton replacement.
- Empty/error replacement where applicable.

### Accessibility

- Label and value are in a logical reading order.
- Fictional marker is exposed to assistive technology.
- No meaningless icon-only controls.

### Preview-only limits

- No real metric values.
- No comparison period assumptions.
- No role-based KPI visibility logic.

### Requirement basis

`FR-ADM-001` (`SRS.md:251`), `US-ADMIN-001` (`USER-STORIES.md:93`), `AC-009-05` (`ACCEPTANCE-CRITERIA.md:129`), `FR-BI-001`–`FR-BI-007` (`SRS.md:307-313`).

---

## 11. EmptyState

### Purpose

Explains that no fictional records are available.

### Structure

- Neutral icon placeholder.
- Short heading.
- Preview explanation.
- No primary action in Phase A.

### Responsibilities

- Replace data regions when there are no sample rows.
- Avoid implying a real empty database.
- Avoid invented remediation workflows.

### States

- Table/list empty.
- Dashboard panel empty.
- Report empty.

### Accessibility

- Heading is associated with the region.
- Decorative icon hidden from assistive technology.
- Text is readable without color cues.

### Preview-only limits

- No create/import/action affordance unless later approved.
- No real zero-count wording.

### Requirement basis

`UX-STATE-001` (`SRS.md:681`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`).

---

## 12. LoadingState

### Purpose

Communicates a pending visual state.

### Structure

- Skeleton rows/cards matching destination layout.
- Text: fictional preview content is loading.
- Busy semantics on the containing region.

### Responsibilities

- Preserve layout stability.
- Avoid fake progress percentages.
- Respect reduced-motion preferences.

### States

- Table skeleton.
- Card skeleton.
- Dashboard panel skeleton.

### Accessibility

- Container exposes busy state.
- Status text is available to assistive technology.
- Skeleton shapes are presentational.

### Preview-only limits

- No real request indicator.
- No timeout or retry behavior.

### Requirement basis

`UX-STATE-001` (`SRS.md:681`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`), `globals.css:59-67`.

---

## 13. ErrorState

### Purpose

Presents a sanitized, non-sensitive failure state specimen.

### Structure

- Neutral warning icon placeholder.
- Short heading.
- Explanation that no backend request was made and no data changed.
- Optional retry placeholder with no Phase A action.

### Responsibilities

- Avoid internal error leakage.
- Avoid stack traces, tokens, credentials or personal data.
- Keep error copy stable and non-alarmist.

### States

- Data view error.
- Dashboard panel error.
- Export status error specimen.

### Accessibility

- Uses alert/status semantics appropriate to severity.
- Error text is programmatically associated with the affected region where possible.
- Icon is decorative.

### Preview-only limits

- No real failure simulation that calls a backend.
- No invented error codes or correlation IDs.

### Requirement basis

`AGENTS.md:57`, `UX-STATE-001` (`SRS.md:681`), `SEC-APP` sanitized-error guidance (`SECURITY-ARCHITECTURE.md:110-116`).

---

## 14. SuccessNotice

### Purpose

Provides an accessible success/status feedback specimen.

### Structure

- Confirmation text.
- Explicit note that no backend mutation occurred when sample data is involved.
- Dismiss control only if later approved.

### Responsibilities

- Reuse the intent of existing `FormNotice` styling.
- Keep messages short and factual.
- Avoid claiming persistence, approval, refund, payout or audit events.

### States

- Preview action completed locally.
- Fictional record displayed.
- No real data changed.

### Accessibility

- Uses `role="status"` semantics.
- Does not steal focus.
- Text is readable without color-only cues.

### Preview-only limits

- No real success event.
- No workflow outcome claims.

### Requirement basis

`UX-STATE-001` (`SRS.md:681`), existing `FormNotice.tsx`, frontend feedback expectations (`AGENTS.md:86-90`).

---

## 15. PermissionDeniedState

### Purpose

Displays a static denied-access specimen.

### Structure

- Neutral lock icon placeholder.
- Heading stating access is unavailable in this preview.
- Explanation that no metrics, user records, vendor information or audit content are rendered.
- Return-to-dashboard preview link.

### Responsibilities

- Reuse the existing static denied-page intent.
- Avoid exposing hidden data.
- Avoid claiming real enforcement.

### States

- Full-page specimen.
- In-panel specimen.

### Accessibility

- Alert semantics where appropriate.
- Link has a descriptive accessible name.
- Icon is decorative.

### Preview-only limits

- Not an authorization control.
- Backend RBAC remains mandatory (`AGENTS.md:49-52`; `AC-009-01`, `ACCEPTANCE-CRITERIA.md:125`).

### Requirement basis

`FR-ADM-002` (`SRS.md:252`), `AC-009-01`/`02` (`ACCEPTANCE-CRITERIA.md:125-126`), `UX-STATE-001` (`SRS.md:681`).

---

## 16. PreviewBanner

### Purpose

Declares that the screen is a preview and not authoritative.

### Structure

- Persistent banner near top of main content.
- Clear `PREVIEW ONLY` wording.
- Scope note covering the screen or section.

### Responsibilities

- Prevent sample content from being mistaken for live data.
- Use Admin blue/gray treatment without emergency or success semantics.
- Remain visible for all Phase A preview screens.

### States

- Screen-level banner.
- Section-level banner.

### Accessibility

- Text is announced in document order.
- Not hidden from assistive technology.
- No color-only meaning.

### Preview-only limits

- Does not describe a real environment or deployment state.

### Requirement basis

`AGENTS.md:39`, `AGENTS.md:91-92`, `AC:17`, `UX-PRES-001-05` (`ACCEPTANCE-CRITERIA.md:173`).

---

## 17. FictionalDataBadge

### Purpose

Marks individual data items as fictional.

### Structure

- Short text badge: `Fictional sample`.
- Optional neutral dot/shape.
- Adjacent to KPI values, chart placeholders, table samples or activity rows.

### Responsibilities

- Make item-level fictional status visible even when screens are viewed partially.
- Avoid implying a real status taxonomy.
- Preserve readable contrast with Admin tokens.

### States

- Default badge.
- Compact badge for dense tables.
- Screen-reader-visible text.

### Accessibility

- Text remains in accessibility tree.
- Decorative shapes hidden if present.
- Badge does not rely solely on color.

### Preview-only limits

- Never replaced with real status values in Phase A.

### Requirement basis

`AGENTS.md:39`, `UX-PRES-001-04` (`ACCEPTANCE-CRITERIA.md:172`), `AC:17`.

## Requirement traceability

| Component group                               | Requirement IDs                                                                                                                                        |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Shell, sidebar, topbar, breadcrumbs           | `SRS-PORTAL-003` (`SRS.md:86`), `ARC-PRES-003` (`SYSTEM-ARCHITECTURE.md:81`), `UX-IA-001` (`SRS.md:677`), `AC-AUTH-007` (`ACCEPTANCE-CRITERIA.md:286`) |
| Responsive navigation                         | `UX-WIRE-001` (`SRS.md:678`), `UX-PRES-001-01`/`04` (`ACCEPTANCE-CRITERIA.md:169`, `172`), `DEC-020` (`SRS.md:623`)                                    |
| DataTable, FilterBar, Pagination              | `FR-BI-007` (`SRS.md:313`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`), `AC-ACC-001-02` (`ACCEPTANCE-CRITERIA.md:142`)                            |
| StatusBadge                                   | `DEC-021` (`SRS.md:624`), `AC-ACC-001-03` (`ACCEPTANCE-CRITERIA.md:143`)                                                                               |
| MetricCard                                    | `FR-ADM-001` (`SRS.md:251`), `US-ADMIN-001` (`USER-STORIES.md:93`), `AC-009-05` (`ACCEPTANCE-CRITERIA.md:129`)                                         |
| Empty/Loading/Error/Success/Permission states | `UX-STATE-001` (`SRS.md:681`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`), `AC-009-01`/`02` (`ACCEPTANCE-CRITERIA.md:125-126`)                    |
| PreviewBanner/FictionalDataBadge              | `AGENTS.md:39`, `AGENTS.md:91-92`, `AC:17`                                                                                                             |
| Theme and motion                              | `UX-DS-001` (`SRS.md:679`), `apps/admin-web/app/globals.css:3-67`                                                                                      |
| Backend authority boundary                    | `AGENTS.md:49-52`, `AGENTS.md:81`, `AC-009-01` (`ACCEPTANCE-CRITERIA.md:125`)                                                                          |

## Unresolved decisions and design gaps

| Item                       | Impact                                                               | Treatment                                                    |
| -------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------ |
| `DEC-011`                  | Conditional navigation group ownership unresolved                    | Non-interactive placeholders only                            |
| `DEC-020`                  | Breakpoints, pagination sizes, thresholds and NFR targets unresolved | No numeric values specified                                  |
| `DEC-021`                  | Status taxonomy and transitions unresolved                           | `StatusBadge` accepts placeholder label only                 |
| `DEC-022`                  | Moderation/configuration rules unresolved                            | No component-specific rule values                            |
| Final design system source | `UX-DS-001` requires approved design system                          | Existing Admin theme is the baseline; final sign-off pending |
| Notification pattern       | No approved toast/global notification system                         | `SuccessNotice` only                                         |
| Real permission matrix     | Backend-dependent                                                    | `PermissionDeniedState` is visual only                       |
| Real data shapes           | API contracts not integrated                                         | Conceptual inputs only; no implementation implied            |

## Review boundary

This specification defines component responsibilities and accessibility intent only. It does not authorize UI implementation, dependencies, shared packages, Vendor/Customer imports, auth, RBAC, APIs or backend behavior. Stop for review before implementation.
