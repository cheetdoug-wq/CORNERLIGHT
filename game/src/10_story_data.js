// ---------------------------------------------------------------------------
// THE TRUTH (decided before the chapters were written):
// Eleven years ago, title night at the ferry terminal. Round 4, 2:41: Teddy
// "Tidewater" Rook (Ada Marlow's fighter - today the gym's cutman, "Soap")
// drops champion Cal Dorsey. At 2:44 June Pell, working the bell, sees her
// nine-year-old son Benny crawl under the ring apron and dives under the table
// for him. At 2:46 promoter Victor Hale - who needed Dorsey to keep the TV deal
// and the terminal lease - reaches over the empty bell table and rings the bell
// fourteen seconds early, and has the truck cut the feed ("power failure").
// Dorsey survives on the stool. Rook, concussed, loses round 5 and a decision
// that Victor had the judges "correct" (round 4: 10-8 Rook, rewritten).
// The far camera recorded on its own deck. Its operator, Dinah Ruiz, hid tape
// #7 in her corridor locker and quit. Everyone remembers it their own way:
//   Ada believes June rang it on Victor's nod - easier than blaming herself
//     for sending a concussed Teddy out for round 5.
//   June says "I rang it" - Victor threatened to blame her and end her bell
//     work and the diner's league catering. She keeps a booth empty for the
//     corner (Ada & Teddy) that never came back in.
//   Victor kept the original scorecards because he couldn't throw them out.
//   Soap doesn't remember the end of round 4, and doesn't want Ada fighting
//     old fights for him.
//   Lane Cutter called the "power failure" live and built a career on it.
// ---------------------------------------------------------------------------
const CLUES = [
  { id: 'framed', n: 'The framed poster', t: "Ada keeps ROOK vs DORSEY framed on the gym wall - the only thing from that night not shut in a drawer. Teddy 'Tidewater' Rook was her fighter. His face on the poster looks oddly familiar." },
  { id: 'flinch', n: 'Soap and the bell', t: 'When the round bell rang at the end of your spar, Soap flinched. Just a little. Then he pretended he was cold.' },
  { id: 'booth', n: 'The empty booth', t: "June keeps one booth empty on fight nights - 'for a corner that never came back in.' On title night her son Benny was nine and 'always under foot.'" },
  { id: 'photo', n: 'The bell photo', t: "A press photo from title night. The ring clock reads 2:46 of round four and the bell mallet is a blur - it's ringing. June, who the record says rang it at the end of the round, is looking away, down at the floor." },
  { id: 'sleeve', n: 'The crooked sleeve', t: "June recognized the Ferry Club jacket: 'I sewed that sleeve.' Teddy Rook tore it on the cage door between rounds four and five. She did it in ninety seconds with fishing line." },
  { id: 'breaker', n: 'No outages', t: "The terminal's breaker panel has a hand-painted sign: NO OUTAGES SINCE THE '09 STORM. The broadcast blamed the missing 43 seconds on a power failure." },
  { id: 'lane', n: 'The broadcast version', t: "Lane Cutter's story, told on air for eleven years: the power failed, Rook threw after the bell, and the right man won." },
  { id: 'cards', n: 'The original scorecards', t: 'Victor Hale still has the original judges\' cards. Round four was scored 10-8 for Rook on all three - then scratched out and rewritten 10-9 Dorsey in the same blue pen.' },
  { id: 'iso', n: 'Far cam iso #7', t: "Pencil on the back of a crew poster: 'Far cam iso #7 - KEEP. Don't give to V.H.' The far camera recorded to its own deck, on its own power." },
  { id: 'soaptitle', n: 'Tidewater', t: "Soap's name isn't Soap. It's Teddy Rook. He doesn't remember the end of round four. He remembers the lights, and June sewing his sleeve." },
  { id: 'tape', n: 'The forty-three seconds', t: 'Rook drops Dorsey at 2:41. June dives under the bell table for her son at 2:44. At 2:46 Victor Hale reaches over the empty table and rings the bell. The feed was cut on his word.' },
];
const POSTERS = [
  { id: 'rookdorsey', loc: 'gym', ch: 1, x: .36, y: 120, title: 'ROOK vs DORSEY', a: 'soap', b: 'jett', c: '#1d2f52', who: "Teddy 'Tidewater' Rook vs Cal Dorsey for the CFL lightweight title, eleven years ago at the ferry terminal.", mem: 'The night the arena lights stayed on and the TV went dark for forty-three seconds.', kept: "Ada Marlow framed it. Everything else from that night is in a drawer she doesn't open." },
  { id: 'bell100', loc: 'diner', ch: 1, x: .70, y: 78, title: 'FIGHT NIGHT #100', a: 'june', b: 'moreno', c: '#b8433b', who: 'Six local bouts at the terminal. June Pell worked the bell, like she did for 140 fight nights.', mem: 'Free pie for anyone who stayed to the last bout. Most people stayed.', kept: 'June keeps it by the register. Her son Benny is in the corner of the photo, nine years old, under the bell table.' },
  { id: 'bucket', loc: 'shop', ch: 1, x: .66, y: 116, title: 'BUCKET NIGHT', a: 'moreno', b: 'grady', c: '#b5582b', who: "Dez 'Bucket' Moreno's pro debut against a dockworker named Kask.", mem: 'Moreno carried a dented fire bucket to the cage, two weeks after the cannery fire.', kept: 'Okafor kept it because Moreno paid for his first gloves in coins out of that bucket.' },
  { id: 'ferrybelt', loc: 'terminal', ch: 2, x: .18, y: 100, title: 'THE FERRY BELT', a: 'grady', b: 'okafor', c: '#2c5fae', who: "Hollis 'Old Rope' Grady's first Ferry Belt win.", mem: "The belt was cut by the ferry crew's machinist from a retired propeller.", kept: 'The terminal janitor kept it. Grady gave him the ticket stub too, and they still split a thermos every fight night.' },
  { id: 'opening', loc: 'corridor', ch: 2, x: .44, y: 74, title: 'OPENING NIGHT', a: 'victor', b: 'june', c: '#e8b923', who: 'The first card after the old ferry terminal became a fight venue.', mem: 'The last ferry blew its horn at the opening bell and the whole building cheered.', kept: "Taped inside the breaker panel by the electrician, right under NO OUTAGES SINCE THE '09 STORM." },
  { id: 'comeback', loc: 'shop', ch: 3, x: .34, y: 96, title: 'DORSEY: THE RETURN', a: 'jett', b: 'bram', c: '#7a2f3f', who: "Cal Dorsey's comeback fight, six months after title night.", mem: 'He won, retired that summer, and never came back to Greyhaven.', kept: "Okafor keeps it because Dorsey signed it and wrote 'sorry' under his name. Nobody knows who it was for." },
  { id: 'kitdebut', loc: 'diner', ch: 3, x: .30, y: 84, title: 'AMATEUR NIGHT', a: 'kit', b: 'sora', c: '#9c3a33', who: "Kit Navarro's first amateur bout, three years ago.", mem: "Two days after her father's funeral. She won in forty seconds and didn't celebrate.", kept: "June keeps it behind the coffee machine. Kit doesn't know it's there." },
  { id: 'openhouse', loc: 'gym', ch: 4, x: .62, y: 70, title: "MARLOW'S OPEN HOUSE '98", a: 'ada', b: 'soap', c: '#1f7f7a', who: "Ada Marlow's first open house, the year she opened the gym.", mem: 'She gave free gloves to every kid who showed up. A skinny kid named Teddy Rook came back every day after.', kept: 'Soap keeps it in his tape drawer. He was the first kid through the door.' },
  { id: 'lighthouse', loc: 'terminal', ch: 4, x: .80, y: 100, title: 'LIGHTHOUSE', a: 'bram', b: 'moreno', c: '#5c3f8e', who: "Bram Okonkwo-Vale's first headline fight.", mem: 'His robe took two people to carry. He won, then thanked his mother quietly into the mic.', kept: 'His mother runs the ticket booth and keeps it facing the door.' },
  { id: 'crewcopy', loc: 'corridor', ch: 5, x: .22, y: 96, title: 'ROOK v DORSEY (CREW)', a: 'soap', b: 'victor', c: '#2a2a33', who: 'The same title night - a crew copy, folded in quarters.', mem: "Pencil on the back: 'Far cam iso #7 - KEEP. Don't give to V.H.'", kept: 'Camera operator Dinah Ruiz left it in locker 14 the week she quit the league.' },
];
CAST.bert = { name: 'Old Bert', look: defaultLook({ skin: 1, build: 'heavy', face: 0, nose: 3, brow: 1, hair: 'bald', hairColor: 5, facial: 'beard', clothes: { shirt: '#c9b98f', jacket: '#e2b225', pants: '#2f3242', shoes: '#191418' } }), voice: 150, wave: 'triangle', port: 'bert' };
CAST.ines = { name: 'Ines', look: defaultLook({ skin: 4, build: 'lean', face: 3, nose: 2, brow: 3, hair: 'bun', hairColor: 0, clothes: { shirt: '#6ab0b8', sleeve: '#6ab0b8', pants: '#6ab0b8', shoes: '#e9e6df' } }), voice: 460, wave: 'square', port: 'ines' };
CAST.janitor = { name: 'Gus', look: defaultLook({ skin: 6, build: 'mid', face: 1, nose: 1, hair: 'buzz', hairColor: 4, facial: 'stubble', clothes: { shirt: '#4a5a7a', sleeve: '#4a5a7a', longSleeve: true, pants: '#4a5a7a', shoes: '#191418' } }), voice: 190, wave: 'triangle', port: 'janitor' };
CAST.kid = { name: 'The New Kid', look: defaultLook({ skin: 5, build: 'lean', face: 3, nose: 2, hair: 'crop', hairColor: 0, robe: 'hoodie', corner: 3 }), voice: 560, port: 'kid' };
Object.assign(PORTRAIT_EXTRA, {
  bert: { age: 2, collar: 'blazer', c1: '#e2b225', c2: '#c9b98f', bg: '#3a4a5a' },
  ines: { age: 0, collar: 'tank', c1: '#6ab0b8', c2: '#e9e6df', bg: '#2a3a4a' },
  janitor: { age: 1, collar: 'cardigan', c1: '#4a5a7a', c2: '#c9c2b2', bg: '#2a2f3a' },
  kid: { age: 0, collar: 'hoodie', c1: '#3c2d5a', c2: '#e8a33a', bg: '#1b2440' },
});

const CHAPTERS = [
  null,
  { n: 1, title: 'HOUSE LIGHTS', sub: 'Earn a place on the local card.', rival: 'moreno', venue: 'local', rounds: 3 },
  { n: 2, title: 'THE FERRY BELT', sub: 'The old terminal has a belt, and a memory.', rival: 'grady', venue: 'terminal', rounds: 3 },
  { n: 3, title: 'FORTY-THREE SECONDS', sub: 'Everybody tells it their own way.', rival: 'bram', venue: 'tv', rounds: 3 },
  { n: 4, title: 'THE OTHER CORNER', sub: 'Kit gets the call first.', rival: 'sora', venue: 'tv', rounds: 3 },
  { n: 5, title: 'LAST BOAT HOME', sub: 'Title night. The tape. The truth.', rival: null, venue: 'title', rounds: 5 },
  { n: 6, title: 'FIRST DEFENSE', sub: 'Somebody remembers what you did last year.', rival: null, venue: 'defense', rounds: 5 },
  { n: 7, title: 'HOMETOWN', sub: 'Bucket wants the rematch. The whole town comes.', rival: 'moreno2', venue: 'hometown', rounds: 3 },
];
function drawChapterArt(ctx, n, x, y, w, h, t) {
  // one distinct illustrated card per chapter
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (n === 1) { // a bare bulb over an empty cage
    Gfx.vgrad(ctx, x, y, w, h, '#0a0810', '#2a1c24', 8);
    for (let i = 0; i < w; i += 5) { Gfx.rect(ctx, x + i, y + h - 20 + (i * 7) % 5, 4, 20, '#1a1218'); }
    for (let k = 0; k < 3; k++) Gfx.rect(ctx, x + w / 2 - 50 + k * 50, y + h - 60, 2, 40, '#3a3440');
    ctx.fillStyle = 'rgba(160,160,180,.2)'; for (let yy = y + h - 58; yy < y + h - 20; yy += 3) ctx.fillRect(x + w / 2 - 50, yy, 100, 1);
    Gfx.rect(ctx, x + w / 2, y, 1, 30, '#2a2a30'); BG.glow(ctx, x + w / 2, y + 34, 40 + Math.sin(t * 3) * 2, '#ffd88a', .3); Gfx.circle(ctx, x + w / 2 + .5, y + 34, 4, '#fff2c0');
    ctx.globalAlpha = .12; Gfx.poly(ctx, [[x + w / 2 - 4, y + 36], [x + w / 2 + 4, y + 36], [x + w / 2 + 70, y + h], [x + w / 2 - 70, y + h]], '#ffe2a0'); ctx.globalAlpha = 1;
  }
  if (n === 2) { // the belt and the ferry
    Gfx.vgrad(ctx, x, y, w, h, '#f0a868', '#2a3c58', 8);
    Gfx.rect(ctx, x, y + h * .62, w, h * .38, '#1a2a44');
    for (let i = 0; i < 8; i++) Gfx.rect(ctx, x + ((i * 47 + t * 10) % w), y + h * .68 + i * 4, 10, 1, '#4a6a8a');
    Gfx.poly(ctx, [[x + 30, y + h * .6], [x + 120, y + h * .6], [x + 110, y + h * .66], [x + 40, y + h * .66]], '#1a1a22'); Gfx.rect(ctx, x + 55, y + h * .5, 40, 10, '#e9e2d0'); Gfx.rect(ctx, x + 70, y + h * .42, 6, 8, '#c23b3b');
    const bx = x + w - 120, by = y + 30;
    Gfx.rect(ctx, bx, by + 14, 100, 14, '#5a3a1a'); Gfx.circle(ctx, bx + 50, by + 21, 18, '#8a6a2a'); Gfx.circle(ctx, bx + 50, by + 21, 15, '#e8b923'); Gfx.circle(ctx, bx + 50, by + 21, 6, '#c9a02a');
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + t * .5; Gfx.line(ctx, bx + 50, by + 21, bx + 50 + Math.cos(a) * 12, by + 21 + Math.sin(a) * 12, '#8a6a2a'); }
  }
  if (n === 3) { // TV static and the missing seconds
    Gfx.rect(ctx, x, y, w, h, '#111');
    const r = seeded(Math.floor(t * 12));
    for (let i = 0; i < w * h / 10; i++) Gfx.px(ctx, x + Math.floor(r() * w), y + Math.floor(r() * h), r() > .5 ? '#8a8a8a' : '#3a3a3a');
    Gfx.rect(ctx, x + w / 2 - 44, y + h / 2 - 18, 88, 36, '#000');
    Font.draw(ctx, '0:43', x + w / 2, y + h / 2 - 12, '#ff4a4a', { align: 'center', scale: 3 });
    Font.draw(ctx, 'NO SIGNAL', x + w / 2, y + h - 16, '#c9c9c9', { align: 'center' });
  }
  if (n === 4) { // two corner stools facing each other
    Gfx.vgrad(ctx, x, y, w, h, '#141018', '#2a2a3a', 8);
    Gfx.rect(ctx, x, y + h - 26, w, 26, '#2b3a5e');
    for (const [sx, col] of [[x + w * .28, '#2c5fae'], [x + w * .72, '#c23b3b']]) {
      BG.glow(ctx, sx, y + h - 44, 30, '#ffe2a0', .15);
      Gfx.rect(ctx, sx - 10, y + h - 50, 20, 4, '#1a1a1a'); Gfx.rect(ctx, sx - 9, y + h - 46, 2, 20, '#1a1a1a'); Gfx.rect(ctx, sx + 7, y + h - 46, 2, 20, '#1a1a1a');
      Gfx.rect(ctx, sx - 12, y + h - 62, 24, 4, col); Gfx.rect(ctx, sx - 3, y + h - 74, 6, 12, '#e9e6df');
    }
  }
  if (n === 5) { // last boat with one lit window
    Gfx.vgrad(ctx, x, y, w, h, '#03050c', '#121a36', 8);
    const r = seeded(3); for (let i = 0; i < 50; i++) Gfx.px(ctx, x + Math.floor(r() * w), y + Math.floor(r() * h * .5), '#8a9ac8');
    Gfx.rect(ctx, x, y + h * .6, w, h * .4, '#060a18');
    const fx = x + ((t * 8) % (w + 120)) - 60;
    Gfx.poly(ctx, [[fx, y + h * .58], [fx + 80, y + h * .58], [fx + 72, y + h * .64], [fx + 8, y + h * .64]], '#101018'); Gfx.rect(ctx, fx + 20, y + h * .5, 40, 10, '#181820');
    Gfx.rect(ctx, fx + 44, y + h * .52, 5, 4, '#ffd88a'); BG.glow(ctx, fx + 46, y + h * .54, 10, '#ffd88a', .25);
    for (let k = 0; k < 6; k++) Gfx.rect(ctx, fx + 40 + Math.sin(t * 2 + k) * 2, y + h * .66 + k * 4, 8 - k, 1, 'rgba(255,216,138,.4)');
  }
  if (n === 6) { // a belt on an empty stool under one hard white light
    Gfx.vgrad(ctx, x, y, w, h, '#040810', '#14303a', 8);
    Gfx.rect(ctx, x, y + h - 22, w, 22, '#1e3038');
    ctx.globalAlpha = .14; Gfx.poly(ctx, [[x + w / 2 - 3, y], [x + w / 2 + 3, y], [x + w / 2 + 46, y + h - 18], [x + w / 2 - 46, y + h - 18]], '#e9f4ff'); ctx.globalAlpha = 1;
    const sx = x + w / 2;
    Gfx.rect(ctx, sx - 12, y + h - 40, 24, 4, '#101014'); Gfx.rect(ctx, sx - 11, y + h - 36, 2, 16, '#101014'); Gfx.rect(ctx, sx + 9, y + h - 36, 2, 16, '#101014');
    Gfx.rect(ctx, sx - 20, y + h - 46, 40, 6, '#5a3a1a'); Gfx.circle(ctx, sx, y + h - 43, 7, '#e8b923'); Gfx.circle(ctx, sx, y + h - 43, 4, '#fff2a0');
    if (Math.sin(t * 3) > .6) Gfx.px(ctx, sx + 2, y + h - 46, '#ffffff');
  }
  if (n === 7) { // Greyhaven's windows lit along the harbor, and a dented bucket
    Gfx.vgrad(ctx, x, y, w, h, '#1a0e10', '#4a2a1e', 8);
    Gfx.rect(ctx, x, y + h * .62, w, h * .38, '#120a0c');
    for (let i = 0; i < 14; i++) { const bx = x + 6 + i * (w / 14); Gfx.rect(ctx, bx, y + h * .4 - (i * 7) % 12, 10, h * .22 + (i * 7) % 12, '#22161a'); if ((i + Math.floor(t)) % 3) Gfx.rect(ctx, bx + 3, y + h * .46, 3, 3, '#ffd88a'); }
    for (let i = 0; i < 10; i++) Gfx.rect(ctx, x + ((i * 37 + t * 6) % w), y + h * .7 + i * 2.5, 9, 1, 'rgba(255,216,138,.35)');
    const bx = x + w * .78, by = y + h - 22;
    Gfx.poly(ctx, [[bx - 9, by - 14], [bx + 9, by - 14], [bx + 7, by], [bx - 7, by]], '#b8433b'); Gfx.rect(ctx, bx - 9, by - 15, 18, 2, '#e9e2d0'); Gfx.px(ctx, bx + 3, by - 8, '#7a2a24');
  }
  ctx.restore();
}
