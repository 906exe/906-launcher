# Changelog

## 2.0.0 — 906 Launcher

First 906-branded release, forked from Kuro Launcher 2.0.0 (PolyForm Noncommercial 1.0.0, original notice kept
in `LICENSE.md`).

### Branding
- New name and identity: **906 Launcher** across the desktop app, the website, the installer metadata and the
  Discord presence.
- New logo and app icons (Windows `.ico`, macOS `.icns`, PNG set, store tiles), new cover and Discord assets.
- In-app and website brand mark use the same 906 hex emblem (hex frame, 906 glyphs, orange bench line).
- Game scan extended to non-Steam, standalone and cracked copies: engine signatures (Unity, Unreal, Godot,
  GameMaker, Ren'Py, RPG Maker), Unreal `Binaries/Win64` layouts, game data files (`.pak`, `.pck`, `.uasset`,
  `.bundle`…) and emulator/repack markers (Goldberg, CODEX, RUNE, FitGirl, DODI, ElAmigos, CreamAPI…),
  while Chromium/Electron apps and regular tools stay filtered out.
- Package, binary, identifier, storage keys and temporary paths renamed to the 906 namespace.
- Website and repository links point at `906exe/906-launcher` (see README "Links to fill").
- Release profile strips symbols and uses thin LTO (Windows binary 43.2 MB → 18.0 MB, installer 8.8 MB → 5.1 MB).

### Kept from Kuro 2.0.0
- Multi-store library detection (Steam, Epic, Riot, Battle.net, Ubisoft, EA, GOG, Rockstar, Xbox, Roblox,
  RecompLauncher, HoYoverse) plus local game scanning and manual `.exe` adds.
- GPU replay buffer and auto-clips, clip editor and sharing, 906 Boost, stats and monthly recap, achievements,
  controller navigation and fullscreen mode, Discord Rich Presence, five languages.
