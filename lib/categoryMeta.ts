// Emoji + ordering for categories. Teen-readable, no legend needed.

export const CATEGORY_ICON: Record<string, string> = {
  Food: "🍔",
  Beauty: "💄",
  Lifestyle: "🛍️",
  Entertainment: "🎬",
  Coffee: "☕",
  Transport: "🚕",
  Education: "📚",
  Utilities: "🔌",
  Transfer: "💸",
  Allowance: "🪙",
  System: "🔔",
  Other: "•",
};

export function icon(category: string): string {
  return CATEGORY_ICON[category] ?? "•";
}
