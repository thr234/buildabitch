import React, { useState, useMemo, useEffect } from "react";
import { Swords, Trophy, Plus, Shuffle, Crown, Check, Hammer, ChevronRight, RotateCcw, Dices, Database, Trash2, HardDrive } from "lucide-react";

// ── Design scoring categories (aesthetic / character-design, not body parts) ──
const CATS = [
  { key: "design", label: "Character Design" },
  { key: "hair", label: "Hair" },
  { key: "outfit", label: "Outfit" },
  { key: "palette", label: "Color Palette" },
  { key: "silhouette", label: "Silhouette" },
];

// ── Draft option pools (5 dealt per round, deeper pool so rerolls feel fresh) ──
const OPTIONS = {
  design: [
    { name: "Minimalist Linework", score: 8 }, { name: "Ornate Baroque", score: 9 },
    { name: "Sleek Techwear", score: 8.5 }, { name: "Folkloric Layered", score: 7.5 },
    { name: "Bold Geometric", score: 8 }, { name: "Painterly Soft", score: 8 },
    { name: "Hard-Edged Cel", score: 7.5 }, { name: "Art Nouveau Flourish", score: 9 },
    { name: "Retro Pixel", score: 7 }, { name: "Grimdark Realist", score: 8.5 },
  ],
  hair: [
    { name: "Flowing Silver Waves", score: 9 }, { name: "Cropped Undercut", score: 7.5 },
    { name: "Twin Braids", score: 8 }, { name: "Wild Flame Curls", score: 8.5 },
    { name: "Sleek Raven Bob", score: 8 }, { name: "Long High Ponytail", score: 8 },
    { name: "Shaved Sides", score: 7 }, { name: "Loose Tousled Curls", score: 8.5 },
    { name: "Asymmetric Sweep", score: 8 }, { name: "Crown Braid", score: 8.5 },
  ],
  outfit: [
    { name: "Celestial Plate Armor", score: 9 }, { name: "Tattered Cloak & Leathers", score: 7.5 },
    { name: "Neon Bodysuit", score: 8 }, { name: "Embroidered Royal Robes", score: 8.5 },
    { name: "Botanical Living Dress", score: 8 }, { name: "Battle Kimono", score: 8.5 },
    { name: "Storm Trenchcoat", score: 8 }, { name: "Arcane Layered Robes", score: 8.5 },
    { name: "Scrap-Forged Armor", score: 7 }, { name: "Festival Silks", score: 8 },
  ],
  palette: [
    { name: "Midnight & Gold", score: 9, accent: "#F0A500" }, { name: "Crimson & Ash", score: 8.5, accent: "#E0467C" },
    { name: "Teal & Violet", score: 8, accent: "#3FD7C9" }, { name: "Sage & Rose", score: 7.5, accent: "#5FBF6A" },
    { name: "Monochrome Frost", score: 8, accent: "#8FD0E8" }, { name: "Ember & Charcoal", score: 8.5, accent: "#FF6B3D" },
    { name: "Wine & Bronze", score: 8, accent: "#B5476B" }, { name: "Forest & Amber", score: 8, accent: "#6FAE5A" },
    { name: "Ink & Neon", score: 8.5, accent: "#9B8CFF" }, { name: "Aqua & Pearl", score: 8, accent: "#4FC3E8" },
  ],
  silhouette: [
    { name: "Tall & Regal", score: 8.5 }, { name: "Compact & Agile", score: 8 },
    { name: "Winged & Dramatic", score: 9 }, { name: "Cloaked & Mysterious", score: 8 },
    { name: "Armored & Imposing", score: 8.5 }, { name: "Lithe & Flowing", score: 8 },
    { name: "Hulking & Broad", score: 7.5 }, { name: "Petite & Sharp", score: 8 },
    { name: "Draped & Layered", score: 8 }, { name: "Streamlined & Aero", score: 8.5 },
  ],
};

const seed = [
  { id: 1, name: "Seraphine Vale", archetype: "Celestial Knight", accent: "#7CA8FF", scores: { design: 9, hair: 8, outfit: 9, palette: 8, silhouette: 9 }, w: 14, l: 3 },
  { id: 2, name: "Nyx Carmine", archetype: "Gothic Rogue", accent: "#E0467C", scores: { design: 9, hair: 9, outfit: 8, palette: 9, silhouette: 8 }, w: 12, l: 5 },
  { id: 3, name: "Aurelia Sol", archetype: "Sun Mage", accent: "#F0A500", scores: { design: 8, hair: 9, outfit: 8, palette: 9, silhouette: 7 }, w: 10, l: 6 },
  { id: 4, name: "Indigo Wren", archetype: "Cyber Runner", accent: "#3FD7C9", scores: { design: 8, hair: 7, outfit: 9, palette: 8, silhouette: 8 }, w: 9, l: 7 },
  { id: 5, name: "Rosa Thornfield", archetype: "Bramble Druid", accent: "#5FBF6A", scores: { design: 7, hair: 8, outfit: 7, palette: 8, silhouette: 7 }, w: 7, l: 9 },
  { id: 6, name: "Vesper Lune", archetype: "Moonlit Assassin", accent: "#9B8CFF", scores: { design: 9, hair: 8, outfit: 9, palette: 9, silhouette: 9 }, w: 15, l: 2 },
  { id: 7, name: "Calla Ember", archetype: "Fire Dancer", accent: "#FF6B3D", scores: { design: 8, hair: 8, outfit: 8, palette: 8, silhouette: 8 }, w: 8, l: 8 },
  { id: 8, name: "Mira Frost", archetype: "Glacier Sorceress", accent: "#8FD0E8", scores: { design: 7, hair: 9, outfit: 7, palette: 8, silhouette: 7 }, w: 6, l: 10 },
];

const composite = (s) => Math.round((CATS.reduce((a, c) => a + s[c.key], 0) / CATS.length) * 10) / 10;
const tierOf = (v) => (v >= 9 ? "S" : v >= 8 ? "A" : v >= 7 ? "B" : v >= 6 ? "C" : "D");
const tierColor = { S: "#F0A500", A: "#E0467C", B: "#7CA8FF", C: "#5FBF6A", D: "#6B7280" };

// ── Persistent storage layer (artifact key-value store, falls back to memory) ──
const KEYS = { roster: "rr_roster_v1", picks: "rr_trait_picks_v1" };
const hasStore = typeof window !== "undefined" && window.storage && typeof window.storage.get === "function";
async function dbGet(key) {
  if (!hasStore) return null;
  try { const r = await window.storage.get(key); return r && r.value ? JSON.parse(r.value) : null; }
  catch { return null; }
}
async function dbSet(key, val) {
  if (!hasStore) return;
  try { await window.storage.set(key, JSON.stringify(val)); } catch {}
}
function initPicks() {
  const p = {};
  CATS.forEach((c) => { p[c.key] = {}; OPTIONS[c.key].forEach((o) => (p[c.key][o.name] = 0)); });
  return p;
}

export default function App() {
  const [roster, setRoster] = useState(seed);
  const [traitPicks, setTraitPicks] = useState(initPicks);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("rankings");
  const [pair, setPair] = useState(() => drawPair(seed));
  const [flash, setFlash] = useState(null);
  const [form, setForm] = useState(blankForm());

  // Load the database on first mount
  useEffect(() => {
    (async () => {
      let r = await dbGet(KEYS.roster);
      if (!r) { r = seed; await dbSet(KEYS.roster, r); }
      let p = await dbGet(KEYS.picks);
      if (!p) { p = initPicks(); await dbSet(KEYS.picks, p); }
      // merge any new options added since last save
      CATS.forEach((c) => { p[c.key] = p[c.key] || {}; OPTIONS[c.key].forEach((o) => { if (p[c.key][o.name] == null) p[c.key][o.name] = 0; }); });
      setRoster(r); setTraitPicks(p); setPair(drawPair(r)); setLoaded(true);
    })();
  }, []);

  const ranked = useMemo(
    () => [...roster].map((c) => ({ ...c, score: composite(c.scores) })).sort((a, b) => b.score - a.score || b.w - a.w),
    [roster]
  );

  function persistRoster(next) { setRoster(next); dbSet(KEYS.roster, next); }

  function vote(winnerId) {
    const next = roster.map((c) =>
      c.id === pair[0].id || c.id === pair[1].id
        ? (c.id === winnerId ? { ...c, w: c.w + 1 } : { ...c, l: c.l + 1 })
        : c
    );
    persistRoster(next);
    setFlash(winnerId);
    setTimeout(() => { setFlash(null); setPair(drawPair(next)); }, 650);
  }

  function recordPick(traitKey, optName) {
    setTraitPicks((prev) => {
      const cur = prev[traitKey] || {};
      const next = { ...prev, [traitKey]: { ...cur, [optName]: (cur[optName] || 0) + 1 } };
      dbSet(KEYS.picks, next);
      return next;
    });
  }

  function addCharacter() {
    if (!form.name.trim()) return;
    const scores = {};
    CATS.forEach((c) => (scores[c.key] = clamp(parseFloat(form[c.key]) || 7)));
    persistRoster([...roster, { id: Date.now(), name: form.name.trim(), archetype: form.archetype.trim() || "Original", accent: form.accent, scores, w: 0, l: 0 }]);
    setForm(blankForm());
    setTab("rankings");
  }

  function draftCharacter(name, picks) {
    const scores = {};
    CATS.forEach((c) => (scores[c.key] = picks[c.key].score));
    persistRoster([...roster, { id: Date.now(), name, archetype: "Drafted", accent: picks.palette.accent || "#7CA8FF", scores, w: 0, l: 0 }]);
    setTab("rankings");
  }

  function clearDatabase() {
    if (typeof window !== "undefined" && !window.confirm("Reset the database back to the seed roster and zero out all trait pick stats?")) return;
    persistRoster(seed);
    const p = initPicks();
    setTraitPicks(p); dbSet(KEYS.picks, p);
    setPair(drawPair(seed));
  }

  if (!loaded) return <div style={{ ...styles.page, padding: 40, color: dim }}><style>{css}</style>Loading database…</div>;

  return (
    <div style={styles.page}>
      <style>{css}</style>
      <header style={styles.header}>
        <div style={styles.brandRow}>
          <Swords size={22} color="#F0A500" />
          <span style={styles.brand}>ROSTER<span style={{ color: "#F0A500" }}>RANK</span></span>
        </div>
        <p style={styles.tagline}>Head-to-head ranking for original character designs · scored 1–10 on craft, not bodies</p>
      </header>

      <nav style={styles.nav}>
        {[
          ["rankings", "Rankings", Trophy], ["versus", "Versus", Swords],
          ["draft", "Draft", Hammer], ["data", "Database", Database], ["add", "Add", Plus],
        ].map(([k, label, Icon]) => (
          <button key={k} onClick={() => setTab(k)} style={{ ...styles.navBtn, ...(tab === k ? styles.navBtnActive : {}) }}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </nav>

      <main style={styles.main}>
        {tab === "rankings" && <Rankings ranked={ranked} />}
        {tab === "versus" && <Versus pair={pair} flash={flash} onVote={vote} onSkip={() => setPair(drawPair(roster))} />}
        {tab === "draft" && <Draft onDraft={draftCharacter} onPick={recordPick} traitPicks={traitPicks} />}
        {tab === "data" && <DataBase roster={roster} traitPicks={traitPicks} onClear={clearDatabase} />}
        {tab === "add" && <AddForm form={form} setForm={setForm} onAdd={addCharacter} />}
      </main>
    </div>
  );
}

function Rankings({ ranked }) {
  return (
    <div className="fade">
      <div style={styles.sectionLabel}>Leaderboard · {ranked.length} characters</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {ranked.map((c, i) => {
          const tier = tierOf(c.score);
          return (
            <div key={c.id} style={styles.row}>
              <div style={styles.rank}>{i + 1}</div>
              <div style={{ ...styles.tierBadge, background: tierColor[tier] }}>{tier}</div>
              <div style={{ ...styles.avatar, background: `${c.accent}22`, border: `1.5px solid ${c.accent}` }}>
                {i === 0 ? <Crown size={18} color={c.accent} /> : <span style={{ color: c.accent, fontWeight: 700 }}>{initials(c.name)}</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={styles.name}>{c.name}</div>
                <div style={styles.archetype}>{c.archetype} · record {c.w}-{c.l}</div>
                <div style={styles.barTrack}>
                  {CATS.map((cat) => (
                    <div key={cat.key} title={`${cat.label}: ${c.scores[cat.key]}`} style={{ ...styles.barSeg, flex: c.scores[cat.key], background: c.accent, opacity: 0.35 + (c.scores[cat.key] / 10) * 0.65 }} />
                  ))}
                </div>
              </div>
              <div style={{ ...styles.score, color: tierColor[tier] }}>{c.score.toFixed(1)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Versus({ pair, flash, onVote, onSkip }) {
  return (
    <div className="fade">
      <div style={styles.sectionLabel}>Which design wins? Tap a card.</div>
      <div style={styles.versusGrid}>
        {pair.map((c, idx) => (
          <React.Fragment key={c.id}>
            <button onClick={() => onVote(c.id)} style={{ ...styles.card, borderColor: c.accent, boxShadow: flash === c.id ? `0 0 0 2px ${c.accent}, 0 12px 40px ${c.accent}55` : "none", transform: flash === c.id ? "translateY(-4px)" : "none" }}>
              <div style={{ ...styles.cardAvatar, background: `${c.accent}22`, border: `2px solid ${c.accent}` }}>
                <span style={{ color: c.accent, fontWeight: 800, fontSize: 24 }}>{initials(c.name)}</span>
              </div>
              <div style={styles.cardName}>{c.name}</div>
              <div style={styles.archetype}>{c.archetype}</div>
              <div style={{ ...styles.cardScore, color: c.accent }}>{composite(c.scores).toFixed(1)}</div>
              <div style={styles.recordSmall}>{c.w}-{c.l}</div>
              {flash === c.id && <div style={styles.winFlag}><Check size={13} /> Voted</div>}
            </button>
            {idx === 0 && <div style={styles.vs}>VS</div>}
          </React.Fragment>
        ))}
      </div>
      <button onClick={onSkip} style={styles.skipBtn}><Shuffle size={14} /> New matchup</button>
    </div>
  );
}

function Draft({ onDraft, onPick, traitPicks }) {
  const [picks, setPicks] = useState({});
  const [name, setName] = useState("");
  const chosenCount = Object.keys(picks).length;
  const [step, setStep] = useState(0);
  const [rounds, setRounds] = useState({});
  const [rerolls, setRerolls] = useState(2);
  const done = chosenCount === CATS.length;
  const runningScore = done ? Math.round((CATS.reduce((a, c) => a + picks[c.key].score, 0) / CATS.length) * 10) / 10 : null;
  const accent = picks.palette?.accent || "#F0A500";

  useEffect(() => {
    if (step < CATS.length && !rounds[step]) setRounds((r) => ({ ...r, [step]: sample(OPTIONS[CATS[step].key], 5) }));
  }, [step]); // eslint-disable-line

  const pick = (catKey, opt) => {
    const count = (traitPicks[catKey] || {})[opt.name] || 0;
    const eff = effectiveScore(opt.score, count);     // value reflects current popularity
    onPick(catKey, opt.name);                          // record the pick in the database
    setPicks((p) => ({ ...p, [catKey]: { ...opt, score: eff, base: opt.score } }));
    setStep((s) => s + 1);
  };
  const reroll = () => {
    if (rerolls <= 0) return;
    setRounds((r) => ({ ...r, [step]: sample(OPTIONS[CATS[step].key], 5, r[step] || []) }));
    setRerolls((n) => n - 1);
  };
  const reset = () => { setPicks({}); setName(""); setStep(0); setRounds({}); setRerolls(2); };

  const dots = (
    <div style={styles.dots}>
      {CATS.map((c, i) => <span key={c.key} style={{ ...styles.dot, background: i < chosenCount ? accent : line, width: i === step ? 22 : 7 }} />)}
    </div>
  );

  if (step >= CATS.length) {
    const tier = tierOf(runningScore);
    return (
      <div className="fade">
        <div style={styles.sectionLabel}>Draft complete · the reveal</div>
        <div style={{ ...styles.revealCard, borderColor: accent }}>
          <div style={{ ...styles.tierBadge, background: tierColor[tier], width: 34, height: 34, fontSize: 17, margin: "0 auto 12px" }}>{tier}</div>
          <div style={{ ...styles.draftBigScore, color: accent, textAlign: "center", fontSize: 56, lineHeight: 1 }}>{runningScore.toFixed(1)}</div>
          <div style={{ ...styles.archetype, textAlign: "center", marginBottom: 18 }}>composite design score</div>
          <div style={styles.revealList}>
            {CATS.map((c) => (
              <div key={c.key} style={styles.revealRow}>
                <span style={{ color: dim, fontSize: 12.5 }}>{c.label}</span>
                <span style={{ fontSize: 12.5 }}>{picks[c.key].name}</span>
                <span style={{ ...styles.optScore, color: accent }}>{picks[c.key].score.toFixed(1)}</span>
              </div>
            ))}
          </div>
          <input style={{ ...styles.input, marginTop: 16 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Name your character" />
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button onClick={reset} style={styles.resetBtn}><RotateCcw size={14} /> Restart</button>
            <button onClick={() => onDraft(name.trim() || "Unnamed Draft", picks)} style={{ ...styles.addBtn, flex: 1, marginTop: 0 }}><Hammer size={16} /> Draft to roster</button>
          </div>
        </div>
      </div>
    );
  }

  const cat = CATS[step];
  const dealt = rounds[step] || [];
  return (
    <div className="fade">
      <div style={styles.sectionLabel}>Drafting · trait {step + 1} of {CATS.length}</div>
      {dots}
      <div style={styles.draftHeadRow}>
        <div style={{ ...styles.draftTraitLabel, fontSize: 18, fontFamily: "'Syne', sans-serif", fontWeight: 800, margin: 0 }}>Choose a {cat.label.toLowerCase()}</div>
        <button onClick={reroll} disabled={rerolls <= 0} style={{ ...styles.rerollBtn, opacity: rerolls <= 0 ? 0.4 : 1, cursor: rerolls <= 0 ? "not-allowed" : "pointer" }}><Dices size={15} /> Reroll · {rerolls} left</button>
      </div>
      <div style={styles.optionWrap}>
        {dealt.map((opt) => (
          <button key={opt.name} onClick={() => pick(cat.key, opt)} style={styles.option}>
            {opt.accent && <span style={{ ...styles.swatch, background: opt.accent }} />}
            <span style={styles.optName}>{opt.name}</span>
            <ChevronRight size={16} style={{ color: dim }} />
          </button>
        ))}
      </div>
      {step > 0 && <button onClick={() => setStep((s) => s - 1)} style={{ ...styles.resetBtn, width: "100%", marginTop: 16 }}><RotateCcw size={14} /> Back</button>}
    </div>
  );
}

function DataBase({ roster, traitPicks, onClear }) {
  const [view, setView] = useState("chars");
  return (
    <div className="fade">
      <div style={styles.storeNote}>
        <HardDrive size={13} />
        {hasStore ? "Saved to this device — survives reloads" : "In-memory only — storage unavailable here"}
      </div>
      <div style={styles.segWrap}>
        <button onClick={() => setView("chars")} style={{ ...styles.seg, ...(view === "chars" ? styles.segActive : {}) }}>Characters ({roster.length})</button>
        <button onClick={() => setView("traits")} style={{ ...styles.seg, ...(view === "traits" ? styles.segActive : {}) }}>Trait popularity</button>
      </div>

      {view === "chars" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {roster.map((c) => (
            <div key={c.id} style={styles.dbCard}>
              <div style={styles.dbCardHead}>
                <span style={{ ...styles.swatch, background: c.accent, width: 12, height: 12 }} />
                <span style={styles.name}>{c.name}</span>
                <span style={styles.archetype}>{c.archetype}</span>
                <span style={{ ...styles.optScore, color: c.accent, marginLeft: "auto" }}>{composite(c.scores).toFixed(1)}</span>
              </div>
              <div style={styles.statChips}>
                {CATS.map((cat) => (
                  <span key={cat.key} style={styles.chip}>{cat.label.split(" ")[0]} <b style={{ color: c.accent }}>{c.scores[cat.key]}</b></span>
                ))}
                <span style={{ ...styles.chip, color: dim }}>record {c.w}-{c.l}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "traits" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {CATS.map((cat) => {
            const ranked = OPTIONS[cat.key]
              .map((o) => {
                const picks = (traitPicks[cat.key] || {})[o.name] || 0;
                return { ...o, picks, eff: effectiveScore(o.score, picks) };
              })
              .sort((a, b) => b.picks - a.picks || b.eff - a.eff);
            const max = Math.max(1, ...ranked.map((o) => o.picks));
            return (
              <div key={cat.key}>
                <div style={styles.sectionLabel}>{cat.label}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                  {ranked.map((o, i) => {
                    const boosted = o.eff > o.score;
                    return (
                      <div key={o.name} style={styles.traitRow}>
                        <span style={styles.traitRank}>{i + 1}</span>
                        <span style={{ ...styles.optName, fontSize: 13 }}>{o.name}</span>
                        <div style={styles.traitBarTrack}>
                          <div style={{ ...styles.traitBarFill, width: `${(o.picks / max) * 100}%`, background: o.accent || "#F0A500" }} />
                        </div>
                        <span style={{ ...styles.traitVal, color: boosted ? "#F0A500" : dim }} title={boosted ? `base ${o.score} · boosted by ${o.picks} picks` : "base value"}>
                          {o.eff.toFixed(1)}{boosted ? "▲" : ""}
                        </span>
                        <span style={styles.traitPicks}>{o.picks}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button onClick={onClear} style={styles.clearBtn}><Trash2 size={14} /> Reset database</button>
    </div>
  );
}

function AddForm({ form, setForm, onAdd }) {
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  return (
    <div className="fade">
      <div style={styles.sectionLabel}>Add an original character</div>
      <div style={styles.field}><label style={styles.lbl}>Name</label>
        <input style={styles.input} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Lyra Dawn" /></div>
      <div style={styles.field}><label style={styles.lbl}>Archetype</label>
        <input style={styles.input} value={form.archetype} onChange={(e) => set("archetype", e.target.value)} placeholder="e.g. Storm Herald" /></div>
      <div style={styles.field}><label style={styles.lbl}>Accent color</label>
        <input type="color" style={styles.colorInput} value={form.accent} onChange={(e) => set("accent", e.target.value)} /></div>
      <div style={styles.sectionLabel}>Design scores (1–10)</div>
      {CATS.map((c) => (
        <div key={c.key} style={styles.sliderRow}>
          <span style={styles.sliderLbl}>{c.label}</span>
          <input type="range" min="1" max="10" step="0.5" value={form[c.key]} onChange={(e) => set(c.key, e.target.value)} style={styles.range} />
          <span style={styles.sliderVal}>{parseFloat(form[c.key]).toFixed(1)}</span>
        </div>
      ))}
      <button onClick={onAdd} style={styles.addBtn} disabled={!form.name.trim()}><Plus size={16} /> Add to roster</button>
    </div>
  );
}

// ── helpers ──
function drawPair(list) {
  if (!list || list.length < 2) return [list[0], list[0]];
  let a = Math.floor(Math.random() * list.length); let b = a;
  while (b === a) b = Math.floor(Math.random() * list.length);
  return [list[a], list[b]];
}
function blankForm() { const f = { name: "", archetype: "", accent: "#7CA8FF" }; CATS.forEach((c) => (f[c.key] = "7")); return f; }
function clamp(n) { return Math.max(1, Math.min(10, n)); }
// Popularity nudge: each pick lifts an option's effective value, capped at +1.0 (and 10 overall)
function effectiveScore(base, picks) {
  return Math.round(clamp(base + Math.min(1, (picks || 0) * 0.1), 1, 10) * 10) / 10;
}
function initials(n) { return n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase(); }
function sample(pool, n, avoid = []) {
  const avoidNames = new Set(avoid.map((o) => o.name));
  const fresh = pool.filter((o) => !avoidNames.has(o.name));
  const source = fresh.length >= n ? fresh : pool;
  return [...source].sort(() => Math.random() - 0.5).slice(0, n);
}

// ── styles ──
const ink = "#12101A", panel = "#1B1825", line = "#2E2A3D", text = "#ECE8F5", dim = "#9A93AD";
const styles = {
  page: { minHeight: "100vh", background: ink, color: text, fontFamily: "'Inter', system-ui, sans-serif", paddingBottom: 40 },
  header: { padding: "28px 20px 18px", borderBottom: `1px solid ${line}` },
  brandRow: { display: "flex", alignItems: "center", gap: 9 },
  brand: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 24, letterSpacing: "-0.02em" },
  tagline: { color: dim, fontSize: 12.5, marginTop: 6, lineHeight: 1.5, maxWidth: 440 },
  nav: { display: "flex", gap: 5, padding: "14px 16px", position: "sticky", top: 0, background: ink, zIndex: 5, borderBottom: `1px solid ${line}`, flexWrap: "wrap" },
  navBtn: { flex: 1, minWidth: 64, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, padding: "9px 4px", background: panel, border: `1px solid ${line}`, borderRadius: 10, color: dim, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  navBtnActive: { color: ink, background: "#F0A500", borderColor: "#F0A500" },
  main: { padding: "18px 20px", maxWidth: 560, margin: "0 auto" },
  sectionLabel: { fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: dim, fontWeight: 700, margin: "4px 0 14px" },
  row: { display: "flex", alignItems: "center", gap: 12, background: panel, border: `1px solid ${line}`, borderRadius: 14, padding: "12px 14px" },
  rank: { fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: dim, width: 18, textAlign: "center" },
  tierBadge: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 13, color: ink, width: 24, height: 24, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" },
  avatar: { width: 40, height: 40, borderRadius: 11, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0 },
  name: { fontWeight: 600, fontSize: 15, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  archetype: { color: dim, fontSize: 12, marginTop: 1 },
  barTrack: { display: "flex", gap: 2, marginTop: 7, height: 5 },
  barSeg: { borderRadius: 2, height: "100%" },
  score: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 22, minWidth: 44, textAlign: "right" },
  versusGrid: { display: "flex", alignItems: "center", gap: 8 },
  card: { flex: 1, background: panel, border: "2px solid", borderRadius: 18, padding: "22px 12px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, cursor: "pointer", fontFamily: "inherit", color: text, transition: "transform 0.2s, box-shadow 0.2s", position: "relative" },
  cardAvatar: { width: 72, height: 72, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 6 },
  cardName: { fontWeight: 700, fontSize: 16, textAlign: "center" },
  cardScore: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 30, marginTop: 6 },
  recordSmall: { fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: dim },
  winFlag: { position: "absolute", top: 10, right: 10, display: "flex", alignItems: "center", gap: 3, background: "#F0A500", color: ink, fontSize: 11, fontWeight: 700, padding: "3px 7px", borderRadius: 6 },
  vs: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 14, color: dim, flexShrink: 0 },
  skipBtn: { display: "flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", marginTop: 18, padding: "12px", background: "transparent", border: `1px solid ${line}`, borderRadius: 12, color: dim, fontWeight: 600, fontSize: 13.5, cursor: "pointer", fontFamily: "inherit" },
  dots: { display: "flex", gap: 6, alignItems: "center", justifyContent: "center", margin: "4px 0" },
  dot: { height: 7, borderRadius: 4, transition: "width 0.25s, background 0.25s" },
  draftHeadRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, margin: "16px 0 12px", flexWrap: "wrap" },
  rerollBtn: { display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", background: panel, border: `1px solid ${line}`, borderRadius: 10, color: "#F0A500", fontWeight: 700, fontSize: 12.5, fontFamily: "inherit" },
  draftTraitLabel: { display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, fontWeight: 600, marginBottom: 9 },
  optionWrap: { display: "flex", flexDirection: "column", gap: 6 },
  option: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "13px 13px", background: panel, border: `1px solid ${line}`, borderRadius: 11, color: text, fontSize: 13.5, cursor: "pointer", fontFamily: "inherit", textAlign: "left" },
  swatch: { width: 14, height: 14, borderRadius: 4, flexShrink: 0 },
  optName: { flex: 1 },
  optScore: { fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 13 },
  revealCard: { padding: "26px 18px", border: "2px solid", borderRadius: 20, background: panel },
  revealList: { display: "flex", flexDirection: "column", gap: 8, paddingTop: 16, borderTop: `1px solid ${line}` },
  revealRow: { display: "grid", gridTemplateColumns: "1fr 1.3fr auto", gap: 10, alignItems: "center" },
  draftBigScore: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 38 },
  resetBtn: { display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "13px 16px", background: "transparent", border: `1px solid ${line}`, borderRadius: 12, color: dim, fontWeight: 600, fontSize: 13.5, cursor: "pointer", fontFamily: "inherit" },
  storeNote: { display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: dim, background: panel, border: `1px solid ${line}`, borderRadius: 10, padding: "9px 12px", marginBottom: 14 },
  segWrap: { display: "flex", gap: 6, marginBottom: 16 },
  seg: { flex: 1, padding: "9px", background: panel, border: `1px solid ${line}`, borderRadius: 10, color: dim, fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  segActive: { color: ink, background: "#F0A500", borderColor: "#F0A500" },
  dbCard: { background: panel, border: `1px solid ${line}`, borderRadius: 14, padding: "12px 14px" },
  dbCardHead: { display: "flex", alignItems: "center", gap: 8 },
  statChips: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 },
  chip: { fontSize: 11.5, color: text, background: ink, border: `1px solid ${line}`, borderRadius: 7, padding: "3px 8px", fontFamily: "'JetBrains Mono', monospace" },
  traitRow: { display: "flex", alignItems: "center", gap: 10 },
  traitRank: { fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: dim, width: 16, textAlign: "right" },
  traitBarTrack: { flex: 1, height: 6, background: panel, borderRadius: 4, overflow: "hidden", border: `1px solid ${line}` },
  traitBarFill: { height: "100%", borderRadius: 4, transition: "width 0.4s" },
  traitVal: { fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 700, width: 38, textAlign: "right" },
  traitPicks: { fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: text, width: 24, textAlign: "right" },
  clearBtn: { display: "flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", marginTop: 24, padding: "12px", background: "transparent", border: `1px solid ${line}`, borderRadius: 12, color: "#E0467C", fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: "inherit" },
  field: { marginBottom: 14 },
  lbl: { display: "block", fontSize: 12.5, color: dim, marginBottom: 6, fontWeight: 600 },
  input: { width: "100%", boxSizing: "border-box", padding: "11px 13px", background: ink, border: `1px solid ${line}`, borderRadius: 10, color: text, fontSize: 14, fontFamily: "inherit" },
  colorInput: { width: 56, height: 38, background: panel, border: `1px solid ${line}`, borderRadius: 10, cursor: "pointer", padding: 4 },
  sliderRow: { display: "flex", alignItems: "center", gap: 12, marginBottom: 12 },
  sliderLbl: { fontSize: 13, width: 120, color: text },
  range: { flex: 1, accentColor: "#F0A500" },
  sliderVal: { fontFamily: "'JetBrains Mono', monospace", fontSize: 13, width: 34, textAlign: "right", color: "#F0A500" },
  addBtn: { display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", marginTop: 18, padding: "13px", background: "#F0A500", border: "none", borderRadius: 12, color: ink, fontWeight: 700, fontSize: 14.5, cursor: "pointer", fontFamily: "inherit" },
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Inter:wght@400;600&family=JetBrains+Mono:wght@400;700&display=swap');
* { box-sizing: border-box; }
.fade { animation: fade 0.35s ease; }
@keyframes fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
button:focus-visible { outline: 2px solid #F0A500; outline-offset: 2px; }
input:focus-visible { outline: 2px solid #F0A500; outline-offset: 1px; }
@media (prefers-reduced-motion: reduce) { .fade { animation: none; } * { transition: none !important; } }
`;
