// [name, background, panel, text, muted, accent, font, corner radius px]
type T = [string, string, string, string, string, string, string, number];

const SANS = "Inter, system-ui, sans-serif";
const MONO = "'Cascadia Code', Consolas, monospace";
const SERIF = "Georgia, 'Times New Roman', serif";

export const THEMES: T[] = [
  ["Midnight", "#111827", "#1f2937", "#f3f4f6", "#9ca3af", "#3b82f6", SANS, 8],
  ["Graphite", "#18181b", "#27272a", "#fafafa", "#a1a1aa", "#a1a1aa", SANS, 6],
  ["Pure Black", "#000000", "#0d0d0d", "#ffffff", "#777777", "#ffffff", SANS, 0],
  ["Terminal", "#0a0f0a", "#101a10", "#33ff66", "#1f8f3f", "#33ff66", MONO, 0],
  ["Amber CRT", "#120c02", "#1e1404", "#ffb000", "#8a5f00", "#ffb000", MONO, 0],
  ["Dracula", "#282a36", "#343746", "#f8f8f2", "#6272a4", "#bd93f9", SANS, 8],
  ["Nord", "#2e3440", "#3b4252", "#eceff4", "#81a1c1", "#88c0d0", SANS, 8],
  ["Gruvbox", "#282828", "#3c3836", "#ebdbb2", "#a89984", "#fe8019", MONO, 4],
  ["Solarized", "#002b36", "#073642", "#eee8d5", "#839496", "#b58900", SANS, 4],
  ["Monokai", "#272822", "#3e3d32", "#f8f8f2", "#75715e", "#a6e22e", MONO, 4],
  ["Tokyo Night", "#1a1b26", "#24283b", "#c0caf5", "#565f89", "#7aa2f7", SANS, 10],
  ["Catppuccin", "#1e1e2e", "#313244", "#cdd6f4", "#9399b2", "#f5c2e7", SANS, 14],
  ["Rose Pine", "#191724", "#26233a", "#e0def4", "#908caa", "#ebbcba", SERIF, 12],
  ["Forest", "#0f1a14", "#17271e", "#e3efe6", "#7c9a86", "#4ade80", SANS, 10],
  ["Ocean", "#06141f", "#0c2233", "#e0f2fe", "#7aa5c2", "#22d3ee", SANS, 16],
  ["Crimson", "#140808", "#220e0e", "#fde8e8", "#a37070", "#ef4444", SANS, 4],
  ["Synthwave", "#1a0b2e", "#2a1348", "#fdf2ff", "#a07cc5", "#ff2fd6", SANS, 2],
  ["Coffee", "#1c1410", "#2a1f19", "#f2e6d9", "#a08b78", "#d4a373", SERIF, 8],
  ["Ink", "#0b0d12", "#141821", "#e8e6e1", "#7d7a73", "#e8e6e1", SERIF, 0],
  ["Paper", "#f5f1e8", "#ebe5d6", "#1f1c17", "#7a7366", "#b5452c", SERIF, 4],
  ["Snow", "#ffffff", "#f3f4f6", "#111827", "#6b7280", "#2563eb", SANS, 10],
  ["Sepia", "#f1e7d0", "#e6d8b8", "#3b2f1e", "#8a7553", "#8b5e34", SERIF, 6],
  ["Mint", "#eefaf4", "#dcf2e7", "#0f2e22", "#5b7d6e", "#059669", SANS, 18],
  ["Lavender", "#f4f1fb", "#e8e2f7", "#241b3a", "#7a6f96", "#7c3aed", SANS, 18],
  ["High Contrast", "#000000", "#000000", "#ffff00", "#ffffff", "#00ffff", MONO, 0],
];

export function applyTheme(i: number): void {
  const t = THEMES[i] ?? THEMES[0];
  const s = document.documentElement.style;
  ["--bg", "--panel", "--fg", "--muted", "--accent", "--font"].forEach((v, j) => s.setProperty(v, t[j + 1] as string));
  s.setProperty("--radius", `${t[7]}px`);
}
