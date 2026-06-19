/* ReviewLoop — mock data (drives the live demo).
   Maps 1:1 to Supabase tables (see supabase/schema.sql). AI findings come from
   lib/ai.ts (a deterministic analyzer; swap in OpenAI/Anthropic at that seam). */

export type ItemStatus = "new" | "auto_fixed" | "in_review" | "approved" | "rejected";
export type Severity = "high" | "med" | "low";
export type Action = "auto" | "route";
export type Decision = "accept" | "edit" | "reject" | "auto";

export type Finding = {
  id: string; category: string; severity: Severity;
  issue: string; impact: string; suggestedFix: string;
  confidence: number; action: Action; decision?: Decision;
};

export type Item = {
  id: string; ref: string; type: string; source: string;
  vendor: string; submittedAt: string; status: ItemStatus;
  payload: { title: string; price: string; category: string; images: number; description: string };
  findings: Finding[];
};

export type AuditEntry = {
  id: string; itemId: string; actor: "ai" | "human"; action: string; detail: string; at: string;
};

export type Rule = { id: string; category: string; name: string; description: string; severity: Severity; enabled: boolean };

const f = (id: string, category: string, severity: Severity, issue: string, impact: string, suggestedFix: string, confidence: number, action: Action, decision?: Decision): Finding =>
  ({ id, category, severity, issue, impact, suggestedFix, confidence, action, decision });

export const ITEMS: Item[] = [
  { id: "it1", ref: "SUB-3001", type: "Product listing", source: "Vendor portal", vendor: "Northgate Supply", submittedAt: "2026-06-19T08:12:00", status: "auto_fixed",
    payload: { title: "STAINLESS STEEL WATER BOTTLE 32OZ", price: "$24.99", category: "Drinkware", images: 4, description: "Double-walled vacuum insulated bottle. Keeps drinks cold 24h, hot 12h." },
    findings: [f("f1", "Formatting", "low", "Title is in ALL CAPS", "Hurts readability and search ranking", "Normalize to Title Case: “Stainless Steel Water Bottle 32oz”", 97, "auto", "auto")] },

  { id: "it2", ref: "SUB-3002", type: "Product listing", source: "CSV import", vendor: "Brightline Goods", submittedAt: "2026-06-19T08:31:00", status: "auto_fixed",
    payload: { title: "Organic  cotton  tote  bag", price: "$18.00", category: "Bags", images: 3, description: "Reusable  tote  made from 100% organic cotton.  " },
    findings: [f("f2", "Formatting", "low", "Double spaces and trailing whitespace", "Sloppy display in listing", "Collapse repeated spaces, trim ends", 96, "auto", "auto")] },

  { id: "it3", ref: "SUB-3003", type: "Product listing", source: "Vendor portal", vendor: "Peak Outfitters", submittedAt: "2026-06-19T09:02:00", status: "in_review",
    payload: { title: "Trail Running Shoes — Men's", price: "$0.00", category: "Footwear", images: 5, description: "Lightweight trail runners with rock plate and grippy outsole." },
    findings: [f("f3", "Data quality", "high", "Price is $0.00", "Item would publish as free — likely a missing/zero price", "Hold for human; confirm intended price with vendor before publish", 88, "route")] },

  { id: "it4", ref: "SUB-3004", type: "Product listing", source: "Vendor portal", vendor: "VitaWell", submittedAt: "2026-06-19T09:20:00", status: "in_review",
    payload: { title: "Daily Immune Support Gummies", price: "$29.99", category: "Supplements", images: 4, description: "FDA approved formula that cures colds and prevents the flu. Doctor recommended." },
    findings: [
      f("f4a", "Compliance", "high", "Prohibited health claims: “cures colds”, “prevents the flu”", "Regulatory risk — disease claims not allowed for supplements", "Remove disease claims; soften to permitted structure/function language", 76, "route"),
      f("f4b", "Policy", "med", "“FDA approved” is not permitted for dietary supplements", "Misleading claim, policy violation", "Replace with “made in an FDA-registered facility” if accurate", 71, "route"),
    ] },

  { id: "it5", ref: "SUB-3005", type: "Product listing", source: "API", vendor: "Gizmo Labs", submittedAt: "2026-06-19T09:41:00", status: "new",
    payload: { title: "Wireless Earbuds Pro", price: "$59.99", category: "Toys", images: 2, description: "Bluetooth 5.3 earbuds with active noise cancellation and a charging case." },
    findings: [f("f5", "Categorization", "med", "Category “Toys” conflicts with the description (electronics/audio)", "Wrong category buries the listing and breaks filters", "Re-categorize to Electronics › Audio › Earbuds", 64, "route")] },

  { id: "it6", ref: "SUB-3006", type: "Product listing", source: "Vendor portal", vendor: "Hearth & Home", submittedAt: "2026-06-19T10:05:00", status: "new",
    payload: { title: "Scented Soy Candle — Cedar & Sage", price: "$16.50", category: "Home", images: 3, description: "Hand-poured soy candle, 45-hour burn." },
    findings: [f("f6", "Compliance", "med", "Missing required safety disclosure for candles", "Category policy requires a burn-safety note", "Add safety text: “Never leave a burning candle unattended…”", 81, "route")] },

  { id: "it7", ref: "SUB-2998", type: "Product listing", source: "Vendor portal", vendor: "Cedar & Co.", submittedAt: "2026-06-18T16:40:00", status: "approved",
    payload: { title: "Walnut Cutting Board", price: "$42.00", category: "Kitchen", images: 6, description: "Edge-grain walnut board with juice groove. Hand wash, oil monthly." },
    findings: [f("f7", "Data quality", "low", "Dimensions not specified", "Buyers often ask for size", "Suggest adding dimensions to description", 83, "route", "edit")] },

  { id: "it8", ref: "SUB-2997", type: "Product listing", source: "API", vendor: "TrendKart", submittedAt: "2026-06-18T15:22:00", status: "rejected",
    payload: { title: "Designer Logo Handbag (AAA)", price: "$48.00", category: "Bags", images: 2, description: "Looks just like the real thing! Premium replica, mirror quality." },
    findings: [f("f8", "Policy", "high", "Counterfeit indicators: “replica”, “mirror quality”, trademarked look", "Counterfeit listings are prohibited and create legal exposure", "Reject submission; flag vendor for review", 93, "route", "reject")] },

  { id: "it9", ref: "SUB-3007", type: "Product listing", source: "CSV import", vendor: "Brightline Goods", submittedAt: "2026-06-19T10:22:00", status: "auto_fixed",
    payload: { title: "Linen Throw Pillow", price: "$28.00", category: "Home", images: 4, description: "Stonewashed linen cushion cover, 18x18in." },
    findings: [f("f9", "Data quality", "low", "Price submitted as “28” with no currency", "Inconsistent price formatting", "Normalize to “$28.00”", 94, "auto", "auto")] },

  { id: "it10", ref: "SUB-3008", type: "Product listing", source: "Vendor portal", vendor: "QuickShip", submittedAt: "2026-06-19T10:48:00", status: "in_review",
    payload: { title: "Phone Stand", price: "$9.99", category: "Accessories", images: 1, description: "Stand." },
    findings: [
      f("f10a", "Data quality", "med", "Description too short (1 word)", "Thin content converts poorly and may fail QA", "Expand to cover material, compatibility, adjustability", 69, "route"),
      f("f10b", "Data quality", "low", "Only 1 image (minimum 3)", "Listings with <3 images underperform", "Request additional images from vendor", 77, "route"),
    ] },

  { id: "it11", ref: "SUB-3009", type: "Product listing", source: "API", vendor: "Gizmo Labs", submittedAt: "2026-06-19T11:03:00", status: "new",
    payload: { title: "USB-C Charging Cable 6ft", price: "$11.99", category: "Electronics", images: 2, description: "Braided USB-C to USB-C cable, 100W fast charge, 6 feet." },
    findings: [f("f11", "Data quality", "low", "Image count (2) below the minimum of 3", "Below catalog image standard", "Request one more image before publishing", 77, "route")] },

  { id: "it12", ref: "SUB-3010", type: "Product listing", source: "CSV import", vendor: "Northgate Supply", submittedAt: "2026-06-19T11:20:00", status: "auto_fixed",
    payload: { title: "yeti rambler tumbler", price: "$34.99", category: "Drinkware", images: 5, description: "Insulated stainless tumbler with lid." },
    findings: [f("f12", "Formatting", "low", "Brand name not capitalized (“yeti”)", "Brand styling consistency", "Capitalize brand: “YETI Rambler Tumbler”", 92, "auto", "auto")] },

  { id: "it13", ref: "SUB-3011", type: "Product listing", source: "API", vendor: "DealDepot", submittedAt: "2026-06-19T11:44:00", status: "in_review",
    payload: { title: "4K OLED TV 65\"", price: "$89.00", category: "Electronics", images: 4, description: "65-inch 4K OLED smart TV, 120Hz." },
    findings: [f("f13", "Data quality", "high", "Price ($89) is far below category norm for 65\" OLED", "Likely pricing error or scam listing", "Hold for human; verify price with vendor", 58, "route")] },

  { id: "it14", ref: "SUB-2999", type: "Product listing", source: "Vendor portal", vendor: "Peak Outfitters", submittedAt: "2026-06-18T14:10:00", status: "approved",
    payload: { title: "Merino Wool Hiking Socks (2-Pack)", price: "$22.00", category: "Apparel", images: 4, description: "Cushioned merino crew socks, moisture-wicking, seamless toe." },
    findings: [f("f14", "Formatting", "low", "Minor: pack count could be in title attribute", "Cosmetic", "Optional cleanup", 90, "auto", "accept")] },

  { id: "it15", ref: "SUB-3012", type: "Product listing", source: "Vendor portal", vendor: "TrendKart", submittedAt: "2026-06-19T12:01:00", status: "new",
    payload: { title: "Miracle Weight Loss Tea", price: "$25.00", category: "Supplements", images: 3, description: "Lose 10 pounds in a week, guaranteed! Burns fat while you sleep." },
    findings: [f("f15", "Compliance", "high", "Unsubstantiated weight-loss claims (“lose 10 pounds in a week, guaranteed”)", "Deceptive claims — regulatory and policy risk", "Remove quantified guarantees; route to compliance reviewer", 70, "route")] },
];

export const SEED_AUDIT: AuditEntry[] = [
  { id: "a1", itemId: "it1", actor: "ai", action: "Auto-fixed", detail: "Normalized ALL-CAPS title to Title Case (confidence 97%)", at: "2026-06-19T08:12:30" },
  { id: "a2", itemId: "it2", actor: "ai", action: "Auto-fixed", detail: "Collapsed repeated spaces, trimmed whitespace (confidence 96%)", at: "2026-06-19T08:31:20" },
  { id: "a3", itemId: "it3", actor: "ai", action: "Routed to review", detail: "Price $0.00 flagged — high impact, held for human", at: "2026-06-19T09:02:10" },
  { id: "a4", itemId: "it4", actor: "ai", action: "Routed to review", detail: "2 compliance/policy findings flagged for human", at: "2026-06-19T09:20:15" },
  { id: "a5", itemId: "it8", actor: "ai", action: "Routed to review", detail: "Counterfeit indicators detected (confidence 93%)", at: "2026-06-18T15:22:40" },
  { id: "a6", itemId: "it8", actor: "human", action: "Rejected", detail: "Devon confirmed counterfeit — vendor flagged", at: "2026-06-18T15:55:00" },
  { id: "a7", itemId: "it7", actor: "human", action: "Approved (edited)", detail: "Maya added dimensions, then approved", at: "2026-06-18T16:51:00" },
  { id: "a8", itemId: "it9", actor: "ai", action: "Auto-fixed", detail: "Normalized price to $28.00 (confidence 94%)", at: "2026-06-19T10:22:25" },
  { id: "a9", itemId: "it12", actor: "ai", action: "Auto-fixed", detail: "Capitalized brand to YETI (confidence 92%)", at: "2026-06-19T11:20:18" },
  { id: "a10", itemId: "it14", actor: "human", action: "Approved", detail: "Maya accepted AI suggestion", at: "2026-06-18T14:25:00" },
];

export const RULES: Rule[] = [
  { id: "r1", category: "Formatting", name: "Title case normalization", description: "Reject ALL-CAPS titles; auto-fix to Title Case.", severity: "low", enabled: true },
  { id: "r2", category: "Formatting", name: "Whitespace cleanup", description: "Collapse repeated spaces, trim leading/trailing whitespace.", severity: "low", enabled: true },
  { id: "r3", category: "Data quality", name: "Price sanity", description: "Flag $0.00 prices and prices far outside the category norm.", severity: "high", enabled: true },
  { id: "r4", category: "Data quality", name: "Minimum images", description: "Require at least 3 images per listing.", severity: "med", enabled: true },
  { id: "r5", category: "Data quality", name: "Description length", description: "Flag descriptions under 15 words as thin content.", severity: "med", enabled: true },
  { id: "r6", category: "Compliance", name: "Prohibited health claims", description: "Flag disease/cure claims and “FDA approved” on supplements.", severity: "high", enabled: true },
  { id: "r7", category: "Compliance", name: "Safety disclosures", description: "Require category-specific safety text (e.g., candles).", severity: "med", enabled: true },
  { id: "r8", category: "Policy", name: "Counterfeit detection", description: "Flag replica/counterfeit indicators and trademarked terms.", severity: "high", enabled: true },
  { id: "r9", category: "Categorization", name: "Category match", description: "Detect mismatch between stated category and description.", severity: "med", enabled: true },
];

/* helpers */
export const initials = (n: string) => n.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
const PALETTE = ["#7c3aed", "#1f6feb", "#0d9488", "#db2777", "#ea580c", "#0891b2", "#65a30d", "#9333ea"];
export const colorFor = (s: string) => PALETTE[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];
export const STATUS_LABEL: Record<ItemStatus, string> = {
  new: "New", auto_fixed: "Auto-fixed", in_review: "In review", approved: "Approved", rejected: "Rejected",
};
export const confTier = (c: number) => (c >= 90 ? "hi" : c >= 70 ? "mid" : "lo");
export const timeAgo = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};
export const avgConfidence = (items: Item[]) => {
  const all = items.flatMap((i) => i.findings.map((f) => f.confidence));
  return all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : 0;
};
