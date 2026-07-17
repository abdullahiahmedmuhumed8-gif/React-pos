import { soda } from "./soda";
import { juice } from "./juice";
import { water } from "./water";
import { energyDrinks } from "./energyDrinks";

export { soda, juice, water, energyDrinks };

// Sub-groups so the UI can render drinks in their own sections
export const drinkGroups = [
  { id: "soda", label: "Soda", items: soda },
  { id: "juice", label: "Juice", items: juice },
  { id: "water", label: "Water", items: water },
  { id: "energy", label: "Energy Drinks", items: energyDrinks },
];

export const drinks = [...soda, ...juice, ...water, ...energyDrinks];

export const drinksCategory = {
  id: "drinks",
  name: "Drinks",
  label: "Beverages",
  color: "cardamom",
  groups: drinkGroups,
  items: drinks,
};
