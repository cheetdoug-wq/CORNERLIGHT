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
