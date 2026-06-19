"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import {
  colorFor, initials, timeAgo, STATUS_LABEL, confTier, type Item, type ItemStatus, type Finding,
} from "@/lib/data";
import { decide } from "@/lib/ai";
import { Icon, I, StatusPill, Confidence } from "./ui";

/* ============================ DASHBOARD ============================ */
export function Dashboard() {
  const { items, audit, go, openItem } = useApp();
  const by = (s: ItemStatus) => items.filter((i) => i.status === s).length;
  const findings = items.flatMap((i) => i.findings);
  const autoN = findings.filter((f) => decide(f.confidence, f.severity) === "auto").length;
  const routeN = findings.length - autoN;
  const autoRate = findings.length ? Math.round((autoN / findings.length) * 100) : 0;
  const avgConf = findings.length ? Math.round(findings.reduce((s, f) => s + f.confidence, 0) / findings.length) : 0;

  const cats = useMemo(() => {
    const m = new Map<string, number>();
    findings.forEach((f) => m.set(f.category, (m.get(f.category) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [findings]);
  const maxCat = Math.max(...cats.map((c) => c[1]), 1);

  const KPI = ({ icon, lab, val, sub }: { icon: string; lab: string; val: string; sub?: string }) => (
    <div className="kpi"><div className="lab"><span className="kic"><Icon d={icon} size={15} /></span>{lab}</div>
      <div className="val mono">{val}</div>{sub && <div className="sub">{sub}</div>}</div>
  );

  return (
    <>
      <div className="kpis">
        <KPI icon={I.inbox} lab="New" val={String(by("new"))} sub="awaiting triage" />
        <KPI icon={I.bolt} lab="Auto-fixed" val={String(by("auto_fixed"))} sub="by AI, no human" />
        <KPI icon={I.clock} lab="In review" val={String(by("in_review"))} sub="needs a human" />
        <KPI icon={I.check} lab="Resolved" val={String(by("approved") + by("rejected"))} sub={`${by("approved")} approved · ${by("rejected")} rejected`} />
        <KPI icon={I.spark} lab="Avg confidence" val={`${avgConf}%`} sub="across findings" />
      </div>

      <div className="grid mt2" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="card">
          <div className="card-h"><h3>Automation rate</h3><span className="muted" style={{ marginLeft: "auto", fontSize: 12.5 }}>confidence-based</span></div>
          <div className="card-b">
            <div className="flex" style={{ alignItems: "baseline", gap: 8 }}>
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-.02em" }} className="mono">{autoRate}%</div>
              <div className="muted">handled by AI automatically</div>
            </div>
            <div className="conf hi" style={{ marginTop: 12 }}>
              <div className="conf-bar" style={{ height: 10 }}><div className="conf-fill" style={{ width: `${autoRate}%` }} /></div>
            </div>
            <div className="legend mt2">
              <span><i style={{ background: "var(--hi)" }} />{autoN} auto-applied (≥90% &amp; low-risk)</span>
              <span><i style={{ background: "var(--accent)" }} />{routeN} routed to human</span>
            </div>
            <div className="muted mt2" style={{ fontSize: 12.5 }}>High-severity findings always route to a human, regardless of confidence.</div>
          </div>
        </div>

        <div className="card">
          <div className="card-h"><h3>Findings by category</h3></div>
          <div className="card-b">
            {cats.map(([c, n]) => (
              <div key={c} style={{ marginBottom: 12 }}>
                <div className="between" style={{ marginBottom: 5 }}><span className="strong" style={{ fontSize: 13 }}>{c}</span><span className="muted mono" style={{ fontSize: 12.5 }}>{n}</span></div>
                <div className="conf-bar" style={{ height: 8 }}><div className="conf-fill" style={{ width: `${(n / maxCat) * 100}%`, background: "var(--accent)" }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card mt2">
        <div className="card-h"><h3>Recent activity</h3><button className="btn ghost sm" style={{ marginLeft: "auto" }} onClick={() => go("inbox")}>Open queue <Icon d={I.arrow} size={14} /></button></div>
        <table className="tbl">
          <tbody>
            {audit.slice(0, 6).map((a) => {
              const it = items.find((i) => i.id === a.itemId);
              return (
                <tr key={a.id} className="click" onClick={() => it && openItem(it.id)}>
                  <td style={{ width: 1 }}><span className={`tl-dot ${a.actor}`} style={{ position: "static", display: "inline-grid" }}>{a.actor === "ai" ? "AI" : "H"}</span></td>
                  <td><div className="strong">{a.action}</div><div className="soft" style={{ fontSize: 12 }}>{a.detail}</div></td>
                  <td className="num soft" style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>{timeAgo(a.at)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ============================ INBOX / QUEUE ============================ */
export function Inbox() {
  const { items, openItem, filter, setFilter } = useApp();
  const needsHuman = (i: Item) => i.findings.some((f) => decide(f.confidence, f.severity) === "route" && !f.decision);
  const FILTERS: { id: typeof filter; label: string }[] = [
    { id: "all", label: "All" }, { id: "new", label: "New" }, { id: "in_review", label: "In review" },
    { id: "needs_human", label: "Needs human" }, { id: "auto_fixed", label: "Auto-fixed" },
  ];
  const list = items.filter((i) => {
    if (filter === "all") return true;
    if (filter === "needs_human") return needsHuman(i);
    return i.status === filter;
  });

  return (
    <>
      <div className="filters" style={{ marginBottom: 16 }}>
        {FILTERS.map((f) => (
          <button key={f.id} className={`chip ${filter === f.id ? "on" : ""}`} onClick={() => setFilter(f.id)}>{f.label}</button>
        ))}
      </div>
      <div className="card">
        <table className="tbl">
          <thead><tr><th>Item</th><th>Vendor</th><th>Findings</th><th>Top confidence</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {list.map((i) => {
              const top = Math.max(...i.findings.map((f) => f.confidence), 0);
              const hi = i.findings.some((f) => f.severity === "high");
              return (
                <tr key={i.id} className="click" onClick={() => openItem(i.id)}>
                  <td>
                    <div className="strong">{i.payload.title}</div>
                    <div className="soft" style={{ fontSize: 12 }}>{i.ref} · {i.payload.category} · {i.source}</div>
                  </td>
                  <td className="muted">{i.vendor}</td>
                  <td>
                    <span className="strong">{i.findings.length}</span>
                    {hi && <span className="flag" style={{ marginLeft: 8 }}><Icon d={I.flag} size={11} /> high</span>}
                  </td>
                  <td><Confidence c={top} /></td>
                  <td><StatusPill s={i.status} /></td>
                  <td style={{ width: 1 }}><Icon d={I.arrow} size={16} className="soft" /></td>
                </tr>
              );
            })}
            {list.length === 0 && <tr><td colSpan={6}><div className="empty">Nothing here.</div></td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ============================ ITEM REVIEW (core) ============================ */
export function ItemReview() {
  const { items, itemId, go, decideFinding, resolveItem } = useApp();
  const item = items.find((i) => i.id === itemId);
  if (!item) return <button className="btn" onClick={() => go("inbox")}><Icon d={I.back} size={16} /> Back</button>;

  const cats = [...new Set(item.findings.map((f) => f.category))];
  const pending = item.findings.filter((f) => decide(f.confidence, f.severity) === "route" && !f.decision);
  const resolved = item.status === "approved" || item.status === "rejected";

  const approveAll = () => { pending.forEach((f) => decideFinding(item.id, f.id, "accept")); resolveItem(item.id, "approved"); };

  return (
    <>
      <div className="between" style={{ marginBottom: 14 }}>
        <button className="btn ghost" onClick={() => go("inbox")}><Icon d={I.back} size={16} /> Queue</button>
        <div className="flex">
          {!resolved && <button className="btn bad" onClick={() => resolveItem(item.id, "rejected")}><Icon d={I.x} size={15} /> Reject item</button>}
          {!resolved && <button className="btn primary" onClick={approveAll}><Icon d={I.check} size={15} /> {pending.length ? "Approve all & publish" : "Approve & publish"}</button>}
          {resolved && <StatusPill s={item.status} />}
        </div>
      </div>

      {/* item header + payload */}
      <div className="card">
        <div className="card-b">
          <div className="between" style={{ alignItems: "flex-start", marginBottom: 16 }}>
            <div>
              <div className="flex" style={{ gap: 10 }}>
                <span className="strong" style={{ fontSize: 17 }}>{item.payload.title}</span><StatusPill s={item.status} />
              </div>
              <div className="muted" style={{ marginTop: 3 }}>{item.ref} · {item.type} · {item.vendor} · submitted {timeAgo(item.submittedAt)}</div>
            </div>
          </div>
          <div className="payload">
            <div className="pf"><div className="k">Title</div><div className="v">{item.payload.title}</div></div>
            <div className="pf"><div className="k">Price</div><div className="v">{item.payload.price}</div></div>
            <div className="pf"><div className="k">Category</div><div className="v">{item.payload.category}</div></div>
            <div className="pf"><div className="k">Images</div><div className="v">{item.payload.images}</div></div>
            <div className="pf full"><div className="k">Description</div><div className="v">{item.payload.description}</div></div>
          </div>
        </div>
      </div>

      {/* findings */}
      <div className="flex mt2" style={{ gap: 8 }}>
        <span className="logo" style={{ width: 26, height: 26, fontSize: 11 }}>AI</span>
        <h3 style={{ margin: 0, fontSize: 16 }}>AI findings <span className="muted" style={{ fontWeight: 600 }}>({item.findings.length})</span></h3>
      </div>

      {cats.map((cat) => (
        <div key={cat}>
          <div className="find-cat">{cat}</div>
          {item.findings.filter((f) => f.category === cat).map((f) => (
            <FindingCard key={f.id} f={f} itemId={item.id} locked={resolved} onDecide={decideFinding} />
          ))}
        </div>
      ))}
    </>
  );
}

function FindingCard({ f, itemId, locked, onDecide }:
  { f: Finding; itemId: string; locked: boolean; onDecide: (i: string, fid: string, d: "accept" | "edit" | "reject") => void }) {
  const auto = decide(f.confidence, f.severity) === "auto";
  const decided = f.decision;
  return (
    <div className={`finding ${auto ? "auto" : ""} ${decided && decided !== "auto" ? "resolved" : ""}`}>
      <div className="finding-top">
        <span className={`sev ${f.severity === "high" ? "high" : f.severity === "med" ? "med" : "low"}`} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="between">
            <h4>{f.issue}</h4>
            <Confidence c={f.confidence} bar={false} />
          </div>
          <div className="impact">{f.impact}</div>
          <div className="fix"><div className="lab">Suggested fix</div>{f.suggestedFix}</div>

          {auto ? (
            <div className="finding-acts">
              <span className="decided auto"><Icon d={I.bolt} size={14} /> Auto-applied by AI</span>
              {!locked && <button className="btn ghost sm"><Icon d={I.undo} size={14} /> Undo</button>}
            </div>
          ) : decided ? (
            <div className="finding-acts">
              <span className={`decided ${decided}`}>
                <Icon d={decided === "reject" ? I.x : I.check} size={14} />
                {decided === "accept" ? "Accepted" : decided === "edit" ? "Edited & accepted" : "Rejected"}
              </span>
            </div>
          ) : (
            <div className="finding-acts">
              <button className="btn good sm" disabled={locked} onClick={() => onDecide(itemId, f.id, "accept")}><Icon d={I.check} size={14} /> Accept fix</button>
              <button className="btn sm" disabled={locked} onClick={() => onDecide(itemId, f.id, "edit")}><Icon d={I.edit} size={14} /> Edit</button>
              <button className="btn bad sm" disabled={locked} onClick={() => onDecide(itemId, f.id, "reject")}><Icon d={I.x} size={14} /> Reject</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================ AUDIT ============================ */
export function Audit() {
  const { audit, items, openItem } = useApp();
  return (
    <div className="card">
      <div className="card-h"><h3>Audit trail</h3><span className="muted" style={{ marginLeft: "auto", fontSize: 12.5 }}>tamper-evident · {audit.length} events</span></div>
      <div className="card-b">
        <div className="tl">
          {audit.map((a) => {
            const it = items.find((i) => i.id === a.itemId);
            return (
              <div className="tl-item" key={a.id}>
                <span className={`tl-dot ${a.actor}`}>{a.actor === "ai" ? "AI" : "H"}</span>
                <div className="tl-act">{a.action} {it && <span className="muted" style={{ fontWeight: 500, cursor: "pointer" }} onClick={() => openItem(it.id)}>· {it.ref}</span>}</div>
                <div className="tl-detail">{a.detail}</div>
                <div className="tl-time">{timeAgo(a.at)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================ RULES ============================ */
export function Rules() {
  const { rules, toggleRule, role } = useApp();
  const cats = [...new Set(rules.map((r) => r.category))];
  return (
    <>
      <div className="muted" style={{ marginBottom: 14 }}>The validation rules the AI checks every submission against. Toggle a rule to change what gets flagged. {role !== "admin" && "(Admin only)"}</div>
      <div className="card">
        {cats.map((c) => (
          <div key={c}>
            <div className="card-h" style={{ background: "var(--panel)" }}><h3>{c}</h3></div>
            {rules.filter((r) => r.category === c).map((r) => (
              <div className="rule" key={r.id}>
                <div style={{ flex: 1 }}>
                  <div className="strong">{r.name} <span className={`conf-badge ${r.severity === "high" ? "lo" : r.severity === "med" ? "mid" : "hi"}`} style={{ marginLeft: 6, fontSize: 11 }}>{r.severity}</span></div>
                  <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>{r.description}</div>
                </div>
                <button className={`toggle ${r.enabled ? "" : "off"}`} onClick={() => toggleRule(r.id)} aria-label="toggle rule" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

/* ============================ EXPORT ============================ */
export function Export() {
  const { items, showToast } = useApp();
  const [fmt, setFmt] = useState<"json" | "csv">("json");

  const rows = items.map((i) => ({
    ref: i.ref, title: i.payload.title, vendor: i.vendor, category: i.payload.category,
    status: i.status, findings: i.findings.length,
    top_confidence: Math.max(...i.findings.map((f) => f.confidence), 0),
  }));
  const json = JSON.stringify(rows, null, 2);
  const csv = ["ref,title,vendor,category,status,findings,top_confidence",
    ...rows.map((r) => `${r.ref},"${r.title}",${r.vendor},${r.category},${r.status},${r.findings},${r.top_confidence}`)].join("\n");
  const preview = fmt === "json" ? json : csv;

  const download = () => {
    const blob = new Blob([preview], { type: fmt === "json" ? "application/json" : "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `reviewloop-export.${fmt}`; a.click();
    URL.revokeObjectURL(url); showToast(`Exported ${rows.length} items as ${fmt.toUpperCase()}`);
  };

  return (
    <div className="card">
      <div className="card-h">
        <h3>Export decisions</h3>
        <div className="seg" style={{ marginLeft: "auto" }}>
          <button className={fmt === "json" ? "on" : ""} onClick={() => setFmt("json")}>JSON</button>
          <button className={fmt === "csv" ? "on" : ""} onClick={() => setFmt("csv")}>CSV</button>
        </div>
        <button className="btn primary" onClick={download}><Icon d={I.export} size={16} /> Download .{fmt}</button>
      </div>
      <div className="card-b">
        <div className="muted" style={{ marginBottom: 12, fontSize: 13 }}>{rows.length} items · ready to hand off to a catalog, data warehouse, or downstream workflow.</div>
        <div className="code">{preview}</div>
      </div>
    </div>
  );
}
