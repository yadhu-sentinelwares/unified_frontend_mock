// Client-view navigation for Surfacia: sections and sidebar items in PRIORITY ORDER.
// Each item lists the existing client-scoped endpoints the real page would use.
// Design mock only: nothing here is called. Staff and platform endpoints are excluded
// (see src/config/clientApi.ts, enforced by a test).
import type { Product } from "../types/nav";

export const surfacia: Product = {
  id: "surfacia",
  name: "Surfacia",
  tag: "Attack surface",
  icon: "exposure",
  severity: [["Critical", 6, "var(--crit)"], ["High", 19, "var(--high)"], ["Medium", 38, "var(--med)"], ["Low", 24, "var(--low)"]],
  sections: [
    {
      id: "home",
      label: "Home",
      why: "First screen. Answers: how exposed am I and what changed?",
      items: [
        {
          id: "dash",
          label: "Dashboard",
          p: 1,
          desc: "Counts for your selected target: assets, findings, risk tier.",
          ep: ["GET /api/v2/dashboard", "GET /api/v2/dashboard/summary"],
          kpi: [
            ["Assets", "412", "+9 this week"],
            ["Open findings", "87", "6 critical"],
            ["Risk score", "68 / 100", "Tier: High"],
            ["Certificates expiring", "4", "within 30 days"]
          ],
          chart: [60, 64, 63, 70, 66, 69, 68],
          chartTitle: "Risk score, last 7 scans"
        },
        {
          id: "risk",
          label: "Risk overview",
          p: 1,
          desc: "Risk tiers, the riskiest assets and how the score moved.",
          ep: ["GET /api/v2/risk/overview", "GET /api/v2/risk/trend", "GET /api/v2/risk/delta"],
          table: {
            cols: ["Asset", "Score", "Tier", "Change"],
            rows: [
              ["admin.example.com", "92", "Critical", "+8"],
              ["dev.example.com", "81", "High", "+12"],
              ["shop.example.com", "54", "Medium", "-3"]
            ]
          }
        },
        {
          id: "fixonce",
          label: "Fix once, help many",
          p: 2,
          desc: "Findings that appear on the most targets.",
          ep: ["GET /api/v2/risk/common-issues"],
          table: {
            cols: ["Finding", "Targets hit", "Severity"],
            rows: [["Outdated TLS configuration", "14", "High"], ["Missing security headers", "22", "Medium"]]
          }
        },
        {
          id: "certs",
          label: "Expiring certificates",
          p: 2,
          desc: "Certificates behind the Home card, soonest first.",
          ep: ["GET /api/v2/dashboard/certificates"],
          table: {
            cols: ["Host", "Issuer", "Expires"],
            rows: [["shop.example.com", "Let's Encrypt", "in 6 days"], ["api.example.com", "DigiCert", "in 19 days"]]
          }
        },
        {
          id: "activity",
          label: "Recent activity",
          p: 3,
          desc: "Scan activity and scan health numbers.",
          ep: ["GET /api/v2/activity", "GET /api/v2/activity/users", "GET /api/v2/scans/summary"],
          table: {
            cols: ["When", "Who", "What"],
            rows: [["Today 02:00", "Schedule", "Scan on example.com finished"], ["Yesterday", "Aarav", "Started scan"]]
          }
        }
      ]
    },
    {
      id: "findings",
      label: "Findings",
      why: "What to fix, in order, and how to triage it.",
      items: [
        {
          id: "all",
          label: "All findings",
          p: 1,
          desc: "Filterable list with counts; open one for details.",
          ep: ["GET /api/v2/findings", "GET /api/v2/findings/summary", "GET /api/v2/findings/{id}"],
          filters: ["Severity: all", "Status: open", "Verified: any", "Tag: any"],
          table: {
            cols: ["Severity", "Finding", "Asset", "Status", "Verified"],
            rows: [
              ["Critical", "Exposed .git directory", "dev.example.com", "Open", "Verified"],
              ["High", "Weak TLS ciphers", "shop.example.com", "Open", "Potential"],
              ["Medium", "Missing HSTS", "api.example.com", "Open", "Verified"],
              ["Low", "Server version disclosed", "www.example.com", "Fixed", "Verified"]
            ]
          }
        },
        {
          id: "chains",
          label: "Attack chains",
          p: 1,
          desc: "Findings that combine into a path an attacker can follow. Fix the chokepoint, break the chain.",
          ep: ["GET /api/v2/attack-chains", "GET /api/v2/attack-chains/summary", "GET /api/v2/attack-chains/chokepoints", "GET /api/v2/attack-chains/graph", "POST /api/v2/attack-chains/{id}/feedback"],
          table: {
            cols: ["Chain", "Severity", "Steps", "Chokepoint"],
            rows: [
              ["Exposed .git to database creds", "Critical", "4", "Exposed .git directory"],
              ["Weak TLS to session hijack", "High", "3", "Weak TLS ciphers"]
            ]
          }
        },
        {
          id: "triage",
          label: "Verify and triage",
          p: 2,
          desc: "Change status or mark verified, one at a time or in bulk.",
          ep: ["PATCH /api/v2/findings/{id}", "POST /api/v2/findings/bulk-status", "PUT /api/v2/findings/{id}/verification", "POST /api/v2/findings/bulk-verification"],
          table: {
            cols: ["Finding", "Current", "Action"],
            rows: [["Weak TLS ciphers", "Potential", "Mark verified"], ["Missing HSTS", "Open", "Set status"]]
          }
        },
        {
          id: "tags",
          label: "Tags",
          p: 3,
          desc: "Your own labels on findings.",
          ep: ["GET /api/v2/finding-tags", "POST /api/v2/finding-tags", "PATCH /api/v2/finding-tags/{id}", "DELETE /api/v2/finding-tags/{id}", "POST /api/v2/finding-tags/apply"],
          table: {
            cols: ["Tag", "Findings"],
            rows: [["PCI", "12"], ["Quick win", "9"]]
          }
        },
        {
          id: "suppress",
          label: "Suppression rules",
          p: 3,
          desc: "Ignore known, accepted findings. Switch a rule off to reopen them.",
          ep: ["GET /api/v2/suppression-rules", "POST /api/v2/suppression-rules", "PATCH /api/v2/suppression-rules/{id}", "DELETE /api/v2/suppression-rules/{id}"],
          table: {
            cols: ["Rule", "Matches", "State"],
            rows: [["Ignore banner disclosure on legacy.example.com", "3", "On"]]
          }
        }
      ]
    },
    {
      id: "assets",
      label: "Assets",
      why: "The inventory: everything Surfacia found that belongs to you.",
      items: [
        {
          id: "hosts",
          label: "Hosts",
          p: 1,
          desc: "Every subdomain and host found.",
          ep: ["GET /api/v2/assets/subdomains", "GET /api/v2/assets/subdomains/{id}"],
          table: {
            cols: ["Host", "IP", "Live", "Risk", "First seen"],
            rows: [
              ["www.example.com", "93.184.216.34", "Yes", "Low", "Jan"],
              ["dev.example.com", "10.0.4.12", "Yes", "High", "This week"],
              ["old.example.com", "-", "No", "-", "2023"]
            ]
          }
        },
        {
          id: "ports",
          label: "Open ports and changes",
          p: 1,
          desc: "Open ports, and ports that opened, closed or came back.",
          ep: ["GET /api/v2/assets/ports", "GET /api/v2/assets/port-changes"],
          table: {
            cols: ["Host", "Port", "Service", "Change"],
            rows: [
              ["dev.example.com", "22", "ssh", "Opened"],
              ["shop.example.com", "8080", "http-proxy", "Opened"],
              ["www.example.com", "21", "ftp", "Closed"]
            ]
          }
        },
        {
          id: "services",
          label: "Services",
          p: 2,
          desc: "Detected services and versions.",
          ep: ["GET /api/v2/assets/services"],
          table: {
            cols: ["Host", "Service", "Version"],
            rows: [["www.example.com", "nginx", "1.24"], ["dev.example.com", "OpenSSH", "8.2"]]
          }
        },
        {
          id: "urls",
          label: "URLs and interesting URLs",
          p: 2,
          desc: "Discovered URLs; the interesting ones first.",
          ep: ["GET /api/v2/assets/endpoints", "GET /api/v2/assets/interesting"],
          table: {
            cols: ["URL", "Why interesting"],
            rows: [["https://dev.example.com/.git/config", "Source control exposed"], ["https://shop.example.com/admin", "Admin panel"]]
          }
        },
        {
          id: "shots",
          label: "Screenshots",
          p: 2,
          desc: "What each web host looks like.",
          ep: ["GET /api/v2/assets/screenshots", "GET /api/v2/assets/screenshots/{id}/image", "GET /api/v2/assets/screenshots/{id}/thumbnail"],
          table: {
            cols: ["Host", "Captured", "Preview"],
            rows: [["www.example.com", "Today", "[image]"], ["admin.example.com", "Today", "[image]"]]
          }
        },
        {
          id: "tech",
          label: "Technologies and WAF",
          p: 2,
          desc: "What each host runs and whether a WAF protects it.",
          ep: ["GET /api/v2/assets/tech", "GET /api/v2/assets/waf", "GET /api/v2/assets/waf/summary"],
          table: {
            cols: ["Host", "Technology", "WAF"],
            rows: [["www.example.com", "WordPress 6.4", "Cloudflare"], ["dev.example.com", "Express", "None"]]
          }
        },
        {
          id: "cloud",
          label: "Cloud assets",
          p: 2,
          desc: "Buckets and cloud resources by provider and exposure.",
          ep: ["GET /api/v2/assets/cloud", "GET /api/v2/assets/cloud/summary"],
          table: {
            cols: ["Resource", "Provider", "Exposure"],
            rows: [["acme-backups", "S3", "Public"], ["acme-assets", "S3", "Private"]]
          }
        },
        {
          id: "graph",
          label: "Attack surface graph",
          p: 2,
          desc: "Hosts, IPs and services as a connected map.",
          ep: ["GET /api/v2/scans/{id}/graph"],
          graph: {
            nodes: [
              { id: "d", label: "example.com", kind: "domain", layer: 0, note: "Root domain, verified. 6 domains and 412 hosts sit under this scope." },
              { id: "www", label: "www.example.com", kind: "host", layer: 1, risk: "Low", note: "93.184.216.34. Live. Server version disclosed (fixed)." },
              { id: "dev", label: "dev.example.com", kind: "host", layer: 1, risk: "High", note: "10.0.4.12. Live. First seen this week. Exposes a .git directory." },
              { id: "shop", label: "shop.example.com", kind: "host", layer: 1, risk: "High", note: "Live. Serves weak TLS ciphers (potential)." },
              { id: "api", label: "api.example.com", kind: "host", layer: 1, risk: "Medium", note: "Live. Missing HSTS header (verified)." },
              { id: "old", label: "old.example.com", kind: "host", layer: 1, note: "Not live. First seen 2023. No open services." },
              { id: "git", label: "Exposed .git directory", kind: "finding", layer: 2, risk: "Critical", note: "Verified. Source and history readable by anyone. Chokepoint of the attack chain." },
              { id: "tls", label: "Weak TLS ciphers", kind: "finding", layer: 2, risk: "High", note: "Potential. Chokepoint of the weak TLS to session hijack chain." },
              { id: "hsts", label: "Missing HSTS", kind: "finding", layer: 2, risk: "Medium", note: "Verified. Browsers may use plain HTTP on first visit." },
              { id: "creds", label: "Database credentials", kind: "data", layer: 3, risk: "Critical", note: "Found in repository history. Lets an attacker reach the database." }
            ],
            edges: [["d", "www"], ["d", "dev"], ["d", "shop"], ["d", "api"], ["d", "old"], ["dev", "git"], ["shop", "tls"], ["api", "hsts"], ["git", "creds"]],
            path: { name: "Exposed .git to database creds", steps: ["d", "dev", "git", "creds"] }
          },
          table: {
            cols: ["Node type", "Count"],
            rows: [["Domains", "6"], ["Hosts", "412"], ["IPs", "58"]]
          }
        },
        {
          id: "records",
          label: "IP and domain records",
          p: 3,
          desc: "Where IPs sit and who owns domains and IPs.",
          ep: ["GET /api/v2/assets/geoip", "GET /api/v2/assets/rdap/domains", "GET /api/v2/assets/rdap/ips"],
          table: {
            cols: ["IP", "Country", "Owner"],
            rows: [["93.184.216.34", "US", "Edgecast"]]
          }
        },
        {
          id: "traffic",
          label: "HTTP traffic",
          p: 3,
          desc: "Captured requests and responses; export as HAR.",
          ep: ["GET /api/v2/http-traffic", "GET /api/v2/http-traffic/summary", "GET /api/v2/http-traffic/har", "GET /api/v2/http-traffic/{id}"],
          table: {
            cols: ["Method", "URL", "Status"],
            rows: [["GET", "https://shop.example.com/", "200"], ["POST", "https://shop.example.com/login", "302"]]
          }
        }
      ]
    },
    {
      id: "exposure",
      label: "Exposure monitoring",
      why: "Threats outside your own servers: lookalikes, leaks, dark web.",
      items: [
        {
          id: "brand",
          label: "Brand protection",
          p: 1,
          desc: "Lookalike domains found; run a check now.",
          ep: ["GET /api/v2/organizations/{org}/brand-protection", "PATCH /api/v2/organizations/{org}/brand-protection", "POST /api/v2/organizations/{org}/brand-protection/run", "GET /api/v2/organizations/{org}/brand-protection/results"],
          table: {
            cols: ["Lookalike", "Registered", "Risk"],
            rows: [["examp1e.com", "3 days ago", "High"], ["example-login.net", "1 week ago", "High"]]
          }
        },
        {
          id: "dark",
          label: "Dark web",
          p: 1,
          desc: "Mentions of your company found on the dark web, with takedown requests.",
          ep: ["GET /api/v2/darkweb", "POST /api/v2/darkweb/takedowns", "PATCH /api/v2/darkweb/takedowns/{id}"],
          table: {
            cols: ["Found", "Source", "Takedown"],
            rows: [["Employee credentials", "Paste site", "Requested"], ["Customer list for sale", "Forum", "Not filed"]]
          }
        },
        {
          id: "github",
          label: "GitHub sources",
          p: 2,
          desc: "GitHub organizations and repositories scanned for leaked secrets.",
          ep: ["GET /api/v2/targets/{id}/github-sources", "POST /api/v2/targets/{id}/github-sources", "DELETE /api/v2/targets/{id}/github-sources/{sid}"],
          table: {
            cols: ["Source", "Type", "Leaks found"],
            rows: [["acme-corp", "Organization", "2"]]
          }
        },
        {
          id: "osint",
          label: "OSINT",
          p: 2,
          desc: "Public-source intelligence about your domains.",
          ep: ["GET /api/v2/osint"],
          table: {
            cols: ["Item", "Source"],
            rows: [["Employee emails exposed", "Public breach data"]]
          }
        }
      ]
    },
    {
      id: "scans",
      label: "Scans",
      why: "Starting and watching discovery scans.",
      items: [
        {
          id: "start",
          label: "Start a scan",
          p: 1,
          desc: "Pick targets and start scans now.",
          ep: ["POST /api/v2/scans", "GET /api/v2/tools/pipelines"],
          form: [
            ["Targets", "example.com, shop.example.com"],
            ["Pipeline", "Full discovery"],
            ["Scope", "Declared hosts only"],
            ["Estimated time", "about 40 min"]
          ]
        },
        {
          id: "all",
          label: "All scans",
          p: 1,
          desc: "History with status; retry the steps that did not finish.",
          ep: ["GET /api/v2/scans", "GET /api/v2/scans/{id}", "POST /api/v2/scans/{id}/retry", "POST /api/v2/scans/{id}/stop"],
          table: {
            cols: ["Target", "Started", "Status", "Findings"],
            rows: [
              ["example.com", "Today 02:00", "Running", "-"],
              ["shop.example.com", "Yesterday", "Done", "14"],
              ["api.example.com", "Mon", "Partial", "6"]
            ]
          }
        },
        {
          id: "live",
          label: "Live scan",
          p: 2,
          desc: "What a running scan has found so far.",
          ep: ["GET /api/v2/scans/{id}/live", "GET /api/v2/jobs/{id}"],
          progress: [["Subdomain discovery", 100], ["Port scan", 70], ["Web fingerprinting", 20], ["Vulnerability checks", 0]]
        },
        {
          id: "sched",
          label: "Schedules",
          p: 2,
          desc: "Recurring scans; preview the next run times.",
          ep: ["GET /api/v2/schedules", "GET /api/v2/schedules/preview", "POST /api/v2/schedules", "PATCH /api/v2/schedules/{id}", "POST /api/v2/schedules/bulk", "POST /api/v2/schedules/{id}/run"],
          table: {
            cols: ["Target", "Cron", "Next run", "State"],
            rows: [["example.com", "0 2 * * *", "Tomorrow 02:00", "Active"]]
          }
        }
      ]
    },
    {
      id: "setup",
      label: "Targets and scope",
      why: "What Surfacia watches. Set up once, then rarely touched.",
      items: [
        {
          id: "targets",
          label: "Targets",
          p: 1,
          desc: "Root domains you want watched, and their verification.",
          ep: ["GET /api/v2/targets", "POST /api/v2/targets", "GET /api/v2/targets/{id}", "DELETE /api/v2/targets/{id}"],
          table: {
            cols: ["Target", "Verified", "Assets", "Last scan"],
            rows: [["example.com", "Yes", "390", "Today"], ["shop-example.com", "No", "22", "Never"]]
          }
        },
        {
          id: "verify",
          label: "Verify a domain",
          p: 1,
          desc: "Prove you own the domain before it is scanned.",
          ep: ["POST /api/v2/targets/{id}/verify", "GET /api/v2/jobs/{id}"],
          form: [
            ["Domain", "shop-example.com"],
            ["Method", "DNS TXT record"],
            ["Record", "surfacia-verify=8f2c..."],
            ["Status", "Waiting for DNS"]
          ]
        },
        {
          id: "scope",
          label: "Scope",
          p: 2,
          desc: "Declare which hosts under a root domain are in scope.",
          ep: ["GET /api/v2/targets/{id}/scopes", "POST /api/v2/targets/{id}/scopes", "GET /api/v2/scopes/{id}", "POST /api/v2/scopes/{id}/hosts", "DELETE /api/v2/scopes/{id}/hosts/{host}"],
          table: {
            cols: ["Scope", "Hosts", "State"],
            rows: [["Production", "54", "Active"], ["Staging", "12", "Active"]]
          }
        },
        {
          id: "projects",
          label: "Projects",
          p: 2,
          desc: "Group targets into projects.",
          ep: ["GET /api/v2/projects", "POST /api/v2/projects", "GET /api/v2/projects/{id}"],
          table: {
            cols: ["Project", "Targets", "Open findings"],
            rows: [["Main site", "3", "61"], ["Partner portal", "1", "26"]]
          }
        },
        {
          id: "plan",
          label: "Plan and usage",
          p: 3,
          desc: "How much of your plan's asset limit you use.",
          ep: ["GET /api/v2/usage/assets", "GET /api/v2/organizations/{org}/plan"],
          progress: [["Assets used (412 of 500)", 82], ["Scans this month (31 of 100)", 31]]
        },
        {
          id: "mute",
          label: "Mute a target",
          p: 3,
          desc: "Stop notifications for one target, for you only.",
          ep: ["GET /api/v2/targets/{id}/mute", "PUT /api/v2/targets/{id}/mute"],
          table: {
            cols: ["Target", "Muted for me"],
            rows: [["shop-example.com", "No"]]
          }
        }
      ]
    },
    {
      id: "reports",
      label: "Reports",
      why: "Deliverables for managers and auditors.",
      items: [
        {
          id: "gen",
          label: "Generate a report",
          p: 1,
          desc: "Request a PDF for a target or project.",
          ep: ["POST /api/v2/reports", "GET /api/v2/reports/{id}"],
          form: [["Scope", "Project: Main site"], ["Type", "Full report"], ["Branding", "On"], ["Status", "Ready in about 2 min"]]
        },
        {
          id: "history",
          label: "Report history",
          p: 1,
          desc: "Past reports and their downloads.",
          ep: ["GET /api/v2/reports", "GET /api/v2/reports/{id}/download"],
          table: {
            cols: ["Report", "Created", "Status", "Download"],
            rows: [["Main site, December", "Today", "Ready", "PDF"], ["Partner portal, November", "12 Nov", "Ready", "PDF"]]
          }
        },
        {
          id: "recon",
          label: "Recon exports",
          p: 3,
          desc: "The full recon data of a target as one JSON file.",
          ep: ["POST /api/v2/recon-exports", "GET /api/v2/recon-exports", "GET /api/v2/recon-exports/latest", "GET /api/v2/recon-exports/{id}/download"],
          table: {
            cols: ["Target", "Created", "File"],
            rows: [["example.com", "Today", "JSON"]]
          }
        },
        {
          id: "brand",
          label: "Report branding",
          p: 3,
          desc: "Your logo, accent colour and tagline on reports.",
          ep: ["GET /api/v2/organizations/{org}/report-branding", "PATCH /api/v2/organizations/{org}/report-branding", "PUT /api/v2/organizations/{org}/report-branding/logo", "DELETE /api/v2/organizations/{org}/report-branding/logo"],
          form: [["Logo", "acme-logo.png"], ["Accent colour", "#2f6df6"], ["Tagline", "Secure by design"]]
        }
      ]
    },
    {
      id: "integrations",
      label: "Integrations",
      why: "Send findings to the tools your team uses.",
      items: [
        {
          id: "jira",
          label: "Jira",
          p: 1,
          desc: "Connect Jira Cloud and file findings as issues.",
          ep: ["POST /api/v2/integrations/jira", "POST /api/v2/integrations/jira/issues", "GET /api/v2/integrations/jira/issues", "GET /api/v2/integrations/jira/assignable-users", "POST /api/v2/integrations/{id}/sync"],
          table: {
            cols: ["Project", "Connected", "Issues filed"],
            rows: [["SEC", "Yes", "18"]]
          }
        },
        {
          id: "slack",
          label: "Slack",
          p: 1,
          desc: "Post findings to a Slack channel.",
          ep: ["POST /api/v2/integrations/slack", "POST /api/v2/integrations/slack/messages"],
          table: {
            cols: ["Channel", "Connected", "Messages"],
            rows: [["#security-alerts", "Yes", "44"]]
          }
        },
        {
          id: "tickets",
          label: "Ticket tracker",
          p: 2,
          desc: "Every finding filed, and where its ticket is.",
          ep: ["GET /api/v2/integrations/tickets", "DELETE /api/v2/integrations/jira/issues/{id}"],
          table: {
            cols: ["Finding", "Ticket", "Status"],
            rows: [["Exposed .git directory", "SEC-201", "In progress"]]
          }
        },
        {
          id: "manage",
          label: "Manage connections",
          p: 2,
          desc: "Test, pause, resume, change defaults or disconnect.",
          ep: ["GET /api/v2/integrations", "POST /api/v2/integrations/{id}/test", "PATCH /api/v2/integrations/{id}", "POST /api/v2/integrations/{id}/pause", "POST /api/v2/integrations/{id}/resume", "DELETE /api/v2/integrations/{id}"],
          table: {
            cols: ["Connection", "State", "Action"],
            rows: [["Jira SEC", "Active", "Test / Pause"], ["Slack", "Active", "Test / Pause"]]
          }
        },
        {
          id: "activity",
          label: "Integration activity",
          p: 3,
          desc: "What the integrations did; retry what did not get through.",
          ep: ["GET /api/v2/integration-activity", "GET /api/v2/integration-activity/summary", "POST /api/v2/integration-activity/{id}/retry"],
          table: {
            cols: ["When", "Event", "Result"],
            rows: [["Today", "Filed 3 findings to Jira", "OK"], ["Yesterday", "Post to Slack", "Failed, retry"]]
          }
        }
      ]
    },
    {
      id: "profile",
      label: "My profile",
      why: "Personal details. Password and team live in the shared Account menu.",
      items: [
        {
          id: "me",
          label: "Profile",
          p: 2,
          desc: "Your name and picture as Surfacia shows them.",
          ep: ["GET /api/v2/me", "PATCH /api/v2/me", "PUT /api/v2/me/avatar", "DELETE /api/v2/me/avatar"],
          form: [["Name", "Aarav Kumar"], ["Role", "Client admin"], ["Picture", "avatar.png"]]
        }
      ]
    }
  ]
};
