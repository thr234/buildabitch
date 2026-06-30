import { createClient } from "@supabase/supabase-js";

// Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.
const supabase = createClient(
  import.meta.env.https://njinqemmoadsqfoheift.supabase.co
  import.meta.env.sb_publishable_LZQdmTfFHZQfNCwIMaiknQ__rXjcW49
);

// ── Characters ────────────────────────────────────────────────────────────────

export async function fetchRoster() {
  const { data, error } = await supabase
    .from("characters")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  // Normalize DB shape → app shape (wins/losses → w/l)
  return data.map(({ wins, losses, ...rest }) => ({ ...rest, w: wins, l: losses }));
}

export async function upsertCharacter(char) {
  const { w, l, ...rest } = char;
  const { error } = await supabase
    .from("characters")
    .upsert({ ...rest, wins: w, losses: l });
  if (error) throw error;
}

export async function upsertAllCharacters(roster) {
  const rows = roster.map(({ w, l, ...rest }) => ({ ...rest, wins: w, losses: l }));
  const { error } = await supabase.from("characters").upsert(rows);
  if (error) throw error;
}

export async function deleteCharacter(id) {
  const { error } = await supabase.from("characters").delete().eq("id", id);
  if (error) throw error;
}

// ── Trait picks ───────────────────────────────────────────────────────────────

export async function fetchTraitPicks() {
  const { data, error } = await supabase.from("trait_picks").select("*");
  if (error) throw error;
  // Reshape flat rows → nested object: { design: { "Minimalist Linework": 3, ... }, ... }
  const picks = {};
  for (const row of data) {
    picks[row.trait_key] = picks[row.trait_key] || {};
    picks[row.trait_key][row.option_name] = row.pick_count;
  }
  return picks;
}

// Atomic increment — safe for concurrent users; uses the RPC defined in schema.sql.
export async function incrementPick(traitKey, optionName) {
  const { error } = await supabase.rpc("increment_pick", {
    p_trait: traitKey,
    p_option: optionName,
  });
  if (error) throw error;
}

export async function resetTraitPicks() {
  const { error } = await supabase
    .from("trait_picks")
    .update({ pick_count: 0 })
    .neq("pick_count", -1); // matches all rows
  if (error) throw error;
}
