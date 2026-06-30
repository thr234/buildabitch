-- RosterRank — Supabase schema
-- Run this in the Supabase SQL editor to set up both tables.

-- ── Characters ────────────────────────────────────────────────────────────────
create table if not exists characters (
  id          bigint primary key,          -- Date.now() from the client
  name        text    not null,
  archetype   text    not null default 'Original',
  accent      text    not null default '#7CA8FF',
  scores      jsonb   not null,            -- { design, hair, outfit, palette, silhouette }
  wins        int     not null default 0,
  losses      int     not null default 0,
  created_at  timestamptz not null default now()
);

-- ── Trait picks ───────────────────────────────────────────────────────────────
-- One row per (trait, option). pick_count is incremented atomically via RPC.
create table if not exists trait_picks (
  trait_key   text not null,              -- 'design' | 'hair' | 'outfit' | 'palette' | 'silhouette'
  option_name text not null,
  pick_count  int  not null default 0,
  primary key (trait_key, option_name)
);

-- ── Atomic pick increment ─────────────────────────────────────────────────────
-- Called instead of a read-modify-write so concurrent users don't clobber each other.
create or replace function increment_pick(p_trait text, p_option text)
returns void language sql as $$
  insert into trait_picks (trait_key, option_name, pick_count)
  values (p_trait, p_option, 1)
  on conflict (trait_key, option_name)
  do update set pick_count = trait_picks.pick_count + 1;
$$;

-- ── Seed characters ───────────────────────────────────────────────────────────
insert into characters (id, name, archetype, accent, scores, wins, losses) values
  (1, 'Seraphine Vale',  'Celestial Knight',   '#7CA8FF', '{"design":9,"hair":8,"outfit":9,"palette":8,"silhouette":9}', 14, 3),
  (2, 'Nyx Carmine',     'Gothic Rogue',        '#E0467C', '{"design":9,"hair":9,"outfit":8,"palette":9,"silhouette":8}', 12, 5),
  (3, 'Aurelia Sol',     'Sun Mage',            '#F0A500', '{"design":8,"hair":9,"outfit":8,"palette":9,"silhouette":7}', 10, 6),
  (4, 'Indigo Wren',     'Cyber Runner',        '#3FD7C9', '{"design":8,"hair":7,"outfit":9,"palette":8,"silhouette":8}',  9, 7),
  (5, 'Rosa Thornfield', 'Bramble Druid',       '#5FBF6A', '{"design":7,"hair":8,"outfit":7,"palette":8,"silhouette":7}',  7, 9),
  (6, 'Vesper Lune',     'Moonlit Assassin',    '#9B8CFF', '{"design":9,"hair":8,"outfit":9,"palette":9,"silhouette":9}', 15, 2),
  (7, 'Calla Ember',     'Fire Dancer',         '#FF6B3D', '{"design":8,"hair":8,"outfit":8,"palette":8,"silhouette":8}',  8, 8),
  (8, 'Mira Frost',      'Glacier Sorceress',   '#8FD0E8', '{"design":7,"hair":9,"outfit":7,"palette":8,"silhouette":7}',  6, 10)
on conflict (id) do nothing;

-- ── Seed trait picks (all zero counts) ───────────────────────────────────────
insert into trait_picks (trait_key, option_name, pick_count) values
  -- design
  ('design', 'Minimalist Linework', 0), ('design', 'Ornate Baroque', 0),
  ('design', 'Sleek Techwear', 0),      ('design', 'Folkloric Layered', 0),
  ('design', 'Bold Geometric', 0),      ('design', 'Painterly Soft', 0),
  ('design', 'Hard-Edged Cel', 0),      ('design', 'Art Nouveau Flourish', 0),
  ('design', 'Retro Pixel', 0),         ('design', 'Grimdark Realist', 0),
  -- hair
  ('hair', 'Flowing Silver Waves', 0),  ('hair', 'Cropped Undercut', 0),
  ('hair', 'Twin Braids', 0),           ('hair', 'Wild Flame Curls', 0),
  ('hair', 'Sleek Raven Bob', 0),       ('hair', 'Long High Ponytail', 0),
  ('hair', 'Shaved Sides', 0),          ('hair', 'Loose Tousled Curls', 0),
  ('hair', 'Asymmetric Sweep', 0),      ('hair', 'Crown Braid', 0),
  -- outfit
  ('outfit', 'Celestial Plate Armor', 0), ('outfit', 'Tattered Cloak & Leathers', 0),
  ('outfit', 'Neon Bodysuit', 0),         ('outfit', 'Embroidered Royal Robes', 0),
  ('outfit', 'Botanical Living Dress', 0),('outfit', 'Battle Kimono', 0),
  ('outfit', 'Storm Trenchcoat', 0),      ('outfit', 'Arcane Layered Robes', 0),
  ('outfit', 'Scrap-Forged Armor', 0),    ('outfit', 'Festival Silks', 0),
  -- palette
  ('palette', 'Midnight & Gold', 0),   ('palette', 'Crimson & Ash', 0),
  ('palette', 'Teal & Violet', 0),     ('palette', 'Sage & Rose', 0),
  ('palette', 'Monochrome Frost', 0),  ('palette', 'Ember & Charcoal', 0),
  ('palette', 'Wine & Bronze', 0),     ('palette', 'Forest & Amber', 0),
  ('palette', 'Ink & Neon', 0),        ('palette', 'Aqua & Pearl', 0),
  -- silhouette
  ('silhouette', 'Tall & Regal', 0),        ('silhouette', 'Compact & Agile', 0),
  ('silhouette', 'Winged & Dramatic', 0),   ('silhouette', 'Cloaked & Mysterious', 0),
  ('silhouette', 'Armored & Imposing', 0),  ('silhouette', 'Lithe & Flowing', 0),
  ('silhouette', 'Hulking & Broad', 0),     ('silhouette', 'Petite & Sharp', 0),
  ('silhouette', 'Draped & Layered', 0),    ('silhouette', 'Streamlined & Aero', 0)
on conflict (trait_key, option_name) do nothing;
