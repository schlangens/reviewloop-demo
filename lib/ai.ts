/* ReviewLoop — AI layer (single seam).
 *
 * The demo runs a DETERMINISTIC analyzer so the walkthrough is stable and free:
 * each seeded item already carries the findings + confidence the analyzer would
 * produce. The decision policy below (confidence + severity → auto-fix vs route to
 * a human) is the real logic and runs live.
 *
 * To use a real model, implement `analyze()` against OpenAI/Anthropic and return the
 * same Finding[] shape — nothing else in the app changes. Keep the key server-side.
 *
 *   // import Anthropic from "@anthropic-ai/sdk";
 *   // const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
 *   // const msg = await client.messages.create({ model: "claude-opus-4-8", ... });
 */

import type { Finding, Item, Action } from "./data";

export const AUTO_FIX_THRESHOLD = 90; // confidence at/above which low-risk findings auto-apply

/** Decision policy: high-severity always needs a human; otherwise high-confidence auto-fixes. */
export function decide(confidence: number, severity: Finding["severity"]): Action {
  if (severity === "high") return "route";
  return confidence >= AUTO_FIX_THRESHOLD ? "auto" : "route";
}

/** An item is safe to auto-resolve only if EVERY finding can be auto-applied. */
export function itemIsAutoFixable(item: Item): boolean {
  return item.findings.length > 0 && item.findings.every((f) => decide(f.confidence, f.severity) === "auto");
}

export const LIVE_AI = Boolean(process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY);

/** Drop-in seam for a real model. The demo returns the pre-computed findings. */
export async function analyze(item: Item): Promise<Finding[]> {
  return item.findings;
}
