fn main() {
    // Re-embed the Windows exe icon whenever the icon files change; Cargo does
    // not track non-Rust assets otherwise, leaving a stale taskbar icon.
    for icon in [
        "icons/icon.ico",
        "icons/32x32.png",
        "icons/128x128.png",
        "icons/128x128@2x.png",
        "icons/icon.icns",
    ] {
        println!("cargo:rerun-if-changed={icon}");
    }
    tauri_build::build()
}
