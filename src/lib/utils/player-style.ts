import type { Player } from "@/lib/types";

// 15 distinct hues — readable as border+text on both dark and light surfaces.
const PALETTE = [
  "#e6584d", "#f0913a", "#d8b42a", "#7bbf4a", "#2fb98a",
  "#3fb6c9", "#4f8ef0", "#8b6cf0", "#c45fd0", "#e060a0",
  "#b0894f", "#5fae72", "#d97b5f", "#6c9bd1", "#9a9b5f",
];

export function playerColor(player: Pick<Player, "sort_order">): string {
  const i = (player.sort_order - 1) % PALETTE.length;
  return PALETTE[i < 0 ? 0 : i];
}

export function initials(name: string): string {
  const words = name.replace(/[^A-Za-zĂÂÎȘȚăâîșț ]/g, "").trim().split(/\s+/);
  if (words.length >= 2 && words[0] && words[1]) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return (words[0] ?? name).slice(0, 2).toUpperCase();
}
