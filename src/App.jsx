import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SettingsProvider } from "./context/SettingsContext";
import { UsersProvider } from "./context/UsersContext";
import { MenuProvider } from "./context/MenuContext";
import { InventoryProvider } from "./context/InventoryContext";
import { CustomersProvider } from "./context/CustomersContext";
import { OrdersProvider } from "./context/OrdersContext";
import { ExpensesProvider } from "./context/ExpensesContext";
import { CartProvider } from "./context/CartContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Pos from "./pages/Pos";
import Menu from "./pages/Menu";
import Orders from "./pages/Orders";
import Customers from "./pages/Customers";
import Inventory from "./pages/Inventory";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

const routes = [
  { path: "/dashboard", element: <Dashboard /> },
  { path: "/pos", element: <Pos /> },
  { path: "/menu", element: <Menu /> },
  { path: "/orders", element: <Orders /> },
  { path: "/customers", element: <Customers /> },
  { path: "/inventory", element: <Inventory /> },
  { path: "/reports", element: <Reports /> },
  { path: "/settings", element: <Settings /> },
];

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <UsersProvider>
          <MenuProvider>
            <InventoryProvider>
              <CustomersProvider>
                <OrdersProvider>
                  <ExpensesProvider>
                    <CartProvider>
                      <BrowserRouter>
                        <Routes>
                          <Route path="/" element={<Navigate to="/dashboard" replace />} />
                          <Route path="/login" element={<Login />} />
                          {routes.map(({ path, element }) => (
                            <Route
                              key={path}
                              path={path}
                              element={<ProtectedRoute>{element}</ProtectedRoute>}
                            />
                          ))}
                          <Route path="*" element={<Navigate to="/dashboard" replace />} />
                        </Routes>
                      </BrowserRouter>
                    </CartProvider>
                  </ExpensesProvider>
                </OrdersProvider>
              </CustomersProvider>
            </InventoryProvider>
          </MenuProvider>
        </UsersProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}
