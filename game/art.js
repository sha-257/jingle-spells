// Original pixel art. Each letter is one pixel; "." is see-through.
const PAL = { W: "#fcfcfc", R: "#e40000", G: "#00a800", Y: "#fcb800", O: "#d87800", B: "#a86000", T: "#e8a050", K: "#787878", D: "#404040", P: "#f878b8", S: "#3cbcfc", N: "#202020" };
const TOKENS = [
  ["Santa hat", ".....RRR....|....RRRRR...|...RRRRRRR..|...RRRRR.RR.|..RRRRRR..WW|..RRRRRRR.WW|.RRRRRRRR...|.RRRRRRRR...|.WWWWWWWWW..|WWWWWWWWWWW.|WWWWWWWWWWW.|.WWWWWWWWW.."],
  ["Tree", ".....YY.....|.....YY.....|....GGGG....|...GGRGGG...|....GGGG....|...GGGGYG...|..GGRGGGGG..|...GGGGGG...|..GGYGGGRG..|.GGGGGGGGGG.|.....BB.....|.....BB....."],
  ["Bell", ".....RR.....|...RRYYRR...|....YYYY....|...YYYYYY...|...YWYYYY...|...YWYYYY...|..YYWYYYYY..|..YYYYYYYY..|.YYYYYYYYYY.|.OOOOOOOOOO.|.....BB.....|.....BB....."],
  ["Present", "..RR....RR..|.R..R..R..R.|..RRRRRRRR..|SSSSSRRSSSSS|SSSSSRRSSSSS|SSSSSRRSSSSS|.SSSSRRSSSS.|.SSSSRRSSSS.|.RRRRRRRRRR.|.SSSSRRSSSS.|.SSSSRRSSSS.|.SSSSRRSSSS."],
  ["Snowman", "....KKKK....|....KKKK....|...KKKKKK...|....WWWW....|...WNWWNW...|...WWOOWW...|....WWWW....|...RRRRRR...|..WWWNWWWW..|.WWWWWWWWWW.|.WWWWNWWWWW.|..WWWWWWWW.."],
  ["Candy cane", "...WRRWW....|..RRWWRRW...|.WRW..WRR...|.RW....WW...|.......RR...|.......WW...|.......RR...|.......WW...|.......RR...|.......WW...|.......RR...|.......WW..."],
  ["Star", ".....YY.....|.....YY.....|....YYYY....|....YYYY....|YYYYYYYYYYYY|.YYYYYYYYYY.|..YYYYYYYY..|...YYYYYY...|..YYYYYYYY..|..YYYYYYYY..|.YYYY..YYYY.|.YY......YY."],
  ["Stocking", "..WWWWWWW...|..WWWWWWW...|...RRRRR....|...RRRRR....|...RRRRR....|...RRRRR....|...RRRRRR...|...RRRRRRRR.|...GRRRRRRGG|...GGRRRRRGG|....GRRRRRG.|............"],
  ["Mitten", "...GGGGG....|..GGGGGGG...|..GGGWGGG...|..GGWWWGG.GG|..GGGWGGGGGG|..GGGGGGGGG.|..GGGGGGGG..|..GGGGGGG...|..GGGGGGG...|..WWWWWWW...|..WWWWWWW...|............"],
  ["Reindeer", "B.B......B.B|BBB......BBB|..BB....BB..|...BTTTTB...|BB.TTTTTT.BB|.BTTTTTTTTB.|..TNTTTTNT..|..TTTTTTTT..|...TTTTTT...|...TTRRTT...|...TTRRTT...|....TTTT...."],
  ["Gingerbread", "....TTTT....|...TNTTNT...|...TTTTTT...|....TRRT....|.TTTTTTTTTT.|TTWTTRTTTWTT|.TTTTTTTTTT.|....TTRT....|...TTTTTT...|..TTTTTTTT..|..TWT..TWT..|..TTT..TTT.."],
  ["Ornament", ".....YY.....|....YYYY....|....PPPP....|..PPPPPPPP..|.PPWPPPPPPP.|.PWPPPPPPPP.|.YYYYYYYYYY.|.WYWYWYWYWY.|.YYYYYYYYYY.|.PPPPPPPPPP.|..PPPPPPPP..|....PPPP...."],
];
const COAL = "............|............|.....KK.....|...KKDDKK...|..KDDDDDDK..|..DDKDDDDDK.|.KDDDDDKDDD.|.DDDDDDDDDDK|.DDKDDDDKDDD|DDDDDDDDDDDD|DDDDDKDDDDDD|.DDDDDDDDDD.";
const TURD = ".....B......|.....BB.....|....BTBB....|...BTBBBB...|...BBBBBB...|..BTBBBBBB..|..BWWBBWWB..|.BBWNBBWNBB.|.BBBBBBBBBB.|BTBNWWWWNBBB|BBBBNNNNBBBB|.BBBBBBBBBB.";
function paint(art) {
  const rows = art.split("|"), c = document.createElement("canvas");
  c.width = rows[0].length; c.height = rows.length;
  const g = c.getContext("2d");
  rows.forEach((r, y) => [...r].forEach((p, x) => { if (PAL[p]) { g.fillStyle = PAL[p]; g.fillRect(x, y, 1, 1); } }));
  return c;
}
const SPRITES = TOKENS.map(t => paint(t[1])), COAL_SPRITE = paint(COAL);
const URLS = SPRITES.map(c => c.toDataURL()), COAL_URL = COAL_SPRITE.toDataURL();
const TURD_URL = paint(TURD).toDataURL();
const token = p => `<img class="px" src="${URLS[p.token ?? 0]}" alt="${TOKENS[p.token ?? 0][0]}">`;
const coal = () => `<img class="px" src="${COAL_URL}" alt="Coal">`;
const turd = () => `<img class="px turd" src="${TURD_URL}" alt="Poop emoji">`;
function turds() { // a shower of them, when someone picks a Dirty word
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelector(".shower")?.remove();
  const box = document.createElement("div");
  box.className = "shower"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = Array.from({ length: 44 }, (_, i) =>
    `<img class="px" src="${TURD_URL}" alt="" style="left:${(i * 37 + Math.random() * 12) % 97}%;width:${[5, 7, 10][i % 3]}vh;animation-delay:${(Math.random() * 1.7).toFixed(2)}s;animation-duration:${(1.5 + Math.random()).toFixed(2)}s">`).join("");
  document.body.append(box);
  setTimeout(() => box.remove(), 4400);
}

// Dot-to-dot pictures on a 60 x 46 grid. The pencil draws one while the clock runs.
const PICTURES = [
  ["a Christmas tree", [[30,2],[20,14],[25,14],[14,26],[20,26],[8,38],[26,38],[26,44],[34,44],[34,38],[52,38],[40,26],[46,26],[35,14],[40,14],[30,2]]],
  ["a star", [[30,2],[36,16],[52,16],[39,26],[44,42],[30,32],[16,42],[21,26],[8,16],[24,16],[30,2]]],
  ["a bell", [[30,3],[25,6],[21,12],[19,26],[12,35],[26,35],[27,40],[30,42],[33,40],[34,35],[48,35],[41,26],[39,12],[35,6],[30,3]], [[26,35],[34,35]]],
  ["a candy cane", [[20,20],[14,20],[14,11],[19,4],[29,2],[39,4],[44,11],[44,43],[37,43],[37,14],[34,9],[29,8],[24,9],[20,14],[20,20]], [[37,20],[44,16]], [[37,30],[44,26]], [[37,40],[44,36]]],
  ["a stocking", [[18,3],[38,3],[38,10],[36,10],[36,24],[46,30],[50,36],[46,42],[34,42],[20,32],[20,10],[18,10],[18,3]], [[18,10],[38,10]]],
  ["a present", [[10,14],[50,14],[50,22],[47,22],[47,43],[13,43],[13,22],[10,22],[10,14]], [[10,22],[50,22]], [[26,14],[26,43]], [[34,43],[34,14]], [[30,14],[20,10],[18,3],[26,4],[30,14],[34,4],[42,3],[40,10],[30,14]]],
  ["a snowman", [[24,22],[16,28],[16,38],[22,44],[38,44],[44,38],[44,28],[36,22],[40,17],[38,10],[22,10],[20,17],[24,22],[36,22]], [[16,10],[44,10]], [[24,10],[24,2],[36,2],[36,10]], [[30,14],[38,16],[30,18]]],
  ["a gingerbread house", [[10,20],[10,43],[50,43],[50,20],[56,20],[30,3],[4,20],[50,20]], [[26,43],[26,30],[34,30],[34,43]], [[42,11],[42,3],[48,3],[48,15]], [[15,26],[21,26],[21,33],[15,33],[15,26]]],
  ["a candle", [[24,38],[24,18],[36,18],[36,38]], [[14,38],[46,38],[42,44],[18,44],[14,38]], [[30,18],[30,15],[26,11],[30,3],[34,11],[30,15]]],
  ["a mitten", [[18,43],[18,35],[38,35],[38,43],[18,43]], [[19,35],[17,14],[21,5],[30,3],[37,7],[39,18],[46,13],[51,17],[46,27],[37,35]]],
];
