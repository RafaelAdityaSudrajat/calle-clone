import { Router } from "express";

import authRoute from "../modules/auth/auth.route";
import productRoute from "../modules/product/product.route";
import productRoute_v2 from "../modules/product_v2/product_v2.route";
import categoryRoute from "../modules/category/category.route";
import cartRoute from "../modules/cart/cart.route";
import orderRoute from "../modules/order/order.route";
import catalogRoute from "../modules/catalog/catalog.route";
import AdminOrderRoute from "../modules/admin-orders/admin-order.route";
import adminAnalyticsRoute from "../modules/admin-analytics/admin-analytics.route";


const v1Router = Router();

// routes nanti ditambah di sini
v1Router.use("/auth", authRoute);
v1Router.use("/products", productRoute);
v1Router.use("/admin/products_v2", productRoute_v2);
v1Router.use("/admin/orders", AdminOrderRoute);
v1Router.use("/category", categoryRoute);
v1Router.use("/cart", cartRoute);
v1Router.use("/orders", orderRoute);
v1Router.use("/catalog", catalogRoute);
v1Router.use("/admin/analytics", adminAnalyticsRoute);



export default v1Router;
