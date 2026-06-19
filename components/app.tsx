"use client";

import { useState } from "react";
import { AppProvider, useApp, type View, type Role } from "@/lib/store";
import { initials } from "@/lib/data";
import { Icon, I } from "./ui";
import { Dashboard, Inbox, ItemReview, Audit, Rules, Export } from "./views";

function Banner() {
  return (
    <div className="banner">
      <span className="pin">●</span>
      <b>ReviewLoop — demo.</b> Mock data · AI simulated (deterministic). The confidence-based auto-fix vs human-route logic is live.
    </div>
  );
}

function Login() {
  const { login } = useApp();
  const roles: { id: Role; name: string; title: string; desc: string }[] = [
    { id: "reviewer", name: "Maya Brennan", title: "Reviewer", desc: "Works the queue — accept, edit, or reject AI findings" },
    { id: "admin", name: "Devon Pierce", title: "Admin", desc: "Reviewer access + rules and the full audit trail" },
  ];
  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="brand"><span className="logo">RL</span> ReviewLoop</div>
        <div className="login-h">AI reviews submissions. Humans decide the rest.</div>
        <div className="divider">Demo sign-in — pick a role</div>
        {roles.map((r) => (
          <button key={r.id} className="role-card" onClick={() => login(r.id)}>
            <span className="av" style={{ background: r.id === "admin" ? "#7c3aed" : "#0d9488" }}>{initials(r.name)}</span>
            <span>
              <div className="strong">{r.name} · <span className="muted" style={{ fontWeight: 600 }}>{r.title}</span></div>
              <div className="soft" style={{ fontSize: 12 }}>{r.desc}</div>
            </span>
            <span className="role-arrow">→</span>
          </button>
        ))}
        <div className="login-foot"><span className="secure-pill">🔒 Role-based access — rules &amp; audit are admin-only</span></div>
      </div>
    </div>
  );
}

const NAV: { id: View; label: string; icon: string; admin?: boolean }[] = [
  { id: "dashboard", label: "Dashboard", icon: I.dashboard },
  { id: "inbox", label: "Review queue", icon: I.inbox },
  { id: "audit", label: "Audit trail", icon: I.audit, admin: true },
  { id: "rules", label: "Rules", icon: I.rules, admin: true },
  { id: "export", label: "Export", icon: I.export },
];

const VIEWS: Record<string, React.ComponentType> = {
  dashboard: Dashboard, inbox: Inbox, item: ItemReview, audit: Audit, rules: Rules, export: Export,
};
const TITLES: Record<string, { h: string; sub: string }> = {
  dashboard: { h: "Dashboard", sub: "AI throughput & queue health" },
  inbox: { h: "Review queue", sub: "Items the AI couldn't safely auto-fix" },
  item: { h: "Item review", sub: "AI findings — accept, edit, or reject" },
  audit: { h: "Audit trail", sub: "Every AI and human action" },
  rules: { h: "Rules", sub: "What the AI checks against" },
  export: { h: "Export", sub: "Hand results to downstream systems" },
};

function Shell() {
  const { role, roleName, roleTitle, view, go, items, setRole } = useApp();
  const [open, setOpen] = useState(false);
  const isAdmin = role === "admin";
  const Active = VIEWS[view] || Dashboard;
  const t = TITLES[view] || TITLES.dashboard;
  const queueN = items.filter((i) => i.status === "new" || i.status === "in_review").length;

  return (
    <div className="app">
      <aside className={`side ${open ? "open" : ""}`}>
        <div className="brand"><span className="logo">RL</span> ReviewLoop</div>
        <div className="nav-sec">Workspace</div>
        {NAV.map((n) => {
          const locked = n.admin && !isAdmin;
          return (
            <div key={n.id}
              className={`nav-item ${view === n.id || (n.id === "inbox" && view === "item") ? "active" : ""}`}
              onClick={() => { if (locked) return; go(n.id); setOpen(false); }}
              style={locked ? { opacity: .45, cursor: "not-allowed" } : undefined}
              title={locked ? "Admin only" : undefined}>
              <Icon className="ic" d={n.icon} size={18} />
              <span>{n.label}</span>
              {n.id === "inbox" && <span className="badge">{queueN}</span>}
              {locked && <Icon className="nav-lock" d={I.lock} size={14} />}
            </div>
          );
        })}
        <div className="side-foot">
          <div className="sf-row">
            <span className="av" style={{ background: isAdmin ? "#7c3aed" : "#0d9488" }}>{initials(roleName)}</span>
            <span style={{ minWidth: 0 }}>
              <div className="sf-name">{roleName}</div>
              <div className="sf-meta">{roleTitle}</div>
            </span>
          </div>
        </div>
      </aside>

      <div className="main">
        <div className="topbar">
          <button className="menu-btn" onClick={() => setOpen((v) => !v)}><Icon d={I.menu} size={18} /></button>
          <div>
            <div className="page-h">{t.h}</div>
            <div className="page-sub">{t.sub}</div>
          </div>
          <div className="top-right">
            <div className="seg" title="Demo: switch role to see role-based access">
              <button className={role === "reviewer" ? "on" : ""} onClick={() => setRole("reviewer")}>Reviewer</button>
              <button className={role === "admin" ? "on" : ""} onClick={() => setRole("admin")}>Admin</button>
            </div>
            <SignOut />
          </div>
        </div>
        <div className="content"><Active /></div>
      </div>
    </div>
  );
}

function SignOut() {
  const { signOut } = useApp();
  return <button className="btn ghost" onClick={signOut} title="Sign out"><Icon d={I.signout} size={17} /></button>;
}

function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return <div className="toast"><span className="tk">✦</span>{toast.msg}</div>;
}

function Root() {
  const { role } = useApp();
  return (<><Banner />{role ? <Shell /> : <Login />}<Toast /></>);
}

export default function App() {
  return <AppProvider><Root /></AppProvider>;
}
