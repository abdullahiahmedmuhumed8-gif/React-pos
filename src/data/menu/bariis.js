// Bariis — rice dishes
export const bariis = [
  { id: "bariis-01", name: "Bariis Iskukaris", description: "Spiced Somali rice with raisins and carrots", price: 350, image: "🍚" },
  { id: "bariis-02", name: "Bariis Basmati", description: "Plain steamed basmati rice", price: 250, image: "🍚" },
  { id: "bariis-03", name: "Bariis Cadcad", description: "White rice with a mild ghee finish", price: 250, image: "🍚" },
  { id: "bariis-04", name: "Bariis Suugo", description: "Rice served with tomato meat sauce", price: 400, image: "🍚" },
];

export const bariisCategory = {
  id: "bariis",
  name: "Bariis",
  label: "Rice",
  color: "turmeric",
  items: bariis,
};
