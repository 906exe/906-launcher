//! Finds games installed outside the supported launchers (DRM-free, itch.io,
//! standalone installers, cracked repacks…) by their engine files, game data
//! and emulator/repack markers — never by every .exe on disk.
//!
//! Fast by design: only likely roots (game folders on every drive, Program
//! Files vendors), depth ≤ 4, one thread per root, a folder recognised as a
//! game is never descended into, and system/dev folders are skipped.

use serde::Serialize;
use std::collections::HashSet;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, OnceLock};

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct FoundGame {
    pub name: String,
    pub exe_path: String,
    pub dir: String,
    /// "Unity", "Unreal", "Godot", "GameMaker", "Ren'Py", "RPG Maker",
    /// "Steam/Epic SDK" or "Standalone" (DRM-free / cracked repack).
    pub engine: String,
}

const MAX_DEPTH: u8 = 4;

/// Content folders that, when several sit next to each other, mark a game folder
/// even without engine files (old DRM-free / repacked titles).
const GAME_CONTENT_DIRS: &[&str] = &[
    "audio", "sound", "music", "movies", "video", "textures", "levels", "maps",
    "models", "paks", "localization", "cutscenes", "shaders", "animations",
];

/// Data files that almost never ship with a normal desktop app.
const GAME_ASSETS: &[&str] = &[
    "pak", "pck", "assets", "bundle", "unity3d", "uasset", "umap", "bsa", "ba2", "vpk",
    "wad", "pk3", "pk4", "mpq", "rpf", "ucas", "utoc", "forge", "bdt",
];

/// Folder names never worth entering.
fn skip_dir(name: &str) -> bool {
    let n = name.to_ascii_lowercase();
    n.starts_with('$')
        || n.starts_with('.')
        || matches!(
            n.as_str(),
            "windows" | "programdata" | "users" | "system volume information" | "recovery" | "perflogs"
                | "msocache" | "intel" | "amd" | "nvidia" | "nvidia corporation" | "common files"
                | "windowsapps" | "windows defender" | "windows kits" | "windows nt" | "microsoft"
                | "microsoft office" | "microsoft visual studio" | "reference assemblies" | "dotnet"
                | "node_modules" | "steamapps" | "steamlibrary" | "epic games" | "riot games"
                | "ubisoft" | "ea games" | "electronic arts" | "gog galaxy" | "rockstar games"
                | "battle.net" | "xboxgames" | "modifiablewindowsapps" | "google" | "mozilla firefox"
                | "java" | "python" | "git" | "cmake" | "llvm" | "android" | "jetbrains"
                | "packages" | "redist" | "_redist" | "_commonredist" | "directx" | "vcredist" | "logs" | "cache"
                | "venv" | "site-packages" | "__pycache__" | "target" | "dist" | "obj" | "temp" | "tmp" | "onedrive"
                | "crack" | "cracks" | "installer" | "installers" | "support" | "docs" | "manual"
                | "tools" | "mods" | "save" | "saves" | "screenshots" | "benchmark" | "benchmarks"
                | "update" | "updates" | "patch" | "patches" | "dlc" | "bonus" | "soundtrack" | "ost"
        )
}

/// Files/folders left behind by scene repacks and DRM emulators (Goldberg,
/// CODEX, RUNE, FitGirl, DODI, ElAmigos…) — a standalone/cracked install.
fn is_repack_marker(name: &str) -> bool {
    let n = name.to_ascii_lowercase();
    if n.ends_with(".exe") {
        return false;
    }
    [
        "codex.nfo", "plaza.nfo", "rune.nfo", "empress.nfo", "fitgirl", "dodi", "elamigos",
        "skidrow", "reloaded", "prophet", "hoodlum", "goldberg", "onlinefix", "steamemu",
        "smartsteamemu", "creamapi", "cream_api", "coldclientloader", "repack", "crack",
        "steam_emu.ini", "steam_appid.txt", "steam_settings", "steam_api64.cdx", "steam_api.cdx",
        "codex.ini", "rune.ini", "ali213.ini", "3dmgame.ini", "uplay_r1_loader", "onlinefix.ini",
        "goldberg_emu", "emp.dll", "winmm.dll",
    ]
    .iter()
    .any(|m| n == *m || n.contains(m))
}

/// Engine / middleware DLLs that ship with real games and almost never with
/// plain desktop apps.
fn is_game_sdk(name: &str) -> bool {
    let n = name.to_ascii_lowercase();
    [
        "steam_api64.dll", "steam_api.dll", "steamclient64.dll", "steamclient.dll",
        "eossdk-win64-shipping.dll", "eossdk-win32-shipping.dll", "galaxy.dll", "goggame-",
        "bink2w64.dll", "binkw64.dll", "bink2w32.dll", "binkw32.dll", "fmod.dll", "fmodex.dll",
        "fmodstudio.dll", "physxloader.dll", "physxcore.dll", "d3dx9_", "d3dx10_", "d3dx11_",
        "openal32.dll", "cri_ware", "dinput8.dll", "xinput1_3.dll", "xinput9_1_0.dll",
    ]
    .iter()
    .any(|m| n == *m || n.starts_with(m))
}

fn is_game_asset(name: &str) -> bool {
    let n = name.to_ascii_lowercase();
    GAME_ASSETS.iter().any(|ext| n.ends_with(&format!(".{ext}")))
}

fn is_app_exe(stem: &str) -> bool {
    let s = stem.to_ascii_lowercase();
    const APPS: &[&str] = &[
        "chrome", "firefox", "msedge", "opera", "brave", "discord", "slack", "teams", "zoom",
        "obs", "obs64", "vlc", "spotify", "steam", "steamwebhelper", "epicgameslauncher",
        "galaxyclient", "battle.net", "uplay", "ubisoftconnect", "eadesktop", "origin",
        "rockstar", "socialclub", "7zfm", "winrar", "notepad", "code", "devenv", "idea64",
        "pycharm", "blender", "photoshop", "illustrator", "premiere", "afterfx", "audition",
        "handbrake", "qbittorrent", "utorrent", "thunderbird", "outlook", "excel", "winword",
        "powerpnt", "acrobat", "acrord32", "calculator", "explorer", "cmd", "powershell",
        "windowsterminal", "nvidia", "geforce", "radeon", "msi", "asus", "armoury", "icue",
        "logitech", "razer", "corsair", "wallpaper32", "rainmeter", "bluestacks",
        "virtualbox", "vmware",
    ];
    APPS.contains(&s.as_str())
}

fn is_app_folder_name(name: &str) -> bool {
    let n = name.to_ascii_lowercase();
    const APPS: &[&str] = &[
        "google", "microsoft", "mozilla", "adobe", "jetbrains", "python", "nodejs", "git",
        "cmake", "llvm", "obs-studio", "discord", "slack", "zoom", "spotify", "steam",
        "epic games", "riot games", "battle.net", "ubisoft", "ea games", "electronic arts",
        "gog galaxy", "rockstar games", "windowsapps", "common files", "nvidia", "amd", "intel",
        "realtek", "logitech", "razer", "corsair", "msi", "asus", "bluestacks", "android",
        "virtualbox", "vmware", "unity", "unreal engine",
    ];
    APPS.contains(&n.as_str())
}

/// Desktop apps that happen to be big and carry a data folder.
fn looks_like_app(files: &[String], dirs: &[String]) -> bool {
    let has_file = |n: &str| files.iter().any(|f| f.eq_ignore_ascii_case(n));
    let has_dir = |n: &str| dirs.iter().any(|d| d.eq_ignore_ascii_case(n));
    if has_file("libcef.dll") || has_file("chrome_elf.dll") || has_file("app.asar")
        || (has_file("resources.pak") && has_file("icudtl.dat"))
    {
        return true;
    }
    if files.iter().any(|f| {
        let n = f.to_ascii_lowercase();
        n.ends_with(".deps.json") || n.ends_with(".runtimeconfig.json") || n.ends_with(".exe.config")
    }) {
        return true;
    }
    if files.iter().any(|f| f.to_ascii_lowercase().ends_with(".pyc"))
        || has_file("python3.dll")
        || has_file("python310.dll")
        || has_file("python311.dll")
        || has_file("python312.dll")
    {
        return true;
    }
    has_dir("jre") || has_dir("node_modules")
}

fn is_helper_exe(stem: &str) -> bool {
    let s = stem.to_ascii_lowercase();
    ["unins", "uninstall", "crash", "redist", "setup", "install", "update", "patcher", "dxsetup",
     "vc_redist", "vcredist", "easyanticheat", "beservice", "battleye", "cefprocess", "helper",
     "reporter", "unitycrashhandler", "notification", "dotnet", "python", "7z", "server",
     "unrealgame", "unrealeditor", "shadercompile", "epicwebhelper", "bootstrap"]
        .iter()
        .any(|w| s.contains(w))
}

fn norm(s: &str) -> String {
    s.chars().filter(|c| c.is_alphanumeric()).collect::<String>().to_lowercase()
}

/// Recognises a game folder from its file listing; returns (engine, exe).
pub fn detect_game(dir: &Path, files: &[String], dirs: &[String]) -> Option<(&'static str, PathBuf)> {
    // A desktop app can carry big data folders too; those are never games.
    if looks_like_app(files, dirs) {
        return None;
    }
    let has_file = |n: &str| files.iter().any(|f| f.eq_ignore_ascii_case(n));
    let has_dir = |n: &str| dirs.iter().any(|d| d.eq_ignore_ascii_case(n));
    let stem = |f: &str| f[..f.len() - 4].to_string();
    let exes: Vec<&String> = files
        .iter()
        .filter(|f| f.to_ascii_lowercase().ends_with(".exe"))
        .filter(|f| {
            let s = stem(f).to_ascii_lowercase();
            !is_helper_exe(&s) && !is_app_exe(&s)
        })
        .collect();
    if exes.is_empty() {
        return None;
    }
    // Main exe candidates: games are binaries of at least a few hundred KB.
    let exe_size = |f: &str| fs::metadata(dir.join(f)).map(|m| m.len()).unwrap_or(0);

    let engine = if has_file("UnityPlayer.dll") || has_file("GameAssembly.dll") {
        // The game exe has a matching "<name>_Data" folder.
        if let Some(exe) = exes.iter().find(|e| has_dir(&format!("{}_Data", stem(e)))) {
            return Some(("Unity", dir.join(exe.as_str())));
        }
        "Unity"
    } else if has_dir("Engine") && (has_dir("Content") || has_dir("Binaries")) {
        "Unreal"
    } else if exes.iter().any(|e| has_file(&format!("{}.pck", stem(e)))) {
        "Godot"
    } else if has_file("data.win") {
        "GameMaker"
    } else if has_dir("renpy") {
        "Ren'Py"
    } else if files.iter().any(|f| f.to_ascii_lowercase().starts_with("rgss") && f.to_ascii_lowercase().ends_with(".dll"))
        || (has_dir("www") && has_file("Game.exe"))
    {
        "RPG Maker"
    } else if has_file("steam_api64.dll") || has_file("steam_api.dll") || has_file("EOSSDK-Win64-Shipping.dll") {
        "Steam/Epic SDK"
    } else if files.iter().any(|f| is_repack_marker(f)) || dirs.iter().any(|d| is_repack_marker(d)) {
        "Standalone"
    } else if is_ue_binary_dir(dir) {
        // Unreal retail build without the SDK: "<Game>/Binaries/Win64/<Game>.exe".
        "Unreal"
    } else if exes.iter().any(|e| exe_size(e) >= 500_000)
        && (files.iter().any(|f| is_game_asset(f))
            || files.iter().any(|f| is_game_sdk(f))
            || dirs
                .iter()
                .filter(|d| GAME_CONTENT_DIRS.iter().any(|g| d.eq_ignore_ascii_case(g)))
                .count()
                >= 2)
    {
        // DRM-free / standalone / repacked copy recognised by game data files.
        "Standalone"
    } else {
        return None;
    };

    // Prefer the exe named like the folder, then a Godot pair, then the biggest.
    let folder = dir.file_name().map(|n| norm(&n.to_string_lossy())).unwrap_or_default();
    let exe = exes
        .iter()
        .find(|e| !folder.is_empty() && (norm(&stem(e)) == folder || folder.starts_with(&norm(&stem(e)))))
        .or_else(|| exes.iter().find(|e| has_file(&format!("{}.pck", stem(e)))))
        .copied()
        .or_else(|| exes.iter().max_by_key(|e| exe_size(e)).copied())?;
    Some((engine, dir.join(exe.as_str())))
}

/// `<Game>/Binaries/Win64` or `Win32` — where Unreal ships the game executable.
fn is_ue_binary_dir(dir: &Path) -> bool {
    let parts: Vec<String> = dir
        .components()
        .filter_map(|c| c.as_os_str().to_str().map(|s| s.to_ascii_lowercase()))
        .collect();
    parts.iter().any(|p| p == "binaries")
        && parts.iter().any(|p| p == "win64" || p == "win32")
}

/// "the_witness" / "TheWitness" → "The Witness".
pub fn pretty_name(folder: &str) -> String {
    let mut out = String::new();
    let mut prev_lower = false;
    for c in folder.chars() {
        if c == '_' || c == '-' || c == '.' {
            out.push(' ');
            prev_lower = false;
            continue;
        }
        if c.is_uppercase() && prev_lower {
            out.push(' ');
        }
        prev_lower = c.is_lowercase();
        out.push(c);
    }
    out.split_whitespace().collect::<Vec<_>>().join(" ")
}

fn scan_root(root: &Path, known: &HashSet<String>, out: &Mutex<Vec<FoundGame>>) {
    let mut stack = vec![(root.to_path_buf(), 0u8)];
    while let Some((dir, depth)) = stack.pop() {
        let key = dir.to_string_lossy().to_ascii_lowercase();
        // Already in the library, or an engine's own tools (Unreal Engine installs).
        if known.iter().any(|k| key.starts_with(k.as_str())) || key.contains(r"\engine\binaries") || key.contains("/engine/binaries") {
            continue;
        }
        let Ok(entries) = fs::read_dir(&dir) else { continue };
        let mut files = Vec::new();
        let mut dirs = Vec::new();
        for e in entries.flatten() {
            let Ok(ft) = e.file_type() else { continue };
            let name = e.file_name().to_string_lossy().to_string();
            if ft.is_dir() {
                dirs.push(name);
            } else if ft.is_file() {
                files.push(name);
            }
        }
        // Code projects are never games and can be huge.
        if ["package.json", "cargo.toml", "pyproject.toml", "go.mod", "pom.xml", "build.gradle"]
            .iter()
            .any(|m| files.iter().any(|f| f.eq_ignore_ascii_case(m)))
            || dirs.iter().any(|d| d == ".git")
        {
            continue;
        }
        if let Some((engine, exe)) = detect_game(&dir, &files, &dirs) {
            // "Game/bin/x64/game.exe": name it after "Game", not "x64".
            let folder = dir
                .ancestors()
                .filter_map(|a| a.file_name().map(|n| n.to_string_lossy().to_string()))
                .find(|n| !matches!(n.to_ascii_lowercase().as_str(), "win64" | "win32" | "x64" | "x86" | "x86_64" | "bin" | "binaries" | "game"))
                .unwrap_or_default();
            if let Ok(mut list) = out.lock() {
                list.push(FoundGame {
                    name: pretty_name(&folder),
                    exe_path: exe.to_string_lossy().to_string(),
                    dir: dir.to_string_lossy().to_string(),
                    engine: engine.to_string(),
                });
            }
            continue;
        }
        if depth < MAX_DEPTH {
            for d in dirs {
                if !skip_dir(&d) && !is_app_folder_name(&d) {
                    stack.push((dir.join(d), depth + 1));
                }
            }
        }
    }
}

/// Where games usually live: top-level game folders on every drive and the
/// vendor folders of Program Files.
fn scan_roots() -> Vec<PathBuf> {
    let keywords = ["game", "jeux", "jeu", "spiele", "juegos", "gry", "giochi", "jogos", "itch", "gog", "humble", "emul"];
    let mut roots = Vec::new();
    #[cfg(target_os = "windows")]
    {
        let system = std::env::var("SystemDrive").unwrap_or_else(|_| "C:".into()).to_ascii_uppercase();
        for letter in b'C'..=b'Z' {
            let drive = PathBuf::from(format!("{}:\\", letter as char));
            let Ok(entries) = fs::read_dir(&drive) else { continue };
            // Other drives hold data, not the OS: every top-level folder is a candidate.
            let data_drive = !system.starts_with(letter as char);
            for e in entries.flatten() {
                let name = e.file_name().to_string_lossy().to_ascii_lowercase();
                if !e.file_type().map(|t| t.is_dir()).unwrap_or(false) || skip_dir(&name) {
                    continue;
                }
                if data_drive || name.starts_with("program files") || keywords.iter().any(|k| name.contains(k)) {
                    roots.push(e.path());
                }
            }
        }
    }
    #[cfg(not(target_os = "windows"))]
    if let Some(home) = std::env::var_os("HOME").map(PathBuf::from) {
        for sub in ["Games", "games", "GOG Games", ".local/share/itch/apps", "Applications"] {
            roots.push(home.join(sub));
        }
    }
    if let Some(local) = std::env::var_os("LOCALAPPDATA").map(PathBuf::from) {
        roots.push(local.join("itch").join("apps"));
    }
    roots.into_iter().filter(|r| r.is_dir()).collect()
}

/// Scans the PC; `known_dirs` (install folders already in the library) are skipped.
pub fn scan_pc_games(known_dirs: &[String]) -> Vec<FoundGame> {
    let known: HashSet<String> = known_dirs
        .iter()
        .map(|d| d.replace('/', "\\").trim_end_matches('\\').to_ascii_lowercase())
        .filter(|d| d.len() > 3)
        .collect();
    let out = Mutex::new(Vec::new());
    let roots = scan_roots();
    std::thread::scope(|scope| {
        for root in &roots {
            let (known, out) = (&known, &out);
            scope.spawn(move || scan_root(root, known, out));
        }
    });
    let mut list = out.into_inner().unwrap_or_default();
    let mut seen = HashSet::new();
    list.retain(|g| seen.insert(g.exe_path.to_ascii_lowercase()));
    list.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    list
}

/// Result of the scan run at startup (None until it finishes).
pub fn cache() -> &'static Mutex<Option<Vec<FoundGame>>> {
    static CACHE: OnceLock<Mutex<Option<Vec<FoundGame>>>> = OnceLock::new();
    CACHE.get_or_init(|| Mutex::new(None))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn s(v: &[&str]) -> Vec<String> {
        v.iter().map(|x| x.to_string()).collect()
    }

    #[test]
    fn engines_are_recognised() {
        let dir = Path::new("C:/Games/Hollow Knight");
        let (engine, exe) = detect_game(dir, &s(&["hollow_knight.exe", "UnityPlayer.dll", "UnityCrashHandler64.exe"]), &s(&["hollow_knight_Data"])).unwrap();
        assert_eq!((engine, exe.file_name().unwrap().to_str().unwrap()), ("Unity", "hollow_knight.exe"));

        let (engine, _) = detect_game(Path::new("C:/Games/Foo"), &s(&["Foo.exe"]), &s(&["Engine", "Content"])).unwrap();
        assert_eq!(engine, "Unreal");

        let (engine, exe) = detect_game(Path::new("C:/Games/Brotato"), &s(&["Brotato.exe", "Brotato.pck"]), &[]).unwrap();
        assert_eq!((engine, exe.file_name().unwrap().to_str().unwrap()), ("Godot", "Brotato.exe"));

        // A regular app with only an uninstaller is not a game.
        assert!(detect_game(Path::new("C:/Program Files/7-Zip"), &s(&["7zFM.exe", "Uninstall.exe"]), &[]).is_none());
        assert!(detect_game(Path::new("C:/Tools/x"), &s(&["unins000.exe", "UnityPlayer.dll"]), &[]).is_none());
    }

    #[test]
    fn cracked_and_standalone_are_recognised() {
        // Repack with a crack-only marker (no engine files left).
        let (engine, exe) = detect_game(
            Path::new("C:/Games/Some Game"),
            &s(&["SomeGame.exe", "steam_api64.cdx", "FitGirl repack.nfo"]),
            &[],
        )
        .unwrap();
        assert_eq!((engine, exe.file_name().unwrap().to_str().unwrap()), ("Standalone", "SomeGame.exe"));

        // Goldberg / Steam emu: both the cracked Steam DLL and the settings folder.
        let (engine, _) = detect_game(
            Path::new("C:/Games/Indie"),
            &s(&["Indie.exe", "steam_api64.dll", "steam_emu.ini", "GameAssembly.dll"]),
            &s(&["steam_settings", "Indie_Data"]),
        )
        .unwrap();
        assert_eq!(engine, "Unity");

        let (engine, _) = detect_game(
            Path::new("C:/Games/Indie2"),
            &s(&["Indie2.exe", "steam_api64.dll"]),
            &[],
        )
        .unwrap();
        assert_eq!(engine, "Steam/Epic SDK");

        // A repack marker folder alone is enough.
        let (engine, _) = detect_game(
            Path::new("C:/Games/OldGame"),
            &s(&["OldGame.exe"]),
            &s(&["steam_settings"]),
        )
        .unwrap();
        assert_eq!(engine, "Standalone");

        // Unreal retail layout without the SDK dll next to the exe.
        let (engine, exe) = detect_game(
            Path::new("C:/Games/Whatever/Binaries/Win64"),
            &s(&["Whatever-Win64-Shipping.exe"]),
            &[],
        )
        .unwrap();
        assert_eq!((engine, exe.file_name().unwrap().to_str().unwrap()), ("Unreal", "Whatever-Win64-Shipping.exe"));

        // A Chromium/Electron app with a data folder is never a game.
        assert!(detect_game(
            Path::new("C:/Program Files/SomeApp"),
            &s(&["SomeApp.exe", "libcef.dll", "resources.pak"]),
            &s(&["data", "locales"])
        )
        .is_none());

        // A random tool with an exe but no game data is not a game.
        assert!(detect_game(Path::new("C:/Tools/Tool"), &s(&["Tool.exe"]), &[]).is_none());
    }

    #[test]
    fn game_data_folder_with_big_exe_is_standalone() {
        let root = std::env::temp_dir().join("906_scan_test_standalone");
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(root.join("data")).unwrap();
        let exe = root.join("Game.exe");
        let f = fs::File::create(&exe).unwrap();
        f.set_len(600_000).unwrap();
        let files = s(&["Game.exe", "levels.pak"]);
        let dirs = s(&["data"]);
        let (engine, found) = detect_game(&root, &files, &dirs).unwrap();
        assert_eq!(engine, "Standalone");
        assert_eq!(found, exe);

        // Old DRM-free title without engine or pak: models + audio + a big exe.
        let files = s(&["Game.exe"]);
        let dirs = s(&["models", "audio"]);
        let (engine, _) = detect_game(&root, &files, &dirs).unwrap();
        assert_eq!(engine, "Standalone");

        // A single content folder next to a big exe is not enough.
        assert!(detect_game(&root, &s(&["Game.exe"]), &s(&["Engine"])).is_none());
        let _ = fs::remove_dir_all(&root);
    }

    /// Real scan on this PC: `cargo test -- --ignored pc_scan_real --nocapture`
    #[test]
    #[ignore]
    fn pc_scan_real() {
        let t = std::time::Instant::now();
        let found = scan_pc_games(&[]);
        for g in &found {
            println!("{} | {} | {}", g.name, g.engine, g.exe_path);
        }
        println!("{} games in {:?} ({} roots)", found.len(), t.elapsed(), scan_roots().len());
    }

    #[test]
    fn names_are_prettified() {
        assert_eq!(pretty_name("the_witness"), "the witness");
        assert_eq!(pretty_name("HollowKnight"), "Hollow Knight");
        assert_eq!(pretty_name("Dead Cells"), "Dead Cells");
    }
}
