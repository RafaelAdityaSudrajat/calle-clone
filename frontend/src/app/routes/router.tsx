import { Routes, Route, Navigate } from "react-router-dom";

import Home from "@/pages/home/Home";
import Comunity from "@/pages/comunity/Comunity";
import Archives from "@/pages/archives/Archives";
import About from "@/pages/about/About";
import Products from "@/pages/products/Products";
import Test from "@/pages/test/Test";
import AccountPage from "@/pages/account/AccountPage";
import DashboardHome from "@/pages/dashboard/pages/home-page/DashboardHome";
import Checkout from "@/pages/checkout/Checkout";
import { VerifyEmailPage } from "@/pages/verify-email";
import AdminAddCategory from "@/pages/dashboard/add-category-page/AdminCategoriesPage";
import { AdminProductsPage } from "@/pages/admin-products";
import { AdminProductDetailPage } from "@/pages/admin-product-detail";
import { AdminProductCreatePage } from "@/pages/admin-product-create";
import { AdminLowStockPage } from "@/pages/admin-low-stock";
import { ProtectedRoute } from "./protected-route";
import { ResetPasswordPage } from "@/pages/reset-password";
import { AccountSecurityPage } from "@/pages/account-security";
import { CatalogPage } from "@/pages/catalog";
import { ProductDetailPage } from "@/pages/product-detail";
import { CartPage } from "@/pages/cart";
import { CheckoutPage } from "@/pages/checkout";
import { StorefrontLayout } from "@/widgets/storefront-navbar";
import { OrderHistoryPage } from "@/pages/order-history";
import { OrderDetailPage } from "@/pages/order-detail";
import { AdminOrdersPage } from "@/pages/admin-orders";
import { AdminOrderDetailPage } from "@/pages/admin-order-detail";
import { AdminLayout } from "@/widgets/admin-layout";
import { AdminDashboardPage } from "@/pages/admin-dashboard";

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]} redirectTo="/account" />
          }
        >
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/category" element={<AdminAddCategory />} />
          <Route path="/admin/products" element={<AdminProductsPage />} />
          <Route
            path="/admin/products/create"
            element={<AdminProductCreatePage />}
          />
          <Route
            path="/admin/products/low-stock"
            element={<AdminLowStockPage />}
          />
          <Route
            path="/admin/products/:id"
            element={<AdminProductDetailPage />}
          />
          <Route path="/admin/orders" element={<AdminOrdersPage />} />
          <Route
            path="/admin/orders/:orderId"
            element={<AdminOrderDetailPage />}
          />
        </Route>
      </Route>

      <Route element={<StorefrontLayout />}>
        <Route path="/" element={<Home />} />

        <Route path="/account" element={<AccountPage />} />
        <Route path="/products" element={<CatalogPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/community" element={<Comunity />} />
        <Route path="/archives" element={<Archives />} />
        <Route path="/about" element={<About />} />

        <Route element={<ProtectedRoute redirectTo="/account" />}>
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrderHistoryPage />} />
          <Route path="/orders/:orderId" element={<OrderDetailPage />} />
          <Route path="/account/security" element={<AccountSecurityPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>
      </Route>

      <Route path="/products" element={<CatalogPage />} />
      <Route path="/products/:slug" element={<ProductDetailPage />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/dashboard" element={<DashboardHome />} />
      {/* <Route path="/dashboard/product" element={<DashboardAddProduct />} /> */}
      <Route path="/test" element={<Test />} />

      {/* fallback jika route tidak ditemukan */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
