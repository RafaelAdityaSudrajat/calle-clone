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
import ProductDetailPage from "@/pages/productDetail/ProductDetailPage";
import { VerifyEmailPage } from "@/pages/verify-email";
import AdminAddCategory from "@/pages/dashboard/add-category-page/AdminCategoriesPage";
import { AdminProductsPage } from "@/pages/admin-products";
import { AdminProductDetailPage } from "@/pages/admin-product-detail";
import { AdminProductCreatePage } from "@/pages/admin-product-create";
import { AdminLowStockPage } from "@/pages/admin-low-stock";
import { ProtectedRoute } from "./protected-route";
import { ResetPasswordPage } from "@/pages/reset-password";
import { AccountSecurityPage } from "@/pages/account-security";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/account" element={<AccountPage />} />
      <Route
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]} redirectTo="/account" />
        }
      >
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
        <Route path="/account/security" element={<AccountSecurityPage />} />
      </Route>
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/community" element={<Comunity />} />
      <Route path="/archives" element={<Archives />} />
      <Route path="/about" element={<About />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/dashboard" element={<DashboardHome />} />
      {/* <Route path="/dashboard/product" element={<DashboardAddProduct />} /> */}
      <Route path="/test" element={<Test />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      {/* fallback jika route tidak ditemukan */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
