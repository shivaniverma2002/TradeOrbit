# Admin Portal Accessibility Specification

## Status

- Phase A design artifact.
- Documentation only; no UI source files are changed.
- Specifies accessibility requirements for future Admin-local implementation.
- Does not authorize auth, RBAC, API, backend or Vendor/Customer changes.

## Authority

- `UX-PRES-001-04` requires accessibility annotations for keyboard flow, focus, labels, contrast, errors and screen-reader considerations (`docs/requirements/ACCEPTANCE-CRITERIA.md:172`).
- `AC-ACC-001-01`–`04` define keyboard operation, semantics/labels/landmarks, contrast/zoom and responsive behavior (`docs/requirements/ACCEPTANCE-CRITERIA.md:141-144`).
- `UX-STATE-001` requires loading, empty, error, validation, success and permission-denied states (`docs/requirements/SRS.md:681`).
- Frontend standards require responsive and accessible interfaces (`AGENTS.md:84-92`).
- Existing Admin focus styling is defined at `apps/admin-web/app/globals.css:49-52`.
- Existing reduced-motion handling is defined at `apps/admin-web/app/globals.css:59-67`.
- Numeric breakpoints and NFR thresholds remain unresolved under `DEC-020` (`docs/requirements/SRS.md:623`).

## 1. Keyboard navigation

### Global keyboard rules

| Area                  | Requirement                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------------- |
| Skip link             | First focusable control on every shell screen; moves focus to the main content region.        |
| Tab order             | Follows visual reading order: skip link, topbar, breadcrumbs, sidebar, main content.          |
| Focus visibility      | Every focusable control preserves the global `brand-200` focus outline (`globals.css:49-52`). |
| Keyboard traps        | None, except focus containment inside an open responsive drawer.                              |
| Hover-only content    | No control or information may be available only on hover.                                     |
| Disabled controls     | Unavailable preview controls must be announced as unavailable, not silently inert.            |
| Unresolved navigation | Conditional Support/Finance/Operations labels are non-interactive and not focusable.          |

### Component keyboard expectations

| Component                                                           | Keyboard behavior                                                                                   |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `AdminAppShell`                                                     | Skip link jumps to main; landmarks do not disrupt tab order.                                        |
| `AdminSidebar`                                                      | Links are tabbable; active link is identified; unresolved labels are not tabbable.                  |
| `AdminTopbar`                                                       | Placeholder controls are tabbable only if presented as available; otherwise explicitly unavailable. |
| `Breadcrumbs`                                                       | Ancestor links are tabbable; current page is not treated as an actionable link.                     |
| `ResponsiveNav`                                                     | Trigger opens drawer; focus enters drawer; `Escape` closes; focus returns to trigger.               |
| `DataTable`                                                         | Scrollable table region is keyboard reachable; row actions are individually tabbable when present.  |
| `FilterBar`                                                         | Each labeled control is tabbable in order; disabled apply/reset controls are announced unavailable. |
| `Pagination`                                                        | Current page not repeated as an unnecessary link; previous/next controls have accessible names.     |
| `StatusBadge`                                                       | Non-interactive in Phase A; no tab stop.                                                            |
| `MetricCard`                                                        | Non-interactive in Phase A; no tab stop.                                                            |
| `EmptyState`, `LoadingState`, `ErrorState`, `PermissionDeniedState` | Links/buttons inside states follow normal tab order; decorative elements are skipped.               |
| `SuccessNotice`                                                     | Non-focus-stealing; dismiss control, if later approved, is tabbable and labeled.                    |
| `PreviewBanner`, `FictionalDataBadge`                               | Non-interactive; no tab stop.                                                                       |

### Keyboard acceptance checks

- A keyboard-only user can reach and operate all available shell controls.
- Focus is always visibly indicated.
- No focus is lost when opening or closing the responsive drawer.
- No interactive control relies on pointer hover or position alone.
- No fake action claims to perform backend work.

## 2. Focus management

### Page and region focus

| Situation                           | Required behavior                                                                                                            |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Initial shell load                  | Skip link is first focusable control.                                                                                        |
| Future route transition             | Focus moves to the new page heading or main region after navigation is implemented.                                          |
| Phase A preview specimen navigation | Focus behavior may be simulated visually but must not mimic authenticated routing.                                           |
| Error display                       | Error text is announced via status/alert semantics; focus is not stolen unless a blocking correction flow is approved later. |
| Success notice                      | Announced politely without moving focus.                                                                                     |
| Loading state                       | Containing region exposes busy state; focusable content removed during loading must not leave focus orphaned.                |
| Table scroll region                 | Region is focusable and labeled when horizontal scrolling is present.                                                        |
| Drawer open                         | Focus enters drawer and is contained.                                                                                        |
| Drawer close                        | Focus returns to the trigger.                                                                                                |

### Focus visibility

- Use the existing global rule from `globals.css:49-52`.
- Do not remove outlines without an equivalent visible replacement.
- Focus indicators must remain apparent on Admin `brand-*`, `steel-*` and `ink-*` surfaces.
- Focus order must not jump between sidebar, drawer and main content unexpectedly.

## 3. Mobile drawer behavior

### Trigger

- Labeled menu control in the topbar.
- Exposes expanded/collapsed state.
- Uses Admin blue/gray control styling.
- Is keyboard reachable and visually focusable.

### Opening

- Move focus into the drawer.
- Initial focus lands on the drawer heading or first approved navigation link.
- Drawer contains the same approved navigation groups as the desktop sidebar.
- Conditional Support, Finance and Operations remain non-interactive labels.

### While open

- Focus is contained within the drawer.
- Background content is not presented as the active interaction region.
- Drawer has an accessible name.
- Close control is clearly labeled.
- Escape closes the drawer.
- Reduced-motion settings are honored for any drawer transition.

### Closing

- Return focus to the menu trigger.
- Do not leave focus on a removed or hidden element.
- Closing does not trigger real navigation, auth checks or API calls.

### Responsive rules

- Drawer behavior applies only where the persistent sidebar is unavailable.
- Exact breakpoint values remain `TBD — DEC-020`.
- The drawer must not hide the preview-only indicator.

## 4. ARIA requirements

### Landmarks

| Region         | Requirement                                                      |
| -------------- | ---------------------------------------------------------------- |
| Topbar         | `header` landmark or equivalent header semantics.                |
| Sidebar/drawer | `nav` landmark with accessible label such as `Admin navigation`. |
| Breadcrumbs    | `nav` landmark labeled `Breadcrumb`.                             |
| Main content   | Single `main` landmark.                                          |
| Pagination     | `nav` landmark labeled `Pagination` where present.               |

### States and relationships

| Element                            | ARIA requirement                                       |
| ---------------------------------- | ------------------------------------------------------ |
| Active nav item                    | `aria-current="page"` on current link.                 |
| Breadcrumb current page            | `aria-current="page"`; separators presentational.      |
| Menu trigger                       | Exposes expanded state and controls the drawer.        |
| Drawer                             | Accessible name; contains focus while open.            |
| Loading regions                    | Busy state exposed; status text available.             |
| Success notices                    | Polite status semantics.                               |
| Error and permission-denied states | Alert/status semantics appropriate to severity.        |
| Unresolved navigation labels       | Non-interactive text; not exposed as links or buttons. |
| Decorative icons/dots/shapes       | Hidden from assistive technology.                      |
| Fictional data badges              | Text remains in accessibility tree.                    |
| Disabled placeholder controls      | Announced as unavailable.                              |
| Table scroll containers            | Labeled and focusable when scrollable.                 |

### ARIA prohibitions

- Do not use ARIA to imply real authorization.
- Do not expose fictional values as authoritative metrics.
- Do not add `role="button"` to non-interactive elements.
- Do not use `aria-disabled` as a substitute for real backend permission enforcement.
- Do not create ARIA references to hidden or non-rendered content.

## 5. Semantic tables

### Required structure

- Use native table elements: `table`, `caption` or associated heading, `thead`, `tbody`, `th`, `td`.
- Column headers use `scope="col"`.
- Row headers use `scope="row"` where a row has a primary identifying field.
- Caption or heading describes the fictional table contents.
- Table state slots replace body content for empty, loading and error states without breaking table semantics.

### Dense and responsive tables

- If horizontal scrolling is required, wrap the table in a labeled, focusable region.
- Do not remove header associations when visually stacking rows on mobile.
- Row action controls must have accessible names that include row context without exposing sensitive values.
- No selection or bulk-action semantics are defined in Phase A.
- No sort order, status or workflow state is assumed.

### Table state requirements

| State             | Requirement                                                          |
| ----------------- | -------------------------------------------------------------------- |
| Fictional rows    | Clearly marked as fictional at screen or item level.                 |
| Empty             | `EmptyState` explains no fictional records are available.            |
| Loading           | `LoadingState` uses skeleton rows and busy semantics.                |
| Error             | `ErrorState` states no backend request was made and no data changed. |
| Permission denied | Table body is not rendered; `PermissionDeniedState` replaces it.     |

### Requirement basis

`UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`), `AC-ACC-001-02` (`ACCEPTANCE-CRITERIA.md:142`), `UX-STATE-001` (`SRS.md:681`).

## 6. Reduced motion

- Preserve the global reduced-motion reset at `globals.css:59-67`.
- Drawer transitions, skeleton animations and hover transitions must become effectively immediate when reduced motion is requested.
- Do not rely on motion to communicate state changes.
- Spinner or skeleton movement is decorative; textual state remains available.
- No auto-playing animation is required for Phase A.

## 7. Responsive accessibility

### Layout requirements

- Desktop, tablet and mobile layouts preserve the same DOM reading order.
- Responsive behavior must not hide required labels or accessible names.
- Content reflows without page-level horizontal scrolling.
- Tables may scroll inside a labeled region.
- Sidebar content remains available through `ResponsiveNav` when the persistent sidebar is absent.
- Breadcrumbs remain understandable on narrow layouts; full path must remain available accessibly.
- Preview-only and fictional-data indicators remain visible at every supported layout.
- No information is conveyed by color, shape or position alone.

### Input and touch

- Controls must be operable by keyboard and pointer/touch.
- Touch target dimensions and zoom/contrast numeric thresholds remain `TBD` where authoritative docs do not define them.
- Labels remain visible for form and filter controls.
- Disabled preview controls are announced as unavailable rather than silently ignored.

### Verification expectations

- Keyboard-only operation of shell, drawer, tables, filters and pagination.
- Screen-reader landmark and label review.
- Focus visibility check across Admin blue/gray surfaces.
- Responsive inspection without horizontal page overflow.
- Reduced-motion inspection of drawer and skeleton states.
- Empty, loading, error, success and permission-denied state review.

## Requirement traceability

| Specification section    | Requirement IDs                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Keyboard navigation      | `UX-PRES-001-04` (`ACCEPTANCE-CRITERIA.md:172`), `AC-ACC-001-01` (`ACCEPTANCE-CRITERIA.md:141`), `AGENTS.md:86-90`  |
| Focus management         | `UX-PRES-001-04` (`ACCEPTANCE-CRITERIA.md:172`), `globals.css:49-52`                                                |
| Mobile drawer behavior   | `UX-WIRE-001` (`SRS.md:678`), `UX-PRES-001-01`/`04` (`ACCEPTANCE-CRITERIA.md:169`, `172`), `DEC-020` (`SRS.md:623`) |
| ARIA requirements        | `AC-ACC-001-02` (`ACCEPTANCE-CRITERIA.md:142`), `UX-PRES-001-04` (`ACCEPTANCE-CRITERIA.md:172`)                     |
| Semantic tables          | `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`), `AC-ACC-001-02` (`ACCEPTANCE-CRITERIA.md:142`)                     |
| Reduced motion           | `globals.css:59-67`, `UX-DS-001` (`SRS.md:679`)                                                                     |
| Responsive accessibility | `AC-ACC-001-03`/`04` (`ACCEPTANCE-CRITERIA.md:143-144`), `UX-STATE-001` (`SRS.md:681`)                              |
| State accessibility      | `UX-STATE-001` (`SRS.md:681`), `UX-PRES-001-02` (`ACCEPTANCE-CRITERIA.md:170`)                                      |
| Authorization boundary   | `AGENTS.md:49-52`, `AC-009-01`/`02` (`ACCEPTANCE-CRITERIA.md:125-126`)                                              |

## Unresolved decisions and design gaps

| Item                          | Impact                                                                   | Treatment                                                     |
| ----------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `DEC-020`                     | Numeric breakpoints, zoom/contrast details and NFR thresholds unresolved | No numeric targets asserted                                   |
| `DEC-011`                     | Conditional section ownership unresolved                                 | Non-focusable placeholders only                               |
| `DEC-021`                     | Status labels/transitions unresolved                                     | No status meanings encoded in ARIA or color                   |
| Final design-system approval  | `UX-DS-001` and high-fidelity screens require sign-off                   | Existing Admin theme used as baseline                         |
| Screen-reader test tooling    | No approved a11y test dependency is present                              | Manual and approved-tool verification deferred                |
| Real route-focus behavior     | Requires future route integration                                        | Phase A defines intent only                                   |
| Toast/dialog patterns         | Not approved in Phase A                                                  | No modal/dialog focus behavior beyond drawer                  |
| Real permission announcements | Backend RBAC not implemented                                             | Permission-denied state is static and explicitly preview-only |

## Review boundary

This accessibility specification defines design and verification intent only. It does not authorize UI implementation, dependencies, auth, RBAC, APIs, backend behavior or Vendor/Customer changes. Stop for review before implementation.
