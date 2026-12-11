/**
 * Things every product shares (not repeated per product).
 * Accounts (Sentinelwares) owns identity, wallet and notifications.
 * Ask Surfacia (chatbot) is one assistant for all products.
 */
export interface AccountMenuEntry {
  label: string;
  endpoint: string;
}

export const accountMenu: AccountMenuEntry[] = [
  { label: "Profile", endpoint: "/v1/account/profile" },
  { label: "Change password", endpoint: "/v1/account/password" },
  { label: "Team", endpoint: "/v1/account/team" },
  { label: "Organization", endpoint: "/v1/account/organization" },
  { label: "Domain proof", endpoint: "/v1/account/domain" },
  { label: "Notifications and email", endpoint: "/v1/notifications/prefs" },
  { label: "Credits and history", endpoint: "/v1/wallet/history" },
  { label: "Sign out everywhere", endpoint: "/v1/account/sessions/end" },
];

export const sampleUser = {
  name: "Aarav Kumar",
  initials: "AK",
  role: "Client admin",
  org: "Acme Corp",
  credits: "1,240 credits",
  unread: 3,
};

export interface ChatMessage {
  from: "user" | "assistant";
  text: string;
}

export const chatSample: ChatMessage[] = [
  { from: "user", text: "Which findings should I fix first?" },
  { from: "assistant", text: "Start with the 3 critical findings. Two share one root cause, so one fix closes both. Want fix guidance for the first one?" },
  { from: "user", text: "Yes please" },
  { from: "assistant", text: "Opening guidance for \"SQL injection in /api/orders\"..." },
];

export const chatSuggestions = ["Summarize this scan", "What changed this week?", "Explain this finding"];

export interface SharedRow {
  where: string;
  what: string;
  from: string;
}

export const sharedByEveryProduct: SharedRow[] = [
  { where: "Top bar", what: "Product switcher, search, credits, notifications, account menu", from: "Accounts: /v1/me, /v1/wallet, /v1/notifications" },
  { where: "Account menu", what: "Profile, password, team, organization, domain proof, notification prefs, sign out", from: "Accounts: /v1/account/*" },
  { where: "Floating button", what: "Ask Surfacia assistant, conversation history, answer feedback, report download", from: "Chatbot: /v1/chat/stream, /v1/conversations, /v1/messages/{id}/feedback, /v1/reports/{id}/download" },
  { where: "Credits chip", what: "Balance, with history on click", from: "Accounts: /v1/wallet, /v1/wallet/history" },
];

export interface LeftOutRow {
  product: string;
  items: string;
  belongsTo: string;
}

export const leftOut: LeftOutRow[] = [
  { product: "Sentinelwares accounts", items: "/v1/staff/* (clients, orgs, plans, limits, wallet grants, trials, referrals, staff members, activity), /v1/service/* (product-to-accounts calls)", belongsTo: "Staff console" },
  { product: "Sentiness", items: "/api/platform, /api/orgs/{org}/entitlements, /api/orgs/{org}/limits, /api/orgs, /api/e2e/*, /e2e, /api/easm/scope-queue, Slack and Jira inbound webhooks", belongsTo: "Staff and system callbacks" },
  { product: "Surfacia", items: "tool registry writes (/api/v2/tools), account manager and portfolio routes, /api/v2/users, /api/v2/service/*, all /api/v1 duplicates", belongsTo: "Staff, and the older API" },
  { product: "Ask Surfacia", items: "/admin/*, /v1/staff/chat-orgs, /v1/chat/mock", belongsTo: "Staff panel and development" },
  { product: "Website", items: "/api/v1/admin/*, /api/v1/drafts/*, MCP and OAuth pages", belongsTo: "Website admin and AI clients" },
];
