// Shared icon props; className controls rendered SVG size/styling while keeping icons decorative.
type IconProps = Readonly<{ className?: string }>;

/**
 * FUNCTION: MenuIcon
 *
 * PURPOSE:
 * Renders the hamburger menu SVG used to open the mobile admin navigation drawer.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Accepts icon props with a default className.
 * 2. Renders a decorative SVG with three horizontal lines.
 * 3. Sets `aria-hidden="true"` because adjacent button text/aria-label provides meaning.
 *
 * OUTPUT:
 * Returns menu icon SVG JSX.
 *
 * USED IN:
 * Used by `AdminTopbar` mobile navigation button.
 *
 * IMPORTANT NOTES:
 * - Decorative icon only; accessibility label belongs to the parent control.
 */
export function MenuIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

/**
 * FUNCTION: CloseIcon
 *
 * PURPOSE:
 * Renders an "X" SVG used for closing the mobile admin navigation drawer.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Accepts icon props with default size styling.
 * 2. Renders a decorative SVG with two crossing lines.
 * 3. Uses `aria-hidden="true"` because the enclosing button provides the accessible name.
 *
 * OUTPUT:
 * Returns close icon SVG JSX.
 *
 * USED IN:
 * Used by `ResponsiveNav` close button.
 *
 * IMPORTANT NOTES:
 * - Decorative icon only; parent button handles accessible labeling.
 */
export function CloseIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

/**
 * FUNCTION: SearchIcon
 *
 * PURPOSE:
 * Renders a magnifying-glass SVG for the preview topbar search placeholder control.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-4".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders a decorative circle and handle path as an SVG.
 * 3. Marks the SVG `aria-hidden` because the button label conveys meaning.
 *
 * OUTPUT:
 * Returns search icon SVG JSX.
 *
 * USED IN:
 * Used by `AdminTopbar` search placeholder button.
 *
 * IMPORTANT NOTES:
 * - Visual-only icon; no search behavior or backend query is performed.
 */
export function SearchIcon({ className = "size-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

/**
 * FUNCTION: HelpIcon
 *
 * PURPOSE:
 * Renders a question/help SVG for the preview topbar help placeholder control.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-4".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders a decorative help-circle/question-mark SVG.
 * 3. Hides the SVG from assistive tech because the button has its own label.
 *
 * OUTPUT:
 * Returns help icon SVG JSX.
 *
 * USED IN:
 * Used by `AdminTopbar` help placeholder button.
 *
 * IMPORTANT NOTES:
 * - Decorative only; no help system is wired in preview.
 */
export function HelpIcon({ className = "size-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.8 9.4a2.4 2.4 0 0 1 4.6.9c0 1.7-2.4 2-2.4 3.6" />
      <path d="M12 17.2h.01" />
    </svg>
  );
}

/**
 * FUNCTION: UserIcon
 *
 * PURPOSE:
 * Renders a user silhouette SVG for the preview topbar account placeholder control.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-4".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders a decorative user head/shoulders SVG path.
 * 3. Uses `aria-hidden="true"` since the surrounding button label provides context.
 *
 * OUTPUT:
 * Returns user icon SVG JSX.
 *
 * USED IN:
 * Used by `AdminTopbar` user placeholder button.
 *
 * IMPORTANT NOTES:
 * - Placeholder visual only; no account/session state is implied.
 */
export function UserIcon({ className = "size-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c.8-3.3 3.3-5 7-5s6.2 1.7 7 5" />
    </svg>
  );
}

/**
 * FUNCTION: SalesIcon
 *
 * PURPOSE:
 * Renders a trend-line SVG representing sales/analytics concepts in admin UI.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Draws an upward trend path and arrowhead in a decorative SVG.
 * 3. Marks the icon `aria-hidden` for assistive technology.
 *
 * OUTPUT:
 * Returns sales icon SVG JSX.
 *
 * USED IN:
 * Available for admin dashboard/metric UI that needs a sales visual cue.
 *
 * IMPORTANT NOTES:
 * - Decorative semantic hint only; nearby text should convey meaning.
 */
export function SalesIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 18 9.5 12l3.5 3.5L20 7" />
      <path d="M15 7h5v5" />
    </svg>
  );
}

/**
 * FUNCTION: OrdersIcon
 *
 * PURPOSE:
 * Renders a bag/package-style SVG representing orders in admin UI.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders decorative SVG paths forming an order/package symbol.
 * 3. Sets `aria-hidden="true"` because labels/context are provided by parent UI.
 *
 * OUTPUT:
 * Returns orders icon SVG JSX.
 *
 * USED IN:
 * Available for admin navigation/dashboard/order-related UI elements.
 *
 * IMPORTANT NOTES:
 * - Decorative only; does not imply live order data.
 */
export function OrdersIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 3h12l2 5H4l2-5Z" />
      <path d="M5 8v12h14V8" />
      <path d="M10 12h4" />
    </svg>
  );
}

/**
 * FUNCTION: CustomersIcon
 *
 * PURPOSE:
 * Renders a multi-person SVG representing customers/users in admin UI.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders decorative SVG shapes for customer/group representation.
 * 3. Marks the SVG `aria-hidden` to avoid redundant screen-reader output.
 *
 * OUTPUT:
 * Returns customers icon SVG JSX.
 *
 * USED IN:
 * Available for admin dashboard/navigation/customer-related UI elements.
 *
 * IMPORTANT NOTES:
 * - Decorative icon only; meaning should come from accompanying text.
 */
export function CustomersIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="9" r="3.2" />
      <path d="M3.5 19c.6-3.1 2.8-4.7 5.5-4.7s4.9 1.6 5.5 4.7" />
      <path d="M16 7.2a3 3 0 0 1 0 5.6M17.5 14.6c2 .6 3.2 2 3.6 4.4" />
    </svg>
  );
}

/**
 * FUNCTION: SellersIcon
 *
 * PURPOSE:
 * Renders a storefront-style SVG representing sellers/vendors in admin UI.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders decorative storefront SVG paths.
 * 3. Uses `aria-hidden="true"` because it is a visual cue.
 *
 * OUTPUT:
 * Returns sellers icon SVG JSX.
 *
 * USED IN:
 * Available for admin vendor/seller-related UI elements.
 *
 * IMPORTANT NOTES:
 * - Decorative only; no vendor authorization or data semantics are encoded.
 */
export function SellersIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 10h16l-1.2-5H5.2L4 10Z" />
      <path d="M5.5 10v10h13V10" />
      <path d="M9 20v-5h6v5" />
    </svg>
  );
}

/**
 * FUNCTION: InventoryIcon
 *
 * PURPOSE:
 * Renders a cube/box SVG representing inventory/catalog items in admin UI.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders decorative 3D-box SVG paths.
 * 3. Hides the icon from assistive tech with `aria-hidden`.
 *
 * OUTPUT:
 * Returns inventory icon SVG JSX.
 *
 * USED IN:
 * Available for admin inventory/catalog-related UI elements.
 *
 * IMPORTANT NOTES:
 * - Decorative visual aid only.
 */
export function InventoryIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3 8 4v10l-8 4-8-4V7l8-4Z" />
      <path d="m4 7 8 4 8-4M12 11v10" />
    </svg>
  );
}

/**
 * FUNCTION: ExceptionsIcon
 *
 * PURPOSE:
 * Renders a warning-triangle SVG used for exceptions/alerts in admin UI.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders a decorative triangle and exclamation mark SVG.
 * 3. Marks it `aria-hidden` because adjacent text/state should be announced.
 *
 * OUTPUT:
 * Returns exceptions icon SVG JSX.
 *
 * USED IN:
 * Available for admin exception/alert-related UI elements.
 *
 * IMPORTANT NOTES:
 * - Decorative icon; do not rely on it alone to convey critical state.
 */
export function ExceptionsIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 4 3.5 19h17L12 4Z" />
      <path d="M12 10v4M12 17h.01" />
    </svg>
  );
}

/**
 * FUNCTION: ActivityIcon
 *
 * PURPOSE:
 * Renders a pulse/activity-line SVG representing activity or monitoring in admin UI.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders a decorative heartbeat/pulse SVG path.
 * 3. Uses `aria-hidden="true"` to keep it decorative.
 *
 * OUTPUT:
 * Returns activity icon SVG JSX.
 *
 * USED IN:
 * Available for admin activity/monitoring-related UI elements.
 *
 * IMPORTANT NOTES:
 * - Decorative only; no live monitoring status is implied.
 */
export function ActivityIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 13h4l2.5-7 4 14 2.5-7H21" />
    </svg>
  );
}

/**
 * FUNCTION: LockIcon
 *
 * PURPOSE:
 * Renders a lock SVG used for restricted/permission-related visual cues in admin UI.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders a decorative lock body and shackle SVG.
 * 3. Marks the icon `aria-hidden` since text should describe access state.
 *
 * OUTPUT:
 * Returns lock icon SVG JSX.
 *
 * USED IN:
 * Available for permission/locked-state UI specimens.
 *
 * IMPORTANT NOTES:
 * - Visual cue only; frontend iconography is not an authorization control.
 */
export function LockIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

/**
 * FUNCTION: WarningIcon
 *
 * PURPOSE:
 * Renders a warning-triangle SVG for cautionary states in admin UI.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders a decorative warning triangle and exclamation mark.
 * 3. Sets `aria-hidden="true"` to avoid duplicate announcements.
 *
 * OUTPUT:
 * Returns warning icon SVG JSX.
 *
 * USED IN:
 * Available for warning/caution UI states.
 *
 * IMPORTANT NOTES:
 * - Decorative only; pair with textual state messaging.
 */
export function WarningIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 4 3.5 19h17L12 4Z" />
      <path d="M12 10v4M12 17h.01" />
    </svg>
  );
}

/**
 * FUNCTION: CheckIcon
 *
 * PURPOSE:
 * Renders a checkmark-in-circle SVG representing success/confirmation in admin UI.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-5".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders a decorative circle and checkmark path.
 * 3. Hides the icon from assistive tech with `aria-hidden`.
 *
 * OUTPUT:
 * Returns check icon SVG JSX.
 *
 * USED IN:
 * Available for success/confirmation UI elements.
 *
 * IMPORTANT NOTES:
 * - Decorative visual cue; textual confirmation should remain present.
 */
export function CheckIcon({ className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.5 12 2.4 2.4 4.6-5" />
    </svg>
  );
}

/**
 * FUNCTION: EmptyIcon
 *
 * PURPOSE:
 * Renders a simple document/list SVG representing empty-state content in admin UI.
 *
 * INPUT:
 * - className?: string - optional SVG className; defaults to "size-6".
 *
 * HOW IT WORKS:
 * 1. Receives optional className styling.
 * 2. Renders a decorative rectangle and content-line SVG.
 * 3. Marks the SVG `aria-hidden="true"` because empty-state text provides meaning.
 *
 * OUTPUT:
 * Returns empty-state icon SVG JSX.
 *
 * USED IN:
 * Available for empty/no-records UI states.
 *
 * IMPORTANT NOTES:
 * - Decorative only; should accompany descriptive empty-state text.
 */
export function EmptyIcon({ className = "size-6" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M8 10h8M8 14h5" />
    </svg>
  );
}
