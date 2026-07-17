// Canjeero — fermented Somali pancake, usually eaten at breakfast
export const canjeero = [
  { id: "canjeero-01", name: "Canjeero & Sugar", description: "Traditional fermented pancake with sugar", price: 150, image: "🫓" },
  { id: "canjeero-02", name: "Canjeero & Honey", description: "Canjeero served with pure honey", price: 200, image: "🫓" },
  { id: "canjeero-03", name: "Canjeero & Maraq", description: "Canjeero with light meat broth", price: 280, image: "🫓" },
  { id: "canjeero-04", name: "Canjeero & Oil-Sugar", description: "Canjeero with ghee and sugar (subag-sokor)", price: 220, image: "🫓" },
];

export const canjeeroCategory = {
  id: "canjeero",
  name: "Canjeero",
  label: "Pancake",
  color: "cardamom",
  items: canjeero,
};
