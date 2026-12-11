/**
 * CLIENT-ONLY GUARD.
 *
 * The client console may only use client-scoped endpoints. This list is what it
 * must never use. The mock calls no API at all (endpoints are shown as labels),
 * and when the real build wires data in, the same rule applies.
 *
 * Used in two places:
 *  - components/ui/ApiPanel.tsx flags any chip that matches (red, "NOT CLIENT").
 *  - data/nav.test.ts fails the build if any nav endpoint matches.
 */
export const STAFF_ONLY: RegExp[] = [
  /\/staff\b/, // accounts staff console, ask-surfacia staff picker
  /\/admin\b/, // website admin, ask-surfacia admin panel
  /\/v1\/service\b/, // product-to-accounts calls
  /\/api\/v2\/service\b/,
  /\/api\/platform\b/,
  /entitlements/,
  /\/limits\b/,
  /\/api\/e2e\b/,
  /^GET \/e2e/,
  /scope-queue/,
  /account-manager/,
  /portfolio/,
  /PUT \/api\/v2\/tools/,
  /\/api\/v2\/tools\/\{id\}/,
  /\/api\/v1\/tools/,
  /\/api\/v2\/users\b/,
  /\/api\/orgs\b/,
  /\/oauth\//,
  /\/mcp\b/,
  /\/drafts\b/,
  /\/surfacia\/event/,
  /\/integrations\/(slack\/commands|jira\/\{)/,
];

export function isClientApi(endpoint: string): boolean {
  return !STAFF_ONLY.some((rx) => rx.test(endpoint));
}
