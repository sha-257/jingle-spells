// JINGLE_SPELLS: helpers used by both the host page and the TV page.
const STATE_KEY = "bee.state";
const LEVELS = [
  { id: "medium", name: "Medium" },
  { id: "hard", name: "Hard" },
  { id: "impossible", name: "Impossible" },
];
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const slug = w => w.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); // same as record_words.py
const pts = n => (n < 0 ? "-" : "") + Math.abs(n).toLocaleString("en-US");
const signed = n => (n < 0 ? "-" : "+") + Math.abs(n).toLocaleString("en-US");
const loadState = () => { try { return JSON.parse(localStorage.getItem(STATE_KEY)); } catch { return null; } };
const byId = (s, id) => s.players.find(p => p.id === id);
const current = s => s.players[s.turn];
const msLeft = s => s.phase === "running" ? Math.max(0, s.deadline - Date.now()) : Math.max(0, s.left ?? s.seconds * 1000);
function ranked(s) {
  const list = [...s.players].sort((a, b) => b.score - a.score);
  return list.map(p => ({ ...p, rank: 1 + list.filter(q => q.score > p.score).length }));
}
