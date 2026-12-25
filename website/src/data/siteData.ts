export type PaletteId = "sage" | "mono" | "ocean" | "amber";

export interface PaletteConfig {
  id: PaletteId;
  label: string;
  swatch: string;
  primaryHex: string;
  primaryHoverHex: string;
  primaryTextHex: string;
  accentHex: string;
  accentSoftHex: string;
  /** Luminous multi-stop studio frame gradient echoing Unsloth's soft green/sky card frames */
  studioMesh: string;
  studioMeshAlt: string;
  heatmapScale: [string, string, string, string];
  ringColor: string;
}

export const PALETTES: Record<PaletteId, PaletteConfig> = {
  sage: {
    id: "sage",
    label: "906",
    swatch: "#e02438",
    primaryHex: "#e02438",
    primaryHoverHex: "#f43f52",
    primaryTextHex: "#ffffff",
    accentHex: "#ff7a85",
    accentSoftHex: "#ffb3ba",
    studioMesh:
      "radial-gradient(circle at 14% 18%, rgba(255, 122, 133, 0.72), transparent 46%), radial-gradient(circle at 86% 24%, rgba(224, 36, 56, 0.6), transparent 45%), radial-gradient(circle at 50% 88%, rgba(160, 20, 40, 0.55), transparent 52%), linear-gradient(135deg, #ffd0d5 0%, #ffe4e6 48%, #ff9aa4 100%)",
    studioMeshAlt:
      "radial-gradient(circle at 18% 20%, rgba(253, 186, 116, 0.72), transparent 46%), radial-gradient(circle at 84% 78%, rgba(244, 63, 94, 0.55), transparent 48%), linear-gradient(135deg, #fecaca 0%, #ffe4e6 50%, #fda4af 100%)",
    heatmapScale: ["#5c1420", "#8f1f30", "#c92a3f", "#ff8f99"],
    ringColor: "#ff7a85",
  },
  mono: {
    id: "mono",
    label: "Mono",
    swatch: "#e4e4e7",
    primaryHex: "#f5f5f5",
    primaryHoverHex: "#dcdce0",
    primaryTextHex: "#171717",
    accentHex: "#e4e4e7",
    accentSoftHex: "#a1a1aa",
    studioMesh:
      "radial-gradient(circle at 16% 18%, rgba(244, 244, 245, 0.5), transparent 48%), radial-gradient(circle at 84% 82%, rgba(161, 161, 170, 0.35), transparent 48%), linear-gradient(135deg, #3a3a40 0%, #27272b 52%, #1d1d21 100%)",
    studioMeshAlt:
      "radial-gradient(circle at 82% 22%, rgba(228, 228, 231, 0.42), transparent 48%), radial-gradient(circle at 18% 82%, rgba(113, 113, 122, 0.35), transparent 48%), linear-gradient(135deg, #323238 0%, #242428 52%, #1a1a1e 100%)",
    heatmapScale: ["#3f3f46", "#71717a", "#a1a1aa", "#f4f4f5"],
    ringColor: "#f4f4f5",
  },
  ocean: {
    id: "ocean",
    label: "Ocean",
    swatch: "#2b8fd6",
    primaryHex: "#2b8fd6",
    primaryHoverHex: "#42a3e8",
    primaryTextHex: "#ffffff",
    accentHex: "#84ccf8",
    accentSoftHex: "#9cd3f8",
    studioMesh:
      "radial-gradient(circle at 14% 18%, rgba(125, 211, 252, 0.78), transparent 46%), radial-gradient(circle at 85% 25%, rgba(56, 189, 248, 0.56), transparent 45%), radial-gradient(circle at 50% 90%, rgba(96, 165, 250, 0.48), transparent 52%), linear-gradient(135deg, #bae6fd 0%, #e0f2fe 48%, #93c5fd 100%)",
    studioMeshAlt:
      "radial-gradient(circle at 20% 22%, rgba(165, 180, 252, 0.66), transparent 46%), radial-gradient(circle at 82% 78%, rgba(56, 189, 248, 0.55), transparent 48%), linear-gradient(135deg, #c7d2fe 0%, #e0f2fe 50%, #7dd3fc 100%)",
    heatmapScale: ["#1d4e73", "#2b73a8", "#56a3d9", "#9cd3f8"],
    ringColor: "#84ccf8",
  },
  amber: {
    id: "amber",
    label: "Amber",
    swatch: "#d69429",
    primaryHex: "#d69429",
    primaryHoverHex: "#e5a43b",
    primaryTextHex: "#141414",
    accentHex: "#f6c96c",
    accentSoftHex: "#f6c96c",
    studioMesh:
      "radial-gradient(circle at 16% 18%, rgba(252, 211, 77, 0.75), transparent 46%), radial-gradient(circle at 84% 25%, rgba(245, 158, 11, 0.56), transparent 45%), radial-gradient(circle at 50% 88%, rgba(251, 146, 60, 0.44), transparent 52%), linear-gradient(135deg, #fde68a 0%, #fef3c7 48%, #fcd34d 100%)",
    studioMeshAlt:
      "radial-gradient(circle at 18% 22%, rgba(253, 186, 116, 0.72), transparent 46%), radial-gradient(circle at 82% 78%, rgba(245, 158, 11, 0.52), transparent 48%), linear-gradient(135deg, #fed7aa 0%, #fef3c7 50%, #fbbf24 100%)",
    heatmapScale: ["#664410", "#9c6818", "#d69429", "#f6c96c"],
    ringColor: "#f6c96c",
  },
};

export const LAUNCHER_LINKS = {
  discord: "https://discord.gg/rN3NNUNW6S",
  github: "https://github.com/906exe/906-launcher",
  release: "https://github.com/906exe/906-launcher/releases/latest",
  windowsDownload:
    "https://github.com/906exe/906-launcher/releases/latest/download/906-Windows-Setup.exe",
  macosDownload:
    "https://github.com/906exe/906-launcher/releases/latest/download/906-macOS.dmg",
  linuxDownload:
    "https://github.com/906exe/906-launcher/releases/latest/download/906-Linux.AppImage",
} as const;

export const ECOSYSTEM_CARDS = [
  {
    id: "steam" as const,
    category: "Guide · Steam",
    title: "VDF detection, global achievements & live friends",
    platform: "steam" as const,
  },
  {
    id: "riot" as const,
    category: "Guide · Riot Games",
    title: "VALORANT, LoL, TFT, LoR & 2XKO",
    platform: "riot" as const,
  },
  {
    id: "battlenet-epic" as const,
    category: "Guide · Battle.net & Epic",
    title: "Overwatch 2, CoD, Diablo IV & Epic",
    platform: "battlenet" as const,
  },
  {
    id: "multi-store" as const,
    category: "Guide · Multi-Launchers",
    title: "Ubisoft, EA, GOG, Xbox & local .exe",
    platform: "xbox" as const,
  },
  {
    id: "tauri-rust" as const,
    category: "Architecture · Rust",
    title: "Tauri v2 + Rust · Native & ultra-light",
    platform: "rust" as const,
  },
];
