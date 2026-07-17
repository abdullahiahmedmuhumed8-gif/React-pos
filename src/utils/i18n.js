// Lightweight translation dictionary. Covers navigation, common actions,
// and the login/settings screens — the app's primary chrome — rather
// than every string in every module, which is out of scope for a
// localStorage-only demo toggle.
export const translations = {
  en: {
    dashboard: "Dashboard",
    pos: "POS",
    menu: "Menu",
    orders: "Orders",
    customers: "Customers",
    inventory: "Inventory",
    reports: "Reports",
    settings: "Settings",
    logout: "Log out",
    save: "Save",
    saveChanges: "Save changes",
    cancel: "Cancel",
    add: "Add",
    edit: "Edit",
    delete: "Delete",
    search: "Search",
    staffSignIn: "Staff sign in",
    enterPin: "Enter your 4-digit staff PIN",
    greeting: "Habari",
  },
  so: {
    dashboard: "Guddiga",
    pos: "Iibka",
    menu: "Menu-ga",
    orders: "Dalabyada",
    customers: "Macaamiisha",
    inventory: "Kaydka",
    reports: "Warbixinnada",
    settings: "Dejinta",
    logout: "Ka bax",
    save: "Kaydi",
    saveChanges: "Kaydi isbeddellada",
    cancel: "Jooji",
    add: "Ku dar",
    edit: "Wax ka beddel",
    delete: "Tirtir",
    search: "Raadi",
    staffSignIn: "Gelitaanka shaqaalaha",
    enterPin: "Geli 4-tirooyinka PIN-kaaga",
    greeting: "Salaan",
  },
};

export function translate(lang, key) {
  return translations[lang]?.[key] ?? translations.en[key] ?? key;
}
