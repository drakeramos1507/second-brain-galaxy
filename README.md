# Second Brain Galaxy

See your Obsidian vault as a living 3D galaxy. Every note is a star, every link is a thread of light, and your Home note sits at a ray-traced black hole that bends the light of everything behind it.

![Diving into the black hole](screenshot.png)

Works on desktop and mobile (iPhone, iPad, Android).

## Install on phone or computer (BRAT)

1. In Obsidian open **Settings › Community plugins**, turn off Restricted mode, tap **Browse**, search **BRAT** and install and enable it.
2. Open **Settings › BRAT › Add beta plugin**.
3. Paste this repository's address, for example `https://github.com/your-username/second-brain-galaxy`, and tap **Add plugin**.
4. Back in **Community plugins**, switch on **Second Brain Galaxy**.
5. Tap the galaxy icon, or run **Second Brain Galaxy: Open galaxy** from the command palette.

Do this once on each device. BRAT also keeps the plugin updated.

## Install by hand (computer)

Download `main.js`, `manifest.json` and `styles.css` from the latest release into `YourVault/.obsidian/plugins/second-brain-galaxy/`, then enable the plugin in **Settings › Community plugins**.

## Use

- Drag to orbit, scroll or pinch to zoom.
- Tap a star to fly to it and see its links. Double-tap to open the note.
- Tap a cluster name to list every note in it. **Pages** searches every note.
- **Dive in** flies into the black hole.
- The galaxy updates live: new notes flash into place as you write and link them.

## Settings

| Setting | What it does |
| --- | --- |
| Group notes by | Top-level folder or first tag; each group becomes a cluster |
| Home note | The note at the black hole, for example `Home` |
| Show unlinked notes | Include notes with no links |
| Fly to the note you open | The galaxy follows the active note |
| Open notes in | New tab or current tab |
| Render quality | Auto, High, Balanced or Battery saver |
| Glow | Strength of the bloom |

## How it works

Plain WebGL2 with no dependencies (`engine.js` renders, `plugin.js` talks to Obsidian, `build.py` joins them into `main.js`).

- The scene renders into a high-dynamic-range buffer.
- The black hole is ray-marched through Schwarzschild spacetime: light bends along real photon paths, the accretion disk is Doppler-beamed and gravitationally redshifted, and stars and notes behind it are lensed.
- Bloom and ACES tone mapping finish the image; quality adapts to keep the frame rate smooth.
- Note layout is a seeded force simulation, so the galaxy looks the same every time you open it.

Nothing leaves your device.

## License

MIT
