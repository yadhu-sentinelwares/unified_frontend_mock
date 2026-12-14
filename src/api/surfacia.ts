import { ApiError, api, get, getAll } from "./client";
import { forget, memo, type Live, type Loader } from "./live";

/* eslint-disable @typescript-eslint/no-explicit-any */
type R = Record<string, any>;

// ---------- small helpers ----------
const when = (s?: string | null) => (s ? s.slice(0, 16).replace("T", " ") : "–");
const day = (s?: string | null) => (s ? s.slice(0, 10) : "–");
const yn = (b: unknown) => (b ? "Yes" : "No");
const cap = (s?: string | null) => (s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ") : "–");
const num = (n: unknown) => String(n ?? 0);
const tier = (score: number) => (score >= 75 ? "Critical" : score >= 45 ? "High" : score >= 20 ? "Medium" : "Low");
const MAX = 200;

/** The backend's finding vocabulary, in the words the console already uses. */
const STATUS: Record<string, string> = { Open: "Open", "In review": "In progress", Resolved: "Fixed", Ignored: "Ignored" };
const VERIFIED: Record<string, string> = { potential: "Potential", verified: "Verified", false_positive: "False positive" };
const SCAN_STATUS: Record<string, string> = {
  queued: "Queued", running: "Running", completed: "Completed", partial: "Partial", failed: "Failed", stopped: "Stopped",
};

// ---------- shared lookups ----------
const me = () => memo("me", () => get<R>("/me"));
const targets = () => memo("targets", () => getAll<R>("/targets", { include: "counts" }, MAX));
const targetName = async () => new Map((await targets()).map((t) => [t.id as string, (t.domain ?? t.name) as string]));
/** Clients have an organisation; staff must pick one, which this console has no control for. */
async function orgId(): Promise<string> {
  const m = await me();
  if (m.organization_id) return m.organization_id;
  throw new ApiError(422, "organization_required", "This page shows one organization's data. Sign in as a client to see it.");
}

/** Run one request per item and keep the ones that worked, so a single 403 or 404 does not blank a page. */
async function each<T, U>(items: T[], fn: (x: T) => Promise<U>): Promise<U[]> {
  const out = await Promise.allSettled(items.map(fn));
  return out.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
}

// ---------- page loaders, keyed "section/item" ----------
export const loaders: Record<string, Loader> = {
  "home/dash": async () => {
    const ts = (await targets()).slice(0, 10);
    const [sums, open, risk, trend] = await Promise.all([
      each(ts, (t) => get<R>("/dashboard/summary", { target_id: t.id })),
      get<R>("/findings/summary", { status: "Open" }),
      get<R>("/risk/overview", { top_n: 1 }),
      get<R>("/risk/trend", { max_points: 14 }).catch(() => null),
    ]);
    const sum = (f: (s: R) => number) => sums.reduce((n, s) => n + f(s), 0);
    const avg = Math.round(risk.average_score ?? 0);
    const points: number[] = (trend?.series?.[0]?.points ?? []).map((p: R) => p.score);
    return {
      kpi: [
        ["Assets", num(sum((s) => s.subdomains)), `${sum((s) => s.live_hosts)} live`],
        ["Open findings", num(open.total), `${open.by_severity?.Critical ?? 0} critical`],
        ["Risk score", `${avg} / 100`, `Tier: ${tier(avg)}`],
        ["Certificates expiring", num(sum((s) => s.certificates?.expiring_30d)), "within 30 days"],
      ],
      chart: points.length > 1 ? points : undefined,
      chartTitle: "Risk score over time",
    };
  },

  "home/risk": async () => {
    const r = await get<R>("/risk/overview", { top_n: 50 });
    return {
      table: {
        cols: ["Asset", "Score", "Tier"],
        rows: (r.riskiest_assets ?? []).map((a: R) => [a.hostname, num(a.score), a.tier]),
      },
    };
  },

  "home/fixonce": async () => {
    const r = await get<R>("/risk/common-issues", { limit: 50 });
    return {
      table: {
        cols: ["Finding", "Targets hit", "Severity"],
        rows: r.items.map((i: R) => [i.title, num(i.affected_target_count), i.severity]),
      },
    };
  },

  "home/certs": async () => {
    const ts = (await targets()).slice(0, 20);
    const lists = await each(ts, (t) => get<R>("/dashboard/certificates", { target_id: t.id }));
    const rows = lists.flatMap((l) => l.items).map((c: R) => [
      c.hosts?.[0] ?? c.subject_cn,
      c.issuer ?? "–",
      c.days_left == null ? "–" : `${day(c.not_after)} (${c.days_left} days)`,
    ]);
    return { table: { cols: ["Host", "Issuer", "Expires"], rows } };
  },

  "home/activity": async () => {
    const items = await getAll<R>("/activity", {}, MAX);
    return {
      table: {
        cols: ["When", "Who", "What"],
        rows: items.map((a) => [when(a.created_at), a.triggered_by_name ?? "System", `${a.detail}${a.target_domain ? ` · ${a.target_domain}` : ""}`]),
      },
    };
  },

  "findings/all": async () => {
    const items = await getAll<R>("/findings", { sort: "-severity" }, MAX);
    return {
      table: {
        cols: ["Severity", "Finding", "Asset", "Status", "Verified"],
        rows: items.map((f) => [f.severity, f.title, f.asset ?? f.target_domain, STATUS[f.status] ?? f.status, VERIFIED[f.verification] ?? cap(f.verification)]),
      },
    };
  },

  "findings/chains": async () => {
    const r = await get<R>("/attack-chains", { status: "open", limit: 200 });
    return {
      table: {
        cols: ["Chain", "Severity", "Steps", "Chokepoint"],
        rows: r.items.map((c: R) => [c.title, c.severity, num(c.steps?.length), c.break_first?.text ?? "–"]),
      },
    };
  },

  "findings/triage": async () => {
    const items = await getAll<R>("/findings", { status: "Open,In review", sort: "-severity" }, MAX);
    return {
      table: { cols: ["Finding", "Severity", "Current"], rows: items.map((f) => [f.title, f.severity, STATUS[f.status] ?? f.status]) },
    };
  },

  "findings/tags": async () => {
    const tags = await get<R[]>("/finding-tags", { organization_id: (await me()).organization_id ?? undefined });
    return { table: { cols: ["Tag", "Findings"], rows: tags.map((t) => [t.name, num(t.finding_count)]) } };
  },

  "findings/suppress": async () => {
    const rules = await get<R[]>("/suppression-rules");
    return {
      table: {
        cols: ["Rule", "Reason", "State"],
        rows: rules.map((r) => [r.title_pattern, r.reason, r.enabled ? "Active" : "Paused"]),
      },
    };
  },

  "assets/hosts": async () => {
    const items = await getAll<R>("/assets/subdomains", {}, MAX);
    return {
      table: {
        cols: ["Host", "IP", "Live", "Web server", "First seen"],
        rows: items.map((h) => [h.hostname, h.ip_address ?? "–", h.is_alive == null ? "–" : yn(h.is_alive), h.webserver ?? "–", day(h.created_at)]),
      },
    };
  },

  "assets/ports": async () => {
    const items = await getAll<R>("/assets/ports", {}, MAX);
    return {
      table: {
        cols: ["Host", "Port", "Service", "State"],
        rows: items.map((p) => [p.hostname, `${p.port}/${p.protocol}`, p.service ?? "–", cap(p.state)]),
      },
    };
  },

  "assets/services": async () => {
    const items = await getAll<R>("/assets/services", {}, MAX);
    return {
      table: {
        cols: ["Host", "Service", "Version"],
        rows: items.map((s) => [`${s.hostname}:${s.port}`, s.name ?? "–", [s.product, s.version].filter(Boolean).join(" ") || "–"]),
      },
    };
  },

  "assets/urls": async () => {
    const items = await getAll<R>("/assets/interesting", {}, MAX);
    return {
      table: {
        cols: ["URL", "Why interesting", "Score"],
        rows: items.map((u) => [u.url, `${cap(u.category)}${u.severity ? ` (${u.severity})` : ""}`, num(u.score)]),
      },
    };
  },

  "assets/shots": async () => {
    const [items, names] = await Promise.all([getAll<R>("/assets/screenshots", {}, MAX), targetName()]);
    return {
      table: {
        cols: ["Target", "Captured", "Status"],
        rows: items.map((s) => [names.get(s.target_id) ?? "–", when(s.captured_at), cap(s.status)]),
      },
    };
  },

  "assets/tech": async () => {
    const [tech, waf] = await Promise.all([getAll<R>("/assets/tech", {}, MAX), getAll<R>("/assets/waf", {}, MAX)]);
    const guard = new Map(waf.map((w) => [w.hostname as string, w.has_waf ? w.vendor ?? "Yes" : "None"]));
    return {
      table: {
        cols: ["Host", "Technology", "WAF"],
        rows: tech.map((t) => [
          t.hostname,
          (t.technologies ?? []).map((x: R) => [x.name, x.version].filter(Boolean).join(" ")).join(", ") || "–",
          guard.get(t.hostname) ?? "–",
        ]),
      },
    };
  },

  "assets/cloud": async () => {
    const items = await getAll<R>("/assets/cloud", {}, MAX);
    return {
      table: { cols: ["Resource", "Provider", "Exposure"], rows: items.map((c) => [c.asset_name, c.provider.toUpperCase(), cap(c.exposure_status)]) },
    };
  },

  "assets/graph": async () => {
    const scans = await get<R>("/scans", { status: "completed,partial", limit: 1 });
    const id = scans.items[0]?.id;
    if (!id) return { table: { cols: ["Node type", "Count"], rows: [] }, note: "No finished scan yet." };
    const g = await get<R>(`/scans/${id}/graph`, { max_nodes: 5000 });
    const counts = new Map<string, number>();
    for (const n of g.nodes) counts.set(n.node_type, (counts.get(n.node_type) ?? 0) + 1);
    return {
      table: { cols: ["Node type", "Count"], rows: [...counts].sort((a, b) => b[1] - a[1]).map(([t, n]) => [cap(t), String(n)]) },
      note: g.truncated ? `Showing the first ${g.nodes.length} of ${g.node_count} nodes.` : undefined,
    };
  },

  "assets/records": async () => {
    const items = await getAll<R>("/assets/geoip", {}, MAX);
    return {
      table: { cols: ["IP", "Country", "Owner"], rows: items.map((g) => [g.ip_address, g.country ?? g.country_code ?? "–", g.asn_org ?? g.asn ?? "–"]) },
    };
  },

  "assets/traffic": async () => {
    const r = await get<R>("/http-traffic", { limit: 200 });
    return { table: { cols: ["Method", "URL", "Status"], rows: r.items.map((e: R) => [e.method, e.url, e.status == null ? "–" : String(e.status)]) } };
  },

  "exposure/brand": async () => {
    const org = await orgId();
    const items = await getAll<R>(`/organizations/${org}/brand-protection/results`, {}, MAX);
    return {
      table: { cols: ["Lookalike", "Registered", "Risk"], rows: items.map((r) => [r.candidate_domain, yn(r.is_registered), cap(r.risk_level)]) },
    };
  },

  "exposure/dark": async () => {
    const items = await getAll<R>("/darkweb", {}, MAX);
    return {
      table: {
        cols: ["Found", "Source", "Takedown"],
        rows: items.map((d) => [d.value, `${cap(d.module)} · ${d.source ?? "–"}`, d.module === "takedown" ? cap(d.data?.status) : "–"]),
      },
    };
  },

  "exposure/github": async () => {
    const ts = await targets();
    const lists = await each(ts.slice(0, 20), (t) => getAll<R>(`/targets/${t.id}/github-sources`, {}, MAX));
    return {
      table: {
        cols: ["Source", "Type", "Authorized"],
        rows: lists.flat().map((g) => [g.value, cap(g.source_type), yn(g.confirmed_authorized)]),
      },
    };
  },

  "exposure/osint": async () => {
    const items = await getAll<R>("/osint", {}, MAX);
    return { table: { cols: ["Item", "Source"], rows: items.map((o) => [o.value, `${cap(o.module)} · ${o.source ?? "–"}`]) } };
  },

  "scans/all": async () => {
    const [items, names] = await Promise.all([getAll<R>("/scans", {}, MAX), targetName()]);
    return {
      table: {
        cols: ["Target", "Started", "Status", "Progress"],
        rows: items.map((s) => [names.get(s.target_id) ?? "–", when(s.started_at ?? s.created_at), SCAN_STATUS[s.status] ?? s.status, `${s.progress ?? 0}%`]),
      },
    };
  },

  "scans/live": async () => {
    const [items, names] = await Promise.all([getAll<R>("/scans", { status: "queued,running" }, 50), targetName()]);
    return {
      progress: items.map((s): [string, number] => [`${names.get(s.target_id) ?? "Scan"} · ${SCAN_STATUS[s.status] ?? s.status}`, s.progress ?? 0]),
      note: items.length ? undefined : "No scan is running right now.",
    };
  },

  "scans/sched": async () => {
    const items = await getAll<R>("/schedules", {}, MAX);
    return {
      table: {
        cols: ["Target", "Cron", "Next run", "State"],
        rows: items.map((s) => [s.target_domain, `${s.cron} (UTC)`, when(s.next_run_at), s.is_active ? "Active" : "Paused"]),
      },
    };
  },

  "setup/targets": async () => {
    const ts = await targets();
    return {
      table: {
        cols: ["Target", "Verified", "Assets", "Last scan"],
        rows: ts.map((t) => [
          t.domain,
          t.verification_status === "verified" ? "Yes" : "No",
          num(t.counts?.subdomains),
          t.counts?.last_scan ? when(t.counts.last_scan.created_at) : "Never",
        ]),
      },
    };
  },

  "setup/scope": async () => {
    const roots = (await targets()).filter((t) => t.kind !== "scope").slice(0, 20);
    const lists = await each(roots, (t) => get<R[]>(`/targets/${t.id}/scopes`));
    return {
      table: {
        cols: ["Scope", "Hosts", "Open findings"],
        rows: lists.flat().map((s) => [`${s.domain} · ${s.name}`, num(s.hosts?.length), num(s.open_findings)]),
      },
    };
  },

  "setup/projects": async () => {
    const items = await getAll<R>("/projects", { include: "counts" }, MAX);
    return {
      table: { cols: ["Project", "Targets", "Open findings"], rows: items.map((p) => [p.name, num(p.counts?.targets), num(p.counts?.open_findings)]) },
    };
  },

  "setup/plan": async () => {
    const p = await get<R>(`/organizations/${await orgId()}/plan`);
    const bar = (label: string, used: number, limit: number | null): [string, number] | null =>
      limit ? [`${label}: ${used} of ${limit}`, Math.min(100, Math.round((used / limit) * 100))] : null;
    const rows = [
      bar("Projects", p.used.projects, p.limits.projects),
      bar("Assets", p.used.assets, p.limits.assets),
      bar("Scans this month", p.used.scans_this_month, p.limits.scans_per_month),
      bar("Reports this month", p.used.reports_this_month, p.limits.reports_per_month),
    ].filter((x): x is [string, number] => x !== null);
    return { progress: rows, note: p.blocked_reason ?? (p.trial ? `Free trial: ${p.trial.phase}${p.trial.ends_at ? `, ends ${day(p.trial.ends_at)}` : ""}.` : undefined) };
  },

  "setup/mute": async () => {
    const ts = (await targets()).slice(0, 30);
    const rows = await each(ts, async (t) => [t.domain, yn((await get<R>(`/targets/${t.id}/mute`)).muted)]);
    return { table: { cols: ["Target", "Muted for me"], rows } };
  },

  "reports/history": async () => {
    const items = await getAll<R>("/reports", {}, MAX);
    return {
      table: {
        cols: ["Report", "Created", "Status", "Download"],
        rows: items.map((r) => [r.scope_name ?? cap(r.scope_type), when(r.created_at), cap(r.status), r.download_url ? "Ready" : "–"]),
      },
    };
  },

  "reports/recon": async () => {
    const [items, names] = await Promise.all([getAll<R>("/recon-exports", {}, MAX), targetName()]);
    return {
      table: {
        cols: ["Target", "Created", "File"],
        rows: items.map((x) => [names.get(x.target_id) ?? "–", when(x.created_at), x.size_bytes ? `JSON, ${Math.round(x.size_bytes / 1024)} KB` : cap(x.status)]),
      },
    };
  },

  "integrations/jira": async () => {
    const org = (await me()).organization_id ?? undefined;
    const [conns, summary] = await Promise.all([
      get<R[]>("/integrations", { organization_id: org }),
      get<R>("/integration-activity/summary", { organization_id: org }),
    ]);
    const filed = new Map((summary.connections ?? []).map((c: R) => [c.connection_id, c.issues_filed]));
    return {
      table: {
        cols: ["Project", "Connected", "Issues filed"],
        rows: conns.filter((c) => c.provider === "jira").map((c) => [c.settings?.project_key ?? c.display_label, yn(c.status === "connected"), num(filed.get(c.id))]),
      },
    };
  },

  "integrations/slack": async () => {
    const conns = await get<R[]>("/integrations", { organization_id: (await me()).organization_id ?? undefined });
    return {
      table: {
        cols: ["Channel", "Connected"],
        rows: conns.filter((c) => c.provider === "slack").map((c) => [c.settings?.channel_hint ?? c.display_label, yn(c.status === "connected")]),
      },
    };
  },

  "integrations/tickets": async () => {
    const items = await getAll<R>("/integrations/tickets", { organization_id: (await me()).organization_id ?? undefined }, MAX);
    return { table: { cols: ["Finding", "Ticket", "Status"], rows: items.map((t) => [t.title, t.issue_key, t.state]) } };
  },

  "integrations/manage": async () => {
    const conns = await get<R[]>("/integrations", { organization_id: (await me()).organization_id ?? undefined });
    return {
      table: {
        cols: ["Connection", "State"],
        rows: conns.map((c) => [`${cap(c.provider)} · ${c.display_label}`, c.paused ? "Paused" : c.status === "connected" ? "Connected" : "Needs attention"]),
      },
    };
  },

  "integrations/activity": async () => {
    const items = await getAll<R>("/integration-activity", { organization_id: (await me()).organization_id ?? undefined }, MAX);
    return { table: { cols: ["When", "Event", "Result"], rows: items.map((e) => [when(e.at), e.label, e.summary ?? "–"]) } };
  },

  // ---------- pages that are forms: they read the current values and send the change ----------
  "profile/me": async (): Promise<Live> => {
    const m = await me();
    return {
      form: {
        fields: [
          { label: "Name", value: m.full_name ?? "" },
          { label: "Email", value: m.email, readOnly: true },
          { label: "Role", value: cap(m.role), readOnly: true },
        ],
        submit: async (v) => {
          await api("PATCH", "/me", { body: { full_name: v.Name.trim() } });
          forget();
          return "Profile saved.";
        },
      },
    };
  },

  "scans/start": async (): Promise<Live> => {
    const [ts, pipes] = await Promise.all([targets(), get<R>("/tools/pipelines")]);
    const keys = ["full", ...pipes.pipelines.map((p: R) => p.key)];
    return {
      note: `Pipelines: ${keys.join(", ")}.`,
      form: {
        button: "Start scan",
        fields: [
          { label: "Targets", value: ts[0]?.domain ?? "" },
          { label: "Pipeline", value: "full" },
        ],
        submit: async (v) => {
          const wanted = v.Targets.split(/[,\s]+/).filter(Boolean);
          const ids = wanted.map((d) => ts.find((t) => t.domain === d)?.id);
          const bad = wanted.filter((_, i) => !ids[i]);
          if (bad.length) throw new Error(`Unknown target: ${bad.join(", ")}`);
          if (!keys.includes(v.Pipeline.trim())) throw new Error(`Pipeline must be one of: ${keys.join(", ")}`);
          const r = await api<R>("POST", "/scans", {
            body: { target_ids: ids, tools: [v.Pipeline.trim()] },
            idempotencyKey: crypto.randomUUID(),
          });
          forget();
          return Object.entries(r.summary ?? {}).map(([k, n]) => `${n} ${cap(k).toLowerCase()}`).join(", ") || "Scan requested.";
        },
      },
    };
  },

  "setup/verify": async (): Promise<Live> => {
    const ts = await targets();
    const next = ts.find((t) => t.verification_status !== "verified") ?? ts[0];
    return {
      form: {
        button: "Verify",
        fields: [{ label: "Domain", value: next?.domain ?? "" }],
        submit: async (v) => {
          const t = ts.find((x) => x.domain === v.Domain.trim());
          if (!t) throw new Error("Unknown target.");
          const job = await api<R>("POST", `/targets/${t.id}/verify`);
          for (let i = 0; i < 8; i++) {
            await new Promise((r) => setTimeout(r, 1500));
            const j = await get<R>(`/jobs/${job.job_id}`);
            if (j.state === "succeeded") return j.result?.message ?? "Verification finished.";
            if (j.state === "failed") throw new Error("Verification failed. Check the DNS record and try again.");
          }
          forget();
          return "Verification is still running. Check Targets in a minute.";
        },
      },
    };
  },

  "reports/gen": async (): Promise<Live> => {
    const ts = await targets();
    return {
      form: {
        button: "Generate report",
        fields: [{ label: "Target", value: ts[0]?.domain ?? "" }],
        submit: async (v) => {
          const t = ts.find((x) => x.domain === v.Target.trim());
          if (!t) throw new Error("Unknown target.");
          await api<R>("POST", "/reports", { body: { target_id: t.id }, idempotencyKey: crypto.randomUUID() });
          forget();
          return "Report queued. It appears in Report history when ready.";
        },
      },
    };
  },

  "reports/brand": async (): Promise<Live> => {
    const org = await orgId();
    const b = await get<R>(`/organizations/${org}/report-branding`);
    return {
      form: {
        fields: [
          { label: "Accent colour", value: b.accent_color ?? "", optional: true },
          { label: "Tagline", value: b.tagline ?? "", optional: true },
        ],
        submit: async (v) => {
          await api("PATCH", `/organizations/${org}/report-branding`, { body: { accent_color: v["Accent colour"].trim(), tagline: v.Tagline.trim() } });
          forget();
          return "Branding saved.";
        },
      },
    };
  },
};

export const hasLoader = (key: string) => key in loaders;
