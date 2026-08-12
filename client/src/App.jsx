import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./router/ProtectedRoute";
import Loader from "./components/shared/Loader";

import ClientLayout from "./components/client/ClientLayout";
import MenuPage from "./pages/client/MenuPage";
import CartPage from "./pages/client/CartPage";
import OrderStatusPage from "./pages/client/OrderStatusPage";

import DashboardLayout from "./components/admin/DashboardLayout";
import LoginPage from "./pages/admin/LoginPage";

const DashboardHome = lazy(() => import("./pages/admin/DashboardHome"));
const OrdersPage = lazy(() => import("./pages/admin/OrdersPage"));
const ProductsPage = lazy(() => import("./pages/admin/ProductsPage"));
const CategoriesPage = lazy(() => import("./pages/admin/CategoriesPage"));
const ClientsPage = lazy(() => import("./pages/admin/ClientsPage"));
const StatsPage = lazy(() => import("./pages/admin/StatsPage"));

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<ClientLayout />}>
              <Route path="/" element={<MenuPage />} />
              <Route path="/carrito" element={<CartPage />} />
              <Route path="/pedido/:trackingCode" element={<OrderStatusPage />} />
            </Route>

            <Route path="/admin/login" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route
                  path="/admin"
                  element={
                    <Suspense fallback={<Loader />}>
                      <DashboardHome />
                    </Suspense>
                  }
                />
                <Route
                  path="/admin/pedidos"
                  element={
                    <Suspense fallback={<Loader />}>
                      <OrdersPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/admin/productos"
                  element={
                    <Suspense fallback={<Loader />}>
                      <ProductsPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/admin/categorias"
                  element={
                    <Suspense fallback={<Loader />}>
                      <CategoriesPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/admin/clientes"
                  element={
                    <Suspense fallback={<Loader />}>
                      <ClientsPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/admin/estadisticas"
                  element={
                    <Suspense fallback={<Loader />}>
                      <StatsPage />
                    </Suspense>
                  }
                />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
