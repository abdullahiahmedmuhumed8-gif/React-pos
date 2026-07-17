# HilibPOS — Restaurant Point of Sale

A modern restaurant POS frontend built with **React + Vite**, styled with **Tailwind CSS v4**.
This first milestone ships the **Login** and **Dashboard** screens with a fully organized menu
data layer, ready for the POS/checkout screens to be built next.

## Stack

- React 19 + Vite
- React Router (client-side routing + protected routes)
- Tailwind CSS v4 (CSS-based theme tokens, no `tailwind.config.js` needed)
- lucide-react (icons)
- PIN-based staff login with session persisted in `localStorage`

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL. Demo PINs (see `src/data/staff.js`):

| PIN  | Name         | Role     |
|------|--------------|----------|
| 1234 | Amina Yusuf  | Admin    |
| 2345 | Farah Osman  | Cashier  |
| 3456 | Ifrah Nur    | Waiter   |
| 4567 | Mohamed Ali  | Kitchen  |

## Project structure

```
src/
├── assets/                 Static assets (images, icons)
├── components/
│   ├── common/               Reusable UI: StatCard, CategoryStamp, OrderTicket,
│   │                            MenuItemCard, CartLine
│   └── layout/               Sidebar, Topbar (dashboard shell)
├── context/
│   ├── AuthContext.jsx       PIN login, session state, logout
│   └── CartContext.jsx       POS cart state (add/remove/qty, totals)
├── data/
│   ├── staff.js               Mock staff/PIN directory
│   ├── orders.js               Mock recent orders + sales summary
│   └── menu/                    Menu catalogue, organized by category
│       ├── bariis.js             Rice dishes
│       ├── baasto.js             Pasta dishes
│       ├── canjeero.js           Fermented pancake dishes
│       ├── ugali.js              Maize meal dishes
│       ├── cambuulo.js           Spiced beans dishes
│       ├── hilib.js              Meat dishes
│       ├── drinks/                All beverages, grouped in their own folder
│       │   ├── soda.js
│       │   ├── juice.js
│       │   ├── water.js
│       │   ├── energyDrinks.js
│       │   └── index.js           Combines drink sub-groups into one "Drinks" category
│       └── index.js               Combines every category for use across the app
├── pages/
│   ├── Login.jsx               PIN-pad staff sign in
│   ├── Dashboard.jsx            Sales stats, category overview, recent orders
│   └── Pos.jsx                   Order taking, cart, M-Pesa/Cash checkout
├── routes/
│   └── ProtectedRoute.jsx      Redirects to /login when no session exists
├── App.jsx                    Routing
└── index.css                  Design tokens (colors, fonts) + global styles
```

## Menu data model

Each category file exports a list of items and a `*Category` object:

```js
{
  id: "bariis",
  name: "Bariis",
  label: "Rice",
  color: "turmeric",
  items: [ { id, name, description, price, image }, ... ]
}
```

Drinks are a special case — they live in their own `drinks/` folder since they group four
sub-types (soda, juice, water, energy drinks). `drinks/index.js` exposes both the flat list
(`drinks`) and the grouped view (`drinkGroups`) so the UI can render them together or as
separate sections.

Import everything from one place:

```js
import { menuCategories, allMenuItems, getCategoryById } from "./data/menu";
```

## Design system

- **Palette** — a spice-market theme: deep espresso ink background, turmeric gold, cardamom
  green, and chili red accents, defined as CSS variables in `src/index.css`.
- **Type** — Bricolage Grotesque (display), Inter (body), Space Mono (prices & data).
- **Signature elements** — the dashed circular "category stamp" badges and the perforated
  ticket-stub order cards, both nodding to spice-tin labels and thermal receipt paper.

## Next steps (not yet built)

- Orders board with live status updates
- Menu management (CRUD over the `data/menu` catalogue)
- Reports with Recharts
- Wiring to a Node/Express + MySQL backend in place of the mock data files
