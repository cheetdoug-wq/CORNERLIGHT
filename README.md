# CORNERLIGHT

An 8-bit MMA career game for iPhone, set in the harbor town of Greyhaven and the
fictional Coast Fighting League. It's one self-contained HTML file: every bit of
art, music and sound is synthesized in code.

- **Play:** open `dist/Cornerlight.html` in Safari or Chrome, turn the phone sideways, and tap.
- **iPhone app:** see [docs/INSTALL.md](docs/INSTALL.md) for building a signed `Cornerlight.ipa` with GitHub Actions. No Mac needed.
- **Build:** `node game/build.mjs` writes `dist/Cornerlight.html` and copies it into the Xcode project.

Controls: the movement pad is on the left. On the right are STRIKE and KICK (tap
for quick, hold and release for heavy), GUARD (hold to block; press just before a
hit to parry and open a counter), and a context-sensitive GRAPPLE button. On a
keyboard, use arrows/WASD plus J K L I, and Esc to pause.

Pad UP or DOWN while tapping STRIKE or KICK throws an uppercut, body shot, leg
kick or spinning kick. The purple ELBOW button (keyboard U) throws a short, fast
elbow that cuts.

## Signature finishers

Any style can earn these. Each one fires once per fight, from a button you
already use:

| Finisher | How to earn it | Button |
|---|---|---|
| **Last Ferry** | Parry one of their kicks once they're hurt. You catch the leg. | GRAPPLE |
| **Breakwater** | Land 3 body shots, then get them gassed with their back on the fence. | STRIKE |
| **Night Signal** | Land 3 leg kicks, then hurt them and stand at kicking range. | KICK |
| **Elbow Storm** | Land 3 elbows, then hurt them and stand up close. Elbow, elbow, spinning elbow, then three more on the mat. | ELBOW |

Last Ferry ends with five ground elbows, and Breakwater has two elbows to the head
before the uppercut. Finishers are bloody: heavy sprays, blood that splashes onto
the screen and drips, and a big pool on the mat (turn blood off in Settings).

**Pick your finisher:** before every fight you pick one of the four. When the
opponent drops to 35% health or less, a gold **★ FINISH** button appears above
the buttons (keyboard F). Tap it to land your pick. It works once per fight, and
you can still earn the others the normal way.

The journal's MOVES tab lists all of this in-game.

### Secret finishers (v1.26)

Don't press FINISH straight away. Keep fighting until the opponent is down to
**15% health or less**. The gold button then turns into a purple **★ SECRET**
button. The camera swings around the cage in fake 3D while it plays. Each time
you land one, the next one comes up:

| Secret | What happens |
|---|---|
| **Meteor Flip** | Crouch, front flip, heel drop on their head, eight punches on the mat, then a stomp. |
| **Cyclone** | Three spinning kicks, then a flying flip into an axe kick and a superhero landing. |
| **Earthquake** | Lift them overhead, slam them into the floor, five hammerfists, then a roar. |

**Three more (v1.28):** these play like the ones above, with the real pixel
fighters on whatever map you're on and the swinging camera:

| Secret | What happens |
|---|---|
| **Rising Dragon** | Leap, spin one and a half times in the air, heel kick to the jaw; they spin to the mat. |
| **Titan Drop** | Lift them overhead, airplane spin, jump and slam them into the mat. |
| **Sky Fall** | Two punches, run and climb the cage, then backflip off into a flying elbow. |

All six come up in turn: Meteor Flip, Rising Dragon, Cyclone, Titan Drop,
Earthquake, Sky Fall. Secret finishers also work online, for both players. Two
trophies go with them: **Secret Keeper** (land one) and **Full Set** (land every
one).

## After the ending

Chapters 6 (*First Defense*) and 7 (*Hometown*) follow the original ending. A
finished save continues straight into Chapter 6 from CONTINUE on the title
screen. Each chapter has a walkout, one hard bout and one unlockable outfit set
(Defense Night, Bucket Brigade).

## Cheat code

Settings → **Cheat code** → type `CHEETKIT` (or `MAXOUT`). It sets every stat
to 10, cash to $999,999, maxes every gym upgrade and trainer, gives you all pro
gear and every map, unlocks and buys every outfit piece, and opens chapter
select with all 7 chapters. On the Ladder it adds a SKIP +5 button. It sticks to
the save, and new careers start maxed too.

Training is one tap: pick Striking, Kicking, Wrestling or Cardio and it goes up by 1
(stats go up to 10; levels past 5 count a little less each). TRAINING is also on the
main menu (once you have a career); training there costs no days. **PRO** sessions
cost money, give +2 and never use up a day of the week.

## My Gym (what money does)

Money comes from fights (career, ladder, title fights, daily challenges). Spend it in
**MY GYM $** on the main menu (also on the Ladder screen):

- **Gym:** heavy bags, kick pads, wrestling mats, air bikes, ice baths (3 levels each).
- **Trainers:** pay Ada, Soap, Kit and June (5 levels each); they get better and like you more.
- **Gear:** weighted gloves, shin guards, grip shorts, gold mouthguard, lucky towel, champion's wraps.
- **Maps:** Lighthouse Cliff, Ferry Deck, Night Market, Parking Garage and Pine Clearing are bought here.
- **Trophies:** 15 to collect. Tap one to see how to get it.

Every upgrade gives a small bonus in every fight you take.

## Fight extras

- **Submissions:** on the ground, the ELBOW button becomes **SUBMIT** (from side or
  mount on top, or from your back). Tap fast to lock it in, or to escape theirs.
- **Knockout replay:** a KO or TKO plays back in slow motion from a closer camera. Tap to skip.
- **Rematches:** fighters you have beaten come back stronger and talk trash first.
- **Daily challenge:** one special fight a day with a rule (Kicks Only, Half Health,
  One Round War, No Guard, Giant Killer). Win streaks pay more.

## Shop, prizes, events and profile (v1.16)

The title screen has sprite buttons on both sides:

- **Coins:** every fight pays coins (10 for a win, +5 for a KO or submission, 3 for a loss).
  Your coins, cash and free spins show in the top-left corner.
- **SHOP:** funny outfits to fight in: 10 hats (party hat, traffic cone, viking helmet,
  propeller cap...), 6 face pieces (big shades, clown nose, wrestling mask...) and 8 suits
  (tutu, super cape, tuxedo, dino suit, banana suit...). Some cost coins, some cost cash.
  Tap one to try it on first.
- **PRIZES:** a prize machine. Spin for 50 coins or $400. You can win outfits you can't buy
  (Halo, Solid Gold, Lucky Chicken, Hot Dog, Pixel Shades), coins, cash, free spins or a
  500-coin jackpot.
- **EVENTS:** three special fights each week (Banana Brawl, Pirate Night, Titan Weekend,
  Dino Derby...). The first win of each pays coins plus a free spin.
- **PROFILE:** your fighter card with a rank (Rookie up to Legend), XP and lifetime stats.
- **ONLINE:** real online versus (see below).
- **ARCADE:** Survival, Tournament, Speed Bag and Pad Work (see below).

The cheat code also gives 99,999 coins, 99 free spins and every outfit.

## Online versus (v1.18)

Fight a friend on **their own phone**, anywhere. Both phones need internet.

1. One player taps **ONLINE → HOST A GAME** and gets a 5-number room code.
2. The other taps **ONLINE → JOIN A GAME** and types the code in.
3. The host picks the map and the number of rounds (1, 3 or 5) and taps **FIGHT**.

Both fighters get the same stats, so it comes down to skill (your outfit still shows). After
the bell the host can call a **REMATCH** or change the map; the score for the session stays at
the top. Wins pay 20 coins and count toward an online record.

How it works: the free PeerJS server (0.peerjs.com) introduces the two phones by room code, then
they talk directly over WebRTC (or through PeerJS's free relay if a network blocks direct links).
The host's phone runs the fight and streams it to the other phone. The guest's taps travel
over the network, so on a slow connection the guest feels a little delay. If the phones can't
connect, try both on Wi-Fi.

**New in v1.24:** signature finishers work online for **both** players (earn them in the fight,
or use the gold ★ FINISH button once they are hurt; your pick is the one you last chose before a
fight). Quick chat buttons (GG, NICE!, WOW, AGAIN?...) in the lobby and after each fight, an
**online rank** (Bronze, Silver, Gold, Platinum, Diamond, Legend: +25 for a win, -15 for a loss),
and the host can pick the **weather** in the lobby.

## Arcade (v1.18)

The **ARCADE** button on the title screen has four modes:

- **Survival:** one-round fights back to back against tougher and tougher fighters (bosses
  later). Your health carries over, plus 30 after each win. 8 coins per win when the run ends.
- **Tournament:** an 8-fighter bracket (quarters, semis, a 3-round final). The cup pays 120
  coins, a free spin and $500 for your career.
- **Speed Bag:** a 30-second rhythm game. Tap when the ring closes on the bag; every 10 in a row
  raises the multiplier.
- **Pad Work:** Soap shouts JAB, KICK, BLOCK or DUCK; hit the matching button before the bar
  runs out. It speeds up, and 3 mistakes ends it.

Six new trophies go with them (21 in all): Online Warrior, Cup Winner, Survivor, Unbreakable,
Fast Hands and Sharp Ears.

## Cleaner menu + How to Play (v1.36)

- **Home screen:** six big buttons (Career, Quick Fight, Fight Night, Daily Challenge, My Gym, Leaderboard) and a small row for Wardrobe, Journal, Settings and How to Play. Continue, Training, The Ladder, Chapter Select and New Career are now inside **CAREER**.
- **How to Play:** 8 short pages. Each shows a fighter doing the move, the touch button and the keyboard key. The last page has a **PRACTICE** fight against a dummy that doesn't hit back.
- It's optional. The game only offers it if you sit on the home screen for 20 seconds or come back after 3+ days away, and you can pick Show Me, Not Now or Never Ask.

## Fight Night + keyboard controls (v1.35)

**Keyboard (laptops and Chromebooks).** Every menu works with the keyboard: arrows or Tab move the highlight, Enter or Space presses, Esc or Backspace goes back. Press **H** for the full key list (also in the pause menu).
- Fight: arrows or WASD to move, J/Z punch, K/X kick, L/C block, I/V grab, U/B elbow, F finisher, T taunt, G tag.
- After a win: arrows to run, Space to hop on the cage, 1-9 for emotes, Enter for DONE.

**FIGHT NIGHT** (on the home screen, where Sandbox was; Sandbox is inside it):
- **Grudge matches.** Sometimes after a Quick Fight win, a rival climbs into the cage and calls you out. The grudge match shows up at the top of Fight Night. They come in tougher, and the match is worth +150 coins.
- **Tag Team 2v2.** Pick a partner and fight two rivals. Tap TAG (or press G) to switch fighters. When one fighter is knocked out, their partner comes in. Knock out both to win.
- **Title Fights.** Three weight classes: Lightweight (fast, lots of stamina, lighter hits), Middleweight, and Heavyweight (slow, hits hard). Win 3 in a row, ending with a 5-round title fight, to win that class's belt.
- **Fight Camp.** Pay 80 coins to train Power, Kicks, Grappling or Cardio. You get +2 in it for your next fight.
- **Hall of Fame.** Walk around a trophy room with your belts, best knockouts, record, trophies and tag/grudge wins.
- **Daily Walkout.** Each day you get a random walkout, victory emote, map and opponent. Win it for 200 coins.
- **Walkout Songs.** Seven original 8-bit tracks to walk out to. Two are free and the rest cost coins.

**Ring announcer.** Before the walkout, the announcer calls out each fighter's corner, hometown, record, nickname and name. Tap to skip.

**New maps:** Night Rooftop, Parking Deck and The Beach.

## Celebration fix (v1.34)

When you win, the celebration now waits for you: run, hop on the cage, pick emotes, then tap **DONE**. It used to end after 4 seconds, often before you could reach the buttons. If you do nothing it moves on by itself after 25 seconds, and DONE counts down for the last few.

## Climb the cage (v1.33)

After you win (by KO, TKO, submission or decision), you're free to celebrate.
Run with the < > buttons (or the arrow keys) and press HOP (or space). Hop near
the edge and you jump up onto the cage. In the ring you stand on the corner
post, in the alley on a barrel, and outside on a crate or log. The crowd goes
wild and confetti falls. Hop again to jump down. You can still tap emotes, and
DONE moves on. Your first climb earns the TOP OF THE CAGE trophy.

## Arena walkouts (v1.32)

Before every fight, each fighter walks out of the tunnel with their team: the
coach, two teammates (one waving a flag in the fighter's colors) and security
in front. They walk down a lit walkway through a crowd that screams, waves and
films on their phones, all the way to the cage door. A banner shows the
fighter's name, nickname and record. Your walkout style from the MOVES tab
(fireworks, smoke, confetti and so on) plays during the walk. Tap to skip, or
turn walkouts off in Settings.

## The Show (v1.31)

- **Walkouts:** pick how you walk out before a fight: Shadowbox, Hype Jump,
  Robot Walk, Backwards Walk, Fireworks, Smoke Machine or a Royal Entrance with
  gold confetti. Every opponent has their own walkout too.
- **Taunts:** a TAUNT button next to pause. Taunt from a safe distance for a
  burst of stamina. If you get hit, the taunt stops. The CPU taunts you when
  it's winning.
- **Emotes after a knockout:** the winner shows off. Tap an emote button: Flex,
  Come On, Bow, Chest Pound, Dance, Push-Ups, Nap Time, Backflip or The Worm.
- All of these are in the shop's new **MOVES** tab.
- **5 new maps:** Pro Cage (an eight-sided cage with big screens), Ring Dome
  (a ring with ropes), Neon Strip (casino lights and lasers), Grand Hall (an old
  boxing hall with balconies) and Back Alley (a street fight with burning
  barrels). The names are made up, not real venues.
- **Sandbox:** play as anyone against anyone. You can turn on infinite health,
  make the CPU a punching bag, turn off the clock, and pick 1, 3 or 5 rounds. No
  coins or records are earned there.
- **Leaderboard:** your rank in the league against every fighter, the players
  on this device, and your arcade bests. The title screen button shows your
  rank.
- **Players (optional sign in):** the button at the top right of the title
  screen. Add up to 5 players on one device, each with their own save and an
  optional 4-digit PIN. Players are stored on the device only. There is no
  online account or worldwide leaderboard, because that needs a server.

## New fighters and a bigger shop (v1.30)

- **8 new people to fight** in Quick Fight, Survival and the Tournament:
  Banana Bob (in a banana suit and a rubber chicken), Ziggy "Firecracker" Park,
  Milo "Static" Vance, Tobi "Smokestack" Ash, Oona "Cold Front" Frost,
  Petra "The Wall" Rook, The Gull (a masked wrestler), and Mack "The Mountain"
  Stone. Quick Fight shows them a page at a time, with arrows and a NEW tag.
  Beat all 8 for the **New Blood** trophy.
- **The shop costs more:** every price is doubled.
- **14 new things to buy:** Top Hat, Bunny Ears, Shark Fin, Wizard Hat, Head on
  Fire, Royal Crown; Eye Patch, Cat Whiskers, Ski Goggles, Wizard Beard; and
  Ninja Gi, Skeleton Suit, Robot Suit and Astronaut suits.

## Arcade, part 2 (v1.29)

The Arcade now has six games:

- **Finisher Gallery:** watch any finisher you've landed, on a random map against
  a random opponent, as many times as you like. The four signature finishers are
  always open. Each secret one opens once you've landed it in a real fight.
  Watching doesn't change your counts.
- **Duck & Hop:** gloves fly at your head, so DUCK. Medicine balls roll at your
  feet, so HOP. Tap the left or right half of the screen, or use the buttons
  (keyboard: down / up or space). It speeds up, and three hits ends the run. You
  earn coins for your score.
- Two new trophies: **Slick** (score 30 in Duck & Hop) and **Superfan** (watch 5
  finishers in the Gallery).

## The Ladder

Once you finish the original ending (or use the cheat code), **THE LADDER ★**
appears on the main menu and in chapter select. Each rung is a familiar face who
is stronger, smarter and hits harder than in the story. Win to climb and get
paid. Every fifth rung is a **BOSS** (The Lighthouse, The Promoter, Soap in his
1998 prime, Ada Marlow '98) who hits harder, takes less damage and gets
ENRAGED when hurt. After rung 10 it keeps going ("Endless"). The TRAIN button on the ladder
screen raises your stats between rungs.

Clear rung 10 to get a **TITLE SHOT**. Win it to become champion, then defend the
belt; lose and you need another title shot. Rung 30 is a secret final boss.

The title screen shows the version number in the bottom-right corner (now v1.36).

## Maps and weather

Quick Fight has a **MAP** button that opens a map picker with a picture of every map (Their gym, Coast, Rooftop, Docks, Lighthouse
Cliff, Ferry Deck, Night Market, Parking Garage, Pine Forest, Mirror Lake, Bloom Ridge, Sunset River, and the story arenas) and a weather button (Random, Clear, Rain, Snow, Fog).
**New in v1.17:** five detailed maps with their own crowds: **Harvest Village** (villagers,
bunting, a windmill), **Barnyard** (cows, pigs, sheep, chickens, horses, farmers), **Savanna**
(elephants, giraffes, zebras, lions, meerkats), **Penguin Glacier** (penguins, seals, polar
bears, an aurora) and **Jungle Temple** (monkeys, parrots, toucans, frogs, a waterfall). Every
outdoor map now has a crowd that fits it (deer and owls in the forest, beachgoers on the coast,
dock workers, shoppers, gulls...), and crowds go wild on big hits and knockdowns.

**New in v1.15:** three free nature maps. **Mirror Lake** has snowy peaks and pines reflected in still water.
**Bloom Ridge** is a sunrise meadow of pink flowers under hazy ridges. **Sunset River** has a river winding through a
green field under a blue-and-gold sky. Greyhaven isn't always rainy any more: each story day rolls its own weather.

When a fight ends, the winner's name gets a big reveal in one of four styles
(stamp, slice, letter drop or fireworks). Tap to skip it.

## Christmas (v1.19)

All of December: snow, twinkling lights, a countdown to Christmas and a MERRY CHRISTMAS banner on the title screen, a new **Santa Hat** in the shop, and an **OPEN GIFT** button once a day (25 coins; the first gift also gives you the Santa Hat). Random weather comes up snow half the time, and SNOW now works on every map, indoor arenas too. The second gift (or 60 coins in the shop) is an ugly **Holiday Sweater** suit.

**New in v1.25:** a free Christmas map, **Winter Square**: a snowy town square at night with a giant twinkling tree, presents, light strings, shop fronts with wreaths, a snowman, reindeer and carolers in scarves and beanies. It always snows there. Pick it in Quick Fight (MAP), the online lobby, or meet it on the Ladder.
