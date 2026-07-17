// Ugali — East African maize meal staple
export const ugali = [
  { id: "ugali-01", name: "Ugali Plain", description: "Classic maize meal ugali", price: 100, image: "🌽" },
  { id: "ugali-02", name: "Ugali na Nyama", description: "Ugali served with beef stew", price: 380, image: "🌽" },
  { id: "ugali-03", name: "Ugali na Samaki", description: "Ugali served with fried fish", price: 420, image: "🌽" },
  { id: "ugali-04", name: "Ugali na Sukuma", description: "Ugali with sautéed collard greens", price: 250, image: "🌽" },
];

export const ugaliCategory = {
  id: "ugali",
  name: "Ugali",
  label: "Maize meal",
  color: "turmeric",
  items: ugali,
};
