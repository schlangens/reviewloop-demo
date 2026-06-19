/* Supabase client — production data layer.
 *
 * The live demo runs on deterministic mock data in `lib/data.ts` (stable, free,
 * no keys). In production this file is the seam where items, findings, reviews, and
 * the audit log are read/written through Supabase, with Row-Level Security scoping
 * every row to the caller's workspace (see supabase/schema.sql). Rules + audit are
 * admin-only via a JWT role claim.
 *
 * To go live:
 *   1. Create a Supabase project, run supabase/schema.sql.
 *   2. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
 *   3. npm i @supabase/supabase-js and uncomment below; query Supabase in lib/store.tsx.
 */

// import { createClient } from "@supabase/supabase-js";
// export const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
// );

export const SUPABASE_READY = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);
