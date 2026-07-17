import { bariisCategory } from "./bariis";
import { baastoCategory } from "./baasto";
import { canjeeroCategory } from "./canjeero";
import { ugaliCategory } from "./ugali";
import { cambuuloCategory } from "./cambuulo";
import { hilibCategory } from "./hilib";
import { drinksCategory } from "./drinks";

// Order controls how categories appear in the UI (nav, POS grid, etc.)
export const menuCategories = [
  bariisCategory,
  baastoCategory,
  canjeeroCategory,
  ugaliCategory,
  cambuuloCategory,
  hilibCategory,
  drinksCategory,
];

export const allMenuItems = menuCategories.flatMap((category) => category.items);

export const getCategoryById = (id) =>
  menuCategories.find((category) => category.id === id);

export {
  bariisCategory,
  baastoCategory,
  canjeeroCategory,
  ugaliCategory,
  cambuuloCategory,
  hilibCategory,
  drinksCategory,
};
