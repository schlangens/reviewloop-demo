"use client";

import { createContext, useContext, useMemo, useState, useCallback } from "react";
import {
  ITEMS, SEED_AUDIT, RULES,
  type Item, type AuditEntry, type Rule, type ItemStatus, type Decision,
} from "./data";

export type Role = "reviewer" | "admin";
export type View = "dashboard" | "inbox" | "item" | "audit" | "rules" | "export";

const ROLES: Record<Role, { name: string; title: string }> = {
  reviewer: { name: "Maya Brennan", title: "Reviewer" },
  admin: { name: "Devon Pierce", title: "Admin" },
};

type Toast = { id: number; msg: string } | null;

type Ctx = {
  role: Role | null;
  roleName: string; roleTitle: string;
  view: View;
  itemId: string | null;
  filter: ItemStatus | "all" | "needs_human";
  toast: Toast;
  items: Item[];
  audit: AuditEntry[];
  rules: Rule[];
  login: (r: Role) => void;
  signOut: () => void;
  setRole: (r: Role) => void;
  go: (v: View) => void;
  openItem: (id: string) => void;
  setFilter: (f: Ctx["filter"]) => void;
  decideFinding: (itemId: string, findingId: string, decision: Decision) => void;
  resolveItem: (itemId: string, status: ItemStatus) => void;
  toggleRule: (id: string) => void;
  showToast: (m: string) => void;
};

const C = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(C);
  if (!c) throw new Error("useApp outside provider");
  return c;
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<Role | null>(null);
  const [view, setView] = useState<View>("dashboard");
  const [itemId, setItemId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Ctx["filter"]>("all");
  const [toast, setToast] = useState<Toast>(null);
  const [items, setItems] = useState<Item[]>(ITEMS);
  const [audit, setAudit] = useState<AuditEntry[]>(SEED_AUDIT);
  const [rules, setRules] = useState<Rule[]>(RULES);

  const showToast = useCallback((msg: string) => {
    const id = Math.floor(performance.now());
    setToast({ id, msg });
    setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 2600);
  }, []);

  const logEntry = useCallback((itemId: string, actor: "ai" | "human", action: string, detail: string) => {
    setAudit((a) => [{ id: "a_" + Math.floor(performance.now()), itemId, actor, action, detail, at: new Date().toISOString() }, ...a]);
  }, []);

  const value = useMemo<Ctx>(() => {
    const r = role ? ROLES[role] : { name: "", title: "" };
    return {
      role, roleName: r.name, roleTitle: r.title, view, itemId, filter, toast, items, audit, rules,
      login: (rr) => { setRoleState(rr); setView("dashboard"); setItemId(null); window.scrollTo(0, 0); },
      signOut: () => { setRoleState(null); setView("dashboard"); window.scrollTo(0, 0); },
      setRole: (rr) => { setRoleState(rr); if (rr === "reviewer" && (view === "rules" || view === "audit")) setView("dashboard"); showToast(`Switched to ${ROLES[rr].title}`); },
      go: (v) => { setView(v); setItemId(null); window.scrollTo(0, 0); },
      openItem: (id) => { setItemId(id); setView("item"); window.scrollTo(0, 0); },
      setFilter,
      decideFinding: (iid, fid, decision) => {
        let fIssue = "";
        setItems((xs) => xs.map((it) => it.id !== iid ? it : {
          ...it, findings: it.findings.map((fnd) => { if (fnd.id === fid) { fIssue = fnd.issue; return { ...fnd, decision }; } return fnd; }),
        }));
        const verb = decision === "accept" ? "Accepted fix" : decision === "edit" ? "Edited & accepted" : "Rejected finding";
        logEntry(iid, "human", verb, `${r.name}: “${fIssue.slice(0, 60)}”`);
      },
      resolveItem: (iid, status) => {
        setItems((xs) => xs.map((it) => (it.id === iid ? { ...it, status } : it)));
        logEntry(iid, "human", status === "approved" ? "Approved" : status === "rejected" ? "Rejected" : "Updated", `${r.name} marked item ${status.replace("_", " ")}`);
        showToast(status === "approved" ? "Item approved & published" : status === "rejected" ? "Item rejected" : "Item updated");
      },
      toggleRule: (id) => setRules((rs) => rs.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x))),
      showToast,
    };
  }, [role, view, itemId, filter, toast, items, audit, rules, showToast, logEntry]);

  return <C.Provider value={value}>{children}</C.Provider>;
}
