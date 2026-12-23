// Public-domain carols on four NES-style channels: two pulse waves, a triangle bass, and noise.
// Melody: note:length, bars split by "|". per = length units in one beat. Chords: one per bar, or two with a comma.
const SONGS = [
  { title: "Jingle Bells", bpm: 190, beats: 4, per: 2,
    tune: `D4:2 B4:2 A4:2 G4:2|D4:6 D4:1 D4:1|D4:2 B4:2 A4:2 G4:2|E4:8|E4:2 C5:2 B4:2 A4:2|F#4:8|D5:2 D5:2 C5:2 A4:2|B4:8|
      D4:2 B4:2 A4:2 G4:2|D4:8|D4:2 B4:2 A4:2 G4:2|E4:6 E4:2|E4:2 C5:2 B4:2 A4:2|D5:2 D5:2 D5:2 D5:2|E5:2 D5:2 C5:2 A4:2|G4:4 D5:4|
      B4:2 B4:2 B4:4|B4:2 B4:2 B4:4|B4:2 D5:2 G4:3 A4:1|B4:8|C5:2 C5:2 C5:3 C5:1|C5:2 B4:2 B4:2 B4:1 B4:1|B4:2 A4:2 A4:2 B4:2|A4:4 D5:4|
      B4:2 B4:2 B4:4|B4:2 B4:2 B4:4|B4:2 D5:2 G4:3 A4:1|B4:8|C5:2 C5:2 C5:3 C5:1|C5:2 B4:2 B4:2 B4:1 B4:1|D5:2 D5:2 C5:2 A4:2|G4:8`,
    chords: "G G G C Am D D G G G G C Am D D G G G G G C G A D G G G G C G D G" },
  { title: "Deck the Halls", bpm: 168, beats: 4, per: 2,
    tune: `C5:3 Bb4:1 A4:2 G4:2|F4:2 G4:2 A4:2 F4:2|G4:1 A4:1 Bb4:1 G4:1 A4:3 G4:1|F4:2 E4:2 F4:4|
      C5:3 Bb4:1 A4:2 G4:2|F4:2 G4:2 A4:2 F4:2|G4:1 A4:1 Bb4:1 G4:1 A4:3 G4:1|F4:2 E4:2 F4:4|
      G4:3 A4:1 Bb4:2 G4:2|A4:3 Bb4:1 C5:2 G4:2|A4:1 B4:1 C5:2 D5:1 E5:1 F5:2|E5:2 D5:2 C5:4|
      C5:3 Bb4:1 A4:2 G4:2|F4:2 G4:2 A4:2 F4:2|D5:1 D5:1 D5:1 D5:1 C5:3 Bb4:1|A4:2 G4:2 F4:4`,
    chords: "F F C,F C,F F F C,F C,F C F,C F G,C F F Bb,F C,F" },
  { title: "We Wish You a Merry Christmas", bpm: 176, beats: 3, per: 2,
    tune: `r:4 D4:2|G4:2 G4:1 A4:1 G4:1 F#4:1|E4:2 E4:2 E4:2|A4:2 A4:1 B4:1 A4:1 G4:1|F#4:2 D4:2 D4:2|B4:2 B4:1 C5:1 B4:1 A4:1|G4:2 E4:2 D4:1 D4:1|E4:2 A4:2 F#4:2|G4:4 D4:2|
      G4:2 G4:2 G4:2|F#4:4 F#4:2|G4:2 F#4:2 E4:2|D4:4 A4:2|B4:2 A4:2 G4:2|D5:2 D4:2 D4:1 D4:1|E4:2 A4:2 F#4:2|G4:6`,
    chords: "G G C A D B Em D G G D A D G G D G" },
  { title: "Carol of the Bells", bpm: 180, beats: 3, per: 2,
    tune: `Bb4:2 A4:1 Bb4:1 G4:2|Bb4:2 A4:1 Bb4:1 G4:2|Bb4:2 A4:1 Bb4:1 G4:2|Bb4:2 A4:1 Bb4:1 G4:2|Bb4:2 A4:1 Bb4:1 G4:2|Bb4:2 A4:1 Bb4:1 G4:2|Bb4:2 A4:1 Bb4:1 G4:2|Bb4:2 A4:1 Bb4:1 G4:2|
      D5:2 C5:1 D5:1 Bb4:2|D5:2 C5:1 D5:1 Bb4:2|D5:2 C5:1 D5:1 Bb4:2|D5:2 C5:1 D5:1 Bb4:2|Bb5:2 A5:1 Bb5:1 G5:2|Bb5:2 A5:1 Bb5:1 G5:2|Bb5:2 A5:1 Bb5:1 G5:2|Bb5:2 A5:1 Bb5:1 G5:2`,
    chords: "Gm Gm Gm Gm Gm Bb Eb Gm Gm Bb Eb Gm Gm Bb Eb Gm" },
  { title: "Joy to the World", bpm: 104, beats: 2, per: 4,
    tune: `D5:4 C#5:3 B4:1|A4:6 G4:2|F#4:4 E4:4|D4:6 A4:2|B4:6 B4:2|C#5:6 C#5:2|D5:6 D5:2|D5:2 C#5:2 B4:2 A4:2|A4:3 G4:1 F#4:2 D5:2|D5:2 C#5:2 B4:2 A4:2|
      A4:3 G4:1 F#4:2 F#4:2|F#4:2 F#4:2 F#4:2 F#4:1 G4:1|A4:6 G4:1 F#4:1|E4:2 E4:2 E4:2 E4:1 F#4:1|G4:6 F#4:1 E4:1|D4:2 D5:4 B4:2|A4:3 G4:1 F#4:2 G4:2|F#4:4 E4:4|D4:8|r:8`,
    chords: "D D D,A D G A D D D D D D D A A D,G D D,A D D" },
  { title: "O Christmas Tree", bpm: 116, beats: 3, per: 4,
    tune: `r:10 C4:2|F4:3 F4:1 F4:4 G4:4|A4:3 A4:1 A4:6 A4:2|G4:2 A4:2 Bb4:4 E4:4|G4:4 F4:4 r:2 C4:2|F4:3 F4:1 F4:4 G4:4|A4:3 A4:1 A4:6 A4:2|G4:2 A4:2 Bb4:4 E4:4|G4:4 F4:4 r:2 C5:2|
      C5:2 A4:2 D5:6 C5:2|C5:2 Bb4:2 Bb4:6 Bb4:2|Bb4:2 G4:2 C5:6 Bb4:2|Bb4:2 A4:2 A4:4 r:2 C4:2|F4:3 F4:1 F4:4 G4:4|A4:3 A4:1 A4:6 A4:2|G4:2 A4:2 Bb4:4 E4:4|G4:4 F4:8`,
    chords: "F F F C F F F C F F Gm C F F F C F" },
  { title: "Jolly Old Saint Nicholas", bpm: 176, beats: 4, per: 2,
    tune: `B4:2 B4:2 B4:2 B4:2|A4:2 A4:2 A4:4|G4:2 G4:2 G4:2 G4:2|B4:8|E4:2 E4:2 E4:2 E4:2|D4:2 D4:2 G4:4|A4:2 G4:2 A4:2 B4:2|A4:8|
      B4:2 B4:2 B4:2 B4:2|A4:2 A4:2 A4:4|G4:2 G4:2 G4:2 G4:2|B4:8|E4:2 E4:2 E4:2 E4:2|D4:2 D4:2 G4:4|A4:2 G4:2 A4:2 B4:2|G4:8`,
    chords: "G D Em Bm C G A D G D Em Bm C G D G" },
  { title: "Good King Wenceslas", bpm: 172, beats: 4, per: 2,
    tune: `G4:2 G4:2 G4:2 A4:2|G4:2 G4:2 D4:4|E4:2 D4:2 E4:2 F#4:2|G4:4 G4:4|G4:2 G4:2 G4:2 A4:2|G4:2 G4:2 D4:4|E4:2 D4:2 E4:2 F#4:2|G4:4 G4:4|
      D5:2 C5:2 B4:2 A4:2|B4:2 A4:2 G4:4|E4:2 D4:2 E4:2 F#4:2|G4:4 G4:4|D4:2 D4:2 E4:2 F#4:2|G4:2 G4:2 A4:4|D5:2 C5:2 B4:2 A4:2|G4:4 C5:4|G4:8`,
    chords: "G G,D C,D G G G,D C,D G G G C,D G D G,D G,D G,C G" },
  { title: "Angels We Have Heard on High", bpm: 172, beats: 4, per: 2,
    tune: `A4:2 A4:2 A4:2 C5:2|C5:3 Bb4:1 A4:4|A4:2 G4:2 A4:2 C5:2|A4:3 G4:1 F4:4|A4:2 A4:2 A4:2 C5:2|C5:3 Bb4:1 A4:4|A4:2 G4:2 A4:2 C5:2|A4:3 G4:1 F4:4|
      C5:4 D5:1 C5:1 Bb4:1 A4:1|Bb4:4 C5:1 Bb4:1 A4:1 G4:1|A4:4 Bb4:1 A4:1 G4:1 F4:1|G4:3 C4:1 C4:4|F4:2 G4:2 A4:2 Bb4:2|A4:4 G4:4|
      C5:4 D5:1 C5:1 Bb4:1 A4:1|Bb4:4 C5:1 Bb4:1 A4:1 G4:1|A4:4 Bb4:1 A4:1 G4:1 F4:1|G4:3 C4:1 C4:4|F4:2 G4:2 A4:2 Bb4:2|A4:4 G4:4|F4:8`,
    chords: "F F F C,F F F F C,F F Gm F C F F,C F Gm F C F F,C F" },
];
// Original, mellow tunes for while someone is spelling. Soft: lower, rounder, barely any percussion.
const FILLER = [
  { title: "Cocoa Break", bpm: 104, beats: 4, per: 2, soft: true,
    tune: `E4:3 G4:1 C5:4|B4:2 A4:2 E4:4|F4:3 A4:1 C5:4|B4:2 A4:2 G4:4|E4:3 G4:1 C5:4|D5:2 C5:2 A4:4|A4:2 C5:2 B4:2 D5:2|C5:6 r:2|
      A4:2 C5:2 E5:4|D5:2 B4:2 G4:4|A4:2 C5:2 F4:4|G4:2 E4:2 G4:4|F4:2 A4:2 D5:4|B4:2 G4:2 B4:4|A4:2 C5:2 B4:2 G4:2|C5:6 r:2`,
    chords: "C Am F G C Am F,G C Am Em F C Dm G F,G C" },
  { title: "Snow Day Stroll", bpm: 112, beats: 4, per: 2, soft: true,
    tune: `B4:2 r:1 D5:1 B4:2 G4:2|G4:2 r:1 B4:1 E4:4|E4:2 G4:2 C5:2 B4:2|A4:6 r:2|B4:2 r:1 D5:1 B4:2 G4:2|G4:2 r:1 B4:1 E4:4|C5:2 B4:2 A4:2 F#4:2|G4:6 r:2|
      E4:2 G4:2 C5:4|B4:2 D5:2 B4:4|A4:2 C5:2 E5:4|D5:2 A4:2 F#4:4|E4:2 G4:2 C5:2 E5:2|D5:2 B4:2 G4:4|C5:2 A4:2 F#4:2 A4:2|G4:6 r:2`,
    chords: "G Em C D G Em C,D G C G Am D C G Am,D G" },
];
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = n => { const m = n.match(/^([A-G])([#b]?)(\d)$/); return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
const hz = m => 440 * 2 ** ((m - 69) / 12);
for (const s of [...SONGS, ...FILLER]) {
  s.bars = s.tune.split("|").map(b => b.trim().split(/\s+/).map(n => { const [p, l] = n.split(":"); return { m: p === "r" ? null : midi(p), len: +l }; }));
  s.harmony = s.chords.split(" ").map(c => c.split(",").map(x => {
    const minor = x.endsWith("m"), root = midi((minor ? x.slice(0, -1) : x) + "3") % 12;
    return [root, root + (minor ? 3 : 4), root + 7];
  }));
}

const Sound = {
  ctx: null, waves: {}, noise: null, song: null, out: null, timer: null, order: [], level: 0.6, ducked: false, think: false,
  init() {
    if (this.ctx) return;
    this.ctx = new AudioContext();
    this.prepare(this.ctx);
  },
  prepare(ctx) {
    for (const duty of [0.125, 0.25, 0.5]) { // band-limited pulse waves
      const n = 32, re = new Float32Array(n), im = new Float32Array(n);
      for (let k = 1; k < n; k++) re[k] = 2 / (k * Math.PI) * Math.sin(Math.PI * k * duty);
      this.waves[duty] = ctx.createPeriodicWave(re, im);
    }
    this.noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    let v = 1; for (let i = 0; i < d.length; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; }
  },
  voice(ctx, out, wave, freq, t, dur, vol, decay = 0.5) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    if (wave === "triangle") o.type = "triangle"; else o.setPeriodicWave(this.waves[wave]);
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    for (let i = 1; i < 6; i++) g.gain.setValueAtTime(vol * (1 - decay * i / 5), t + dur * i / 6); // stepped, like the chip
    g.gain.setValueAtTime(0, t + dur * 0.94);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur);
  },
  hit(ctx, out, t, dur, vol, type, freq) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur);
  },
  bar(ctx, out, s, i, t0) { // schedules one bar, returns its length in seconds
    const beat = 60 / s.bpm, unit = beat / s.per, len = beat * s.beats, chords = s.harmony[i];
    let t = t0;
    for (const n of s.bars[i]) {
      if (n.m != null) this.voice(ctx, out, s.soft ? 0.5 : 0.25, hz(n.m + (s.soft ? 0 : 12)), t, n.len * unit, 0.16);
      t += n.len * unit;
    }
    for (let e = 0; e < s.beats * 2; e++) {
      const at = t0 + e * beat / 2, c = chords[Math.min(chords.length - 1, Math.floor(e / (s.beats * 2 / chords.length)))];
      this.voice(ctx, out, 0.125, hz(60 + c[[0, 1, 2, 1][e % 4]]), at, beat / 2, 0.06, 0.7);
      if (e % 2 === 0) {
        const b = e / 2;
        this.voice(ctx, out, "triangle", hz(36 + c[s.beats === 3 ? (b ? 2 : 0) : (b % 2 ? 2 : 0)]), at, beat * 0.85, 0.3, 0.1);
        if (s.soft) this.hit(ctx, out, at, 0.04, 0.03, "highpass", 6000);
        else if (b === 0 || (s.beats === 4 && b === 2)) this.hit(ctx, out, at, 0.09, 0.3, "lowpass", 260);
        else this.hit(ctx, out, at, 0.07, 0.07, "bandpass", 1800);
      }
      if (!s.soft) this.hit(ctx, out, at, 0.04, e % 2 ? 0.035 : 0.06, "highpass", 7500); // sleigh bells
    }
    return len;
  },
  start(delay = 0, { title, think = false } = {}) {
    this.init(); this.ctx.resume();
    if (this.timer) return;
    this.think = think;
    if (!this.order.length) this.order = SONGS.map((_, i) => i).sort(() => Math.random() - 0.5);
    const pick = () => { if (think) { FILLER.push(FILLER.shift()); return FILLER[0]; } const s = SONGS[this.order.shift()]; if (!this.order.length) this.order = SONGS.map((_, i) => i).sort(() => Math.random() - 0.5); return s; };
    this.song = title ? SONGS.find(s => s.title === title) : pick();
    const out = this.out = this.ctx.createGain();
    out.gain.value = this.gain(); out.connect(this.ctx.destination);
    let i = 0, loops = 0, next = this.ctx.currentTime + 0.08 + delay;
    const fill = () => { // stays over a second ahead so a throttled window doesn't stutter
      if (next < this.ctx.currentTime) next = this.ctx.currentTime + 0.05;
      while (next < this.ctx.currentTime + 1.4) {
        next += this.bar(this.ctx, out, this.song, i++, next);
        if (i >= this.song.bars.length) { i = 0; if (++loops === 2) { loops = 0; this.song = pick(); next += 0.5; this.onsong?.(); } }
      }
    };
    fill(); this.timer = setInterval(fill, 100);
  },
  stop() {
    if (!this.timer) return;
    clearInterval(this.timer); this.timer = null; this.song = null;
    const out = this.out, t = this.ctx.currentTime;
    out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, 0.02);
    setTimeout(() => out.disconnect(), 200);
  },
  gain() { return this.level * (this.ducked ? 0.1 : this.think ? 0.25 : 1); }, // 25% while spelling, lower still under the voice
  setLevel(v, ducked = this.ducked) {
    this.level = v; this.ducked = ducked;
    if (this.timer) this.out.gain.setTargetAtTime(this.gain(), this.ctx.currentTime, 0.04);
  },
};
