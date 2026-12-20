export const PRESENTATION_BOXES: Record<string, string> = {
  rings: "Ring presentation box",
  necklaces: "Necklace presentation box",
  bracelets: "Bracelet presentation box",
  earrings: "Earring presentation box",
};

export function presentationBox(category?: string): string {
  return (category && PRESENTATION_BOXES[category]) || "Jewellery presentation box";
}
