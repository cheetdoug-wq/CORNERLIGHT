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

**Pick your finisher:** before every fight you pick one of the three. When the
opponent drops to 35% health or less, a gold **★ FINISH** button appears above
the buttons (keyboard F). Tap it to land your pick. It works once per fight, and
you can still earn the other two the normal way.

The journal's MOVES tab lists all of this in-game.

## After the ending

Chapters 6 (*First Defense*) and 7 (*Hometown*) follow the original ending. A
finished save continues straight into Chapter 6 from CONTINUE on the title
screen. Each chapter has a walkout, one hard bout and one unlockable outfit set
(Defense Night, Bucket Brigade).

## Cheat code

Settings → **Cheat code** → type `CHEETKIT` (or `MAXOUT`). It maxes every stat,
sets cash to $9999, unlocks and buys every outfit piece, and opens chapter
select with all 7 chapters. It sticks to the save, and new careers start maxed too.

Training is one tap: pick Striking, Kicking, Wrestling or Cardio and it goes up by 1. TRAINING is also on the main menu (once you have a career); training there costs no days.

## The Ladder

Once you finish the original ending (or use the cheat code), **THE LADDER ★**
appears on the main menu and in chapter select. Each rung is a familiar face who
is stronger, smarter and hits harder than in the story. Win to climb and get
paid. Every fifth rung is a **BOSS** (The Lighthouse, The Promoter, Soap in his
1998 prime, Ada Marlow '98) who hits harder, takes less damage and gets
ENRAGED when hurt. After rung 10 it keeps going ("Endless"). The TRAIN button on the ladder
screen raises your stats between rungs.

The title screen shows the version number in the bottom-right corner (now v1.12).

## Maps and weather

Quick Fight has a **MAP** button (Their gym, Coast, Rooftop, Docks, Lighthouse
Cliff, Ferry Deck, Night Market, Parking Garage, Pine Forest, and the story arenas) and a weather button (Random, Clear, Rain, Snow, Fog).
Greyhaven isn't always rainy any more: each story day rolls its own weather.

When a fight ends, the winner's name gets a big reveal in one of four styles
(stamp, slice, letter drop or fireworks). Tap to skip it.
