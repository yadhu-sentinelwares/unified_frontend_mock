// Client-view navigation for Sentiness: sections and sidebar items in PRIORITY ORDER.
// Each item lists the existing client-scoped endpoints the real page would use.
// Design mock only: nothing here is called. Staff and platform endpoints are excluded
// (see src/config/clientApi.ts, enforced by a test).
import type { Product } from "../types/nav";

export const sentiness: Product = {
  id: "sentiness",
  name: "Sentiness",
  tag: "AI pentest",
  icon: "bolt",
  severity: [["Critical", 3, "var(--crit)"], ["High", 9, "var(--high)"], ["Medium", 18, "var(--med)"], ["Low", 12, "var(--low)"]],
  sections: [
    {
      id: "home",
      label: "Home",
      why: "First screen. Answers: am I safe, and is anything running?",
      items: [
        {
          id: "overview",
          label: "Overview",
          p: 1,
          desc: "Open findings by severity, scans this month and credits left.",
          ep: ["GET /api/me", "GET /api/scans", "GET /api/findings", "GET /api/billing"],
          kpi: [
            ["Open findings", "42", "3 critical"],
            ["Scans this month", "12", "2 running"],
            ["Fixed this month", "18", "+6 vs last"],
            ["Credits left", "1,240", "about 9 scans"]
          ],
          chart: [30, 42, 38, 50, 44, 36, 42],
          chartTitle: "Open findings, last 7 scans"
        },
        {
          id: "live",
          label: "Live scan",
          p: 1,
          desc: "What the running scan is doing right now, with its coverage.",
          ep: ["GET /api/scan/status", "GET /api/scan/coverage", "WS /ws"],
          progress: [
            ["Recon and mapping", 100],
            ["Hypothesis generation", 80],
            ["Exploit verification", 35],
            ["Evidence collection", 10]
          ],
          table: {
            cols: ["Step", "Detail", "Status"],
            rows: [
              ["Verifying", "SQL injection candidate on /api/orders", "Running"],
              ["Queued", "Auth bypass candidate on /admin", "Queued"],
              ["Done", "Reflected XSS on /search", "Done"]
            ]
          }
        },
        {
          id: "recent",
          label: "Recent scans",
          p: 2,
          desc: "The latest scans with their result at a glance.",
          ep: ["GET /api/scans"],
          table: {
            cols: ["Target", "Type", "Started", "Findings", "Status"],
            rows: [
              ["shop.example.com", "Live scan", "Today 09:14", "7", "Running"],
              ["api.example.com", "Live scan", "Yesterday", "12", "Done"],
              ["github.com/acme/web", "Code scan", "Mon", "5", "Done"]
            ]
          }
        },
        {
          id: "surface",
          label: "Attack surface seen",
          p: 3,
          desc: "Hosts and paths our scans touched, and the routes tied to findings.",
          ep: ["GET /api/surface"],
          graph: {
            nodes: [
              { id: "shop", label: "shop.example.com", kind: "host", layer: 0, risk: "Critical", note: "Verified asset. Seen in 3 scans; 3 findings tied to its routes." },
              { id: "api", label: "api.example.com", kind: "host", layer: 0, risk: "Medium", note: "Verified asset. Seen in 2 scans." },
              { id: "orders", label: "/api/orders", kind: "service", layer: 1, risk: "Critical", note: "Route seen in 3 scans. 2 findings." },
              { id: "login", label: "/login", kind: "service", layer: 1, risk: "Medium", note: "Route seen in 5 scans. 1 finding." },
              { id: "users", label: "/v2/users", kind: "service", layer: 1, note: "Route seen in 2 scans. No findings." },
              { id: "sqli", label: "SQL injection", kind: "finding", layer: 2, risk: "Critical", note: "Open, owner Priya. Confirmed by exploit verification." },
              { id: "rate", label: "Missing rate limit", kind: "finding", layer: 2, risk: "Medium", note: "Open, no owner yet." }
            ],
            edges: [["shop", "orders"], ["shop", "login"], ["api", "users"], ["orders", "sqli"], ["login", "rate"]],
            path: { name: "SQL injection in /api/orders", steps: ["shop", "orders", "sqli"] }
          },
          table: {
            cols: ["Host", "Path", "Seen in", "Findings"],
            rows: [
              ["shop.example.com", "/api/orders", "3 scans", "2"],
              ["shop.example.com", "/login", "5 scans", "1"],
              ["api.example.com", "/v2/users", "2 scans", "0"]
            ]
          }
        }
      ]
    },
    {
      id: "findings",
      label: "Findings",
      why: "The reason clients come back: what is wrong and how to fix it.",
      items: [
        {
          id: "all",
          label: "All findings",
          p: 1,
          desc: "Every finding across scans, with status, owner and ticket.",
          ep: ["GET /api/findings", "PATCH /api/findings/{fp}"],
          filters: ["Severity: all", "Status: open", "Target: all", "Owner: anyone"],
          table: {
            cols: ["Severity", "Finding", "Target", "Status", "Owner"],
            rows: [
              ["Critical", "SQL injection in /api/orders", "shop.example.com", "Open", "Priya"],
              ["Critical", "Auth bypass on /admin", "shop.example.com", "In progress", "Rahul"],
              ["High", "Stored XSS in profile", "app.example.com", "Open", "-"],
              ["Medium", "Missing rate limit on login", "api.example.com", "Open", "-"],
              ["Low", "Verbose server banner", "api.example.com", "Fixed", "Priya"]
            ]
          }
        },
        {
          id: "detail",
          label: "Finding detail and fix guidance",
          p: 1,
          desc: "Proof, evidence, steps to reproduce and AI-written fix guidance.",
          about: "SQL injection in /api/orders",
          ep: ["GET /api/scans/{id}/evidence/{eid}", "POST /api/findings/{fp}/fix", "PATCH /api/findings/{fp}"],
          table: {
            cols: ["Part", "Content"],
            rows: [
              ["Proof", "Request and response captured during verification"],
              ["Impact", "Attacker can read any order in the database"],
              ["Fix guidance", "Use parameterized queries in OrderRepository.find()"],
              ["Note", "Add a note for your team"]
            ]
          }
        },
        {
          id: "retest",
          label: "Retest a fix",
          p: 2,
          desc: "Scan the same target again for this finding only and update its status.",
          ep: ["POST /api/findings/{fp}/retest"],
          table: {
            cols: ["Finding", "Last result", "Retest"],
            rows: [["SQL injection in /api/orders", "Vulnerable", "Ready"], ["Stored XSS in profile", "Vulnerable", "Ready"]]
          }
        },
        {
          id: "tickets",
          label: "Tickets",
          p: 2,
          desc: "Findings sent to Jira or Slack, and where each ticket stands.",
          ep: ["GET /api/tickets", "POST /api/findings/{fp}/tickets", "POST /api/tickets/sync"],
          table: {
            cols: ["Finding", "Ticket", "Ticket status", "Sync"],
            rows: [
              ["SQL injection in /api/orders", "SEC-142", "In progress", "2 min ago"],
              ["Auth bypass on /admin", "SEC-143", "To do", "2 min ago"],
              ["Stored XSS in profile", "None", "-", "-"]
            ]
          }
        },
        {
          id: "code",
          label: "Code scan results",
          p: 2,
          desc: "How a code scan ran and what it found; export as SARIF for GitHub or your IDE.",
          ep: ["GET /api/scans/{id}/code-scan", "GET /api/scans/{id}/code-scan/sarif"],
          table: {
            cols: ["Tool", "Version", "Result", "Findings"],
            rows: [["Semgrep", "1.80", "ok", "9"], ["Secrets scan", "3.2", "ok", "2"], ["AI review", "-", "ok", "5"]]
          }
        },
        {
          id: "deps",
          label: "Dependencies and SBOM",
          p: 3,
          desc: "Pinned packages, known vulnerabilities and a CycloneDX SBOM.",
          ep: ["GET /api/scans/{id}/dependencies", "GET /api/scans/{id}/sbom"],
          table: {
            cols: ["Package", "Version", "Known issues", "Fixed in"],
            rows: [
              ["lodash", "4.17.15", "2 High", "4.17.21"],
              ["express", "4.17.1", "1 Medium", "4.19.2"],
              ["axios", "0.21.0", "1 High", "0.21.2"]
            ]
          }
        }
      ]
    },
    {
      id: "scans",
      label: "Scans",
      why: "Where scans are started, watched and controlled.",
      items: [
        {
          id: "new",
          label: "New scan",
          p: 1,
          desc: "Pick a target and scan type, preview what the AI will read, see the estimated cost and start.",
          ep: ["GET /api/scan/options", "GET /api/capabilities", "POST /api/scan/context/inspect", "POST /api/scan/context/preview", "POST /api/scan/start"],
          form: [
            ["Target", "shop.example.com"],
            ["Scan type", "Live scan (black box)"],
            ["Depth", "Standard"],
            ["Test login", "Saved: shop-tester"],
            ["Repository (optional)", "github.com/acme/web"],
            ["Estimated cost", "about 140 credits"]
          ]
        },
        {
          id: "all",
          label: "All scans",
          p: 1,
          desc: "History of every scan with status and findings.",
          ep: ["GET /api/scans", "GET /api/scans/{id}"],
          table: {
            cols: ["Target", "Type", "Started", "Duration", "Findings", "Status"],
            rows: [
              ["shop.example.com", "Live", "Today 09:14", "42 min", "7", "Running"],
              ["api.example.com", "Live", "Yesterday", "1 h 10", "12", "Done"],
              ["github.com/acme/web", "Code", "Mon", "6 min", "5", "Done"],
              ["app.example.com", "Live", "Last week", "58 min", "9", "Paused"]
            ]
          }
        },
        {
          id: "timeline",
          label: "Timeline and evidence",
          p: 2,
          desc: "Hypotheses tested, what was verified or rejected, and why.",
          ep: ["GET /api/scans/{id}/timeline", "GET /api/scans/{id}/manifest", "GET /api/scan/coverage"],
          table: {
            cols: ["Hypothesis", "Outcome", "Reason"],
            rows: [
              ["SQL injection on /api/orders", "Verified", "Error-based payload returned DB rows"],
              ["CSRF on /settings", "Rejected", "SameSite cookies and token present"],
              ["IDOR on /orders/{id}", "Verified", "Other user's order returned"]
            ]
          }
        },
        {
          id: "control",
          label: "Pause, resume, stop",
          p: 2,
          desc: "Pause a scan and continue it later under the same id, or end it for good.",
          ep: ["POST /api/scan/pause", "POST /api/scans/{id}/resume", "GET /api/scans/{id}/lifecycle", "POST /api/scan/terminate", "POST /api/stop"],
          table: {
            cols: ["Scan", "Run", "Can resume", "Action"],
            rows: [["app.example.com", "1 of 1", "Yes", "Resume"], ["shop.example.com", "2 of 2", "-", "Pause / Stop"]]
          }
        },
        {
          id: "sched",
          label: "Schedules",
          p: 2,
          desc: "Recurring scans on a cron schedule, with run-now.",
          ep: ["GET /api/schedules", "POST /api/schedules", "PATCH /api/schedules/{id}", "DELETE /api/schedules/{id}", "POST /api/schedules/{id}/run"],
          table: {
            cols: ["Target", "When", "Next run", "State"],
            rows: [["shop.example.com", "Every Monday 02:00", "Mon 02:00", "Active"], ["api.example.com", "1st of month", "1 Jan", "Active"]]
          }
        },
        {
          id: "archive",
          label: "Archived scans",
          p: 3,
          desc: "Hide old scans from the dashboard numbers. Nothing is deleted.",
          ep: ["POST /api/scans/archive"],
          table: {
            cols: ["Scan", "Archived on", "Action"],
            rows: [["demo.example.com", "3 Nov", "Restore"]]
          }
        }
      ]
    },
    {
      id: "reports",
      label: "Reports",
      why: "What a client forwards to their manager or auditor.",
      items: [
        {
          id: "scan",
          label: "Scan report",
          p: 1,
          desc: "A self-contained HTML report for one scan.",
          ep: ["GET /api/scans/{id}/report"],
          table: {
            cols: ["Scan", "Date", "Findings", "Report"],
            rows: [["api.example.com", "Yesterday", "12", "Open"], ["shop.example.com", "Today", "7", "Open"]]
          }
        },
        {
          id: "exec",
          label: "Executive summary",
          p: 1,
          desc: "One page across all targets, ready to print.",
          ep: ["GET /api/reports/summary"],
          kpi: [
            ["Targets covered", "6", "all verified"],
            ["Open critical", "3", "-2 vs last month"],
            ["Mean time to fix", "9 days", "SLA 14 days"]
          ]
        },
        {
          id: "sched",
          label: "Scheduled reports",
          p: 2,
          desc: "Email the summary on a schedule.",
          ep: ["GET /api/reports/schedule", "PUT /api/reports/schedule"],
          form: [
            ["Frequency", "Weekly, Monday"],
            ["Recipients", "security@acme.com"],
            ["Content", "Executive summary"],
            ["Format", "HTML"]
          ]
        },
        {
          id: "share",
          label: "Share links",
          p: 2,
          desc: "Read-only links to a report for people without an account.",
          ep: ["POST /api/shares", "GET /api/shares", "DELETE /api/shares/{id}", "GET /share/{token}"],
          table: {
            cols: ["Report", "Created", "Expires", "Action"],
            rows: [["api.example.com scan", "2 days ago", "In 5 days", "Revoke"]]
          }
        }
      ]
    },
    {
      id: "assets",
      label: "Assets",
      why: "What Sentiness is allowed to test and what it knows about it.",
      items: [
        {
          id: "assets",
          label: "Assets",
          p: 1,
          desc: "Domains and URLs you may scan. Ownership is verified first.",
          ep: ["GET /api/assets", "POST /api/assets", "POST /api/assets/{id}/verify", "DELETE /api/assets/{id}"],
          table: {
            cols: ["Asset", "Type", "Ownership", "Action"],
            rows: [
              ["shop.example.com", "Domain", "Verified", "Remove"],
              ["api.example.com", "Domain", "Verified", "Remove"],
              ["staging.example.com", "Domain", "Pending", "Verify"]
            ]
          }
        },
        {
          id: "apps",
          label: "Applications",
          p: 2,
          desc: "Group repositories, URLs and domains so findings show per product.",
          ep: ["GET /api/applications", "POST /api/applications", "PUT /api/applications/{id}", "DELETE /api/applications/{id}"],
          table: {
            cols: ["Application", "Repos", "URLs", "Open findings"],
            rows: [["Storefront", "2", "3", "24"], ["Public API", "1", "2", "11"]]
          }
        },
        {
          id: "repos",
          label: "Repositories",
          p: 2,
          desc: "Repositories from GitHub or GitLab for code scans.",
          ep: ["GET /api/repos/{name}"],
          table: {
            cols: ["Repository", "Provider", "Last scanned"],
            rows: [["acme/web", "GitHub", "Mon"], ["acme/api", "GitHub", "Never"]]
          }
        },
        {
          id: "external",
          label: "External assets (from Surfacia)",
          p: 2,
          desc: "Assets Surfacia discovered, riskiest first, ready to scan.",
          ep: ["GET /api/easm/assets", "GET /api/easm/changes"],
          table: {
            cols: ["Asset", "Risk", "Change"],
            rows: [["dev.example.com", "High", "New this week"], ["old-shop.example.com", "Medium", "Risk up"]]
          }
        },
        {
          id: "stack",
          label: "Tech stack",
          p: 3,
          desc: "What we detected and what you declared, with our coverage.",
          ep: ["GET /api/stack", "PUT /api/stack"],
          table: {
            cols: ["Technology", "Source", "Covered"],
            rows: [["Node.js / Express", "Detected", "Yes"], ["PostgreSQL", "Declared", "Yes"]]
          }
        },
        {
          id: "vault",
          label: "Test logins",
          p: 3,
          desc: "Saved test accounts the scanner uses to test behind login. Secrets are never shown.",
          ep: ["GET /api/vault/{org}/accounts", "DELETE /api/vault/{org}/accounts/{id}"],
          table: {
            cols: ["Account", "Target", "Role", "Action"],
            rows: [["shop-tester", "shop.example.com", "User", "Delete"], ["shop-admin-test", "shop.example.com", "Admin", "Delete"]]
          }
        }
      ]
    },
    {
      id: "integrations",
      label: "Integrations",
      why: "Connect the tools where the team already works.",
      items: [
        {
          id: "jira",
          label: "Jira and Slack",
          p: 1,
          desc: "Connect once; findings flow into tickets and channels.",
          ep: ["GET /api/integrations", "PUT /api/integrations/{system}", "POST /api/integrations/{system}/connect-link", "POST /api/integrations/{system}/test"],
          table: {
            cols: ["System", "Connected as", "Rule", "Action"],
            rows: [["Jira", "acme.atlassian.net", "Critical and High", "Test"], ["Slack", "#security-alerts", "All new", "Test"]]
          }
        },
        {
          id: "conn",
          label: "GitHub and GitLab",
          p: 2,
          desc: "Your own source-code connections.",
          ep: ["GET /api/connections", "GET /api/auth/providers", "POST /api/auth/{name}/link", "POST /api/auth/{name}/logout"],
          table: {
            cols: ["Provider", "Status", "As"],
            rows: [["GitHub", "Connected", "aarav-k"], ["GitLab", "Not connected", "-"]]
          }
        },
        {
          id: "hooks",
          label: "Webhooks",
          p: 3,
          desc: "Signed events to your own systems.",
          ep: ["GET /api/webhooks", "POST /api/webhooks", "DELETE /api/webhooks/{id}", "POST /api/webhooks/{id}/test"],
          table: {
            cols: ["URL", "Events", "Last delivery"],
            rows: [["https://hooks.acme.com/sec", "finding.new", "OK 3 h ago"]]
          }
        },
        {
          id: "keys",
          label: "API keys",
          p: 3,
          desc: "Keys for the API and MCP. The token is shown once.",
          ep: ["GET /api/keys", "POST /api/keys", "DELETE /api/keys/{id}"],
          table: {
            cols: ["Name", "Created", "Last used"],
            rows: [["CI pipeline", "12 Oct", "Today"]]
          }
        }
      ]
    },
    {
      id: "settings",
      label: "Administration",
      why: "Rarely changed rules, limits and usage.",
      items: [
        {
          id: "billing",
          label: "Usage and billing",
          p: 2,
          desc: "This month's charges and what running scans hold.",
          ep: ["GET /api/billing"],
          kpi: [
            ["Spent this month", "360 credits", "of 1,600"],
            ["Held by running scans", "140", "1 scan"],
            ["Per-scan limit", "500", "set by Sentinelwares"]
          ]
        },
        {
          id: "rules",
          label: "Scan rules",
          p: 2,
          desc: "Your own rules added to your scans only.",
          ep: ["GET /api/rules", "PUT /api/rules/org"],
          table: {
            cols: ["Rule", "Applies to", "State"],
            rows: [["Check admin routes for IDOR", "All live scans", "On"]]
          }
        },
        {
          id: "sla",
          label: "SLA and retention",
          p: 2,
          desc: "Days to fix per severity, and how long captured traffic is kept.",
          ep: ["GET /api/sla", "PUT /api/sla", "GET /api/retention", "PUT /api/retention"],
          table: {
            cols: ["Severity", "Days to fix"],
            rows: [["Critical", "3"], ["High", "14"], ["Medium", "30"]]
          }
        },
        {
          id: "prefs",
          label: "Console settings",
          p: 3,
          desc: "Editable console settings; keys only say whether they are set.",
          ep: ["GET /api/settings", "PUT /api/settings"],
          form: [["Default scan depth", "Standard"], ["Notify on", "Critical and High"]]
        },
        {
          id: "policy",
          label: "Safety policy",
          p: 3,
          desc: "The always-on rules the scanner follows.",
          ep: ["GET /api/policy"],
          table: {
            cols: ["Rule", "State"],
            rows: [["Only verified assets", "Always on"], ["No destructive payloads", "Always on"]]
          }
        },
        {
          id: "audit",
          label: "Audit log",
          p: 3,
          desc: "Who changed what in your organization.",
          ep: ["GET /api/audit"],
          table: {
            cols: ["When", "Who", "Change"],
            rows: [["Today 09:10", "Aarav", "Started scan on shop.example.com"], ["Yesterday", "Priya", "Marked 2 findings fixed"]]
          }
        },
        {
          id: "status",
          label: "Platform status",
          p: 3,
          desc: "Whether each part Sentiness depends on is up.",
          ep: ["GET /api/status"],
          table: {
            cols: ["Part", "State"],
            rows: [["Scan engine", "Up"], ["Model", "Up"], ["Jira", "Up"]]
          }
        }
      ]
    }
  ]
};
