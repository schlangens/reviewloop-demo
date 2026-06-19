import type { ItemStatus } from "@/lib/data";
import { STATUS_LABEL, confTier } from "@/lib/data";

export function Icon({ d, size = 18, stroke = 1.8, className }: { d: string; size?: number; stroke?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {d.split("|").map((p, i) => <path key={i} d={p} />)}
    </svg>
  );
}

export const I = {
  dashboard: "M3 13h8V3H3zM13 21h8V3h-8zM3 21h8v-6H3z",
  inbox: "M22 12h-6l-2 3h-4l-2-3H2|M5.5 5h13l3.5 7v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z",
  audit: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z|M14 2v6h6|M9 13l2 2 4-4",
  rules: "M3 6h18|M3 12h18|M3 18h18|M7 4v4|M17 10v4|M11 16v4",
  export: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4|M7 10l5 5 5-5|M12 15V3",
  ai: "M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1",
  spark: "M12 3v3|M12 18v3|M3 12h3|M18 12h3|M5.6 5.6l2.1 2.1|M16.3 16.3l2.1 2.1|M18.4 5.6l-2.1 2.1|M7.7 16.3l-2.1 2.1",
  check: "M20 6L9 17l-5-5",
  edit: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7|M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z",
  x: "M18 6L6 18|M6 6l12 12",
  arrow: "M5 12h14|M12 5l7 7-7 7",
  back: "M19 12H5|M12 19l-7-7 7-7",
  flag: "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z|M4 22v-7",
  lock: "M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z|M7 11V7a5 5 0 0 1 10 0v4",
  signout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4|M16 17l5-5-5-5|M21 12H9",
  menu: "M3 12h18|M3 6h18|M3 18h18",
  bolt: "M13 2L3 14h9l-1 8 10-12h-9z",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20|M12 6v6l4 2",
  trend: "M3 3v18h18|M7 14l4-4 3 3 5-6",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2|M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8|M22 21v-2a4 4 0 0 0-3-3.9|M16 3.1a4 4 0 0 1 0 7.8",
  undo: "M3 7v6h6|M3 13a9 9 0 1 0 3-7L3 9",
};

export function StatusPill({ s }: { s: ItemStatus }) {
  return <span className={`pill ${s}`}><span className="pd" />{STATUS_LABEL[s]}</span>;
}

export function Confidence({ c, bar = true }: { c: number; bar?: boolean }) {
  const t = confTier(c);
  if (!bar) return <span className={`conf-badge ${t}`}>{c}%</span>;
  return (
    <div className={`conf ${t}`}>
      <div className="conf-bar"><div className="conf-fill" style={{ width: `${c}%` }} /></div>
      <span className="conf-val">{c}%</span>
    </div>
  );
}
